//! The host's configuration, owned by the backend and persisted as a
//! human-readable `settings.yaml`. The frontend reads and writes it through
//! `/api/settings`; the agent command lives here, not in the browser.

use std::collections::BTreeMap;
use std::path::{Path, PathBuf};

use anyhow::Context;
use serde::{Deserialize, Serialize};

#[derive(Clone, Debug, PartialEq, Serialize, Deserialize)]
pub struct AgentSpec {
    /// argv of the ACP agent to spawn, e.g. ["crow-cli", "acp2"].
    pub command: Vec<String>,
    /// Working directory for the agent. Empty means the host's own cwd.
    #[serde(default)]
    pub cwd: String,
    /// Extra environment variables for the agent.
    #[serde(default)]
    pub env: BTreeMap<String, String>,
}

impl Default for AgentSpec {
    fn default() -> Self {
        Self {
            command: vec!["crow-cli".into(), "acp2".into()],
            cwd: String::new(),
            env: BTreeMap::new(),
        }
    }
}

impl AgentSpec {
    pub fn validate(&self) -> anyhow::Result<()> {
        anyhow::ensure!(
            !self.command.is_empty() && !self.command[0].trim().is_empty(),
            "agent.command must name an executable"
        );
        Ok(())
    }
}

#[derive(Clone, Debug, PartialEq, Serialize, Deserialize)]
pub struct ServerSpec {
    #[serde(default = "default_host")]
    pub host: String,
    #[serde(default = "default_port")]
    pub port: u16,
}

fn default_host() -> String {
    "127.0.0.1".into()
}
fn default_port() -> u16 {
    8787
}

impl Default for ServerSpec {
    fn default() -> Self {
        Self { host: default_host(), port: default_port() }
    }
}

#[derive(Clone, Debug, Default, PartialEq, Serialize, Deserialize)]
pub struct Settings {
    #[serde(default)]
    pub agent: AgentSpec,
    #[serde(default)]
    pub server: ServerSpec,
}

const HEADER: &str = "# crow-fun host settings.\n# agent.command is spawned by the backend; the browser talks to the\n# backend, never to the agent directly. Edit by hand or via the app.\n";

/// Load settings, writing the defaults on first run so the file always exists
/// and is discoverable.
pub fn load(path: &Path) -> anyhow::Result<Settings> {
    if !path.exists() {
        let settings = Settings::default();
        save(path, &settings)?;
        return Ok(settings);
    }
    let text = std::fs::read_to_string(path)
        .with_context(|| format!("reading {}", path.display()))?;
    let settings: Settings = serde_yaml::from_str(&text)
        .with_context(|| format!("parsing {}", path.display()))?;
    settings.agent.validate()?;
    Ok(settings)
}

pub fn save(path: &Path, settings: &Settings) -> anyhow::Result<()> {
    if let Some(parent) = path.parent() {
        std::fs::create_dir_all(parent)?;
    }
    let body = serde_yaml::to_string(settings)?;
    std::fs::write(path, format!("{HEADER}{body}"))
        .with_context(|| format!("writing {}", path.display()))?;
    Ok(())
}

pub fn default_path(data_dir: &Path) -> PathBuf {
    data_dir.join("settings.yaml")
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn roundtrip_yaml() {
        let dir = std::env::temp_dir().join(format!("crow-fun-test-{}", std::process::id()));
        let path = dir.join("settings.yaml");
        let mut settings = Settings::default();
        settings.agent.command = vec!["bun".into(), "dev/stub-agent-stdio.ts".into()];
        settings.agent.env.insert("FOO".into(), "bar".into());
        save(&path, &settings).unwrap();
        let text = std::fs::read_to_string(&path).unwrap();
        assert!(text.contains("crow-cli") || text.contains("bun"));
        let back = load(&path).unwrap();
        assert_eq!(back, settings);
        std::fs::remove_dir_all(&dir).ok();
    }

    #[test]
    fn first_run_writes_defaults() {
        let dir = std::env::temp_dir().join(format!("crow-fun-first-{}", std::process::id()));
        let path = dir.join("settings.yaml");
        let settings = load(&path).unwrap();
        assert_eq!(settings.agent.command, vec!["crow-cli", "acp2"]);
        assert!(path.exists());
        std::fs::remove_dir_all(&dir).ok();
    }
}
