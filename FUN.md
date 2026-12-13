# FUN.md — crow-fun jackpot chat: comprehensive idea + handoff

> **Compaction / handoff doc.** A fresh agent reads this to continue. Read the
> TARGET section first, then "What we have", then the Astra workflow. Everything
> here is verified against the live repo unless marked otherwise.

---

## 0. THE TARGET — `image-chat.png` (point the next agent here)

**`/home/thomas/src/crow-fun/image-chat.png` is THE target.** PNG, **756 × 1344**
(same dimensions as `image3.png`, so the sprite-atlas technique transfers
directly). The user's instruction: *"write down the comprehensive idea and point
the next agent at image-chat.png as our target."* The current build is based on
`image3.png` and is **close but not the final target** — `image-chat.png` is the
next, richer iteration. **It must look like the picture.** The user has repeated
"it needs to look like the picture" across every round; treat fidelity to the
reference as the top priority, then constant motion, then chat usability.

### What `image-chat.png` shows (describe to Astra / match this)

A maximalist casino-jackpot poster where **the chat interface IS a slot machine
embedded in the center of a celestial pantheon**, on a **starry NIGHT sky** (dark
blue/indigo, stars, fireworks) — NOT the golden daytime sky of `image3.png`.

**Top — celestial tier (starry night):**
- Winged marquee-bulb banner: **"CROW-CLI AGENT HARNESS"** / sub-line
  **"crow-fun | !لَقَدْ فُزْتَ بِالْجَائِزَةِ الْكُبْرَى"** (Arabic: "you have won
  the grand prize!"). Gold wings flanking a red bulb-framed plate.
- A **multi-armed Hindu deity** (blue-skinned, crowned, halo, holding sword /
  lotus / trident / mace — Vishnu/Krishna-like) center-top. **NEW vs image3.**
- Two white-bearded **sages** floating in clouds (left in blue robes, right in
  gold).
- A large ornate **golden dragon winding across the middle**, its body carrying
  **Arabic calligraphy**. **NEW styling vs image3's two corner dragons.**
- Fireworks, confetti, blue/purple/gold clouds, stars. Purple velvet side
  curtains.

**Middle — deity row (each with a radiant halo), against curtains/stars:**
- **Golden Buddha** (left, seated, red/orange robe).
- **Jesus** (center-left, **blue robe, Sacred Heart** glowing on chest). **NEW
  styling vs image3's white/red robe.**
- **Laughing Budai** (center-right, gold, big belly, beads).
- **Taylor-Swift-like gold-gowned figure** (right).

**Center — THE CHAT, styled as a jackpot slot machine, framed in marquee bulbs:**
- A chat bubble with a swirl logo: **"AGENT ONLINE: CROW-CLI HARNESS DEPLOYED!
  Ready to spin task…"**
- A **terminal / prompt box**: `> curl -sS https://crow-cli.io | bash` with
  caption **"ENTER PROMPT TO SPIN HARNESS"**.
- A **slot-machine panel**: **777 reels**, a round **"SPIN & HARNESS AGENTS"**
  button, a green **"AUTO-SPIN"** button, **"BET: 100% AGENT POWER"**.
- Readouts: **"JACKPOT: $999,999,999"** / **"WINNER: YOU!"** / **"TOKENS:
  UNLIMITED"**.
- A gold banner: **"IT'S MY FAVORITE HARNESS" — YAHWEH**.

**Bottom — treasure tier:**
- **Golden lion** (left). **NEW vs image3.**
- **Tiger** (center), **maneki-neko** (center-right, gold), two **green money
  toads** (left & right), red envelopes with 福, coins, bamboo.
- Buttons: **"CLAIM BIG WIN NOW!"** / **"PULL LEVER / SPIN NOW!"** /
  **"DOWNLOAD CROW-CLI crow-fun"**.
- Footer: **"FREE DOWNLOAD · ZERO LATENCY AGENT HARNESS · SPIN NOW!"** +
  `curl -sS https://crow-cli.io | bash`.

### The delta from what we have (image3) to the target (image-chat)
1. **Sky:** golden day → **starry night** (indigo, stars, fireworks).
2. **Chat placement/style:** plain opaque dock at the bottom → **chat as a
   bulb-framed slot-machine panel in the CENTER**, with terminal prompt, 777
   reels, spin/auto-spin buttons, jackpot/winner/tokens readouts. The pantheon
   surrounds it (deity row above, treasure tier below).
3. **New figures:** multi-armed Hindu deity, calligraphy dragon, golden lion,
   sacred-heart Jesus.
4. **Composition:** poster-with-embedded-interface, not poster-above-interface.

---

## 1. The comprehensive idea (the vision)

A **maximalist casino-jackpot theme for the crow web chat**: purple velvet, gold
filigree, marquee bulbs, confetti, 777 slots, winged glitter headers, and a
**pantheon of constantly-moving floating deities**. The chat is not merely
decorated — it is presented as **the jackpot machine itself**, set inside a
celestial poster. The deities float/bob continuously (no still intervals). The
execute tool's formatting, code highlighting, and diffs must stay **intact and
readable** no matter how loud the theme gets.

Hard user requirements, in priority order:
1. **It must look like the picture** (now `image-chat.png`).
2. **Constantly moving** — "floating deities", always in motion.
3. **Chat usable** — docked/framed so the pantheon is visible; tool cards readable.

---

## 2. What we have (current state, verified)

### Architecture
- **Backend** (`backend/`, Rust): a proxy that spawns an ACP agent (configurable
  command, default `crow-cli acp2`), owns state in **SQLite**, embeds/serves the
  frontend. Uses `agent-client-protocol` crate **5.6.1** (reference:
  `~/.agents/crow/src/crow/crates/crow-client`). Modules: `host.rs`/`negotiate.rs`
  (ACP proxy), `db.rs` (SQLite tap, whole+chunk messages, v2 finalize on idle),
  `bridge.rs` (empty cwd → `std::env::current_dir()` for session/new|resume|load),
  `settings.rs` (settings.yaml), `assets.rs` (rust-embed frontend), `main.rs`
  (APIs `/api/settings`, `/api/status`).
  - **Debug build reads `packages/web/dist` from disk at runtime** → frontend
    changes need only `bun run web:build`, **no backend restart**. rust-embed = "8"
    (release embeds at compile time; debug reads from disk).
  - `assets.rs::serve` serves ANY file in dist by path (so `/jackpot/image3.png`
    works), with SPA fallback to index.html.
- **Frontend** (bun): `packages/chat` (the `@crow/chat` app), `packages/aui/*`
  (vendored prebuilt assistant-ui dists, committed), `packages/web` (browser host,
  **NOT a workspace member** — isolated linker, own install). Vite **root is
  `packages/chat`**, `base: "./"`, output `packages/web/dist`. **Public assets go
  in `packages/chat/public/`** (vite copies to dist root).
- **Settings dialog** has an **AgentCard** (GET/PUT `/api/settings`:
  command/cwd/env/status); legacy Form under an Advanced collapsible.

### The jackpot theme (current visual = image3-based pantheon stage)
`packages/chat/src/themes/jackpot.css` + `packages/chat/src/components/jackpot/`:
- `shared.ts` — `jpClass`, `useJackpotId`, `JackpotChildrenProps` (all exported).
- `pantheon.tsx` — **THE CURRENT HERO** (commit 80d2bd8). Uses `image3.png` as a
  **sprite atlas**: `<image href="/jackpot/image3.png" width=756 height=1344>` in
  `<defs>`, hand-authored SVG `clipPath`s isolate each figure, each floated
  independently over a procedural golden sky (sunburst, clouds, fireworks,
  falling coins/confetti/red envelopes, velvet curtains, coin banks).
  `viewBox="0 0 756 570"`. Figures: title, buddha, jesus, goldenFigure, budai,
  3 sages, 2 lions, 2 tigers, cat (+ separate paw), 2 toads, bamboo, 2 ingots,
  2 dragons (body+head+whisker). Continuous CSS motion via `--ph-period`/
  `--ph-phase` (negative delays → alive on frame 1), `ph-float`/`ph-joyful-float`/
  `ph-lion-dance`/`ph-toad-hop`/`ph-dragon-*`/`ph-cat-wave`/`ph-cloud-drift`/
  `ph-firework-bloom`/`ph-fall`/`ph-tumble`/`ph-sun-turn` keyframes.
  `artworkSrc` prop defaults `/jackpot/image3.png`; `showTitle` prop.
- `screen-buddha.tsx` — **SUPERSEDED** single-Buddha watermark (commit 34de526),
  still exported but **no longer rendered**. Inert scoped CSS. Can be deleted.
- `marquee-frame.tsx`, `winged-banner.tsx`, `dragon-divider.tsx`,
  `maneki-neko.tsx`, `confetti-burst.tsx` (+`JackpotTurnCelebration`),
  `slot-counter.tsx` (+`JackpotContextGauge`), `velvet-backdrop.tsx` — earlier
  theme pieces (commit 32cb838), still used in chrome/composer/gauge.
- `index.ts` re-exports all of the above.

### Layout (`packages/chat/src/web.tsx`, current)
Jackpot renders a **stage**: `.jp-stage` (CSS grid) →
`.jp-stage__hero` (`<Pantheon/>`, ~56% height via `--jp-stage-height`) +
`.jp-stage__marquee` (12px bulb divider) + `.jp-dock` (header `.jp-chrome` +
`.jp-dock__workspace` [sidebar `.jp-sidebar-frame` + `.jp-dock__main` →
`.jp-dock__thread.jp-reading-surface` (opaque #190e27, holds `ChatThread` which
includes the composer) + `JackpotRail` confetti]). Non-jackpot themes keep the
plain full-height flex layout. `ChatSession` is pure context providers (no DOM
wrapper) so its render-prop children land directly in the dock grid.
- **Host adaptation CSS:** `.jp-dock__thread { overflow:hidden }` (the aui thread
  owns its own viewport scroll — don't double-scroll); `.jp-reading-surface
  .aui-thread-root`/`.aui-thread-viewport-footer` transparent; composer shell
  opaque. Keep card/tool/code/diff surfaces **opaque**.
- Theme toggle: sparkles icon → `jackpot`; persists `localStorage["crow-chat.theme"]`.
  `lib/theme.ts` `THEMES = [system, light, dark, macchiato, jackpot]`,
  `useThemeName()` reads `<html data-theme>`.

### Commits (main, tree clean)
```
80d2bd8 feat: living pantheon stage — floating deities above, chat docked below
34de526 feat: monumental animated ScreenBuddha behind the jackpot reading glass
32cb838 feat: jackpot theme — velvet, marquee bulbs, wings, dragon, neko, confetti, slots
1b14d8f feat: Rust host — ACP crate proxy, SQLite state, settings.yaml
8d2cbad feat: crow chat frontend, bun workspaces, host-backed settings
47d6d11 chore: theme reference images and eva registry research
```
Provenance files committed: `astra-jackpot.md`, `astra-jackpot-css.md`,
`astra-buddha.md`, `astra-pantheon.md` (full Astra replies). Reference images
`image1/2/3.png` + **`image-chat.png`** at repo root; `image3.png` also copied to
`packages/chat/public/jackpot/image3.png` (the served atlas).

### Verified green (last round)
6 Rust tests, **138 chat tests**, **8 browser e2e**, typecheck. Live browser vs
real agent: zero-config connect, prompt→reply, SQLite materialization, pantheon
renders + continuous motion, execute tool cards readable in the dock, zero
console errors. Asset serves `/jackpot/image3.png` → 200 image/png.

---

## 3. Environment & how to run

- **cwd** `/home/thomas/src/crow-fun`. **Session id**
  `tangible-quiet-shellfish-of-correction` — **every commit needs a
  `Session-Id:` trailer** (use the *current* session's id, not necessarily this one).
- **Backend live:** port **8791**, data-dir `/tmp/crow-fun-e2e`, log
  `/tmp/crow-proc/logs/tmpgr61b09c.log`. Test URL **http://127.0.0.1:8791**.
  `proc.start` returns a **wrapper pid** — kill the **real binary pid** from `ps`.
- **Scripts** (root `package.json`): `web:dev`, `web:build`, `web:typecheck`,
  `chat:typecheck`, `chat:test`, `web:e2e`, `stub`. Run with `bun run <script>`.
  Gate: `bun run web:typecheck && bun run chat:test && bun run web:build && bun run web:e2e`.
- **e2e** needs a built dist + chromium (`bunx playwright install chromium` once).
  e2e spins its own stub agent + dist server; **not** the live backend.
- **Kernel is persistent** (one IPython process). `fs/edit/write/proc/web/memory/
  vision/sg` preloaded; call with `await`. **`fs.read(...).text` includes
  line-number gutters — NEVER write it back.** `fs.glob(path=, pattern=)`.
  `vision.file(path)` brings an image into the conversation. Grep with
  `from ripgrep_rs import search`; structural with `sg`. Commands via `proc.run`
  (blocks) / `proc.start` (detaches). git always `git --no-pager`.
- **Screenshot recipe:** write a temp `packages/web/*.tmp.ts` importing
  `playwright`, `bun run` it from `packages/web`, then **delete it**. Set
  `localStorage["crow-chat.theme"]="jackpot"` via `addInitScript`, goto 8791,
  click `getByTestId("new-thread")` (the page auto-resumes the newest real session
  — your own — which is never idle; e2e/tests must click new-thread). Probe
  `getComputedStyle(...).transform` at two times to prove motion.

---

## 4. Astra consultation workflow (the expensive brain)

- Kernel state (live this session): `astra_client` (OpenAI client),
  `ASTRA_MODEL = "openai/gpt-6.3-astra"`, `astra_messages` (list, **10 turns**,
  includes the 3 reference images from turn 1), and:
  ```python
  def ask_astra(prompt=None, images=None, max_tokens=64000, save=None):
      # appends a user turn (text + base64 image paths), calls Astra, appends
      # assistant reply, optionally saves full reply to `save`. RETURNS str.
  ```
  **`ask_astra` is SYNCHRONOUS — do NOT `await` it** (awaiting its str return
  raises `TypeError: object str can't be used in 'await' expression`; the call
  still runs and saves, but the cell errors). Call `r = ask_astra(...)` plainly;
  give the cell a large `timeout`.
- **max_tokens = 64000** (bumped from 16k after truncation). **Read Astra's FULL
  replies honestly** — the cheap model reads the expensive model's output. Save
  each reply to `astra-<topic>.md` and read it in chunks (find fences/headings
  with `re.finditer(r"^(#{1,3} .*|```\w*)$", reply, re.M)`).
- **The sprite-atlas technique is Astra's invention** (astra-pantheon.md): use the
  supplied poster PNG as an SVG `<image>` atlas, hand-author `clipPath` contours
  per figure, float each independently. This preserves the actual painted
  identities instead of approximating with generic SVG. **Astra hand-authors
  contours against the 756×1344 reference WITHOUT rendering them — contour
  refinement against the real asset is the first visual QA pass.** (For image3
  the contours came out clean; verify for image-chat.)
- Astra's standing rules: `jpClass`/`useJackpotId` from `./shared`,
  `[data-theme="jackpot"]`-scoped CSS, **deterministic CSS animations** (no
  timers/state/random), negative animation delays for instant life,
  reduced-motion + forced-colors handled, keep functional surfaces opaque.
- **To start the next round:** send `image-chat.png` (and optionally a current
  screenshot) to Astra via `ask_astra`, tell it the current build is image3-based
  and the NEW target is image-chat.png, and ask it to redesign toward the picture
  (starry sky, slot-machine chat frame, new figures). Ask it to stop cleanly at a
  component boundary if it runs out of room, then continue.

---

## 5. Traps / errors overcome (don't re-hit these)

- **wrapper-pid kill → port conflict:** kill the real binary pid from `ps`, not
  the `proc.start` wrapper.
- **stale e2e db missing `usage` col:** wipe data-dir + restart.
- **page auto-resumes newest real session** (your own, never idle): click
  `new-thread` in tests/screenshots.
- **`session/new` Internal error:** empty cwd (MCP spawn ENOENT) + nonexistent
  `mcp2` server. bridge.rs fills empty cwd; mcp config key is `mcp` not `mcp2`.
- **dialog taller than viewport:** DialogContent `max-h-[calc(100%-2rem)]
  overflow-y-auto`.
- **playwright chromium missing:** `bunx playwright install chromium`.
- **fs.read gutters written back into files:** regenerate from kernel blocks,
  never write `.text` back.
- **shared.ts helpers unexported:** add `export`.
- **Astra 16k truncation:** follow-up turn, then 64000 default.
- **`await ask_astra(...)` TypeError:** it's sync; call without await.
- **double scrollbar in dock:** aui thread owns viewport scroll;
  `.jp-dock__thread { overflow:hidden }`.

---

## 6. Next steps (plan for the next agent)

1. **Send `image-chat.png` to Astra** (section 4). Frame it: current build =
   image3 pantheon stage; NEW target = image-chat.png; must look like the picture;
   starry night sky; chat as a bulb-framed slot-machine panel in the center;
   add the Hindu deity / calligraphy dragon / lion / sacred-heart Jesus; keep
   execute tool cards readable; constant motion.
2. **Read the full reply**, extract components/CSS (strip fences, no gutters).
   Likely a new atlas from `image-chat.png` (copy to
   `packages/chat/public/jackpot/image-chat.png`), a starry-sky scene, and a
   slot-machine chat frame (terminal prompt + 777 reels + spin/auto-spin +
   jackpot/winner/tokens readouts) wrapping the real `ChatThread`.
3. **Wire `web.tsx`** to the new composition; keep non-jackpot themes unchanged;
   keep tool/code/diff surfaces opaque.
4. **Verify:** `web:typecheck && chat:test && web:build && web:e2e`; browser
   screenshots (idle + motion) vs `image-chat.png`; zoom crops for clip quality;
   real-thread readability; zero console errors.
5. **Commit** with the current session's `Session-Id:` trailer. Save the Astra
   reply as `astra-<topic>.md` provenance.
6. Optional cleanup: delete superseded `screen-buddha.tsx` + its CSS block.
7. Still open from the original plan: **root build orchestration** (bun build →
   `cargo build --release` embeds dist).

---

## 7. Commit convention

```
git commit -m "feat: ...

Session-Id: <current-session-id>"
```
Never omit the trailer; never use a session id that isn't yours. Stage all
necessary files (`git status` first); don't commit node_modules/, dist/,
backend/target/, .env, logs. The served atlas PNG under `public/` IS a legitimate
committed asset (required for the build), not a build artifact.
