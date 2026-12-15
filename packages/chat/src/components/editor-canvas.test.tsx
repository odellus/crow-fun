import { describe, test, expect, afterEach } from "bun:test";
import { Window as HappyWindow } from "happy-dom";
import { EditorCanvas, parentDir, toTreeNodes, setChildren } from "./editor-canvas";
import { CanvasPanel } from "./canvas-panel";

/**
 * The editor canvas against a REAL backend: a Bun.serve standing in for the
 * Rust host's /api/editor routes, real fetch, real CodeMirror, real tree.
 * Same recipe as canvas-panel.test.tsx — no mocks.
 */
const DOM_GLOBALS = [
  "window", "document", "navigator", "HTMLElement", "HTMLInputElement",
  "HTMLTextAreaElement", "Element", "Node", "Text", "Comment", "DocumentFragment",
  "SVGElement", "getComputedStyle", "requestAnimationFrame", "cancelAnimationFrame",
  "MutationObserver", "ResizeObserver", "Event", "CustomEvent", "FocusEvent",
  "KeyboardEvent", "MouseEvent", "PointerEvent", "InputEvent", "history", "location",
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

describe("pure helpers", () => {
  test("parentDir", () => {
    expect(parentDir("/a/b/c.rs")).toBe("/a/b");
    expect(parentDir("/c.rs")).toBe("/");
    expect(parentDir("c.rs")).toBe("/");
  });
  test("toTreeNodes gives dirs empty children (lazy) and files none", () => {
    const nodes = toTreeNodes([
      { name: "sub", path: "/r/sub", dir: true, size: 0 },
      { name: "a.rs", path: "/r/a.rs", dir: false, size: 3 },
    ]);
    expect(nodes[0]).toEqual({ id: "/r/sub", name: "sub", dir: true, children: [] });
    expect(nodes[1]).toEqual({ id: "/r/a.rs", name: "a.rs", dir: false });
  });
  test("setChildren replaces immutably at depth", () => {
    const nodes = toTreeNodes([{ name: "sub", path: "/r/sub", dir: true, size: 0 }]);
    const kids = toTreeNodes([{ name: "x", path: "/r/sub/x", dir: false, size: 1 }]);
    const next = setChildren(nodes, "/r/sub", kids);
    expect(next[0].children).toEqual(kids);
    expect(nodes[0].children).toEqual([]);
    expect(setChildren(next, "/nope", kids)).toEqual(next);
  });
});

type Stub = { files: Map<string, string>; dirs: Map<string, { name: string; path: string; dir: boolean; size: number }[]> };

function serveStub(stub: Stub) {
  return Bun.serve({
    port: 0,
    async fetch(req) {
      const url = new URL(req.url);
      if (url.pathname === "/api/editor/read") {
        const p = url.searchParams.get("path")!;
        const content = stub.files.get(p);
        return content === undefined
          ? Response.json({ error: "no such file" }, { status: 404 })
          : Response.json({ path: p, content });
      }
      if (url.pathname === "/api/editor/list") {
        const p = url.searchParams.get("path")!;
        const entries = stub.dirs.get(p);
        return entries === undefined
          ? Response.json({ error: "no such dir" }, { status: 404 })
          : Response.json({ path: p, entries });
      }
      if (url.pathname === "/api/editor/write" && req.method === "POST") {
        const body = (await req.json()) as { path: string; content: string };
        stub.files.set(body.path, body.content);
        return Response.json({ ok: true, size: body.content.length });
      }
      if (url.pathname === "/api/canvas") {
        return Response.json({ open: true, mode: "editor", kind: "file", target: "/r/a.rs", title: "a.rs" });
      }
      return Response.json({ error: "not found" }, { status: 404 });
    },
  });
}

function makeStub(): Stub {
  return {
    files: new Map([
      ["/r/a.rs", "fn main() {}\n"],
      ["/r/sub/x.txt", "ex"],
    ]),
    dirs: new Map([
      ["/r", [
        { name: "sub", path: "/r/sub", dir: true, size: 0 },
        { name: "a.rs", path: "/r/a.rs", dir: false, size: 13 },
      ]],
      ["/r/sub", [{ name: "x.txt", path: "/r/sub/x.txt", dir: false, size: 2 }]],
    ]),
  };
}

let server: ReturnType<typeof Bun.serve> | null = null;
afterEach(() => {
  server?.stop(true);
  server = null;
  restoreDom();
});

async function mount(ui: (port: number) => React.ReactElement) {
  installDom();
  const { createRoot } = await import("react-dom/client");
  const { act } = await import("react");
  const doc = (globalThis as any).document;
  const container = doc.createElement("div");
  doc.body.appendChild(container);
  const root = createRoot(container as any);
  const port = server!.port!;
  await act(async () => root.render(ui(port)));
  await act(async () => { await new Promise((r) => setTimeout(r, 80)); });
  return { doc, root, act };
}

describe("EditorCanvas", () => {
  test("loads the file into CodeMirror and lists the explorer root", async () => {
    const stub = makeStub();
    server = serveStub(stub);
    const { doc, root, act } = await mount((port) => <EditorCanvas apiBase={`http://localhost:${port}`} target="/r/a.rs" />);
    expect(doc.querySelector('[data-testid="editor-filename"]').textContent).toBe("a.rs");
    const cmText = doc.querySelector(".cm-content")?.textContent ?? "";
    expect(cmText).toContain("fn main()");
    const treeText = doc.querySelector('[data-testid="editor-tree"]').textContent;
    expect(treeText).toContain("sub");
    expect(treeText).toContain("a.rs");
    expect(doc.querySelector('[data-testid="editor-save"]').disabled).toBe(true);
    // @uiw's wrapper div must carry the pane's height, or the editor's
    // height:100% resolves against auto and grows to content (no scrolling).
    expect(doc.querySelector(".cm-theme")?.classList.contains("h-full")).toBe(true);
    await act(async () => root.unmount());
  });

  test("edit marks dirty, Save writes through the API", async () => {
    const stub = makeStub();
    server = serveStub(stub);
    const { doc, root, act } = await mount((port) => <EditorCanvas apiBase={`http://localhost:${port}`} target="/r/a.rs" />);
    const { EditorView } = await import("@codemirror/view");
    const view = EditorView.findFromDOM(doc.querySelector(".cm-content")!);
    expect(view).toBeTruthy();
    await act(async () => { view!.dispatch({ changes: { from: 0, insert: "// hi\n" } }); });
    expect(doc.querySelector('[data-testid="editor-dirty"]')).toBeTruthy();
    await act(async () => { doc.querySelector('[data-testid="editor-save"]').click(); });
    await act(async () => { await new Promise((r) => setTimeout(r, 50)); });
    expect(stub.files.get("/r/a.rs")).toBe("// hi\nfn main() {}\n");
    expect(doc.querySelector('[data-testid="editor-dirty"]')).toBeNull();
    await act(async () => root.unmount());
  });

  test("up row zooms the explorer out toward / and hides at the root", async () => {
    const stub = makeStub();
    stub.dirs.set("/", [{ name: "r", path: "/r", dir: true, size: 0 }]);
    server = serveStub(stub);
    const { doc, root, act } = await mount((port) => <EditorCanvas apiBase={`http://localhost:${port}`} target="/r/a.rs" />);
    const up = doc.querySelector('[data-testid="editor-tree-up"]') as HTMLElement;
    expect(up).toBeTruthy();
    await act(async () => { up.click(); });
    await act(async () => { await new Promise((r) => setTimeout(r, 50)); });
    const tree = doc.querySelector('[data-testid="editor-tree"]')!;
    expect(tree.textContent).toContain("r");
    expect(doc.querySelector('[data-testid="editor-tree-up"]')).toBeNull();
    // From the zoomed-out root: expand r, open a file.
    const nameSpan = (name: string) =>
      Array.from(tree.querySelectorAll("span") as NodeListOf<HTMLElement>).find((el) => el.textContent === name)!;
    await act(async () => { nameSpan("r").click(); });
    await act(async () => { await new Promise((r) => setTimeout(r, 50)); });
    expect(tree.textContent).toContain("a.rs");
    await act(async () => { nameSpan("a.rs").click(); });
    await act(async () => { await new Promise((r) => setTimeout(r, 50)); });
    expect(doc.querySelector('[data-testid="editor-filename"]').textContent).toBe("a.rs");
    await act(async () => root.unmount());
  });

  test("folder click lazy-loads children; file click opens it", async () => {
    const stub = makeStub();
    server = serveStub(stub);
    const { doc, root, act } = await mount((port) => <EditorCanvas apiBase={`http://localhost:${port}`} target="/r/a.rs" />);
    const nameSpan = (name: string) =>
      Array.from(doc.querySelectorAll('[data-testid="editor-tree"] span') as NodeListOf<HTMLElement>).find((el) => el.textContent === name)!;
    await act(async () => { nameSpan("sub").click(); });
    await act(async () => { await new Promise((r) => setTimeout(r, 50)); });
    expect(doc.querySelector('[data-testid="editor-tree"]').textContent).toContain("x.txt");
    await act(async () => { nameSpan("x.txt").click(); });
    await act(async () => { await new Promise((r) => setTimeout(r, 50)); });
    expect(doc.querySelector('[data-testid="editor-filename"]').textContent).toBe("x.txt");
    expect(doc.querySelector(".cm-content")?.textContent).toContain("ex");
    await act(async () => root.unmount());
  });
});

describe("theme transfer", () => {
  test("chrome and tokens ride the app's CSS variables; dark flag follows the scheme", async () => {
    const stub = makeStub();
    server = serveStub(stub);
    const { doc, root, act } = await mount((port) => <EditorCanvas apiBase={`http://localhost:${port}`} target="/r/a.rs" />);
    const { EditorView } = await import("@codemirror/view");
    const view = EditorView.findFromDOM(doc.querySelector(".cm-content")!)!;
    const css = () => view.state.facet(EditorView.styleModule).map((m) => m.getRules()).join("\n");
    // No hardcoded palette: neither the oneDark background nor @uiw's #fff light option.
    expect(css()).not.toContain("#282c34");
    expect(css()).not.toMatch(/background-color:\s*#fff\b/);
    expect(css()).toContain("var(--background)");
    expect(css()).toContain("var(--code-keyword)");
    expect(css()).toContain("var(--code-string)");
    // Light by default in a fresh window; the dark class flips CM's base theme.
    expect(view.state.facet(EditorView.darkTheme)).toBe(false);
    await act(async () => { doc.documentElement.classList.add("dark"); });
    await act(async () => { await new Promise((r) => setTimeout(r, 50)); });
    expect(view.state.facet(EditorView.darkTheme)).toBe(true);
    await act(async () => { doc.documentElement.classList.remove("dark"); });
    await act(async () => { await new Promise((r) => setTimeout(r, 50)); });
    expect(view.state.facet(EditorView.darkTheme)).toBe(false);
    await act(async () => root.unmount());
  });
});

describe("CanvasPanel mode routing", () => {
  test("mode=editor renders the editor, not an iframe", async () => {
    const stub = makeStub();
    server = serveStub(stub);
    const { doc, root, act } = await mount((port) => <CanvasPanel apiBase={`http://localhost:${port}`} />);
    expect(doc.querySelector('[data-testid="editor-canvas"]')).toBeTruthy();
    expect(doc.querySelector('[data-testid="canvas-iframe"]')).toBeNull();
    expect(doc.querySelector('[data-testid="canvas-title"]').textContent).toBe("a.rs");
    await act(async () => root.unmount());
  });
});
