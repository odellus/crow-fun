import { useCallback, useEffect, useState } from "react";
import { ExternalLinkIcon, XIcon } from "lucide-react";
import { Button } from "@/components/ui/button";
import { EditorCanvas } from "@/components/editor-canvas";
import { TerminalCanvas } from "@/components/terminal-canvas";

/**
 * The canvas panel — a window onto backend-owned state, nothing more. The
 * agent's `show_canvas` MCP tool writes one SQLite row; this component polls
 * `GET /api/canvas` and renders what it finds: mode `html` in an iframe,
 * mode `editor` as CodeMirror + file explorer. Closing calls
 * `POST /api/canvas/close` and lets the next poll confirm it: the panel never
 * decides on its own that the canvas is shut.
 */

export type CanvasState = {
  open: boolean;
  target?: string;
  title?: string;
  kind?: "url" | "file" | "dir";
  mode?: "html" | "editor" | "terminal";
  updatedAt?: string;
};

const POLL_MS = 2000;

/** The iframe's src: URLs go straight in, files come back through the host. */
export function canvasSrc(apiBase: string, canvas: CanvasState): string | null {
  if (!canvas.open || !canvas.target || canvas.mode === "terminal") return null;
  return canvas.kind === "file"
    ? `${apiBase}/canvas/file?path=${encodeURIComponent(canvas.target)}`
    : canvas.target;
}

export function CanvasPanel({ apiBase, clientId = "default", onOpenChange }: {
  apiBase: string;
  clientId?: string;
  onOpenChange?: (open: boolean) => void;
}) {
  const [canvas, setCanvas] = useState<CanvasState>({ open: false });
  const clientQuery = `client=${encodeURIComponent(clientId)}`;

  // The host page owns the chat/canvas split; it needs to know when the
  // canvas appears so it can expand the panel (and collapse it on close).
  useEffect(() => { onOpenChange?.(canvas.open); }, [canvas.open, onOpenChange]);

  const refresh = useCallback(async () => {
    try {
      const resp = await fetch(`${apiBase}/api/canvas?${clientQuery}`);
      if (resp.ok) setCanvas((await resp.json()) as CanvasState);
    } catch {
      // Host unreachable: keep the last state the backend told us about.
    }
  }, [apiBase, clientQuery]);

  useEffect(() => {
    void refresh();
    const timer = setInterval(() => void refresh(), POLL_MS);
    return () => clearInterval(timer);
  }, [refresh]);

  const close = useCallback(async () => {
    try {
      await fetch(`${apiBase}/api/canvas/close?${clientQuery}`, { method: "POST" });
    } finally {
      void refresh();
    }
  }, [apiBase, clientQuery, refresh]);

  const src = canvasSrc(apiBase, canvas);
  const isEditor = canvas.open && canvas.mode === "editor" && !!canvas.target;
  const isTerminal = canvas.open && canvas.mode === "terminal" && !!canvas.target;
  if (!src && !isEditor && !isTerminal) return null;
  const label = canvas.title || canvas.target || "Canvas";
  return (
    <aside
      data-testid="canvas-panel"
      className="flex h-full min-h-0 w-full min-w-0 flex-col border-l"
    >
      <div className="flex items-center gap-2 border-b px-3 py-1.5">
        <span
          className="text-muted-foreground truncate font-mono text-xs"
          title={canvas.target}
          data-testid="canvas-title"
        >
          {label}
        </span>
        <div className="ml-auto flex items-center gap-1">
          {!isEditor && !isTerminal && (
            <Button
              variant="ghost"
              size="sm"
              aria-label="Open in new tab"
              title="Open in new tab"
              className="size-7 p-0"
              onClick={() => window.open(src!, "_blank")}
            >
              <ExternalLinkIcon aria-hidden className="size-4" />
            </Button>
          )}
          <Button
            variant="ghost"
            size="sm"
            aria-label="Close canvas"
            title="Close canvas"
            data-testid="canvas-close"
            className="size-7 p-0"
            onClick={() => void close()}
          >
            <XIcon aria-hidden className="size-4" />
          </Button>
        </div>
      </div>
      {isEditor ? (
        <div className="min-h-0 flex-1">
          <EditorCanvas apiBase={apiBase} target={canvas.target!} />
        </div>
      ) : isTerminal ? (
        <div className="min-h-0 flex-1">
          <TerminalCanvas apiBase={apiBase} target={canvas.target!} />
        </div>
      ) : (
        <iframe
          data-testid="canvas-iframe"
          src={src!}
          title={label}
          sandbox="allow-scripts allow-same-origin allow-forms allow-popups"
          className="min-h-0 w-full flex-1 border-0 bg-white"
        />
      )}
    </aside>
  );
}
