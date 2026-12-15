//! SQLite state ownership. Every JSON-RPC frame that crosses the bridge is
//! tapped here: `events` is the full transcript log, `sessions` and `messages`
//! are the materialized chat state the frontend services read.

use std::collections::HashMap;
use std::path::Path;
use std::sync::Mutex;

use anyhow::Context;
use rusqlite::Connection;
use serde_json::{json, Value};

// Thomas Wood WUZ HERE

pub struct Db {
    conn: Mutex<Connection>,
    /// In-flight client requests, so agent responses can be matched to the
    /// method that produced them.
    pending: Mutex<HashMap<String, Pending>>,
}

#[derive(Clone, Debug)]
struct Pending {
    method: String,
    params: Value,
}

const SCHEMA: &str = r#"
CREATE TABLE IF NOT EXISTS sessions(
  session_id TEXT PRIMARY KEY,
  cwd        TEXT NOT NULL DEFAULT '',
  title      TEXT,
  model      TEXT,
  usage      TEXT,
  created_at TEXT NOT NULL DEFAULT (datetime('now')),
  updated_at TEXT NOT NULL DEFAULT (datetime('now'))
);
CREATE TABLE IF NOT EXISTS messages(
  id         INTEGER PRIMARY KEY AUTOINCREMENT,
  session_id TEXT NOT NULL,
  role       TEXT NOT NULL,
  content    TEXT NOT NULL DEFAULT '',
  parts      TEXT NOT NULL DEFAULT '[]',
  status     TEXT NOT NULL DEFAULT 'streaming',
  created_at TEXT NOT NULL DEFAULT (datetime('now')),
  updated_at TEXT NOT NULL DEFAULT (datetime('now'))
);
CREATE INDEX IF NOT EXISTS messages_session ON messages(session_id, id);
CREATE TABLE IF NOT EXISTS events(
  id         INTEGER PRIMARY KEY AUTOINCREMENT,
  session_id TEXT,
  direction  TEXT NOT NULL,
  method     TEXT,
  data       TEXT NOT NULL,
  ts         TEXT NOT NULL DEFAULT (datetime('now'))
);
CREATE INDEX IF NOT EXISTS events_session ON events(session_id, id);
CREATE TABLE IF NOT EXISTS canvas(
  client     TEXT PRIMARY KEY,
  target     TEXT NOT NULL,
  title      TEXT NOT NULL DEFAULT '',
  kind       TEXT NOT NULL DEFAULT 'url',
  mode       TEXT NOT NULL DEFAULT 'html',
  open       INTEGER NOT NULL DEFAULT 1,
  updated_at TEXT NOT NULL DEFAULT (datetime('now'))
);
"#;

/// CREATE TABLE IF NOT EXISTS leaves pre-existing tables untouched. The
/// canvas went from one global row (id=1) to one row per browser tab
/// (client key) — every tab and every backend instance sharing this DB used
/// to fan out into one canvas. Canvas state is ephemeral UI state, so the
/// old table is dropped, not migrated.
fn migrate(conn: &Connection) -> anyhow::Result<()> {
    let has_client: bool = conn
        .prepare("SELECT 1 FROM pragma_table_info('canvas') WHERE name = 'client'")?
        .exists([])?;
    if !has_client {
        conn.execute_batch(
            "DROP TABLE IF EXISTS canvas;
             CREATE TABLE canvas(
               client     TEXT PRIMARY KEY,
               target     TEXT NOT NULL,
               title      TEXT NOT NULL DEFAULT '',
               kind       TEXT NOT NULL DEFAULT 'url',
               mode       TEXT NOT NULL DEFAULT 'html',
               open       INTEGER NOT NULL DEFAULT 1,
               updated_at TEXT NOT NULL DEFAULT (datetime('now'))
             );",
        )?;
    }
    Ok(())
}

impl Db {
    pub fn open(path: &Path) -> anyhow::Result<Self> {
        if let Some(parent) = path.parent() {
            std::fs::create_dir_all(parent)?;
        }
        let conn = Connection::open(path)
            .with_context(|| format!("opening {}", path.display()))?;
        conn.execute_batch(SCHEMA)?;
        migrate(&conn)?;
        Ok(Self { conn: Mutex::new(conn), pending: Mutex::new(HashMap::new()) })
    }

    #[cfg(test)]
    pub fn in_memory() -> anyhow::Result<Self> {
        let conn = Connection::open_in_memory()?;
        conn.execute_batch(SCHEMA)?;
        migrate(&conn)?;
        Ok(Self { conn: Mutex::new(conn), pending: Mutex::new(HashMap::new()) })
    }

    fn log_event(conn: &Connection, session_id: Option<&str>, direction: &str, method: Option<&str>, frame: &Value) -> rusqlite::Result<()> {
        conn.execute(
            "INSERT INTO events(session_id, direction, method, data) VALUES(?1, ?2, ?3, ?4)",
            rusqlite::params![session_id, direction, method, frame.to_string()],
        )?;
        Ok(())
    }

    fn touch_session(conn: &Connection, session_id: &str) {
        conn.execute(
            "INSERT INTO sessions(session_id) VALUES(?1)
             ON CONFLICT(session_id) DO UPDATE SET updated_at = datetime('now')",
            [session_id],
        ).ok();
    }

    /// The canvas is one backend-owned slot PER TAB: the last thing the
    /// agent asked to show that tab's session. The frontend only ever reads
    /// its own client's row.
    pub fn canvas_set(&self, client: &str, target: &str, title: &str, kind: &str, mode: &str) -> anyhow::Result<()> {
        let conn = self.conn.lock().unwrap();
        conn.execute(
            "INSERT INTO canvas(client, target, title, kind, mode, open) VALUES(?1, ?2, ?3, ?4, ?5, 1)
             ON CONFLICT(client) DO UPDATE SET target = ?2, title = ?3, kind = ?4, mode = ?5, open = 1, updated_at = datetime('now')",
            rusqlite::params![client, target, title, kind, mode],
        )?;
        Ok(())
    }

    pub fn canvas_get(&self, client: &str) -> anyhow::Result<Value> {
        let conn = self.conn.lock().unwrap();
        let row = conn.query_row(
            "SELECT target, title, kind, mode, open, updated_at FROM canvas WHERE client = ?1",
            [client],
            |r| Ok(json!({
                "target": r.get::<_, String>(0)?,
                "title": r.get::<_, String>(1)?,
                "kind": r.get::<_, String>(2)?,
                "mode": r.get::<_, String>(3)?,
                "open": r.get::<_, i64>(4)? != 0,
                "updatedAt": r.get::<_, String>(5)?,
            })),
        );
        match row {
            Ok(v) => Ok(v),
            Err(rusqlite::Error::QueryReturnedNoRows) => Ok(json!({ "open": false })),
            Err(e) => Err(e.into()),
        }
    }

    pub fn canvas_close(&self, client: &str) -> anyhow::Result<()> {
        let conn = self.conn.lock().unwrap();
        conn.execute("UPDATE canvas SET open = 0, updated_at = datetime('now') WHERE client = ?1", [client])?;
        Ok(())
    }

    /// A frame the browser sent to the agent.
    pub fn tap_client(&self, frame: &Value) {
        let Some(method) = frame.get("method").and_then(Value::as_str) else { return };
        let params = frame.get("params").cloned().unwrap_or(Value::Null);
        let session_id = params.get("sessionId").and_then(Value::as_str);
        let conn = self.conn.lock().unwrap();
        Self::log_event(&conn, session_id, "client", Some(method), frame).ok();
        if let Some(id) = frame.get("id") {
            self.pending.lock().unwrap().insert(
                id.to_string(),
                Pending { method: method.to_string(), params: params.clone() },
            );
        }
        match method {
            "session/new" => {
                // The session row is minted when the agent answers, but the
                // event already carries the cwd the client asked for.
            }
            "session/resume" => {
                // The agent replays the stored transcript as updates before
                // answering; rebuild the materialized messages from scratch so
                // a resume never doubles the history.
                if let Some(sid) = session_id {
                    conn.execute("DELETE FROM messages WHERE session_id = ?1", [sid]).ok();
                    Self::touch_session(&conn, sid);
                }
            }
            "session/delete" => {
                if let Some(sid) = session_id {
                    conn.execute("DELETE FROM messages WHERE session_id = ?1", [sid]).ok();
                    conn.execute("DELETE FROM sessions WHERE session_id = ?1", [sid]).ok();
                }
            }
            _ => {}
        }
    }

    /// A frame the agent sent to the browser (response or notification).
    pub fn tap_agent(&self, frame: &Value) {
        let conn = self.conn.lock().unwrap();
        if let Some(method) = frame.get("method").and_then(Value::as_str) {
            let params = frame.get("params").cloned().unwrap_or(Value::Null);
            let session_id = params.get("sessionId").and_then(Value::as_str);
            Self::log_event(&conn, session_id, "agent", Some(method), frame).ok();
            if method == "session/update" {
                if let Some(sid) = session_id {
                    Self::touch_session(&conn, sid);
                    if let Some(update) = params.get("update") {
                        self.apply_update(&conn, sid, update);
                    }
                }
            }
            return;
        }
        // A response: match it to the request that produced it.
        let Some(id) = frame.get("id") else { return };
        let pending = self.pending.lock().unwrap().remove(&id.to_string());
        let Some(pending) = pending else {
            Self::log_event(&conn, None, "agent", None, frame).ok();
            return;
        };
        Self::log_event(&conn, pending.params.get("sessionId").and_then(Value::as_str), "agent", Some(&pending.method), frame).ok();
        let Some(result) = frame.get("result") else { return };
        match pending.method.as_str() {
            "session/new" => {
                if let Some(sid) = result.get("sessionId").and_then(Value::as_str) {
                    let cwd = pending.params.get("cwd").and_then(Value::as_str).unwrap_or("");
                    let model = result.get("models")
                        .and_then(|m| m.get("currentModelId"))
                        .and_then(Value::as_str);
                    conn.execute(
                        "INSERT INTO sessions(session_id, cwd, model) VALUES(?1, ?2, ?3)
                         ON CONFLICT(session_id) DO UPDATE SET cwd = ?2, model = COALESCE(?3, model), updated_at = datetime('now')",
                        rusqlite::params![sid, cwd, model],
                    ).ok();
                }
            }
            "session/list" => {
                if let Some(sessions) = result.get("sessions").and_then(Value::as_array) {
                    for s in sessions {
                        let Some(sid) = s.get("sessionId").and_then(Value::as_str) else { continue };
                        let cwd = s.get("cwd").and_then(Value::as_str).unwrap_or("");
                        let title = s.get("title").and_then(Value::as_str);
                        conn.execute(
                            "INSERT INTO sessions(session_id, cwd, title) VALUES(?1, ?2, ?3)
                             ON CONFLICT(session_id) DO UPDATE SET cwd = ?2, title = COALESCE(?3, title), updated_at = datetime('now')",
                            rusqlite::params![sid, cwd, title],
                        ).ok();
                    }
                }
            }
            "session/prompt" => {
                // v1 answers with stopReason; v2 answers with a bare ack and
                // the turn ends on the idle state_update instead. Finalizing
                // on the ack would close the message while it is still streaming.
                if let Some(stop) = result.get("stopReason").and_then(Value::as_str) {
                    if let Some(sid) = pending.params.get("sessionId").and_then(Value::as_str) {
                        conn.execute(
                            "UPDATE messages SET status = ?2, updated_at = datetime('now')
                             WHERE session_id = ?1 AND status = 'streaming'",
                            rusqlite::params![sid, stop],
                        ).ok();
                    }
                }
            }
            _ => {}
        }
    }

    fn apply_update(&self, conn: &Connection, sid: &str, update: &Value) {
        let Some(kind) = update.get("sessionUpdate").and_then(Value::as_str) else { return };
        match kind {
            "session_info_update" => {
                if let Some(title) = update.get("title").and_then(Value::as_str) {
                    conn.execute("UPDATE sessions SET title = ?2, updated_at = datetime('now') WHERE session_id = ?1", [sid, title]).ok();
                }
            }
            // crow-cli emits whole `user_message`/`agent_message` updates as
            // well as the chunked spellings; both materialize the same way.
            "user_message_chunk" | "user_message" => {
                let text = content_text(update.get("content"));
                Self::append_chunk(conn, sid, "user", &text);
            }
            "agent_message_chunk" | "agent_message" => {
                let text = content_text(update.get("content"));
                Self::append_chunk(conn, sid, "assistant", &text);
            }
            "agent_thought_chunk" => {
                let text = content_text(update.get("content"));
                Self::append_part(conn, sid, "thought", &text);
            }
            "tool_call" => {
                let id = update.get("toolCallId").and_then(Value::as_str).unwrap_or("");
                Self::push_part(conn, sid, json!({
                    "type": "tool_call",
                    "toolCallId": id,
                    "title": update.get("title"),
                    "kind": update.get("kind"),
                    "status": update.get("status").unwrap_or(&json!("pending")),
                    "rawInput": update.get("rawInput"),
                }));
            }
            "tool_call_update" => {
                let id = update.get("toolCallId").and_then(Value::as_str).unwrap_or("");
                Self::merge_part(conn, sid, id, update);
            }
            "usage_update" => {
                conn.execute(
                    "UPDATE sessions SET usage = ?2, updated_at = datetime('now') WHERE session_id = ?1",
                    rusqlite::params![sid, update.to_string()],
                ).ok();
            }
            "state_update" => {
                if update.get("state").and_then(Value::as_str) == Some("idle") {
                    conn.execute(
                        "UPDATE messages SET status = 'complete', updated_at = datetime('now')
                         WHERE session_id = ?1 AND status = 'streaming'",
                        [sid],
                    ).ok();
                }
            }
            _ => {}
        }
    }

    /// The id of the session's open (streaming) message for `role`, opening
    /// one if the last message is not it.
    fn open_message(conn: &Connection, sid: &str, role: &str) -> i64 {
        let last: Option<(i64, String, String)> = conn.query_row(
            "SELECT id, role, status FROM messages WHERE session_id = ?1 ORDER BY id DESC LIMIT 1",
            [sid],
            |r| Ok((r.get(0)?, r.get(1)?, r.get(2)?)),
        ).ok();
        match last {
            Some((id, r, s)) if r == role && s == "streaming" => id,
            _ => {
                conn.execute(
                    "INSERT INTO messages(session_id, role) VALUES(?1, ?2)",
                    [sid, role],
                ).ok();
                conn.last_insert_rowid()
            }
        }
    }

    fn append_chunk(conn: &Connection, sid: &str, role: &str, text: &str) {
        if text.is_empty() { return; }
        let id = Self::open_message(conn, sid, role);
        conn.execute(
            "UPDATE messages SET content = content || ?2, updated_at = datetime('now') WHERE id = ?1",
            rusqlite::params![id, text],
        ).ok();
    }

    fn append_part(conn: &Connection, sid: &str, kind: &str, text: &str) {
        if text.is_empty() { return; }
        let id = Self::open_message(conn, sid, "assistant");
        let parts: String = conn.query_row("SELECT parts FROM messages WHERE id = ?1", [id], |r| r.get(0)).unwrap_or_else(|_| "[]".into());
        let mut parts: Value = serde_json::from_str(&parts).unwrap_or(json!([]));
        let arr = parts.as_array_mut().unwrap();
        match arr.last_mut() {
            Some(last) if last.get("type").and_then(Value::as_str) == Some(kind) => {
                let merged = format!("{}{}", last.get("text").and_then(Value::as_str).unwrap_or(""), text);
                last["text"] = json!(merged);
            }
            _ => arr.push(json!({"type": kind, "text": text})),
        }
        conn.execute("UPDATE messages SET parts = ?2, updated_at = datetime('now') WHERE id = ?1", rusqlite::params![id, parts.to_string()]).ok();
    }

    fn push_part(conn: &Connection, sid: &str, part: Value) {
        let id = Self::open_message(conn, sid, "assistant");
        let parts: String = conn.query_row("SELECT parts FROM messages WHERE id = ?1", [id], |r| r.get(0)).unwrap_or_else(|_| "[]".into());
        let mut parts: Value = serde_json::from_str(&parts).unwrap_or(json!([]));
        parts.as_array_mut().unwrap().push(part);
        conn.execute("UPDATE messages SET parts = ?2, updated_at = datetime('now') WHERE id = ?1", rusqlite::params![id, parts.to_string()]).ok();
    }

    fn merge_part(conn: &Connection, sid: &str, tool_call_id: &str, update: &Value) {
        // Find the message holding this tool call and merge the update into it.
        let rows: Vec<(i64, String)> = {
            let mut stmt = conn.prepare("SELECT id, parts FROM messages WHERE session_id = ?1 ORDER BY id DESC").unwrap();
            let rows = stmt.query_map([sid], |r| Ok((r.get(0)?, r.get(1)?))).unwrap();
            rows.filter_map(Result::ok).collect()
        };
        for (id, parts) in rows {
            let mut parts: Value = serde_json::from_str(&parts).unwrap_or(json!([]));
            let Some(arr) = parts.as_array_mut() else { continue };
            let Some(part) = arr.iter_mut().find(|p| p.get("toolCallId").and_then(Value::as_str) == Some(tool_call_id)) else { continue };
            for key in ["status", "title", "kind", "rawInput", "rawOutput", "content", "locations"] {
                if let Some(v) = update.get(key) {
                    if !v.is_null() { part[key] = v.clone(); }
                }
            }
            conn.execute("UPDATE messages SET parts = ?2, updated_at = datetime('now') WHERE id = ?1", rusqlite::params![id, parts.to_string()]).ok();
            return;
        }
        // An update for a call we never saw open (e.g. tapped mid-turn): record it standalone.
        Self::push_part(conn, sid, json!({
            "type": "tool_call",
            "toolCallId": tool_call_id,
            "status": update.get("status").unwrap_or(&json!("pending")),
            "title": update.get("title"),
        }));
    }

    pub fn sessions(&self) -> anyhow::Result<Value> {
        let conn = self.conn.lock().unwrap();
        let mut stmt = conn.prepare(
            "SELECT session_id, cwd, title, model, usage, created_at, updated_at FROM sessions ORDER BY updated_at DESC",
        )?;
        let rows = stmt.query_map([], |r| {
            let usage: Option<String> = r.get(4)?;
            Ok(json!({
                "sessionId": r.get::<_, String>(0)?,
                "cwd": r.get::<_, String>(1)?,
                "title": r.get::<_, Option<String>>(2)?,
                "model": r.get::<_, Option<String>>(3)?,
                "usage": usage.and_then(|u| serde_json::from_str::<Value>(&u).ok()),
                "createdAt": r.get::<_, String>(5)?,
                "updatedAt": r.get::<_, String>(6)?,
            }))
        })?;
        Ok(Value::Array(rows.filter_map(Result::ok).collect()))
    }

    pub fn messages(&self, session_id: &str) -> anyhow::Result<Value> {
        let conn = self.conn.lock().unwrap();
        let mut stmt = conn.prepare(
            "SELECT id, role, content, parts, status, created_at, updated_at FROM messages WHERE session_id = ?1 ORDER BY id",
        )?;
        let rows = stmt.query_map([session_id], |r| {
            let parts: String = r.get(3)?;
            Ok(json!({
                "id": r.get::<_, i64>(0)?,
                "role": r.get::<_, String>(1)?,
                "content": r.get::<_, String>(2)?,
                "parts": serde_json::from_str::<Value>(&parts).unwrap_or(json!([])),
                "status": r.get::<_, String>(4)?,
                "createdAt": r.get::<_, String>(5)?,
                "updatedAt": r.get::<_, String>(6)?,
            }))
        })?;
        Ok(Value::Array(rows.filter_map(Result::ok).collect()))
    }

    pub fn events(&self, session_id: &str, limit: u32) -> anyhow::Result<Value> {
        let conn = self.conn.lock().unwrap();
        let mut stmt = conn.prepare(
            "SELECT id, direction, method, data, ts FROM events WHERE session_id = ?1 ORDER BY id DESC LIMIT ?2",
        )?;
        let rows = stmt.query_map(rusqlite::params![session_id, limit], |r| {
            let data: String = r.get(3)?;
            Ok(json!({
                "id": r.get::<_, i64>(0)?,
                "direction": r.get::<_, String>(1)?,
                "method": r.get::<_, Option<String>>(2)?,
                "data": serde_json::from_str::<Value>(&data).unwrap_or(Value::Null),
                "ts": r.get::<_, String>(4)?,
            }))
        })?;
        Ok(Value::Array(rows.filter_map(Result::ok).collect()))
    }
}

/// Text of an ACP content field: a single block, an array of blocks, or a
/// bare string. Non-text blocks contribute nothing.
fn content_text(content: Option<&Value>) -> String {
    match content {
        Some(Value::String(s)) => s.clone(),
        Some(Value::Array(blocks)) => blocks.iter().map(|b| block_text(b)).collect::<Vec<_>>().join(""),
        Some(block) => block_text(block),
        None => String::new(),
    }
}

fn block_text(block: &Value) -> String {
    if block.get("type").and_then(Value::as_str) == Some("text") {
        block.get("text").and_then(Value::as_str).unwrap_or("").to_string()
    } else {
        String::new()
    }
}

#[cfg(test)]
mod tests {
    use super::*;

    fn chunk(sid: &str, kind: &str, text: &str) -> Value {
        json!({"jsonrpc":"2.0","method":"session/update","params":{"sessionId":sid,"update":{"sessionUpdate":kind,"content":{"type":"text","text":text}}}})
    }

    #[test]
    fn full_turn_materializes() {
        let db = Db::in_memory().unwrap();
        db.tap_client(&json!({"jsonrpc":"2.0","id":1,"method":"session/new","params":{"cwd":"/tmp"}}));
        db.tap_agent(&json!({"jsonrpc":"2.0","id":1,"result":{"sessionId":"s1","models":{"currentModelId":"m1"}}}));
        db.tap_client(&json!({"jsonrpc":"2.0","id":2,"method":"session/prompt","params":{"sessionId":"s1","prompt":[{"type":"text","text":"hi"}]}}));
        db.tap_agent(&chunk("s1", "user_message_chunk", "hi"));
        db.tap_agent(&chunk("s1", "agent_message_chunk", "Hel"));
        db.tap_agent(&chunk("s1", "agent_message_chunk", "lo!"));
        db.tap_agent(&json!({"jsonrpc":"2.0","method":"session/update","params":{"sessionId":"s1","update":{"sessionUpdate":"tool_call","toolCallId":"t1","title":"execute","status":"pending"}}}));
        db.tap_agent(&json!({"jsonrpc":"2.0","method":"session/update","params":{"sessionId":"s1","update":{"sessionUpdate":"tool_call_update","toolCallId":"t1","status":"completed"}}}));
        db.tap_agent(&json!({"jsonrpc":"2.0","id":2,"result":{"stopReason":"end_turn"}}));

        let sessions = db.sessions().unwrap();
        assert_eq!(sessions[0]["sessionId"], "s1");
        assert_eq!(sessions[0]["model"], "m1");
        let msgs = db.messages("s1").unwrap();
        let msgs = msgs.as_array().unwrap();
        assert_eq!(msgs.len(), 2);
        assert_eq!(msgs[0]["role"], "user");
        assert_eq!(msgs[0]["content"], "hi");
        assert_eq!(msgs[1]["role"], "assistant");
        assert_eq!(msgs[1]["content"], "Hello!");
        assert_eq!(msgs[1]["status"], "end_turn");
        let parts = msgs[1]["parts"].as_array().unwrap();
        assert_eq!(parts.len(), 1);
        assert_eq!(parts[0]["status"], "completed");
    }

    #[test]
    fn v2_ack_does_not_close_the_turn() {
        let db = Db::in_memory().unwrap();
        db.tap_client(&json!({"jsonrpc":"2.0","id":1,"method":"session/new","params":{"cwd":"/tmp"}}));
        db.tap_agent(&json!({"jsonrpc":"2.0","id":1,"result":{"sessionId":"s1"}}));
        db.tap_client(&json!({"jsonrpc":"2.0","id":2,"method":"session/prompt","params":{"sessionId":"s1","prompt":[{"type":"text","text":"hi"}]}}));
        // v2: whole user_message, bare ack, chunks, then idle carries the stop.
        db.tap_agent(&chunk("s1", "user_message", "hi"));
        db.tap_agent(&json!({"jsonrpc":"2.0","id":2,"result":{"messageId":"m1"}}));
        db.tap_agent(&chunk("s1", "agent_message_chunk", "PONG"));
        let msgs = db.messages("s1").unwrap();
        assert_eq!(msgs[1]["status"], "streaming");
        db.tap_agent(&json!({"jsonrpc":"2.0","method":"session/update","params":{"sessionId":"s1","update":{"sessionUpdate":"usage_update","used":100,"size":1000}}}));
        db.tap_agent(&json!({"jsonrpc":"2.0","method":"session/update","params":{"sessionId":"s1","update":{"sessionUpdate":"state_update","state":"idle","stopReason":"end_turn"}}}));
        let msgs = db.messages("s1").unwrap();
        assert_eq!(msgs.as_array().unwrap().len(), 2);
        assert_eq!(msgs[0]["content"], "hi");
        assert_eq!(msgs[1]["content"], "PONG");
        assert_eq!(msgs[1]["status"], "complete");
        let sessions = db.sessions().unwrap();
        assert_eq!(sessions[0]["usage"]["used"], 100);
    }

    #[test]
    fn resume_rebuilds_without_duplication() {
        let db = Db::in_memory().unwrap();
        db.tap_agent(&chunk("s1", "user_message_chunk", "hi"));
        db.tap_agent(&chunk("s1", "agent_message_chunk", "yo"));
        db.tap_client(&json!({"jsonrpc":"2.0","id":9,"method":"session/resume","params":{"sessionId":"s1"}}));
        db.tap_agent(&chunk("s1", "user_message_chunk", "hi"));
        db.tap_agent(&chunk("s1", "agent_message_chunk", "yo"));
        db.tap_agent(&json!({"jsonrpc":"2.0","id":9,"result":{}}));
        let msgs = db.messages("s1").unwrap();
        assert_eq!(msgs.as_array().unwrap().len(), 2);
    }

    #[test]
    fn old_global_canvas_table_is_replaced_by_per_client_rows() {
        let dir = std::env::temp_dir().join(format!("crow-db-migrate-test-{}", std::process::id()));
        std::fs::create_dir_all(&dir).unwrap();
        let path = dir.join("old.db");
        {
            let conn = Connection::open(&path).unwrap();
            conn.execute_batch(
                "CREATE TABLE canvas(
                  id INTEGER PRIMARY KEY CHECK (id = 1),
                  target TEXT NOT NULL,
                  title TEXT NOT NULL DEFAULT '',
                  kind TEXT NOT NULL DEFAULT 'url',
                  open INTEGER NOT NULL DEFAULT 1,
                  updated_at TEXT NOT NULL DEFAULT (datetime('now'))
                );
                INSERT INTO canvas(id, target) VALUES(1, '/tmp/old.html');",
            ).unwrap();
        }
        let db = Db::open(&path).unwrap();
        // The old global row is gone; each tab starts closed.
        assert_eq!(db.canvas_get("tab-a").unwrap()["open"], false);
        db.canvas_set("tab-a", "/tmp/new.rs", "", "file", "editor").unwrap();
        assert_eq!(db.canvas_get("tab-a").unwrap()["mode"], "editor");
        assert_eq!(db.canvas_get("tab-b").unwrap()["open"], false);
        drop(db);
        std::fs::remove_dir_all(&dir).ok();
    }

    #[test]
    fn title_and_state_updates() {
        let db = Db::in_memory().unwrap();
        db.tap_agent(&chunk("s1", "agent_message_chunk", "working"));
        db.tap_agent(&json!({"jsonrpc":"2.0","method":"session/update","params":{"sessionId":"s1","update":{"sessionUpdate":"session_info_update","title":"My chat"}}}));
        db.tap_agent(&json!({"jsonrpc":"2.0","method":"session/update","params":{"sessionId":"s1","update":{"sessionUpdate":"state_update","state":"idle"}}}));
        let sessions = db.sessions().unwrap();
        assert_eq!(sessions[0]["title"], "My chat");
        let msgs = db.messages("s1").unwrap();
        assert_eq!(msgs[0]["status"], "complete");
    }
}
