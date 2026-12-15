## **DO NOT ASK USER FOR FEEDBACK — THIS IS THE USER FEEDBACK.**
## **DO NOT ASK USER FOR NEXT STEPS — THESE ARE THE NEXT STEPS.**

# crow-fun — MCP canvas sprint (+ crow-cli kernel fix first)

# Sprint: show_canvas modes — html + editor (2026-12-14)

Prior art cloned at ~/src/TOSS (Rust axum 0.8 + @uiw/react-codemirror, verified).
Copy the PATTERNS (Mod-s keymap, CSS-var chrome theme, controlled CM6, file CRUD
API shape), not the collab machinery. No Yjs/OT, no LSP, no terminals, no git.

- [x] show_canvas MCP tool {target, title?, mode?: html|editor} in canvas.rs;
      show_html stays as an alias for mode=html. Verified: cargo tests (list/call
      both names, mode persisted, editor requires existing file).
- [x] canvas.mode column + migration for existing DBs. Verified: cargo test
      opens an old-schema DB and migrates (old_canvas_table_gains_the_mode_column).
- [x] Editor API: GET /api/editor/list?path=, GET /api/editor/read?path=,
      POST /api/editor/write {path,content}. Verified: cargo round-trip tests
      (list dirs-first, read content, write persists, 404/400 edges).
- [x] Frontend deps (all MIT, commoditized): @uiw/react-codemirror 4.25.14,
      @codemirror/language-data/language/view/state, theme-one-dark,
      @lezer/highlight, react-resizable-panels 3.0.6 (v4 is a rewrite — pinned
      classic API), react-arborist 5.3.0.
- [x] editor-canvas.tsx: CM6 editor (TOSS patterns: Mod-s via saveRef, CSS-var
      chrome theme, controlled value) + lazy file explorer RIGHT (dirs-first,
      load on onToggle), resizable + collapsible via Panel ref; open/edit/save.
      Verified: 7 bun tests vs real Bun.serve + happy-dom; live browser eyeball
      (Rust highlighting, collapse 128.75→1→128.75px, drag-resize →229.97px).
- [x] canvas-panel.tsx routes mode=editor to EditorCanvas, html keeps iframe.
      Verified: chat:test green incl. mode routing + html regression.
- [x] Per-tab canvas identity: canvas table keyed by client (was global id=1),
      sessionStorage client id rides /acp?client= + poll/close, bridge.rs
      mcp_url_for stamps client onto injected MCP URL. Verified: cargo
      canvas_rows_are_per_client_not_global + migration test; two-browser
      fan-out proof (tab A editor visible, tab B nothing).
- [x] Dev testing flow: vite proxy /acp(ws)/api/canvas/mcp → 16499 debug
      backend; plain URL http://192.168.1.157:16498/ works (curl: 101 Switching
      Protocols through proxy). tap react-shim explicit Component export for
      vite dev ESM interop.
- [x] Full gate: web:typecheck ✓, chat:test ✓, web:build ✓, cargo test 22/22 ✓.
      Release rebuild/restart of 8787 CANCELLED by user — do not redo unasked;
      8787 still runs pre-per-client release. Dev flow is 16498→16499.

- [x] 2026-12-15 — crow-cli execute: timeout now SIGINTs the cell (grace-window
      drain, timed_out=true, kernel free next call); proc.run kills its child's
      group on cell interrupt. Committed 8cda0010 in ~/.agents/crow/src/crow-cli;
      1107 unit+mcp + 210 integration tests pass; bootloader reinstalled
      (uv tool install --from … --reinstall --python 3.13 crow-cli).
- [x] 2026-12-15 — Rust backend: port fallback (bind_with_fallback, loud warn,
      local_addr). cargo test 9 pass; live-proven 16498→16499. Commit 46944a8.
- [x] 2026-12-15 — crow-cli async-cell interrupt fix: CPython 3.13 dropped
      run_forever's wakeup-fd setup, so SIGINT on a non-main thread never woke
      the main loop. CrowKernel arms a wakeup pipe at startup. Commit 938da81a;
      1108 unit+mcp + 210 integration pass; bootloader reinstalled; live-verified
      in own reset kernel (async sleep + await proc.run both die at deadline,
      children killed, kernel free).
- [x] 2026-12-15 — Rust /mcp streamable-HTTP MCP server (canvas.rs): initialize,
      notifications/initialized (202), tools/list, tools/call, ping; show_html
      {target, title?}. Verified with a REAL fastmcp Client from the crow-cli
      venv against the live debug host: list/call/state/close all round-trip.
- [x] 2026-12-15 — Backend owns ALL canvas state: canvas table (single row),
      GET /api/canvas, POST /api/canvas/close; CORS for the cross-origin dev
      flow. cargo tests cover set/get/close + CORS.
- [x] 2026-12-15 — GET /canvas/file?path= serving: MIME by extension (html
      default), 404 on missing; show_html rejects a nonexistent file with
      isError so the agent can fix it. cargo tests cover bytes/MIME/404.
- [x] 2026-12-15 — bridge.rs inject_host_mcp merges {type:"http",
      name:"crow-fun", url:…/mcp, headers:[]} into session/new/resume/load
      mcpServers (merge not clobber, stale crow-fun replaced). Proven live:
      session/new with mcpServers:[] → agent found and called show_html.
- [x] 2026-12-15 — CanvasPanel (canvas-panel.tsx): polls GET /api/canvas 2s,
      iframe (url direct / file via /canvas/file), title bar, close via API,
      open-in-new-tab; wired into web.tsx non-jackpot branch, jackpot
      untouched. 5 new bun tests (real component + real Bun.serve backend).
- [x] 2026-12-15 — Live e2e on 16498 with the DEBUG binary (user directive):
      real agent wrote demo.html and called show_html (file target renders,
      screenshot /tmp/canvas-file.png); URL target example.com renders too
      (/tmp/canvas-url.png, /tmp/canvas-final.png). Close via UI detaches the
      panel. Zero console errors.
- [x] 2026-12-15 — Full gate: web:typecheck ✓, chat:test 143 ✓, web:build ✓,
      web:e2e 11 ✓ (stub agent now answers the canvas contract), cargo test
      16 ✓. Committed with Session-Id trailer.

## Deferred (user explicitly parked — do NOT work these now)
- cwd as an agent-init argument so two tabs don't step on each other (much later)
- landing page → dashboard transition, "proper app/website"
- langfuse-style observability, notes/filesystem, typst, atproto ("Everything App")

## Standing directives
- Backend owns state; frontend is fully API-driven. No assistant-ui hosted
  services ever (see AGENTS.md); public file fetches only.
- crow-cli MCP client facts (verified in source): FastMCP Client +
  MCPConfigTransport, name_as_prefix=False (bare tool names), ACP HttpMcpServer
  {type:"http", name, url, headers:[{name,value}]}; client merges config.yaml
  servers with client-passed ones by name.
