#!/usr/bin/env bun
/**
 * The debug host: rebuild the page and serve it on its OWN port (default
 * 16497), pointed at the crow-fun backend already running on 8787 — so UI work
 * can be checked against the live agent without touching the port the current
 * session is served from. The page gets its agent through the injected
 * `crow-acp-settings` blob (the `<!--crow-settings-->` placeholder), which
 * outranks query and localStorage, so no settings fiddling is needed.
 *
 *   ./dev/debug-serve.ts                    # build, serve 16497 -> backend 8787
 *   ./dev/debug-serve.ts --no-build         # serve the existing dist as-is
 *   ./dev/debug-serve.ts --port 16498 --backend 8787
 *
 * Or from the repo root: `bun run --cwd packages/web debug`.
 */

import { resolve } from "node:path";
import { startDistServer } from "./serve-dist";

const argv = process.argv.slice(2);

function option(name: string, fallback: string): string {
  const at = argv.indexOf(`--${name}`);
  const value = at === -1 ? undefined : argv[at + 1];
  return value === undefined || value.startsWith("--") ? fallback : value;
}

const host = option("host", "127.0.0.1");
const port = Number(option("port", "16497"));
const backend = Number(option("backend", "8787"));

if (!argv.includes("--no-build")) {
  const build = Bun.spawnSync(["bun", "run", "build"], {
    cwd: resolve(import.meta.dir, ".."),
    stdout: "inherit",
    stderr: "inherit",
  });
  if (build.exitCode !== 0) process.exit(build.exitCode ?? 1);
}

const server = startDistServer({
  host,
  port,
  // Follow the browser's own hostname: with --host 0.0.0.0 the page may arrive
  // via localhost or the LAN address, and the agent URL must match whichever.
  settings: (request) => ({ url: `ws://${new URL(request.url).hostname}:${backend}/acp` }),
});
console.log(`debug page at ${server.url} -> agent on port ${backend} (same hostname the browser used)`);
