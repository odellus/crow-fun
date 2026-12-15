import { StrictMode, useCallback, useLayoutEffect, useMemo, useRef, useState } from "react";
import { createRoot } from "react-dom/client";
import { Settings2Icon } from "lucide-react";
import {
  Panel,
  PanelGroup,
  PanelResizeHandle,
  type ImperativePanelHandle,
} from "react-resizable-panels";
import { useAcpConnectionState, useAcpSessionTitle } from "@assistant-ui/acp";
import { JackpotMachine, JackpotWelcome } from "@/components/jackpot/machine";
import { useThemeName } from "@/lib/theme";
import { cn } from "@/lib/utils";
import { CanvasPanel } from "@/components/canvas-panel";
import { ChatSession, ChatThread } from "@/components/chat-session";
import { ContextGauge } from "@/components/context-meter";
import { ModelSelector } from "@/components/model-selector";
import { SettingsDialog } from "@/components/settings-dialog";
import { ThreadSidebar } from "@/components/thread-sidebar";
import { ThemeToggle } from "@/components/theme-toggle";
import { Button } from "@/components/ui/button";
import { parseMcpConfig } from "@/lib/mcp-config";
import {
  endpointOf,
  readSettings,
  saveSettings,
  SETTINGS_SCRIPT_ID,
  type ResolvedSettings,
  type WebSettings,
} from "@/lib/web-settings";
import "./index.css";

/**
 * The browser host — `vscode.tsx`'s sibling, and the reason `ChatSession` never
 * knew where it was running.
 *
 * Three things differ from the editor, and all three are about who supplies
 * what:
 *
 * 1. **Settings.** The extension injects a JSON blob into the webview's HTML;
 *    a page reads the same blob when the agent serves it (`SETTINGS_SCRIPT_ID`,
 *    the identical id) and otherwise falls back to the URL query and
 *    localStorage. `lib/web-settings` owns the precedence.
 * 2. **Sessions.** VS Code puts the session menu on the view title, so
 *    `vscode.tsx` publishes the runtime's thread list over postMessage and the
 *    native half mirrors it into a QuickPick. Here `ThreadSidebar` reads the
 *    same runtime state directly — no bridge, because there is nothing on the
 *    other side of one.
 * 3. **Theme.** The webview follows the workbench's body classes; a page owns
 *    the choice, so `ThemeToggle` drives `lib/theme`'s `useTheme`.
 *
 * Everything else — the thread, the tool cards, the composer, the queue,
 * compaction, markdown — is `@crow/chat`, unchanged. There is no `vscode.css`
 * here and no `acquireVsCodeApi` anywhere in this file.
 */

const browser = typeof window !== "undefined" && typeof document !== "undefined";
const storage = browser ? window.localStorage : null;
const pageOrigin = browser ? window.location.origin : undefined;

/**
 * This tab's canvas identity. sessionStorage is per-tab: a new tab is a new
 * identity (like a new Google search — tabs don't sync), a reload keeps it.
 * The id rides the /acp websocket as ?client=, the bridge stamps it onto the
 * MCP URL it injects into this tab's sessions, and CanvasPanel polls with it,
 * so an agent's canvas lands in exactly the tab that owns the session.
 * randomUUID needs a secure context; LAN http gets the fallback.
 */
function tabClientId(): string {
  if (!browser) return "default";
  const existing = window.sessionStorage.getItem("crow-canvas-client");
  if (existing) return existing;
  const id =
    typeof crypto !== "undefined" && "randomUUID" in crypto
      ? crypto.randomUUID()
      : `tab-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 10)}`;
  window.sessionStorage.setItem("crow-canvas-client", id);
  return id;
}
const tabClient = tabClientId();

const initial: ResolvedSettings = readSettings({
  search: browser ? window.location.search : "",
  storage,
  injected: browser ? (document.getElementById(SETTINGS_SCRIPT_ID)?.textContent ?? null) : null,
  origin: pageOrigin,
});

/** The full-width action row: a page has the room the sidebar does not. */
function ComposerStatus() {
  return (
    <>
      <ModelSelector />
      <ContextGauge />
    </>
  );
}

const DOT: Record<string, string> = {
  connected: "bg-success",
  connecting: "bg-warning animate-pulse",
  disconnected: "bg-muted-foreground/50",
};

/** The header row. Inside `ChatSession`, because the connection state and the
 *  session title are the runtime's, not the page's. */
function Chrome({ endpoint, onOpenSettings }: { endpoint: string; onOpenSettings(): void }) {
  const state = useAcpConnectionState();
  const title = useAcpSessionTitle();
  const jackpot = useThemeName() === "jackpot";
  return (
    <header className={cn("flex items-center gap-2 border-b px-3 py-1.5", jackpot && "jp-chrome")} data-testid="chrome">
      <span
        aria-hidden
        data-testid="connection-dot"
        data-state={state}
        className={`size-2 shrink-0 rounded-full ${DOT[state] ?? DOT.disconnected}`}
      />
      <span className="text-muted-foreground truncate font-mono text-xs" data-testid="endpoint" title={endpoint}>
        {title || endpoint}
      </span>
      <span className="text-muted-foreground shrink-0 text-[11px]" data-testid="connection-state">
        {state}
      </span>
      <div className="ml-auto flex items-center gap-1">
        <ThemeToggle />
        <Button
          variant="ghost"
          size="sm"
          data-testid="open-settings"
          aria-label="Settings"
          title="Settings"
          className="size-7 p-0"
          onClick={onOpenSettings}
        >
          <Settings2Icon aria-hidden className="size-4" />
        </Button>
      </div>
    </header>
  );
}

function App() {
  const [resolved, setResolved] = useState<ResolvedSettings>(initial);
  const [settingsOpen, setSettingsOpen] = useState(false);
  // The chat/canvas split. CanvasPanel stays mounted while closed (it is the
  // poll that learns the canvas opened); its panel collapses to zero instead.
  const [canvasOpen, setCanvasOpen] = useState(false);
  const canvasPanel = useRef<ImperativePanelHandle | null>(null);
  useLayoutEffect(() => {
    const p = canvasPanel.current;
    if (!p) return;
    if (canvasOpen) p.expand();
    else p.collapse();
  }, [canvasOpen]);
  const jackpot = useThemeName() === "jackpot";
  const { settings, warnings, error } = resolved;
  const mcp = useMemo(() => parseMcpConfig(settings.mcpConfig), [settings.mcpConfig]);
  const endpoint = endpointOf(settings, pageOrigin);
  // The canvas API lives on the same host as the ACP endpoint — derive its
  // HTTP origin from the ws(s) URL so a page served from elsewhere (the dev
  // static server) still reads the backend that owns the state.
  const apiBase = useMemo(() => {
    const u = new URL(endpoint, pageOrigin ?? "http://localhost");
    const proto = u.protocol === "wss:" ? "https:" : u.protocol === "ws:" ? "http:" : u.protocol;
    return `${proto}//${u.host}`;
  }, [endpoint]);
  const save = useCallback((next: WebSettings) => {
    saveSettings(storage, next);
    // Re-read rather than adopt `next`: storage is the source of truth from here
    // on, and a field the user cleared has to come back as the default.
    setResolved(readSettings({ storage, injected: null, origin: pageOrigin }));
    setSettingsOpen(false);
  }, []);
  // A different endpoint, directory, protocol or tool supply is a different
  // agent, so the session is remounted rather than asked to move: `key` is the
  // only remount guarantee React gives, and a half-migrated runtime is a
  // thread that shows one agent's history over another's connection.
  const sessionKey = JSON.stringify([endpoint, settings.cwd, settings.protocol, mcp.servers]);

  if (mcp.error) {
    return (
      <p role="alert" className="p-4 text-sm">
        Invalid MCP configuration: {mcp.error}
      </p>
    );
  }

  const sessionUrl = `${endpoint}${endpoint.includes("?") ? "&" : "?"}client=${encodeURIComponent(tabClient)}`;
  const session = (
    <ChatSession
      key={sessionKey}
      url={sessionUrl}
      cwd={settings.cwd}
      mcpServers={mcp.servers}
      protocol={settings.protocol === "auto" ? "auto" : (Number(settings.protocol) as 1 | 2)}
    >
      {(sessionError) =>
        jackpot ? (
          <JackpotMachine chrome={<Chrome endpoint={endpoint} onOpenSettings={() => setSettingsOpen(true)} />}>
            {(error ?? sessionError) && (
              <p role="alert" className="text-destructive border-b px-3 py-1.5 text-xs" data-testid="session-error">
                {error ?? sessionError}
              </p>
            )}
            <ChatThread composerStatus={ComposerStatus} welcome={JackpotWelcome} />
          </JackpotMachine>
        ) : (
          <div className="flex h-full min-h-0">
            <ThreadSidebar collapsible />
            <div className="relative flex h-full min-h-0 min-w-0 flex-1 flex-col">
              <Chrome endpoint={endpoint} onOpenSettings={() => setSettingsOpen(true)} />
              {(error ?? sessionError) && (
                <p role="alert" className="text-destructive border-b px-3 py-1.5 text-xs" data-testid="session-error">
                  {error ?? sessionError}
                </p>
              )}
              <PanelGroup direction="horizontal" className="min-h-0 flex-1">
                <Panel minSize={25}>
                  <main aria-label="Crow chat" data-host="web" className="crow-chat-layout flex h-full w-full min-h-0 min-w-0 flex-col">
                    <div className="min-h-0 flex-1">
                      <ChatThread composerStatus={ComposerStatus} />
                    </div>
                  </main>
                </Panel>
                <PanelResizeHandle
                  disabled={!canvasOpen}
                  data-testid="canvas-split"
                  className={cn(
                    "bg-border transition-colors hover:bg-primary data-[resize-handle-state=drag]:bg-primary",
                    canvasOpen ? "w-1 cursor-col-resize" : "w-0",
                  )}
                />
                <Panel ref={canvasPanel} defaultSize={50} minSize={20} collapsible collapsedSize={0}>
                  <CanvasPanel apiBase={apiBase} clientId={tabClient} onOpenChange={setCanvasOpen} />
                </Panel>
              </PanelGroup>
            </div>
          </div>
        )
      }
    </ChatSession>
  );
  const settingsDialog = (
    <SettingsDialog
      open={settingsOpen}
      onOpenChange={setSettingsOpen}
      settings={settings}
      warnings={warnings}
      onSave={save}
    />
  );
  return (
    <div className="h-full">
      {session}
      {settingsDialog}
    </div>
  );
}

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <App />
  </StrictMode>,
);
