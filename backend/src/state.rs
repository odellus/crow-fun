use std::path::PathBuf;
use std::sync::Arc;

use tokio::sync::Mutex;

use crate::db::Db;
use crate::host::Host;
use crate::settings::Settings;

#[derive(Clone)]
pub struct AppState {
    pub db: Arc<Db>,
    pub host: Host,
    pub settings: Arc<Mutex<Settings>>,
    pub settings_path: PathBuf,
    /// The host's own MCP endpoint, injected into every session's mcpServers.
    pub mcp_url: String,
}
