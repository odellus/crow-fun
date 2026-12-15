import { useEffect, useRef, useState } from "react";
import { Terminal, type ITheme } from "@xterm/xterm";
import { FitAddon } from "@xterm/addon-fit";
import "@xterm/xterm/css/xterm.css";
import { useThemeName } from "@/lib/theme";

/**
 * The terminal canvas — `show_canvas mode=terminal`. xterm.js over a
 * websocket to the host's /api/terminal PTY (the user's shell, spawned in
 * `target`). The agent opens this surface; only the browser sends input.
 * Colors ride the app theme: ANSI slots map onto the same --code-* palette
 * the editor and markdown fences use, chrome onto the semantic tokens, and
 * a theme change re-reads the variables into xterm's options.
 */

export function wsBase(apiBase: string): string {
  return apiBase.replace(/^http/, "ws");
}

/** xterm theme from the active app theme's CSS variables, read at call time. */
export function terminalTheme(): ITheme {
  const cs = getComputedStyle(document.documentElement);
  const v = (name: string, fallback: string) => cs.getPropertyValue(name).trim() || fallback;
  return {
    background: v("--background", "#1e1e2e"),
    foreground: v("--foreground", "#cdd6f4"),
    cursor: v("--foreground", "#cdd6f4"),
    cursorAccent: v("--background", "#1e1e2e"),
    selectionBackground: v("--accent", "#45475a"),
    black: v("--muted-foreground", "#6c7086"),
    red: v("--code-deleted", "#f38ba8"),
    green: v("--code-string", "#a6e3a1"),
    yellow: v("--code-attr", "#f9e2af"),
    blue: v("--code-function", "#89b4fa"),
    magenta: v("--code-keyword", "#cba6f7"),
    cyan: v("--code-operator", "#89dceb"),
    white: v("--foreground", "#cdd6f4"),
    brightBlack: v("--code-comment", "#7f849c"),
    brightRed: v("--code-deleted", "#f38ba8"),
    brightGreen: v("--code-string", "#a6e3a1"),
    brightYellow: v("--code-number", "#fab387"),
    brightBlue: v("--code-function", "#89b4fa"),
    brightMagenta: v("--code-type", "#cba6f7"),
    brightCyan: v("--code-property", "#b4befe"),
    brightWhite: v("--foreground", "#cdd6f4"),
  };
}

export function TerminalCanvas({ apiBase, target }: { apiBase: string; target: string }) {
  const boxRef = useRef<HTMLDivElement | null>(null);
  const termRef = useRef<Terminal | null>(null);
  const themeName = useThemeName();
  const [exited, setExited] = useState(false);

  useEffect(() => {
    const el = boxRef.current;
    if (!el) return;
    setExited(false);
    const term = new Terminal({
      theme: terminalTheme(),
      fontFamily: "ui-monospace, Menlo, Consolas, monospace",
      fontSize: 13,
      cursorBlink: true,
    });
    termRef.current = term;
    const fit = new FitAddon();
    term.loadAddon(fit);
    term.open(el);
    fit.fit();
    const url = `${wsBase(apiBase)}/api/terminal?cwd=${encodeURIComponent(target)}&cols=${term.cols}&rows=${term.rows}`;
    const ws = new WebSocket(url);
    ws.binaryType = "arraybuffer";
    ws.onmessage = (ev) => {
      if (typeof ev.data !== "string") term.write(new Uint8Array(ev.data as ArrayBuffer));
    };
    ws.onclose = () => setExited(true);
    const enc = new TextEncoder();
    term.onData((d) => {
      if (ws.readyState === WebSocket.OPEN) ws.send(enc.encode(d));
    });
    term.onResize(({ cols, rows }) => {
      if (ws.readyState === WebSocket.OPEN) ws.send(JSON.stringify({ type: "resize", cols, rows }));
    });
    const ro = new ResizeObserver(() => fit.fit());
    ro.observe(el);
    return () => {
      ro.disconnect();
      ws.close();
      term.dispose();
      termRef.current = null;
    };
  }, [apiBase, target]);

  // The theme dropdown flips data-theme on <html>; re-read the variables
  // once the new token set is in effect.
  useEffect(() => {
    const id = requestAnimationFrame(() => {
      const t = termRef.current;
      if (t) t.options.theme = terminalTheme();
    });
    return () => cancelAnimationFrame(id);
  }, [themeName]);

  return (
    <div className="relative h-full w-full min-h-0 overflow-hidden bg-background" data-testid="terminal-canvas">
      <div ref={boxRef} className="h-full w-full p-2" data-testid="terminal-box" />
      {exited && (
        <div className="text-muted-foreground absolute inset-x-0 bottom-0 border-t bg-background px-3 py-1 text-xs" data-testid="terminal-exited">
          Shell exited — close and reopen the canvas for a new session.
        </div>
      )}
    </div>
  );
}
