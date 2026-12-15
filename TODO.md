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
- [ ] Frontend deps (all MIT, commoditized): @uiw/react-codemirror,
      @codemirror/language-data, react-resizable-panels, react-arborist.
- [ ] editor-canvas.tsx: CM6 editor (TOSS patterns) + file explorer RIGHT,
      resizable (react-resizable-panels) + collapsible; open/edit/Cmd-S save.
      Verify: bun tests against real Bun.serve stub; browser eyeball.
- [ ] canvas-panel.tsx routes mode=editor to EditorCanvas, html keeps iframe.
      Verify: existing canvas tests stay green + new mode test.
- [ ] Full gate: web:typecheck, chat:test, web:build, cargo test; release
      build -j6; restart 8787 same command; live show_canvas editor demo.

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
- editor tab (CodeMirror, word wrap, syntax highlighting), file explorer
- langfuse-style observability, notes/filesystem, typst, atproto ("Everything App")

## Standing directives
- Backend owns state; frontend is fully API-driven. No assistant-ui hosted
  services ever (see AGENTS.md); public file fetches only.
- crow-cli MCP client facts (verified in source): FastMCP Client +
  MCPConfigTransport, name_as_prefix=False (bare tool names), ACP HttpMcpServer
  {type:"http", name, url, headers:[{name,value}]}; client merges config.yaml
  servers with client-passed ones by name.
