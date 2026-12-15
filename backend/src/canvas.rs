//! The canvas: an MCP server the agent talks to (`POST /mcp`, streamable
//! HTTP, same app and port as everything else), the backend-owned canvas
//! state behind its one tool, and the file serving the iframe reads.
//!
//! `show_canvas {target, title?, mode?}` is the whole tool surface. Mode
//! `html` (the default): target is an http(s) URL (straight into the iframe)
//! or a file path (served back through `GET /canvas/file?path=`). Mode
//! `editor`: target is a source file the frontend opens in CodeMirror with a
//! file explorer beside it, backed by `/api/editor/{list,read,write}`.
//! `terminal`: target is an absolute directory — the cwd of a real PTY shell
//! the USER interacts with via xterm.js (`/api/terminal`). The agent opens
//! it; the agent cannot type into it.
//! `show_html` remains as an alias for mode=html. The SQLite row is the
//! single source of truth — the frontend polls `GET /api/canvas` and closes
//! via `POST /api/canvas/close`; it never decides anything itself.
//!
//! Every route is scoped to a `client` — one browser tab's identity. The
//! tab sends `?client=` on its polls and on its `/acp` websocket; the bridge
//! appends the same client to the MCP URL it injects into that tab's
//! sessions, so an agent's tool call lands on exactly the tab that owns the
//! session. No client param means the shared `default` slot (curl, tests).
//!
//! Deliberately hand-rolled JSON-RPC: initialize / tools/list / tools/call /
//! ping is the entire MCP surface a tool-only server needs, and a crate
//! ceremony would hide the four lines that matter.

use std::sync::Arc;

use axum::extract::{Query, State};
use axum::http::{header, Method, Request, StatusCode};
use axum::middleware::{self, Next};
use axum::response::{IntoResponse, Response};
use axum::routing::{get, post};
use axum::{Json, Router};
use serde::Deserialize;
use serde_json::{json, Value};

use crate::db::Db;

pub fn router(db: Arc<Db>) -> Router {
    Router::new()
        .route("/mcp", post(mcp).get(mcp_no_stream).delete(mcp_no_stream))
        .route("/api/canvas", get(get_canvas))
        .route("/api/canvas/close", post(close_canvas))
        .route("/canvas/file", get(serve_file))
        .route("/api/editor/list", get(editor_list))
        .route("/api/editor/read", get(editor_read))
        .route("/api/editor/write", post(editor_write))
        .layer(middleware::from_fn(cors))
        .with_state(db)
}

/// The page may be served from a different origin than the backend (the dev
/// static server), so the canvas API answers cross-origin reads.
async fn cors(req: Request<axum::body::Body>, next: Next) -> Response {
    if req.method() == Method::OPTIONS {
        return (
            StatusCode::NO_CONTENT,
            [
                (header::ACCESS_CONTROL_ALLOW_ORIGIN, "*"),
                (header::ACCESS_CONTROL_ALLOW_METHODS, "GET, POST, OPTIONS"),
                (header::ACCESS_CONTROL_ALLOW_HEADERS, "content-type"),
            ],
        )
            .into_response();
    }
    let mut resp = next.run(req).await;
    resp.headers_mut().insert(header::ACCESS_CONTROL_ALLOW_ORIGIN, header::HeaderValue::from_static("*"));
    resp
}

const SHOW_CANVAS_TOOL: &str = r#"{
  "name": "show_canvas",
  "description": "Show something in the chat's canvas panel beside the conversation. Mode 'html' (default): render a website or HTML file in an iframe — call after writing an HTML file, or to preview any URL. Mode 'editor': open a source file in a CodeMirror editor with a resizable, collapsible file explorer on the right; the user can browse, edit, and save files. Mode 'terminal': open an interactive terminal for the USER at target (an absolute directory path — the shell's cwd). The agent cannot run commands or send input through this terminal; it is exclusively the user's. Use 'editor' when the user asks to see or edit a file, 'terminal' when they want a shell.",
  "inputSchema": {
    "type": "object",
    "properties": {
      "target": {
        "type": "string",
        "description": "Mode html: an http(s) URL or an absolute path to an HTML file. Mode editor: an absolute path to the source file to open. Mode terminal: an absolute path to the directory the user's shell spawns in. File and directory targets must be absolute."
      },
      "title": {
        "type": "string",
        "description": "Optional short label for the canvas title bar."
      },
      "mode": {
        "type": "string",
        "enum": ["html", "editor", "terminal"],
        "description": "What the canvas shows: 'html' (iframe preview, the default), 'editor' (CodeMirror + file explorer), or 'terminal' (a user-only interactive shell at target)."
      }
    },
    "required": ["target"]
  }
}"#;

fn rpc_error(id: &Value, code: i64, message: impl std::fmt::Display) -> Value {
    json!({"jsonrpc": "2.0", "id": id, "error": {"code": code, "message": message.to_string()}})
}

fn call_tool(db: &Db, id: &Value, req: &Value, client: &str) -> Value {
    let params = req.get("params").cloned().unwrap_or(Value::Null);
    let name = params.get("name").and_then(Value::as_str).unwrap_or("");
    if name != "show_canvas" && name != "show_html" {
        return rpc_error(id, -32602, format!("unknown tool: {name}"));
    }
    let args = params.get("arguments").cloned().unwrap_or_else(|| json!({}));
    let Some(target) = args.get("target").and_then(Value::as_str) else {
        return rpc_error(id, -32602, "show_canvas requires a string 'target'");
    };
    // show_html is the legacy alias: always html mode.
    let mode = if name == "show_html" { "html" } else { args.get("mode").and_then(Value::as_str).unwrap_or("html") };
    if mode != "html" && mode != "editor" && mode != "terminal" {
        return rpc_error(id, -32602, format!("unknown mode: {mode} (expected 'html', 'editor' or 'terminal')"));
    }
    if mode == "terminal" {
        let p = std::path::Path::new(target);
        if !p.is_absolute() || !p.is_dir() {
            return json!({"jsonrpc": "2.0", "id": id, "result": {
                "content": [{"type": "text", "text": format!("mode=terminal takes an absolute path to an existing directory — the cwd the user's shell spawns in (got {target}).")}],
                "isError": true
            }});
        }
    }
    let kind = if mode == "terminal" { "dir" } else if mode == "html" && (target.starts_with("http://") || target.starts_with("https://")) { "url" } else { "file" };
    if kind == "file" && !std::path::Path::new(target).is_absolute() {
        return json!({"jsonrpc": "2.0", "id": id, "result": {
            "content": [{"type": "text", "text": format!("File targets must be absolute paths (got {target}). Prepend the working directory and call show_canvas again.")}],
            "isError": true
        }});
    }
    if kind == "file" && !std::path::Path::new(target).is_file() {
        return json!({"jsonrpc": "2.0", "id": id, "result": {
            "content": [{"type": "text", "text": format!("No file at {target} — write it first, then call show_canvas again.")}],
            "isError": true
        }});
    }
    let title = args.get("title").and_then(Value::as_str).unwrap_or("");
    if let Err(e) = db.canvas_set(client, target, title, kind, mode) {
        return rpc_error(id, -32000, e);
    }
    tracing::info!("canvas shows {target} ({kind}, {mode})");
    let shown = if mode == "editor" {
        format!("The canvas now shows {target} in the editor, with a file explorer beside it.")
    } else if mode == "terminal" {
        format!("The canvas now shows a terminal at {target}. It is the user's shell — you cannot send input to it.")
    } else {
        format!("The canvas now shows {target}. It is rendered in the chat beside this conversation.")
    };
    json!({"jsonrpc": "2.0", "id": id, "result": {
        "content": [{"type": "text", "text": shown}],
        "isError": false
    }})
}

/// One JSON-RPC request → its response, or `None` for a notification.
fn dispatch(db: &Db, req: &Value, client: &str) -> Option<Value> {
    let method = req.get("method").and_then(Value::as_str)?;
    let id = req.get("id")?;
    let result = match method {
        "initialize" => json!({
            "protocolVersion": req.get("params")
                .and_then(|p| p.get("protocolVersion"))
                .and_then(Value::as_str)
                .unwrap_or("2025-06-18"),
            "capabilities": {"tools": {}},
            "serverInfo": {"name": "crow-fun", "version": env!("CARGO_PKG_VERSION")},
        }),
        "ping" => json!({}),
        "tools/list" => json!({"tools": [serde_json::from_str::<Value>(SHOW_CANVAS_TOOL).unwrap()]}),
        "tools/call" => return Some(call_tool(db, id, req, client)),
        _ => return Some(rpc_error(id, -32601, format!("method not found: {method}"))),
    };
    Some(json!({"jsonrpc": "2.0", "id": id, "result": result}))
}

async fn mcp(State(db): State<Arc<Db>>, Query(q): Query<ClientQuery>, Json(req): Json<Value>) -> Response {
    let client = client_of(&q);
    if let Some(batch) = req.as_array() {
        let responses: Vec<Value> = batch.iter().filter_map(|r| dispatch(&db, r, client)).collect();
        return if responses.is_empty() {
            StatusCode::ACCEPTED.into_response()
        } else {
            Json(Value::Array(responses)).into_response()
        };
    }
    match dispatch(&db, &req, client) {
        Some(resp) => Json(resp).into_response(),
        None => StatusCode::ACCEPTED.into_response(),
    }
}

/// No server-initiated SSE stream: the spec's answer for that is 405, and
/// the client falls back to request/response on POST.
async fn mcp_no_stream() -> Response {
    StatusCode::METHOD_NOT_ALLOWED.into_response()
}

type ApiError = (StatusCode, Json<Value>);

fn api_error(status: StatusCode, message: impl std::fmt::Display) -> ApiError {
    (status, Json(json!({ "error": message.to_string() })))
}

async fn get_canvas(State(db): State<Arc<Db>>, Query(q): Query<ClientQuery>) -> Result<Json<Value>, ApiError> {
    db.canvas_get(client_of(&q)).map(Json).map_err(|e| api_error(StatusCode::INTERNAL_SERVER_ERROR, e))
}

async fn close_canvas(State(db): State<Arc<Db>>, Query(q): Query<ClientQuery>) -> Result<Json<Value>, ApiError> {
    let client = client_of(&q);
    db.canvas_close(client).map_err(|e| api_error(StatusCode::INTERNAL_SERVER_ERROR, e))?;
    db.canvas_get(client).map(Json).map_err(|e| api_error(StatusCode::INTERNAL_SERVER_ERROR, e))
}

#[derive(Deserialize)]
pub(crate) struct ClientQuery {
    pub(crate) client: Option<String>,
}

/// Tabs identify themselves; anything that doesn't is the shared default
/// slot (curl, older clients, tests).
pub(crate) fn client_of(q: &ClientQuery) -> &str {
    q.client.as_deref().filter(|s| !s.is_empty()).unwrap_or("default")
}

#[derive(Deserialize)]
struct FileQuery {
    path: String,
}

/// The file the agent named, served back for the iframe. MIME by extension,
/// HTML the default; a missing file is a plain 404.
async fn serve_file(Query(q): Query<FileQuery>) -> Response {
    let path = std::path::Path::new(&q.path);
    let Ok(bytes) = tokio::fs::read(path).await else {
        return (StatusCode::NOT_FOUND, "no such file").into_response();
    };
    let mime = mime_guess::from_path(path).first_or(mime_guess::mime::TEXT_HTML);
    (
        StatusCode::OK,
        [(header::CONTENT_TYPE, mime.as_ref().to_string())],
        bytes,
    )
        .into_response()
}

/// Directory listing for the explorer: dirs first, then names, dotfiles
/// included (this is a dev tool on the user's own machine).
async fn editor_list(Query(q): Query<FileQuery>) -> Result<Json<Value>, ApiError> {
    let path = std::path::Path::new(&q.path);
    let mut rd = tokio::fs::read_dir(path).await.map_err(|e| {
        api_error(if e.kind() == std::io::ErrorKind::NotFound { StatusCode::NOT_FOUND } else { StatusCode::BAD_REQUEST }, format!("{}: {e}", q.path))
    })?;
    let mut entries: Vec<Value> = Vec::new();
    while let Some(ent) = rd.next_entry().await.map_err(|e| api_error(StatusCode::INTERNAL_SERVER_ERROR, e))? {
        let Ok(ft) = ent.file_type().await else { continue };
        let name = ent.file_name().to_string_lossy().into_owned();
        let full = ent.path().to_string_lossy().into_owned();
        let size = ent.metadata().await.map(|m| m.len()).unwrap_or(0);
        entries.push(json!({"name": name, "path": full, "dir": ft.is_dir(), "size": size}));
    }
    entries.sort_by(|a, b| {
        let (da, db_) = (a["dir"].as_bool().unwrap_or(false), b["dir"].as_bool().unwrap_or(false));
        db_.cmp(&da).then_with(|| a["name"].as_str().unwrap_or("").cmp(b["name"].as_str().unwrap_or("")))
    });
    Ok(Json(json!({"path": q.path, "entries": entries})))
}

/// File content for CodeMirror. UTF-8 only, 2 MiB cap — the editor is for
/// source, not disk images.
async fn editor_read(Query(q): Query<FileQuery>) -> Result<Json<Value>, ApiError> {
    let bytes = tokio::fs::read(&q.path).await.map_err(|e| {
        api_error(if e.kind() == std::io::ErrorKind::NotFound { StatusCode::NOT_FOUND } else { StatusCode::BAD_REQUEST }, format!("{}: {e}", q.path))
    })?;
    if bytes.len() > 2 * 1024 * 1024 {
        return Err(api_error(StatusCode::PAYLOAD_TOO_LARGE, "file exceeds the 2 MiB editor limit"));
    }
    let content = String::from_utf8(bytes)
        .map_err(|_| api_error(StatusCode::UNSUPPORTED_MEDIA_TYPE, "not a UTF-8 text file"))?;
    Ok(Json(json!({"path": q.path, "content": content})))
}

#[derive(Deserialize)]
struct WriteBody {
    path: String,
    content: String,
}

/// Save from the editor. Same posture as serve_file: the agent and the user
/// already name arbitrary paths; this writes them.
async fn editor_write(Json(body): Json<WriteBody>) -> Result<Json<Value>, ApiError> {
    if body.path.is_empty() {
        return Err(api_error(StatusCode::BAD_REQUEST, "empty path"));
    }
    tokio::fs::write(&body.path, body.content.as_bytes()).await
        .map_err(|e| api_error(StatusCode::BAD_REQUEST, format!("{}: {e}", body.path)))?;
    Ok(Json(json!({"ok": true, "size": body.content.len()})))
}

#[cfg(test)]
mod tests {
    use super::*;
    use axum::body::Body;
    use axum::http::Request;
    use http_body_util::BodyExt;
    use tower::ServiceExt;

    fn app() -> Router {
        router(Arc::new(Db::in_memory().unwrap()))
    }

    async fn send(app: &Router, req: Request<Body>) -> (StatusCode, Value) {
        let resp = app.clone().oneshot(req).await.unwrap();
        let status = resp.status();
        let bytes = resp.into_body().collect().await.unwrap().to_bytes();
        let body = serde_json::from_slice(&bytes).unwrap_or(Value::Null);
        (status, body)
    }

    fn rpc(id: u64, method: &str, params: Value) -> Request<Body> {
        Request::post("/mcp")
            .header("content-type", "application/json")
            .body(Body::from(json!({"jsonrpc": "2.0", "id": id, "method": method, "params": params}).to_string()))
            .unwrap()
    }

    #[tokio::test]
    async fn mcp_initialize_lists_and_calls() {
        let app = app();
        let (status, body) = send(&app, rpc(1, "initialize", json!({"protocolVersion": "2025-06-18"}))).await;
        assert_eq!(status, StatusCode::OK);
        assert_eq!(body["result"]["serverInfo"]["name"], "crow-fun");

        let (_, body) = send(&app, rpc(2, "tools/list", json!({}))).await;
        let tools = body["result"]["tools"].as_array().unwrap();
        assert_eq!(tools[0]["name"], "show_canvas");
        let modes = tools[0]["inputSchema"]["properties"]["mode"]["enum"].as_array().unwrap();
        assert_eq!(modes, &["html", "editor", "terminal"]);

        let (_, body) = send(&app, rpc(3, "tools/call", json!({
            "name": "show_html", "arguments": {"target": "https://example.com", "title": "Example"}
        }))).await;
        assert_eq!(body["result"]["isError"], false);

        let resp = app.clone().oneshot(Request::get("/api/canvas").body(Body::empty()).unwrap()).await.unwrap();
        assert_eq!(resp.headers()["access-control-allow-origin"], "*", "cross-origin dev reads need CORS");
        let bytes = resp.into_body().collect().await.unwrap().to_bytes();
        let canvas: Value = serde_json::from_slice(&bytes).unwrap();
        assert_eq!(canvas["open"], true);
        assert_eq!(canvas["kind"], "url");
        assert_eq!(canvas["mode"], "html");
        assert_eq!(canvas["target"], "https://example.com");
        assert_eq!(canvas["title"], "Example");
    }

    #[tokio::test]
    async fn show_html_alias_still_works_and_unknown_mode_rejected() {
        let app = app();
        let (_, body) = send(&app, rpc(1, "tools/call", json!({
            "name": "show_html", "arguments": {"target": "https://example.com"}
        }))).await;
        assert_eq!(body["result"]["isError"], false);
        let (_, body) = send(&app, rpc(2, "tools/call", json!({
            "name": "show_canvas", "arguments": {"target": "https://example.com", "mode": "spreadsheet"}
        }))).await;
        assert!(body["error"]["message"].as_str().unwrap().contains("unknown mode"));
    }

    #[tokio::test]
    async fn editor_mode_requires_a_real_file_and_persists_mode() {
        let app = app();
        let dir = std::env::temp_dir().join(format!("crow-canvas-editor-test-{}", std::process::id()));
        tokio::fs::create_dir_all(&dir).await.unwrap();
        let file = dir.join("code.rs");
        tokio::fs::write(&file, "fn main() {}\n").await.unwrap();

        let (_, body) = send(&app, rpc(1, "tools/call", json!({
            "name": "show_canvas", "arguments": {"target": file.to_str().unwrap(), "mode": "editor"}
        }))).await;
        assert_eq!(body["result"]["isError"], false);
        let (_, canvas) = send(&app, Request::get("/api/canvas").body(Body::empty()).unwrap()).await;
        assert_eq!(canvas["mode"], "editor");
        assert_eq!(canvas["kind"], "file");

        let (_, body) = send(&app, rpc(2, "tools/call", json!({
            "name": "show_canvas", "arguments": {"target": dir.join("nope.rs").to_str().unwrap(), "mode": "editor"}
        }))).await;
        assert_eq!(body["result"]["isError"], true);
        tokio::fs::remove_dir_all(&dir).await.unwrap();
    }

    #[tokio::test]
    async fn terminal_mode_requires_an_absolute_directory() {
        let app = app();
        let dir = std::env::temp_dir().join(format!("crow-canvas-term-test-{}", std::process::id()));
        tokio::fs::create_dir_all(&dir).await.unwrap();
        let (_, body) = send(&app, rpc(1, "tools/call", json!({
            "name": "show_canvas", "arguments": {"target": dir.to_str().unwrap(), "mode": "terminal"}
        }))).await;
        assert_eq!(body["result"]["isError"], false);
        let (_, canvas) = send(&app, Request::get("/api/canvas").body(Body::empty()).unwrap()).await;
        assert_eq!(canvas["mode"], "terminal");
        assert_eq!(canvas["kind"], "dir");
        // Relative paths and files are both refused.
        for bad in ["relative/dir", dir.join("nope").to_str().unwrap()] {
            let (_, body) = send(&app, rpc(2, "tools/call", json!({
                "name": "show_canvas", "arguments": {"target": bad, "mode": "terminal"}
            }))).await;
            assert_eq!(body["result"]["isError"], true, "accepted {bad}");
        }
        tokio::fs::remove_dir_all(&dir).await.unwrap();
    }

    #[tokio::test]
    async fn file_targets_must_be_absolute() {
        let app = app();
        for mode in ["editor", "html"] {
            let (_, body) = send(&app, rpc(1, "tools/call", json!({
                "name": "show_canvas", "arguments": {"target": "Cargo.toml", "mode": mode}
            }))).await;
            assert_eq!(body["result"]["isError"], true);
            assert!(body["result"]["content"][0]["text"].as_str().unwrap().contains("absolute"));
        }
        let (_, body) = send(&app, rpc(2, "tools/call", json!({
            "name": "show_canvas", "arguments": {"target": "https://example.com"}
        }))).await;
        assert_eq!(body["result"]["isError"], false);
    }

    #[tokio::test]
    async fn canvas_rows_are_per_client_not_global() {
        let app = app();
        let call = |id: u64, client: &str| {
            let uri = format!("/mcp?client={client}");
            Request::post(uri)
                .header("content-type", "application/json")
                .body(Body::from(json!({"jsonrpc": "2.0", "id": id, "method": "tools/call", "params": {
                    "name": "show_canvas", "arguments": {"target": "https://example.com", "title": client}
                }}).to_string()))
                .unwrap()
        };
        let (_, body) = send(&app, call(1, "tab-a")).await;
        assert_eq!(body["result"]["isError"], false);
        let (_, a) = send(&app, Request::get("/api/canvas?client=tab-a").body(Body::empty()).unwrap()).await;
        let (_, b) = send(&app, Request::get("/api/canvas?client=tab-b").body(Body::empty()).unwrap()).await;
        assert_eq!(a["open"], true);
        assert_eq!(a["title"], "tab-a");
        assert_eq!(b["open"], false, "another tab must not see tab-a's canvas");
        // Closing tab-a's canvas leaves tab-b untouched (and vice versa).
        let (_, _) = send(&app, Request::post("/api/canvas/close?client=tab-a").body(Body::empty()).unwrap()).await;
        let (_, a) = send(&app, Request::get("/api/canvas?client=tab-a").body(Body::empty()).unwrap()).await;
        assert_eq!(a["open"], false);
    }

    #[tokio::test]
    async fn editor_list_read_write_round_trip() {
        let app = app();
        let dir = std::env::temp_dir().join(format!("crow-editor-test-{}", std::process::id()));
        tokio::fs::create_dir_all(dir.join("sub")).await.unwrap();
        tokio::fs::write(dir.join("b.txt"), "bee").await.unwrap();
        tokio::fs::write(dir.join("a.txt"), "ay").await.unwrap();

        let list_uri = format!("/api/editor/list?path={}", dir.to_str().unwrap());
        let (_, body) = send(&app, Request::get(&list_uri).body(Body::empty()).unwrap()).await;
        let entries = body["entries"].as_array().unwrap();
        assert_eq!(entries[0]["name"], "sub");
        assert_eq!(entries[0]["dir"], true);
        assert_eq!(entries[1]["name"], "a.txt");
        assert_eq!(entries[2]["name"], "b.txt");

        let read_uri = format!("/api/editor/read?path={}", dir.join("a.txt").to_str().unwrap());
        let (_, body) = send(&app, Request::get(&read_uri).body(Body::empty()).unwrap()).await;
        assert_eq!(body["content"], "ay");

        let req = Request::post("/api/editor/write")
            .header("content-type", "application/json")
            .body(Body::from(json!({"path": dir.join("a.txt").to_str().unwrap(), "content": "changed"}).to_string()))
            .unwrap();
        let (_, body) = send(&app, req).await;
        assert_eq!(body["ok"], true);
        assert_eq!(tokio::fs::read_to_string(dir.join("a.txt")).await.unwrap(), "changed");

        let (_, body) = send(&app, Request::get("/api/editor/read?path=/nonexistent/nope.txt").body(Body::empty()).unwrap()).await;
        assert_eq!(body["error"].as_str().is_some(), true);
        let resp = app.clone().oneshot(Request::get("/api/editor/list?path=/nonexistent").body(Body::empty()).unwrap()).await.unwrap();
        assert_eq!(resp.status(), StatusCode::NOT_FOUND);
        tokio::fs::remove_dir_all(&dir).await.unwrap();
    }

    #[tokio::test]
    async fn initialized_notification_is_accepted_without_a_body() {
        let app = app();
        let req = Request::post("/mcp")
            .header("content-type", "application/json")
            .body(Body::from(json!({"jsonrpc": "2.0", "method": "notifications/initialized"}).to_string()))
            .unwrap();
        let resp = app.oneshot(req).await.unwrap();
        assert_eq!(resp.status(), StatusCode::ACCEPTED);
    }

    #[tokio::test]
    async fn file_target_must_exist_and_round_trips_through_close() {
        let dir = std::env::temp_dir().join(format!("crow-canvas-test-{}", std::process::id()));
        std::fs::create_dir_all(&dir).unwrap();
        let file = dir.join("page.html");
        std::fs::write(&file, "<h1>hi</h1>").unwrap();

        let app = app();
        let (_, body) = send(&app, rpc(1, "tools/call", json!({
            "name": "show_html", "arguments": {"target": file.to_str().unwrap()}
        }))).await;
        assert_eq!(body["result"]["isError"], false);
        let (_, canvas) = send(&app, Request::get("/api/canvas").body(Body::empty()).unwrap()).await;
        assert_eq!(canvas["kind"], "file");

        // The iframe's read path: bytes and MIME.
        let resp = app.clone().oneshot(
            Request::get(format!("/canvas/file?path={}", file.to_str().unwrap())).body(Body::empty()).unwrap(),
        ).await.unwrap();
        assert_eq!(resp.status(), StatusCode::OK);
        assert_eq!(resp.headers()["content-type"], "text/html");
        let bytes = resp.into_body().collect().await.unwrap().to_bytes();
        assert_eq!(&bytes[..], b"<h1>hi</h1>");

        // Missing file: the tool says so, and the serving path 404s.
        let (_, body) = send(&app, rpc(2, "tools/call", json!({
            "name": "show_html", "arguments": {"target": dir.join("nope.html").to_str().unwrap()}
        }))).await;
        assert_eq!(body["result"]["isError"], true);
        let resp = app.clone().oneshot(
            Request::get(format!("/canvas/file?path={}", dir.join("nope.html").to_str().unwrap())).body(Body::empty()).unwrap(),
        ).await.unwrap();
        assert_eq!(resp.status(), StatusCode::NOT_FOUND);

        // Close is backend state, not a frontend flag.
        let (_, canvas) = send(&app, Request::post("/api/canvas/close").body(Body::empty()).unwrap()).await;
        assert_eq!(canvas["open"], false);
        let (_, canvas) = send(&app, Request::get("/api/canvas").body(Body::empty()).unwrap()).await;
        assert_eq!(canvas["open"], false);

        std::fs::remove_dir_all(&dir).ok();
    }

    #[tokio::test]
    async fn unknown_method_and_tool_are_json_rpc_errors() {
        let app = app();
        let (_, body) = send(&app, rpc(1, "resources/list", json!({}))).await;
        assert_eq!(body["error"]["code"], -32601);
        let (_, body) = send(&app, rpc(2, "tools/call", json!({"name": "nope"}))).await;
        assert_eq!(body["error"]["code"], -32602);
    }
}
