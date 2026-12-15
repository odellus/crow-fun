import { describe, test, expect, afterEach } from "bun:test";
import { Window as HappyWindow } from "happy-dom";
import { CanvasPanel, canvasSrc } from "./canvas-panel";

/**
 * The canvas panel against a REAL backend: a Bun.serve standing in for the
 * Rust host's /api/canvas routes, real fetch, real component render. The
 * contract under test is that the panel only shows what the backend says is
 * open, and that closing goes through the API rather than local state.
 */
const DOM_GLOBALS = [
  "window", "document", "navigator", "HTMLElement", "HTMLInputElement",
  "HTMLTextAreaElement", "Element", "Node", "Text", "Comment", "DocumentFragment",
  "SVGElement", "getComputedStyle", "requestAnimationFrame", "cancelAnimationFrame",
  "MutationObserver", "Event", "CustomEvent", "FocusEvent", "KeyboardEvent",
  "MouseEvent", "PointerEvent", "InputEvent", "history", "location",
] as const;

const saved = new Map<string, unknown>();

function installDom() {
  const win = new HappyWindow({ url: "http://localhost/" });
  for (const key of DOM_GLOBALS) {
    if (!saved.has(key)) saved.set(key, (globalThis as any)[key]);
    const value = (win as any)[key];
    if (value !== undefined) (globalThis as any)[key] = value;
  }
  (globalThis as any).IS_REACT_ACT_ENVIRONMENT = true;
  return win;
}

function restoreDom() {
  for (const [key, value] of saved) {
    if (value === undefined) delete (globalThis as any)[key];
    else (globalThis as any)[key] = value;
  }
  saved.clear();
}

describe("canvasSrc", () => {
  test("closed or empty canvas has no src", () => {
    expect(canvasSrc("http://h", { open: false, target: "https://x.dev", kind: "url" })).toBeNull();
    expect(canvasSrc("http://h", { open: true })).toBeNull();
  });
  test("url targets go straight into the iframe", () => {
    expect(canvasSrc("http://h", { open: true, target: "https://x.dev/a", kind: "url" })).toBe("https://x.dev/a");
  });
  test("file targets come back through the host, encoded", () => {
    expect(canvasSrc("http://h", { open: true, target: "/tmp/a b.html", kind: "file" }))
      .toBe("http://h/canvas/file?path=%2Ftmp%2Fa%20b.html");
  });
});

describe("CanvasPanel", () => {
  let server: ReturnType<typeof Bun.serve> | null = null;
  afterEach(() => {
    server?.stop(true);
    server = null;
    restoreDom();
  });

  test("renders the backend's open canvas and closes through the API", async () => {
    const state: Record<string, unknown> = {
      open: true, target: "https://example.com/", title: "Example", kind: "url",
    };
    let closes = 0;
    server = Bun.serve({
      port: 0,
      fetch(req) {
        const url = new URL(req.url);
        if (url.pathname === "/api/canvas") return Response.json(state);
        if (url.pathname === "/api/canvas/close" && req.method === "POST") {
          closes++;
          state.open = false;
          return Response.json(state);
        }
        return new Response("not found", { status: 404 });
      },
    });
    const apiBase = `http://localhost:${server.port}`;

    installDom();
    const { createRoot } = await import("react-dom/client");
    const { act } = await import("react");
    const doc = (globalThis as any).document;
    const container = doc.createElement("div");
    doc.body.appendChild(container);
    const root = createRoot(container as any);
    await act(async () => root.render(<CanvasPanel apiBase={apiBase} />));
    await act(async () => { await new Promise((r) => setTimeout(r, 50)); });

    const iframe = doc.querySelector('[data-testid="canvas-iframe"]');
    expect(iframe).not.toBeNull();
    expect(iframe.getAttribute("src")).toBe("https://example.com/");
    expect(doc.querySelector('[data-testid="canvas-title"]').textContent).toBe("Example");

    const close = doc.querySelector('[data-testid="canvas-close"]');
    await act(async () => {
      close.dispatchEvent(new (globalThis as any).MouseEvent("click", { bubbles: true }));
      await new Promise((r) => setTimeout(r, 50));
    });
    expect(closes).toBe(1);
    expect(doc.querySelector('[data-testid="canvas-panel"]')).toBeNull();
    await act(async () => root.unmount());
  });

  test("onOpenChange reports the backend's open state both ways", async () => {
    const state: Record<string, unknown> = { open: true, kind: "url", target: "https://x.dev", title: "X" };
    server = Bun.serve({
      port: 0,
      fetch(req) {
        const url = new URL(req.url);
        if (url.pathname === "/api/canvas") return Response.json(state);
        if (url.pathname === "/api/canvas/close" && req.method === "POST") {
          state.open = false;
          return Response.json(state);
        }
        return new Response("not found", { status: 404 });
      },
    });
    const seen: boolean[] = [];
    installDom();
    const { createRoot } = await import("react-dom/client");
    const { act } = await import("react");
    const doc = (globalThis as any).document;
    const container = doc.createElement("div");
    doc.body.appendChild(container);
    const root = createRoot(container as any);
    const port = server.port;
    await act(async () => root.render(
      <CanvasPanel apiBase={`http://localhost:${port}`} onOpenChange={(o) => seen.push(o)} />,
    ));
    await act(async () => { await new Promise((r) => setTimeout(r, 50)); });
    expect(seen).toContain(true);
    const close = doc.querySelector('[data-testid="canvas-close"]');
    await act(async () => {
      close.dispatchEvent(new (globalThis as any).MouseEvent("click", { bubbles: true }));
      await new Promise((r) => setTimeout(r, 50));
    });
    expect(seen[seen.length - 1]).toBe(false);
    await act(async () => root.unmount());
  });

  test("a closed canvas renders nothing", async () => {
    server = Bun.serve({
      port: 0,
      fetch: () => Response.json({ open: false }),
    });
    installDom();
    const { createRoot } = await import("react-dom/client");
    const { act } = await import("react");
    const doc = (globalThis as any).document;
    const container = doc.createElement("div");
    doc.body.appendChild(container);
    const root = createRoot(container as any);
    const port = server.port;
    await act(async () => root.render(<CanvasPanel apiBase={`http://localhost:${port}`} />));
    await act(async () => { await new Promise((r) => setTimeout(r, 50)); });
    expect(doc.querySelector('[data-testid="canvas-panel"]')).toBeNull();
    await act(async () => root.unmount());
  });

  test("two tabs are two identities: one tab's canvas never fans out to the other", async () => {
    server = Bun.serve({
      port: 0,
      fetch: (req) => {
        const url = new URL(req.url);
        const client = url.searchParams.get("client") ?? "default";
        if (url.pathname === "/api/canvas") {
          return Response.json(
            client === "tab-a"
              ? { open: true, kind: "url", target: "https://a.dev", title: "A" }
              : { open: false },
          );
        }
        return Response.json({ open: false });
      },
    });
    installDom();
    const { createRoot } = await import("react-dom/client");
    const { act } = await import("react");
    const doc = (globalThis as any).document;
    const port = server.port;
    const base = `http://localhost:${port}`;
    const containerA = doc.createElement("div");
    const containerB = doc.createElement("div");
    doc.body.appendChild(containerA);
    doc.body.appendChild(containerB);
    const rootA = createRoot(containerA as any);
    const rootB = createRoot(containerB as any);
    await act(async () => {
      rootA.render(<CanvasPanel apiBase={base} clientId="tab-a" />);
      rootB.render(<CanvasPanel apiBase={base} clientId="tab-b" />);
    });
    await act(async () => { await new Promise((r) => setTimeout(r, 50)); });
    expect(containerA.querySelector('[data-testid="canvas-panel"]')).toBeTruthy();
    expect(containerA.querySelector('[data-testid="canvas-title"]').textContent).toBe("A");
    expect(containerB.querySelector('[data-testid="canvas-panel"]')).toBeNull();
    await act(async () => { rootA.unmount(); rootB.unmount(); });
  });
});
