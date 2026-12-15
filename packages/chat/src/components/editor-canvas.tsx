import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import CodeMirror from "@uiw/react-codemirror";
import { keymap } from "@codemirror/view";
import type { Extension } from "@codemirror/state";
import { LanguageDescription } from "@codemirror/language";
import { languages } from "@codemirror/language-data";
import {
  Panel,
  PanelGroup,
  PanelResizeHandle,
  type ImperativePanelHandle,
} from "react-resizable-panels";
import { Tree, type NodeApi } from "react-arborist";
import {
  ArrowUpIcon,
  ChevronDownIcon,
  ChevronRightIcon,
  FileIcon,
  FolderIcon,
  FolderOpenIcon,
  PanelRightCloseIcon,
  PanelRightOpenIcon,
  SaveIcon,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { useColorScheme } from "@/lib/theme";
import { codeHighlight, editorChrome } from "@/lib/editor-theme";

/**
 * The editor canvas — `show_canvas mode=editor`. CodeMirror 6 (the glyph
 * engine is a dependency, not our code) wired to the host's /api/editor
 * endpoints, with a lazy file explorer on the RIGHT: resizable via
 * react-resizable-panels, collapsible to zero. Patterns borrowed from TOSS
 * (~/src/TOSS EditorPane.tsx): Mod-s keymap through a ref, CSS-variable
 * chrome theme, controlled value. No collab, no LSP — open, edit, save.
 */

export type FsEntry = { name: string; path: string; dir: boolean; size: number };
export type FsNode = { id: string; name: string; dir: boolean; children?: FsNode[] };

/** The explorer roots at the opened file's directory. */
export function parentDir(path: string): string {
  const i = path.lastIndexOf("/");
  return i <= 0 ? "/" : path.slice(0, i);
}

export function toTreeNodes(entries: FsEntry[]): FsNode[] {
  return entries.map((e) =>
    e.dir
      ? { id: e.path, name: e.name, dir: true, children: [] }
      : { id: e.path, name: e.name, dir: false },
  );
}

/** Immutable children replacement for the lazy tree. */
export function setChildren(nodes: FsNode[], id: string, children: FsNode[]): FsNode[] {
  return nodes.map((n) => {
    if (n.id === id) return { ...n, children };
    if (n.children && n.children.length > 0) {
      return { ...n, children: setChildren(n.children, id, children) };
    }
    return n;
  });
}

/** Lazy language support by filename, from the official language-data list. */
export async function languageFor(filename: string): Promise<Extension | null> {
  const desc = LanguageDescription.matchFilename(languages, filename);
  if (!desc) return null;
  return desc.load();
}

/** Numeric dimensions for react-arborist's virtualized list. */
function useSize<T extends HTMLElement>() {
  const ref = useRef<T | null>(null);
  const [size, setSize] = useState({ width: 0, height: 0 });
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const ro = new ResizeObserver(() => {
      setSize({ width: el.clientWidth, height: el.clientHeight });
    });
    ro.observe(el);
    setSize({ width: el.clientWidth, height: el.clientHeight });
    return () => ro.disconnect();
  }, []);
  return { ref, ...size };
}

function TreeNode({ node, style, onToggle }: { node: NodeApi<FsNode>; style: React.CSSProperties; onToggle: (id: string) => void }) {
  const d = node.data;
  return (
    <div
      style={style}
      className={`flex cursor-pointer items-center gap-1 truncate px-1 text-xs hover:bg-accent ${node.isSelected ? "bg-accent" : ""}`}
      onClick={() => {
        if (d.dir) {
          node.toggle();
          onToggle(d.id);
        } else {
          node.activate();
        }
      }}
    >
      {d.dir ? (
        node.isOpen ? <ChevronDownIcon aria-hidden className="size-3 shrink-0" /> : <ChevronRightIcon aria-hidden className="size-3 shrink-0" />
      ) : (
        <span className="w-3 shrink-0" />
      )}
      {d.dir ? (
        node.isOpen ? <FolderOpenIcon aria-hidden className="size-3.5 shrink-0 text-muted-foreground" /> : <FolderIcon aria-hidden className="size-3.5 shrink-0 text-muted-foreground" />
      ) : (
        <FileIcon aria-hidden className="size-3.5 shrink-0 text-muted-foreground" />
      )}
      <span className="truncate">{d.name}</span>
    </div>
  );
}

export function EditorCanvas({ apiBase, target }: { apiBase: string; target: string }) {
  const [openPath, setOpenPath] = useState(target);
  const [content, setContent] = useState("");
  const [saved, setSaved] = useState("");
  const [lang, setLang] = useState<Extension | null>(null);
  const [treeData, setTreeData] = useState<FsNode[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [treeCollapsed, setTreeCollapsed] = useState(false);
  const [rootDir, setRootDir] = useState(() => parentDir(target));
  const scheme = useColorScheme();
  const chrome = useMemo(() => editorChrome(scheme === "dark"), [scheme]);
  const loadedDirs = useRef(new Set<string>());
  const treePanel = useRef<ImperativePanelHandle | null>(null);
  const treeBox = useSize<HTMLDivElement>();

  const dirty = content !== saved;

  const loadFile = useCallback(async (path: string) => {
    try {
      const resp = await fetch(`${apiBase}/api/editor/read?path=${encodeURIComponent(path)}`);
      if (!resp.ok) throw new Error((await resp.json()).error ?? resp.statusText);
      const body = (await resp.json()) as { content: string };
      setOpenPath(path);
      setContent(body.content);
      setSaved(body.content);
      setError(null);
      setLang(await languageFor(path));
    } catch (e) {
      setError(String(e));
    }
  }, [apiBase]);

  useEffect(() => { void loadFile(target); }, [target, loadFile]);

  const loadRoot = useCallback((dir: string) => {
    setRootDir(dir);
    loadedDirs.current = new Set([dir]);
    fetch(`${apiBase}/api/editor/list?path=${encodeURIComponent(dir)}`)
      .then((r) => (r.ok ? r.json() : Promise.reject(new Error(r.statusText))))
      .then((body: { entries: FsEntry[] }) => setTreeData(toTreeNodes(body.entries)))
      .catch((e) => setError(String(e)));
  }, [apiBase]);

  useEffect(() => { loadRoot(parentDir(target)); }, [target, loadRoot]);

  const goUp = useCallback(() => {
    const up = parentDir(rootDir);
    if (up !== rootDir) loadRoot(up);
  }, [rootDir, loadRoot]);

  const save = useCallback(async () => {
    const resp = await fetch(`${apiBase}/api/editor/write`, {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ path: openPath, content }),
    });
    if (resp.ok) {
      setSaved(content);
      setError(null);
    } else {
      setError((await resp.json()).error ?? "save failed");
    }
  }, [apiBase, openPath, content]);

  // TOSS pattern: the keymap is stable, the freshest state lives in a ref.
  const saveRef = useRef(save);
  saveRef.current = save;
  const saveKeymap = useMemo(
    () => keymap.of([{ key: "Mod-s", preventDefault: true, run: () => { void saveRef.current(); return true; } }]),
    [],
  );

  const onToggle = useCallback((id: string) => {
    if (loadedDirs.current.has(id)) return;
    loadedDirs.current.add(id);
    fetch(`${apiBase}/api/editor/list?path=${encodeURIComponent(id)}`)
      .then((r) => (r.ok ? r.json() : Promise.reject(new Error(r.statusText))))
      .then((body: { entries: FsEntry[] }) => setTreeData((nodes) => setChildren(nodes, id, toTreeNodes(body.entries))))
      .catch(() => loadedDirs.current.delete(id));
  }, [apiBase]);

  const toggleTree = useCallback(() => {
    const p = treePanel.current;
    if (!p) return;
    if (p.isCollapsed()) { p.expand(); setTreeCollapsed(false); }
    else { p.collapse(); setTreeCollapsed(true); }
  }, []);

  const extensions = useMemo(
    () => [codeHighlight, saveKeymap, ...(lang ? [lang] : [])],
    [lang, saveKeymap],
  );

  const fileName = openPath.slice(openPath.lastIndexOf("/") + 1);

  return (
    <div className="flex h-full min-h-0 flex-col" data-testid="editor-canvas">
      <div className="flex items-center gap-2 border-b px-3 py-1">
        <span className="truncate font-mono text-xs" title={openPath} data-testid="editor-filename">
          {fileName}
        </span>
        {dirty && <span className="text-xs text-muted-foreground" data-testid="editor-dirty" aria-label="unsaved changes">●</span>}
        {error && <span className="truncate text-xs text-destructive" title={error} data-testid="editor-error">{error}</span>}
        <div className="ml-auto flex items-center gap-1">
          <Button variant="ghost" size="sm" className="h-6 gap-1 px-2 text-xs" disabled={!dirty} onClick={() => void save()} data-testid="editor-save">
            <SaveIcon aria-hidden className="size-3.5" /> Save
          </Button>
          <Button
            variant="ghost" size="sm" className="size-6 p-0"
            aria-label={treeCollapsed ? "Show file explorer" : "Hide file explorer"}
            title={treeCollapsed ? "Show file explorer" : "Hide file explorer"}
            onClick={toggleTree} data-testid="editor-tree-toggle"
          >
            {treeCollapsed ? <PanelRightOpenIcon aria-hidden className="size-3.5" /> : <PanelRightCloseIcon aria-hidden className="size-3.5" />}
          </Button>
        </div>
      </div>
      <PanelGroup direction="horizontal" className="min-h-0 flex-1">
        <Panel defaultSize={75} minSize={30}>
          <div className="h-full min-h-0 overflow-hidden" data-testid="editor-pane">
            <CodeMirror
              value={content}
              height="100%"
              className="h-full"
              theme={chrome}
              extensions={extensions}
              onChange={setContent}
              basicSetup={{ lineNumbers: true, highlightActiveLine: true, foldGutter: true }}
            />
          </div>
        </Panel>
        <PanelResizeHandle className="w-1 bg-border transition-colors hover:bg-primary data-[resize-handle-state=drag]:bg-primary" />
        <Panel
          ref={treePanel}
          defaultSize={25}
          minSize={12}
          collapsible
          collapsedSize={0}
          onCollapse={() => setTreeCollapsed(true)}
          onExpand={() => setTreeCollapsed(false)}
        >
          <div className="flex h-full min-h-0 flex-col border-l" data-testid="editor-tree">
            {rootDir !== "/" && (
              <div
                className="flex h-6 shrink-0 cursor-pointer items-center gap-1 px-1 text-xs hover:bg-accent"
                onClick={goUp}
                title={`Up to ${parentDir(rootDir)}`}
                data-testid="editor-tree-up"
              >
                <ArrowUpIcon aria-hidden className="size-3.5 shrink-0 text-muted-foreground" />
                <span className="truncate">..</span>
              </div>
            )}
            <div ref={treeBox.ref} className="min-h-0 flex-1 overflow-hidden">
            <Tree<FsNode>
              data={treeData}
              width={treeBox.width || 300}
              height={treeBox.height || 500}
              rowHeight={24}
              indent={12}
              openByDefault={false}
              onToggle={onToggle}
              onActivate={(node) => { if (!node.data.dir) void loadFile(node.id); }}
              disableDrag
              disableDrop
            >
              {({ node, style }) => <TreeNode node={node} style={style} onToggle={onToggle} />}
            </Tree>
            </div>
          </div>
        </Panel>
      </PanelGroup>
    </div>
  );
}
