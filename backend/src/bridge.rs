//! The `/acp` websocket. Browser requests/notifications are tapped into
//! SQLite and handed to the host's dispatch loop; browser *responses* answer
//! the agent→client requests the host parked in `proxy.replies`. Agent frames
//! arrive over the per-client channel the host broadcasts on.

use axum::extract::{Query, State};
use axum::extract::ws::{Message, WebSocket, WebSocketUpgrade};
use axum::response::Response;
use futures_util::{SinkExt, StreamExt};
use serde_json::{json, Value};
use tokio::sync::mpsc;

use agent_client_protocol::Error as AcpError;

use crate::canvas::{client_of, ClientQuery};
use crate::host::BrowserFrame;
use crate::state::AppState;

pub async fn ws_handler(ws: WebSocketUpgrade, Query(q): Query<ClientQuery>, State(state): State<AppState>) -> Response {
    let tab = client_of(&q).to_string();
    ws.on_upgrade(move |socket| run(socket, state, tab))
}

/// The MCP URL this tab's sessions get: the tool call must land on the
/// canvas row of the tab that owns the session, not a global slot.
pub fn mcp_url_for(base: &str, client: &str) -> String {
    let safe: String = client.chars().filter(|c| c.is_ascii_alphanumeric() || *c == '-' || *c == '_').collect();
    let safe = if safe.is_empty() { "default".to_string() } else { safe };
    format!("{base}?client={safe}")
}

/// The host's own MCP server, merged into every session's `mcpServers` so
/// the agent can always reach the canvas tool — the browser never configures
/// it. Merge, not clobber: the client's other servers survive, and a stale
/// `crow-fun` entry of the client's is replaced by the live one.
pub fn inject_host_mcp(frame: &mut Value, url: &str) {
    if !matches!(
        frame.get("method").and_then(Value::as_str),
        Some("session/new" | "session/resume" | "session/load")
    ) {
        return;
    }
    let Some(params) = frame.get_mut("params").and_then(Value::as_object_mut) else { return };
    let servers = params.entry("mcpServers").or_insert_with(|| Value::Array(vec![]));
    let Some(list) = servers.as_array_mut() else { return };
    list.retain(|s| s.get("name").and_then(Value::as_str) != Some("crow-fun"));
    list.push(json!({"type": "http", "name": "crow-fun", "url": url, "headers": []}));
}

async fn run(socket: WebSocket, state: AppState, tab: String) {
    let mcp_url = mcp_url_for(&state.mcp_url, &tab);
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
                inject_host_mcp(&mut frame, &mcp_url);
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

#[cfg(test)]
mod tests {
    use super::*;

    const URL: &str = "http://127.0.0.1:16498/mcp";

    #[test]
    fn injects_into_new_and_load_merging_not_clobbering() {
        for method in ["session/new", "session/load", "session/resume"] {
            let mut frame = json!({
                "jsonrpc": "2.0", "id": 1, "method": method,
                "params": {"cwd": "/tmp", "mcpServers": [
                    {"type": "stdio", "name": "other", "command": "x"}
                ]}
            });
            inject_host_mcp(&mut frame, URL);
            let servers = frame["params"]["mcpServers"].as_array().unwrap();
            assert_eq!(servers.len(), 2, "{method}: client server must survive");
            assert_eq!(servers[0]["name"], "other");
            assert_eq!(servers[1]["type"], "http");
            assert_eq!(servers[1]["name"], "crow-fun");
            assert_eq!(servers[1]["url"], URL);
            assert_eq!(servers[1]["headers"], json!([]));
        }
    }

    #[test]
    fn creates_the_list_when_absent_and_replaces_a_stale_crow_fun() {
        let mut frame = json!({"method": "session/new", "params": {"cwd": "/tmp"}});
        inject_host_mcp(&mut frame, URL);
        assert_eq!(frame["params"]["mcpServers"].as_array().unwrap().len(), 1);

        let mut frame = json!({"method": "session/new", "params": {"mcpServers": [
            {"type": "http", "name": "crow-fun", "url": "http://old:1/mcp", "headers": []}
        ]}});
        inject_host_mcp(&mut frame, URL);
        let servers = frame["params"]["mcpServers"].as_array().unwrap();
        assert_eq!(servers.len(), 1, "stale crow-fun must be replaced, not doubled");
        assert_eq!(servers[0]["url"], URL);
    }

    #[test]
    fn mcp_url_carries_the_tab_identity() {
        assert_eq!(mcp_url_for(URL, "tab-abc_123"), format!("{URL}?client=tab-abc_123"));
        assert_eq!(mcp_url_for(URL, ""), format!("{URL}?client=default"));
        assert_eq!(mcp_url_for(URL, "a&b=c"), format!("{URL}?client=abc"));
    }

    #[test]
    fn other_methods_are_untouched() {
        let mut frame = json!({"method": "session/prompt", "params": {"sessionId": "s1"}});
        let before = frame.clone();
        inject_host_mcp(&mut frame, URL);
        assert_eq!(frame, before);
    }
}
