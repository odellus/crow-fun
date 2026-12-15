## **DO NOT ASK USER FOR FEEDBACK — THIS IS THE USER FEEDBACK.**
## **DO NOT ASK USER FOR NEXT STEPS — THESE ARE THE NEXT STEPS.**

Build: `bun run build`. Gate: `bun run web:typecheck && bun run chat:test && bun run web:build && bun run web:e2e` + `cargo test` in backend/.
Current trajectory: 1 (done) → 2 (port fallback + live test on 16498) → 3 → 4 → 5 → 6 → 7 → 8.

# Sprint: show_canvas editor mode (2026-12-14)

Build: `bun run build`. Gate: `bun run web:typecheck && bun run chat:test && bun run web:build` + `cargo test` in backend/.
Prior art: ~/src/TOSS (axum 0.8 + @uiw/react-codemirror). Scope: single-file
open/edit/save + lazy tree right + resize/collapse. NO collab/LSP/terminal/git.

1. [x] 2026-12-15 — Backend: mode column + migration (db.rs), show_canvas tool +
   show_html alias + editor endpoints (canvas.rs). Verified: cargo test 20/20
   green incl. old_canvas_table_gains_the_mode_column, alias + unknown-mode,
   editor round-trip (dirs-first list, read, write persists, 404 edges).
2. [x] 2026-12-15 — Deps installed in packages/chat (react-resizable-panels
   pinned 3.0.6; v4 is an API rewrite).
3. [x] 2026-12-15 — editor-canvas.tsx (7 tests) + canvas-panel.tsx mode routing
   + per-tab client identity (db/bridge/canvas + web.tsx sessionStorage).
   chat:test + typecheck green; cargo 22/22; two-browser isolation proven.
4. [x] 2026-12-15 — Gate green (typecheck, chat:test, web:build, cargo 22/22);
   live editor eyeball done (highlighting, collapse, drag-resize). Release
   restart of 8787 CANCELLED by user — dev flow instead: vite 16498 proxy →
   debug 16499, plain URL verified (101 ws upgrade through proxy).

1. [x] 2026-12-15 — crow-cli execute timeout = immediate interrupt. Done:
   kernel.py deadline branch reuses the abandon SIGINT machinery, collects the
   death throes (timed_out=true), frees the kernel; proc.run kills the child
   group on cell interrupt; docstrings + HARNESS prompt updated. Verified by
   real-kernel tests (interrupt/resync/stubborn-cell) + real-process cancel
   test; 1107 unit+mcp, 210 integration green. Commit 8cda0010; bootloader
   reinstalled.
2. [x] 2026-12-15 — Port fallback done (commit 46944a8, live-proven). Execute
   timeout live test done: async interrupt bug found (CPython 3.13 wakeup-fd
   regression), fixed in crow-cli 938da81a, verified in own reset kernel.
3. [x] 2026-12-15 — /mcp + show_html + canvas state + APIs done (canvas.rs,
   db.rs). Real fastmcp Client round-trip verified live.
4. [x] 2026-12-15 — bridge.rs inject_host_mcp (new/resume/load, merge not
   clobber). Proven live: empty mcpServers → agent called show_html.
5. [x] 2026-12-15 — /canvas/file serving (MIME, 404) + CORS on canvas routes.
6. [x] 2026-12-15 — CanvasPanel wired into web.tsx; jackpot untouched; 5 new
   bun tests; browser eyeball: file + URL targets, close via UI.
7. [x] 2026-12-15 — Live e2e on 16498 with the DEBUG binary (user directive):
   file + URL targets render, screenshots, zero console errors.
8. [x] 2026-12-15 — Full gate green (typecheck, 143 chat tests, build, 11
   e2e, 16 cargo tests), committed with Session-Id trailer.
