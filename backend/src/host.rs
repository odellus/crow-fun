//! The host side of the proxy: the backend is the ACP client (via the
//! `agent-client-protocol` crate), the browsers are its clients. One agent
//! process per host, spawned and lifecycle-managed by `AcpAgent`; every
//! browser frame is forwarded as an untyped JSON-RPC message and every agent
//! frame is tapped into SQLite and fanned out to the browsers.
//!
//! Params stay RAW end to end. The pinned schema lags the agent (crow-cli
//! emits updates unconditionally), so a typed round trip would silently drop
//! fields the SDK does not know yet — the same reason crow-client forwards
//! `session/update` params verbatim.

use std::collections::HashMap;
use std::sync::atomic::{AtomicU64, Ordering};
use std::sync::{Arc, Mutex};
use std::time::Duration;

use serde::Serialize;
use serde_json::{json, Value};
use tokio::sync::{mpsc, watch};

use agent_client_protocol::{
    on_receive_notification, on_receive_request, AcpAgent, AcpAgentConfig, Agent, Builder, Client,
    ConnectTo, ConnectionTo, Error as AcpError, Handled, Responder, UntypedMessage,
};

use crate::db::Db;
use crate::negotiate::{self, Negotiated};
use crate::settings::AgentSpec;

#[derive(Debug)]
pub enum Control {
    Restart(AgentSpec),
    Stop,
}

#[derive(Clone, Debug, Serialize)]
pub struct Status {
    pub state: String,
    pub command: Vec<String>,
    pub protocol: Option<String>,
    pub restarts: u32,
    #[serde(rename = "lastError")]
    pub last_error: Option<String>,
}

/// A frame a browser sent, tagged with the connection it came from.
pub struct BrowserFrame {
    pub client_id: u64,
    pub frame: Value,
}

/// Connected browsers and the sessions they own. Agent→client requests are
/// routed to the session's owner (fallback: the most recent connection).
#[derive(Default)]
pub struct Clients {
    pub senders: HashMap<u64, mpsc::UnboundedSender<String>>,
    next_id: u64,
    pub latest: Option<u64>,
    pub session_owner: HashMap<String, u64>,
}

impl Clients {
    pub fn register(&mut self, tx: mpsc::UnboundedSender<String>) -> u64 {
        let id = self.next_id;
        self.next_id += 1;
        self.senders.insert(id, tx);
        self.latest = Some(id);
        id
    }

    pub fn unregister(&mut self, id: u64) {
        self.senders.remove(&id);
        if self.latest == Some(id) {
            self.latest = self.senders.keys().copied().next();
        }
        self.session_owner.retain(|_, owner| *owner != id);
    }

    pub fn send_to(&self, id: u64, text: &str) -> bool {
        self.senders.get(&id).map(|tx| tx.send(text.to_string()).is_ok()).unwrap_or(false)
    }

    pub fn broadcast(&self, text: &str) {
        for tx in self.senders.values() {
            let _ = tx.send(text.to_string());
        }
    }

    fn route(&self, session_id: Option<&str>) -> Option<u64> {
        session_id
            .and_then(|sid| self.session_owner.get(sid).copied())
            .or(self.latest)
    }
}

/// State shared by the agent handlers, the dispatch loop and the websockets.
pub struct Proxy {
    pub clients: Mutex<Clients>,
    /// Agent→client requests awaiting a browser's answer: our id → (target, responder).
    pub replies: Mutex<HashMap<u64, (u64, Responder<Value>)>>,
    next_req: AtomicU64,
    /// The agent's `initialize` result; every browser's initialize is answered from it.
    pub init: Mutex<Option<Value>>,
}

impl Default for Proxy {
    fn default() -> Self {
        Self {
            clients: Mutex::new(Clients::default()),
            replies: Mutex::new(HashMap::new()),
            next_req: AtomicU64::new(1),
            init: Mutex::new(None),
        }
    }
}

#[derive(Clone)]
pub struct Host {
    pub control: mpsc::Sender<Control>,
    pub status: watch::Receiver<Status>,
    pub proxy: Arc<Proxy>,
    pub inbox: mpsc::UnboundedSender<BrowserFrame>,
}

pub fn start(spec: AgentSpec, db: Arc<Db>) -> Host {
    let (control_tx, control_rx) = mpsc::channel::<Control>(16);
    let (inbox_tx, inbox_rx) = mpsc::unbounded_channel::<BrowserFrame>();
    let (status_tx, status_rx) = watch::channel(Status {
        state: "starting".into(),
        command: spec.command.clone(),
        protocol: None,
        restarts: 0,
        last_error: None,
    });
    let proxy = Arc::new(Proxy::default());
    tokio::spawn(supervise(spec, db, proxy.clone(), inbox_rx, control_rx, status_tx));
    Host { control: control_tx, status: status_rx, proxy, inbox: inbox_tx }
}

async fn supervise(
    mut spec: AgentSpec,
    db: Arc<Db>,
    proxy: Arc<Proxy>,
    mut inbox: mpsc::UnboundedReceiver<BrowserFrame>,
    mut control: mpsc::Receiver<Control>,
    status: watch::Sender<Status>,
) {
    let mut restarts: u32 = 0;
    let mut last_error: Option<String> = None;
    'supervisor: loop {
        status.send_modify(|s| {
            s.state = "starting".into();
            s.command = spec.command.clone();
            s.protocol = None;
            s.restarts = restarts;
            s.last_error = last_error.clone();
        });
        // AcpAgentConfig has no cwd; the host's own paths are all absolute, so
        // the agent's working directory is set on the process before spawning.
        if !spec.cwd.trim().is_empty() {
            if let Err(e) = std::env::set_current_dir(&spec.cwd) {
                tracing::warn!(cwd = %spec.cwd, "cannot set agent cwd: {e}");
            }
        }

        let config = AcpAgentConfig::new(&spec.command[0])
            .args(spec.command[1..].to_vec())
            .envs(spec.env.clone());
        let agent = AcpAgent::new(config);
        let (channel, driver) = <AcpAgent as ConnectTo<Client>>::into_channel_and_future(agent);
        // Driving the transport is what keeps stderr captured and the process
        // group killed on exit; aborting it drops the child guard.
        let driver = driver.map(tokio::spawn);

        let outcome = async {
            let (negotiated, channel) = negotiate::probe(channel, Duration::from_secs(120)).await?;
            run_connection(channel, negotiated, &db, &proxy, &mut inbox, &mut control, &status).await
        }
        .await;

        if let Some(driver) = driver {
            driver.abort();
        }
        match &outcome {
            Ok(()) => last_error = None,
            Err(e) => {
                last_error = Some(e.to_string());
                tracing::warn!(error = %e, "agent connection ended");
            }
        }
        status.send_modify(|s| {
            s.state = "exited".into();
            s.last_error = last_error.clone();
        });

        match control.try_recv() {
            Ok(Control::Restart(next)) => { spec = next; continue 'supervisor; }
            Ok(Control::Stop) | Err(mpsc::error::TryRecvError::Disconnected) => return,
            _ => {}
        }
        tokio::time::sleep(Duration::from_secs(1)).await;
        restarts += 1;
    }
}

async fn run_connection(
    channel: agent_client_protocol::Channel,
    negotiated: Negotiated,
    db: &Arc<Db>,
    proxy: &Arc<Proxy>,
    inbox: &mut mpsc::UnboundedReceiver<BrowserFrame>,
    control: &mut mpsc::Receiver<Control>,
    status: &watch::Sender<Status>,
) -> Result<(), AcpError> {
    *proxy.init.lock().unwrap() = Some(negotiated.init.clone());
    status.send_modify(|s| {
        s.state = "running".into();
        s.protocol = Some(negotiated.protocol.tag().into());
        s.last_error = None;
    });
    tracing::info!(protocol = negotiated.protocol.tag(), "agent connection initialized");

    let db_n = db.clone();
    let proxy_n = proxy.clone();
    let proxy_r = proxy.clone();

    Builder::new(Client)
        .name("crow-fun")
        // Every agent notification: tap raw, fan out raw. Claimed either way.
        .on_receive_notification(
            async move |msg: UntypedMessage, _cx| {
                let frame = json!({"jsonrpc": "2.0", "method": msg.method(), "params": msg.params()});
                db_n.tap_agent(&frame);
                proxy_n.clients.lock().unwrap().broadcast(&frame.to_string());
                Ok(Handled::Yes)
            },
            on_receive_notification!(),
        )
        // Every agent→client request (permission, elicitation, extensions):
        // forward to the owning browser and park the responder until it answers.
        .on_receive_request(
            async move |msg: UntypedMessage, responder, _cx| {
                let id = proxy_r.next_req.fetch_add(1, Ordering::Relaxed);
                let params = msg.params().clone();
                let session_id = params.get("sessionId").and_then(Value::as_str);
                let target = proxy_r.clients.lock().unwrap().route(session_id);
                let frame = json!({"jsonrpc": "2.0", "id": id, "method": msg.method(), "params": params});
                let delivered = target
                    .map(|cid| proxy_r.clients.lock().unwrap().send_to(cid, &frame.to_string()))
                    .unwrap_or(false);
                if delivered {
                    proxy_r.replies.lock().unwrap().insert(id, (target.unwrap(), responder));
                } else {
                    let _ = responder.respond_with_error(AcpError::new(-32000, "no browser connected to answer"));
                }
                Ok(())
            },
            on_receive_request!(),
        )
        .connect_with(channel, move |cx: ConnectionTo<Agent>| async move {
            loop {
                tokio::select! {
                    incoming = inbox.recv() => {
                        let Some(BrowserFrame { client_id, frame }) = incoming else { break };
                        dispatch_browser_frame(&cx, proxy, client_id, frame);
                    }
                    ctrl = control.recv() => match ctrl {
                        Some(Control::Restart(_)) | Some(Control::Stop) | None => break,
                    },
                }
            }
            Ok(())
        })
        .await
}

/// One browser frame on its way to the agent. `initialize` is answered from
/// the cached probe result — the backend already handshaked for everyone.
fn dispatch_browser_frame(
    cx: &ConnectionTo<Agent>,
    proxy: &Arc<Proxy>,
    client_id: u64,
    frame: Value,
) {
    let Some(method) = frame.get("method").and_then(Value::as_str).map(str::to_owned) else { return };
    let params = frame.get("params").cloned().unwrap_or(Value::Null);
    let id = frame.get("id").cloned();

    if let Some(sid) = params.get("sessionId").and_then(Value::as_str) {
        proxy.clients.lock().unwrap().session_owner.insert(sid.to_string(), client_id);
    }

    match id {
        Some(id) if method == "initialize" => {
            let init = proxy.init.lock().unwrap().clone().unwrap_or(json!({}));
            let response = json!({"jsonrpc": "2.0", "id": id, "result": init});
            proxy.clients.lock().unwrap().send_to(client_id, &response.to_string());
        }
        Some(id) => {
            let cx = cx.clone();
            let proxy = proxy.clone();
            // Outside the dispatch loop: a spawned task may block on the answer.
            tokio::spawn(async move {
                let msg = match UntypedMessage::new(&method, &params) {
                    Ok(msg) => msg,
                    Err(e) => {
                        let response = json!({"jsonrpc": "2.0", "id": id, "error": {"code": e.code, "message": e.message}});
                        proxy.clients.lock().unwrap().send_to(client_id, &response.to_string());
                        return;
                    }
                };
                let result = cx.send_request(msg).block_task().await;
                let response = match result {
                    Ok(value) => {
                        if method == "session/new" {
                            if let Some(sid) = value.get("sessionId").and_then(Value::as_str) {
                                proxy.clients.lock().unwrap().session_owner.insert(sid.to_string(), client_id);
                            }
                        }
                        json!({"jsonrpc": "2.0", "id": id, "result": value})
                    }
                    Err(e) => json!({"jsonrpc": "2.0", "id": id, "error": {"code": e.code, "message": e.message}}),
                };
                proxy.clients.lock().unwrap().send_to(client_id, &response.to_string());
            });
        }
        None => {
            if let Ok(msg) = UntypedMessage::new(&method, &params) {
                let _ = cx.send_notification(msg);
            }
        }
    }
}
