//! The canvas: an MCP server the agent talks to (`POST /mcp`, streamable
//! HTTP, same app and port as everything else), the backend-owned canvas
//! state behind its one tool, and the file serving the iframe reads.
//!
//! `show_html {target, title?}` is the whole tool surface: target is an
//! http(s) URL (goes straight into the iframe) or a file path (served back
//! through `GET /canvas/file?path=`). The SQLite row is the single source of
//! truth — the frontend polls `GET /api/canvas` and closes via
//! `POST /api/canvas/close`; it never decides anything itself.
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

const SHOW_HTML_TOOL: &str = r#"{
  "name": "show_html",
  "description": "Show a website or HTML file in the chat's canvas panel. Call this after writing an HTML file, or to preview any URL. The user sees it rendered in an iframe beside the conversation.",
  "inputSchema": {
    "type": "object",
    "properties": {
      "target": {
        "type": "string",
        "description": "An http(s) URL, or a path to an HTML file (absolute, or relative to the working directory)."
      },
      "title": {
        "type": "string",
        "description": "Optional short label for the canvas title bar."
      }
    },
    "required": ["target"]
  }
}"#;

fn rpc_error(id: &Value, code: i64, message: impl std::fmt::Display) -> Value {
    json!({"jsonrpc": "2.0", "id": id, "error": {"code": code, "message": message.to_string()}})
}

fn call_tool(db: &Db, id: &Value, req: &Value) -> Value {
    let params = req.get("params").cloned().unwrap_or(Value::Null);
    let name = params.get("name").and_then(Value::as_str).unwrap_or("");
    if name != "show_html" {
        return rpc_error(id, -32602, format!("unknown tool: {name}"));
    }
    let args = params.get("arguments").cloned().unwrap_or_else(|| json!({}));
    let Some(target) = args.get("target").and_then(Value::as_str) else {
        return rpc_error(id, -32602, "show_html requires a string 'target'");
    };
    let kind = if target.starts_with("http://") || target.starts_with("https://") { "url" } else { "file" };
    if kind == "file" && !std::path::Path::new(target).is_file() {
        return json!({"jsonrpc": "2.0", "id": id, "result": {
            "content": [{"type": "text", "text": format!("No file at {target} — write it first, then call show_html again.")}],
            "isError": true
        }});
    }
    let title = args.get("title").and_then(Value::as_str).unwrap_or("");
    if let Err(e) = db.canvas_set(target, title, kind) {
        return rpc_error(id, -32000, e);
    }
    tracing::info!("canvas shows {target} ({kind})");
    json!({"jsonrpc": "2.0", "id": id, "result": {
        "content": [{"type": "text", "text": format!("The canvas now shows {target}. It is rendered in the chat beside this conversation.")}],
        "isError": false
    }})
}

/// One JSON-RPC request → its response, or `None` for a notification.
fn dispatch(db: &Db, req: &Value) -> Option<Value> {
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
        "tools/list" => json!({"tools": [serde_json::from_str::<Value>(SHOW_HTML_TOOL).unwrap()]}),
        "tools/call" => return Some(call_tool(db, id, req)),
        _ => return Some(rpc_error(id, -32601, format!("method not found: {method}"))),
    };
    Some(json!({"jsonrpc": "2.0", "id": id, "result": result}))
}

async fn mcp(State(db): State<Arc<Db>>, Json(req): Json<Value>) -> Response {
    if let Some(batch) = req.as_array() {
        let responses: Vec<Value> = batch.iter().filter_map(|r| dispatch(&db, r)).collect();
        return if responses.is_empty() {
            StatusCode::ACCEPTED.into_response()
        } else {
            Json(Value::Array(responses)).into_response()
        };
    }
    match dispatch(&db, &req) {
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

async fn get_canvas(State(db): State<Arc<Db>>) -> Result<Json<Value>, ApiError> {
    db.canvas_get().map(Json).map_err(|e| api_error(StatusCode::INTERNAL_SERVER_ERROR, e))
}

async fn close_canvas(State(db): State<Arc<Db>>) -> Result<Json<Value>, ApiError> {
    db.canvas_close().map_err(|e| api_error(StatusCode::INTERNAL_SERVER_ERROR, e))?;
    db.canvas_get().map(Json).map_err(|e| api_error(StatusCode::INTERNAL_SERVER_ERROR, e))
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
        assert_eq!(tools[0]["name"], "show_html");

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
        assert_eq!(canvas["target"], "https://example.com");
        assert_eq!(canvas["title"], "Example");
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
