//! The `/api/terminal` websocket: a real PTY (portable-pty, wezterm's) running
//! the user's shell in the directory the canvas was opened at, pumped to
//! xterm.js in the browser. This terminal is the USER's: the agent's only
//! capability is `show_canvas mode=terminal` opening it — there is no tool
//! argument or API that sends input on the agent's behalf. Keystrokes arrive
//! solely over this browser websocket.
//!
//! One PTY per connection; it is killed when the socket closes. Binary
//! frames are terminal input/output bytes; text frames are JSON control
//! messages (`{"type":"resize","cols":N,"rows":N}`). Same LAN posture as the
//! editor's write API: this is the user's own machine and shell.

use axum::extract::ws::{Message, WebSocket, WebSocketUpgrade};
use axum::extract::Query;
use axum::response::Response;
use futures_util::{SinkExt, StreamExt};
use portable_pty::{native_pty_system, CommandBuilder, PtySize};
use serde::Deserialize;
use std::io::{Read, Write};

#[derive(Deserialize)]
pub struct TermQuery {
    cwd: String,
    cols: Option<u16>,
    rows: Option<u16>,
}

fn size(cols: Option<u16>, rows: Option<u16>) -> PtySize {
    PtySize {
        cols: cols.unwrap_or(80).clamp(2, 500),
        rows: rows.unwrap_or(24).clamp(2, 200),
        pixel_width: 0,
        pixel_height: 0,
    }
}

pub async fn ws_handler(ws: WebSocketUpgrade, Query(q): Query<TermQuery>) -> Response {
    ws.on_upgrade(move |socket| run(socket, q))
}

async fn run(socket: WebSocket, q: TermQuery) {
    let pty_system = native_pty_system();
    let pair = match pty_system.openpty(size(q.cols, q.rows)) {
        Ok(p) => p,
        Err(e) => {
            tracing::warn!("terminal: openpty failed: {e}");
            return;
        }
    };
    let shell = std::env::var("SHELL").unwrap_or_else(|_| "/bin/bash".into());
    let mut cmd = CommandBuilder::new(&shell);
    cmd.cwd(&q.cwd);
    cmd.env("TERM", "xterm-256color");
    cmd.env("COLORTERM", "truecolor");
    let mut child = match pair.slave.spawn_command(cmd) {
        Ok(c) => c,
        Err(e) => {
            tracing::warn!("terminal: spawn {shell} failed: {e}");
            return;
        }
    };
    // The parent must drop its slave handle so the reader sees EOF when the
    // shell exits.
    drop(pair.slave);
    let mut reader = match pair.master.try_clone_reader() {
        Ok(r) => r,
        Err(e) => {
            tracing::warn!("terminal: clone reader failed: {e}");
            let _ = child.kill();
            return;
        }
    };
    let mut writer = match pair.master.take_writer() {
        Ok(w) => w,
        Err(e) => {
            tracing::warn!("terminal: take writer failed: {e}");
            let _ = child.kill();
            return;
        }
    };
    let master = pair.master;

    let (mut sink, mut stream) = socket.split();
    let (tx, mut rx) = tokio::sync::mpsc::unbounded_channel::<Vec<u8>>();
    std::thread::spawn(move || {
        let mut buf = [0u8; 8192];
        loop {
            match reader.read(&mut buf) {
                Ok(0) | Err(_) => break,
                Ok(n) => {
                    if tx.send(buf[..n].to_vec()).is_err() {
                        break;
                    }
                }
            }
        }
    });

    loop {
        tokio::select! {
            out = rx.recv() => match out {
                Some(bytes) => {
                    if sink.send(Message::Binary(bytes.into())).await.is_err() {
                        break;
                    }
                }
                None => break, // PTY EOF: the shell exited.
            },
            msg = stream.next() => match msg {
                Some(Ok(Message::Binary(b))) => {
                    if writer.write_all(&b).is_err() {
                        break;
                    }
                }
                Some(Ok(Message::Text(t))) => {
                    if let Ok(v) = serde_json::from_str::<serde_json::Value>(t.as_str()) {
                        if v.get("type").and_then(serde_json::Value::as_str) == Some("resize") {
                            let cols = v.get("cols").and_then(serde_json::Value::as_u64).map(|c| c as u16);
                            let rows = v.get("rows").and_then(serde_json::Value::as_u64).map(|r| r as u16);
                            let _ = master.resize(size(cols, rows));
                        }
                    }
                }
                Some(Ok(Message::Ping(p))) => {
                    if sink.send(Message::Pong(p)).await.is_err() {
                        break;
                    }
                }
                Some(Ok(Message::Close(_))) | None | Some(Err(_)) => break,
                _ => {}
            },
        }
    }
    let _ = child.kill();
    let _ = child.wait();
}

#[cfg(test)]
mod tests {
    use super::*;
    use axum::routing::get;
    use axum::Router;
    use futures_util::{SinkExt, StreamExt};
    use tokio_tungstenite::tungstenite::Message as Tm;

    async fn serve() -> String {
        let app = Router::new().route("/api/terminal", get(ws_handler));
        let listener = tokio::net::TcpListener::bind("127.0.0.1:0").await.unwrap();
        let addr = listener.local_addr().unwrap();
        tokio::spawn(async move {
            axum::serve(listener, app).await.unwrap();
        });
        format!("ws://{addr}/api/terminal")
    }

    async fn read_until(rx: &mut (impl StreamExt<Item = Result<Tm, tokio_tungstenite::tungstenite::Error>> + Unpin), needle: &str) -> String {
        let mut acc = String::new();
        let deadline = tokio::time::Instant::now() + std::time::Duration::from_secs(10);
        while tokio::time::Instant::now() < deadline {
            match tokio::time::timeout(std::time::Duration::from_secs(2), rx.next()).await {
                Ok(Some(Ok(Tm::Binary(b)))) => {
                    acc.push_str(&String::from_utf8_lossy(&b));
                    if acc.contains(needle) {
                        return acc;
                    }
                }
                Ok(Some(Ok(_))) => {}
                _ => break,
            }
        }
        acc
    }

    #[tokio::test]
    async fn pty_echoes_input_in_the_requested_cwd_and_resizes() {
        let url = serve().await;
        let dir = std::env::temp_dir().join(format!("crow-term-test-{}", std::process::id()));
        tokio::fs::create_dir_all(&dir).await.unwrap();
        let uri = format!("{url}?cwd={}&cols=100&rows=30", dir.to_str().unwrap());
        let (mut ws, _) = tokio_tungstenite::connect_async(&uri).await.unwrap();
        ws.send(Tm::Binary(b"echo crow-pty-ok && pwd\n".to_vec().into())).await.unwrap();
        let out = read_until(&mut ws, "crow-pty-ok").await;
        assert!(out.contains("crow-pty-ok"), "shell never echoed: {out:?}");
        let out = read_until(&mut ws, dir.to_str().unwrap()).await;
        assert!(out.contains(dir.to_str().unwrap()), "pwd not in {out:?}");
        // Resize is a JSON text frame; the shell keeps working afterwards.
        ws.send(Tm::Text(r#"{"type":"resize","cols":120,"rows":40}"#.into())).await.unwrap();
        ws.send(Tm::Binary(b"echo after-resize\n".to_vec().into())).await.unwrap();
        let out = read_until(&mut ws, "after-resize").await;
        assert!(out.contains("after-resize"));
        ws.close(None).await.unwrap();
        tokio::fs::remove_dir_all(&dir).await.unwrap();
    }
}
