//! The `/acp` websocket. Browser requests/notifications are tapped into
//! SQLite and handed to the host's dispatch loop; browser *responses* answer
//! the agent→client requests the host parked in `proxy.replies`. Agent frames
//! arrive over the per-client channel the host broadcasts on.

use axum::extract::State;
use axum::extract::ws::{Message, WebSocket, WebSocketUpgrade};
use axum::response::Response;
use futures_util::{SinkExt, StreamExt};
use serde_json::Value;
use tokio::sync::mpsc;

use agent_client_protocol::Error as AcpError;

use crate::host::BrowserFrame;
use crate::state::AppState;

pub async fn ws_handler(ws: WebSocketUpgrade, State(state): State<AppState>) -> Response {
    ws.on_upgrade(move |socket| run(socket, state))
}

async fn run(socket: WebSocket, state: AppState) {
    let (mut sink, mut stream) = socket.split();
    let (tx, mut rx) = mpsc::unbounded_channel::<String>();
    let client_id = state.host.proxy.clients.lock().unwrap().register(tx);

    let send_task = tokio::spawn(async move {
        while let Some(line) = rx.recv().await {
            if sink.send(Message::text(line)).await.is_err() {
                break;
            }
        }
    });

    while let Some(Ok(msg)) = stream.next().await {
        match msg {
            Message::Text(text) => {
                let Ok(mut frame) = serde_json::from_str::<Value>(&text) else { continue };
                if frame.get("method").is_none() {
                    // A response to an agent→client request.
                    if let Some(id) = frame.get("id").and_then(Value::as_u64) {
                        let parked = state.host.proxy.replies.lock().unwrap().remove(&id);
                        if let Some((_, responder)) = parked {
                            if let Some(err) = frame.get("error") {
                                let code = err.get("code").and_then(Value::as_i64).unwrap_or(-32000) as i32;
                                let message = err.get("message").and_then(Value::as_str).unwrap_or("error");
                                let _ = responder.respond_with_error(AcpError::new(code, message));
                            } else {
                                let _ = responder.respond(frame.get("result").cloned().unwrap_or(Value::Null));
                            }
                        }
                    }
                    continue;
                }
                // The browser's empty cwd means "the agent's own directory",
                // but the agent needs a real path to spawn its MCP children in.
                // The host process already runs in the agent's cwd.
                if matches!(
                    frame.get("method").and_then(Value::as_str),
                    Some("session/new" | "session/resume" | "session/load")
                ) && frame.get("params").and_then(|p| p.get("cwd")).and_then(Value::as_str) == Some("")
                {
                    if let Ok(cwd) = std::env::current_dir() {
                        frame["params"]["cwd"] = Value::String(cwd.to_string_lossy().into_owned());
                    }
                }
                state.db.tap_client(&frame);
                if state.host.inbox.send(BrowserFrame { client_id, frame }).is_err() {
                    break;
                }
            }
            Message::Close(_) => break,
            _ => {}
        }
    }

    // Disconnect: drop the sender and fail any agent request still waiting on
    // this browser, so the agent is never left hanging on a dead connection.
    state.host.proxy.clients.lock().unwrap().unregister(client_id);
    let stale: Vec<_> = {
        let mut replies = state.host.proxy.replies.lock().unwrap();
        let ids: Vec<u64> = replies
            .iter()
            .filter(|(_, (cid, _))| *cid == client_id)
            .map(|(id, _)| *id)
            .collect();
        ids.into_iter().filter_map(|id| replies.remove(&id)).collect()
    };
    for (_, responder) in stale {
        let _ = responder.respond_with_error(AcpError::new(-32000, "browser disconnected"));
    }
    send_task.abort();
}
