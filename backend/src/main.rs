//! crow-fun host: spawns the ACP agent named in settings.yaml, bridges its
//! stdio JSON-RPC to the browser at /acp, owns the chat state in SQLite, and
//! serves the embedded frontend. The browser never configures an endpoint.

mod assets;
mod bridge;
mod canvas;
mod db;
mod host;
mod negotiate;
mod settings;
mod state;
mod terminal;

use std::path::PathBuf;
use std::sync::Arc;

use axum::extract::{Path, Query, State};
use axum::http::StatusCode;
use axum::response::{IntoResponse, Response};
use axum::routing::get;
use axum::{Json, Router};
use clap::Parser;
use serde::Deserialize;
use serde_json::json;
use tokio::sync::Mutex;

use state::AppState;

#[derive(Parser, Debug)]
#[command(name = "crow-fun", about = "Rust host for the crow chat")]
struct Args {
    /// Bind address (overrides settings.yaml server.host)
    #[arg(long)]
    host: Option<String>,
    /// Port (overrides settings.yaml server.port)
    #[arg(long)]
    port: Option<u16>,
    /// Directory for settings.yaml and chat.db (default ~/.crow-fun)
    #[arg(long)]
    data_dir: Option<PathBuf>,
    /// Settings file (default <data-dir>/settings.yaml)
    #[arg(long)]
    settings: Option<PathBuf>,
}

fn default_data_dir() -> PathBuf {
    let home = std::env::var("HOME").unwrap_or_else(|_| ".".into());
    PathBuf::from(home).join(".crow-fun")
}

type ApiError = (StatusCode, Json<serde_json::Value>);

fn api_error(status: StatusCode, message: impl std::fmt::Display) -> ApiError {
    (status, Json(json!({ "error": message.to_string() })))
}

async fn get_settings(State(state): State<AppState>) -> Json<settings::Settings> {
    Json(state.settings.lock().await.clone())
}

async fn put_settings(
    State(state): State<AppState>,
    Json(next): Json<settings::Settings>,
) -> Result<Json<settings::Settings>, Response> {
    next.agent.validate().map_err(|e| {
        api_error(StatusCode::BAD_REQUEST, e).into_response()
    })?;
    settings::save(&state.settings_path, &next).map_err(|e| {
        api_error(StatusCode::INTERNAL_SERVER_ERROR, e).into_response()
    })?;
    let mut current = state.settings.lock().await;
    if current.agent != next.agent {
        let _ = state.host.control.send(host::Control::Restart(next.agent.clone())).await;
    }
    *current = next.clone();
    Ok(Json(next))
}

async fn get_status(State(state): State<AppState>) -> Json<host::Status> {
    Json(state.host.status.borrow().clone())
}

async fn list_sessions(State(state): State<AppState>) -> Result<Json<serde_json::Value>, ApiError> {
    state.db.sessions().map(Json).map_err(|e| api_error(StatusCode::INTERNAL_SERVER_ERROR, e))
}

async fn get_messages(
    State(state): State<AppState>,
    Path(id): Path<String>,
) -> Result<Json<serde_json::Value>, ApiError> {
    state.db.messages(&id).map(Json).map_err(|e| api_error(StatusCode::INTERNAL_SERVER_ERROR, e))
}

#[derive(Deserialize)]
struct EventsQuery {
    #[serde(default = "default_limit")]
    limit: u32,
}
fn default_limit() -> u32 {
    200
}

async fn get_events(
    State(state): State<AppState>,
    Path(id): Path<String>,
    Query(q): Query<EventsQuery>,
) -> Result<Json<serde_json::Value>, ApiError> {
    state.db.events(&id, q.limit.min(1000)).map(Json).map_err(|e| api_error(StatusCode::INTERNAL_SERVER_ERROR, e))
}

/// Bind the configured port, or the next free one above it. A taken port
/// means another instance is already serving its own agent — the answer is a
/// NEW instance on a new port, never a silent exit (or worse, a client
/// pointed at the old agent). Every instance owns its agent; the log says
/// which port actually won so the URL is never a guess.
async fn bind_with_fallback(host: &str, port: u16) -> anyhow::Result<tokio::net::TcpListener> {
    const TRIES: u16 = 100;
    for offset in 0..TRIES {
        let Some(candidate) = port.checked_add(offset) else { break };
        let addr = format!("{host}:{candidate}");
        match tokio::net::TcpListener::bind(&addr).await {
            Ok(listener) => {
                if offset > 0 {
                    tracing::warn!("port {port} is taken — another instance owns it; listening on {candidate} instead");
                }
                return Ok(listener);
            }
            Err(e) if e.kind() == std::io::ErrorKind::AddrInUse => continue,
            Err(e) => return Err(e.into()),
        }
    }
    anyhow::bail!("no free port in {port}..={port}+{TRIES} on {host}")
}

#[tokio::main]
async fn main() -> anyhow::Result<()> {
    tracing_subscriber::fmt()
        .with_env_filter(
            tracing_subscriber::EnvFilter::try_from_default_env()
                .unwrap_or_else(|_| "info".into()),
        )
        .init();

    let args = Args::parse();
    let data_dir = args.data_dir.unwrap_or_else(default_data_dir);
    let settings_path = args.settings.unwrap_or_else(|| settings::default_path(&data_dir));
    let mut config = settings::load(&settings_path)?;
    if let Some(host) = args.host {
        config.server.host = host;
    }
    if let Some(port) = args.port {
        config.server.port = port;
    }

    // Bind first: the actual port (fallback may move it) is what the agent's
    // MCP config must point at.
    let listener = bind_with_fallback(&config.server.host, config.server.port).await?;
    let addr = listener.local_addr()?;
    let mcp_url = format!("http://127.0.0.1:{}/mcp", addr.port());

    let db = Arc::new(db::Db::open(&data_dir.join("chat.db"))?);
    let host = host::start(config.agent.clone(), db.clone());
    let state = AppState {
        db: db.clone(),
        host: host.clone(),
        settings: Arc::new(Mutex::new(config.clone())),
        settings_path,
        mcp_url,
    };

    let app = Router::new()
        .route("/acp", get(bridge::ws_handler))
        .route("/api/terminal", get(terminal::ws_handler))
        .route("/api/settings", get(get_settings).put(put_settings))
        .route("/api/status", get(get_status))
        .route("/api/sessions", get(list_sessions))
        .route("/api/sessions/{id}/messages", get(get_messages))
        .route("/api/sessions/{id}/events", get(get_events))
        .with_state(state)
        .merge(canvas::router(db))
        .fallback(assets::serve);

    tracing::info!("crow-fun listening on http://{addr}");
    axum::serve(listener, app)
        .with_graceful_shutdown(async {
            tokio::signal::ctrl_c().await.ok();
            tracing::info!("shutting down");
        })
        .await?;
    let _ = host.control.send(host::Control::Stop).await;
    Ok(())
}


#[cfg(test)]
mod tests {
    use super::*;

    #[tokio::test]
    async fn binds_the_configured_port_when_free() {
        let probe = tokio::net::TcpListener::bind("127.0.0.1:0").await.unwrap();
        let port = probe.local_addr().unwrap().port();
        drop(probe);
        let listener = bind_with_fallback("127.0.0.1", port).await.unwrap();
        assert_eq!(listener.local_addr().unwrap().port(), port);
    }

    #[tokio::test]
    async fn a_taken_port_falls_back_upward_to_a_free_one() {
        let held = tokio::net::TcpListener::bind("127.0.0.1:0").await.unwrap();
        let taken = held.local_addr().unwrap().port();
        let listener = bind_with_fallback("127.0.0.1", taken).await.unwrap();
        let got = listener.local_addr().unwrap().port();
        assert_ne!(got, taken, "bound the port another instance owns");
        assert!(got > taken, "fallback must search upward, not wrap");
    }
}
