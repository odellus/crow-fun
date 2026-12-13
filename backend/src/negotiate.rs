//! Protocol negotiation, adapted from crow-client's `acp/negotiate.rs`:
//! one spawn, one raw `initialize` probe on the live channel, and the
//! handshaked transport is adopted by the connection that keeps using it.
//! The probe IS the connection — no second spawn, no second handshake.

use std::collections::VecDeque;
use std::time::Duration;

use futures_channel::mpsc::{UnboundedReceiver, UnboundedSender};
use futures_util::StreamExt;
use serde_json::{json, Value};

use agent_client_protocol::v1::schema::RequestId;
use agent_client_protocol::v2::schema as v2;
use agent_client_protocol::schema::ProtocolVersion;
use agent_client_protocol::{
    Channel, Error as AcpError, RawJsonRpcId, RawJsonRpcMessage, RawJsonRpcResponse, TransportFrame,
};

const PROBE_ID: RequestId = RequestId::Number(0);

#[derive(Clone, Copy, Debug, PartialEq, Eq)]
pub enum Protocol {
    V1,
    V2,
}

impl Protocol {
    pub fn tag(self) -> &'static str {
        match self {
            Protocol::V1 => "acp",
            Protocol::V2 => "acp2",
        }
    }
}

/// What the peer said it speaks, plus the raw `initialize` result. The backend
/// caches `init` and answers every browser's own `initialize` from it.
#[derive(Debug)]
pub struct Negotiated {
    pub protocol: Protocol,
    pub init: Value,
}

pub type Buffered = VecDeque<TransportFrame>;

/// The union `initialize` params: v2's half verbatim, plus v1's identity and
/// capabilities under the keys only v1 reads. Asking for protocolVersion 2 is
/// what makes a v2-capable peer answer 2; a v1-only peer answers 1.
pub fn union_initialize_params() -> Value {
    let request = v2::InitializeRequest::new(
        ProtocolVersion::V2,
        v2::Implementation::new("crow-fun", env!("CARGO_PKG_VERSION")),
    )
    .capabilities(v2::ClientCapabilities::new().auth(v2::ClientAuthCapabilities::new()));
    let mut params = match serde_json::to_value(request) {
        Ok(Value::Object(map)) => map,
        _ => serde_json::Map::new(),
    };
    params.entry("clientInfo".to_string()).or_insert(json!({
        "name": "crow-fun",
        "version": env!("CARGO_PKG_VERSION"),
    }));
    params.entry("clientCapabilities".to_string()).or_insert(json!({
        "fs": { "readTextFile": false, "writeTextFile": false },
        "terminal": false,
    }));
    Value::Object(params)
}

pub async fn probe(channel: Channel, deadline: Duration) -> Result<(Negotiated, Channel), AcpError> {
    let (mut rx, tx) = channel.into_parts();
    let (negotiated, buffered) = negotiate(&mut rx, &tx, deadline).await?;
    Ok((negotiated, adopt(rx, tx, buffered)))
}

async fn negotiate(
    rx: &mut UnboundedReceiver<TransportFrame>,
    tx: &UnboundedSender<TransportFrame>,
    deadline: Duration,
) -> Result<(Negotiated, Buffered), AcpError> {
    let request = RawJsonRpcMessage::request("initialize".into(), union_initialize_params(), PROBE_ID)?;
    tx.unbounded_send(TransportFrame::Single(request))
        .map_err(|_| AcpError::new(-32000, "agent connection closed before initialize"))?;

    let mut buffered = Buffered::new();
    loop {
        let frame = tokio::time::timeout(deadline, rx.next())
            .await
            .map_err(|_| AcpError::new(-32001, "agent did not answer initialize before the deadline"))?
            .ok_or_else(|| AcpError::new(-32000, "agent closed the connection before answering initialize"))?;
        match scan(frame) {
            Scan::Answer(answer, leftover) => {
                buffered.extend(leftover);
                return answer.and_then(|init| Ok((classify(init)?, buffered)));
            }
            Scan::Other(frame) => buffered.push_back(frame),
        }
    }
}

/// Replay anything the probe drained ahead of the live stream, so a peer that
/// opened with a request of its own still gets answered.
fn adopt(
    rx: UnboundedReceiver<TransportFrame>,
    tx: UnboundedSender<TransportFrame>,
    mut buffered: Buffered,
) -> Channel {
    if buffered.is_empty() {
        return Channel::new(rx, tx);
    }
    let (client_side, relay_side) = Channel::duplex();
    let (from_client, to_client) = relay_side.into_parts();
    tokio::spawn(async move {
        let mut rx = rx;
        while let Some(frame) = buffered.pop_front() {
            if to_client.unbounded_send(frame).is_err() {
                return;
            }
        }
        while let Some(frame) = rx.next().await {
            if to_client.unbounded_send(frame).is_err() {
                return;
            }
        }
    });
    tokio::spawn(async move {
        let mut from_client = from_client;
        while let Some(frame) = from_client.next().await {
            if tx.unbounded_send(frame).is_err() {
                return;
            }
        }
    });
    client_side
}

enum Scan {
    Answer(Result<Value, AcpError>, Option<TransportFrame>),
    Other(TransportFrame),
}

fn scan(frame: TransportFrame) -> Scan {
    match frame {
        TransportFrame::Single(message) => match answer_of(&message) {
            Some(answer) => Scan::Answer(answer, None),
            None => Scan::Other(TransportFrame::Single(message)),
        },
        TransportFrame::Malformed { raw, error } => match scan_batch(&raw) {
            Some((answer, rest)) => {
                let leftover = if rest.is_empty() {
                    None
                } else {
                    Some(TransportFrame::Malformed { raw: Value::Array(rest).to_string(), error: error.clone() })
                };
                Scan::Answer(answer, leftover)
            }
            None => Scan::Other(TransportFrame::Malformed { raw, error }),
        },
        other => Scan::Other(other),
    }
}

fn scan_batch(raw: &str) -> Option<(Result<Value, AcpError>, Vec<Value>)> {
    let entries: Vec<Value> = serde_json::from_str(raw).ok()?;
    let mut rest = Vec::with_capacity(entries.len());
    let mut found = None;
    for entry in entries {
        let hit = if found.is_none() {
            serde_json::from_value::<RawJsonRpcResponse>(entry.clone())
                .ok()
                .and_then(|response| answer_of_response(&response))
        } else {
            None
        };
        match hit {
            Some(answer) => found = Some(answer),
            None => rest.push(entry),
        }
    }
    found.map(|answer| (answer, rest))
}

fn answer_of(message: &RawJsonRpcMessage) -> Option<Result<Value, AcpError>> {
    let RawJsonRpcMessage::Response(response) = message else { return None };
    answer_of_response(response)
}

fn answer_of_response(response: &RawJsonRpcResponse) -> Option<Result<Value, AcpError>> {
    let probe = RawJsonRpcId::from(PROBE_ID);
    match response {
        RawJsonRpcResponse::Result { id, result } if *id == probe => Some(Ok(result.clone())),
        RawJsonRpcResponse::Error { id, error } if *id == probe => Some(Err(AcpError::new(
            error.code,
            format!("initialize: {}", error.message),
        ))),
        _ => None,
    }
}

fn classify(init: Value) -> Result<Negotiated, AcpError> {
    match init.get("protocolVersion").and_then(Value::as_u64) {
        Some(1) => Ok(Negotiated { protocol: Protocol::V1, init }),
        Some(2) => Ok(Negotiated { protocol: Protocol::V2, init }),
        Some(other) => Err(AcpError::new(-32602, format!("agent negotiated protocolVersion {other}; crow-fun speaks 1 and 2"))),
        None => Err(AcpError::new(-32602, "agent answered initialize without a protocolVersion")),
    }
}
