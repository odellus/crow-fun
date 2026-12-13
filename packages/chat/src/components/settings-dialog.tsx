import { useEffect, useState, type ReactNode } from "react";
import { CheckIcon, ChevronDownIcon } from "lucide-react";
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from "@/components/ui/collapsible";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { parseMcpConfig } from "@/lib/mcp-config";
import { cn } from "@/lib/utils";
import { PROTOCOLS, type WebProtocol, type WebSettings } from "@/lib/web-settings";

/**
 * Two halves. The Agent command card talks to the Rust host's `/api/settings`
 * — the command it spawns lives in settings.yaml on the host machine, and
 * saving it restarts the agent. The advanced section is the original browser
 * sheet: the values the extension injects (`endpoint`, `cwd`, `protocol`,
 * `mcpConfig`) plus the conductor endpoint and the board, which land in
 * localStorage through `saveSettings`. With the host serving the page, the
 * defaults there are already right and the section stays folded.
 *
 * Saving the browser half is the caller's business: this component only
 * produces the next `WebSettings`, so the host decides what a change means
 * (it remounts the session, because a different endpoint is a different agent).
 */

type HostSettings = {
  agent: { command: string[]; cwd: string; env: Record<string, string> };
  server: { host: string; port: number };
};

type HostStatus = {
  state: string;
  command: string[];
  protocol: string | null;
  restarts: number;
  lastError: string | null;
};

/** The host-owned half: which command the backend spawns as the ACP agent. */
function AgentCard() {
  const [host, setHost] = useState<HostSettings | null>(null);
  const [status, setStatus] = useState<HostStatus | null>(null);
  const [command, setCommand] = useState("");
  const [cwd, setCwd] = useState("");
  const [env, setEnv] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [saved, setSaved] = useState(false);
  const [busy, setBusy] = useState(false);

  const refreshStatus = () =>
    fetch("/api/status").then((r) => r.json()).then(setStatus).catch(() => {});

  useEffect(() => {
    let alive = true;
    setError(null);
    setSaved(false);
    fetch("/api/settings")
      .then((r) => r.json())
      .then((s: HostSettings) => {
        if (!alive) return;
        setHost(s);
        setCommand(s.agent.command.join(" "));
        setCwd(s.agent.cwd);
        setEnv(Object.entries(s.agent.env).map(([k, v]) => `${k}=${v}`).join("\n"));
      })
      .catch((e) => alive && setError(String(e)));
    void refreshStatus();
    return () => {
      alive = false;
    };
  }, []);

  const argv = command.trim().split(/\s+/).filter(Boolean);
  const envLines = env.split("\n").map((l) => l.trim()).filter(Boolean);
  const envBad = envLines.find((l) => !l.includes("="));
  const envRecord = Object.fromEntries(
    envLines.map((l) => [l.slice(0, l.indexOf("=")), l.slice(l.indexOf("=") + 1)]),
  );
  const commandBad = argv.length === 0;

  const save = async () => {
    if (!host || commandBad || envBad || busy) return;
    setBusy(true);
    setError(null);
    try {
      const res = await fetch("/api/settings", {
        method: "PUT",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ ...host, agent: { command: argv, cwd: cwd.trim(), env: envRecord } }),
      });
      const body = await res.json();
      if (!res.ok) throw new Error(body.error ?? res.statusText);
      setHost(body);
      setSaved(true);
      setTimeout(() => void refreshStatus(), 1500);
    } catch (e) {
      setError(e instanceof Error ? e.message : String(e));
    } finally {
      setBusy(false);
    }
  };

  return (
    <Collapsible defaultOpen className="border rounded-lg">
      <CollapsibleTrigger asChild>
        <Button
          type="button"
          variant="ghost"
          size="sm"
          data-testid="agent-card-toggle"
          className="w-full justify-between font-normal"
        >
          <span className="text-xs font-medium">Agent command</span>
          <span className="text-muted-foreground flex items-center gap-1.5 font-mono text-[11px]" data-testid="agent-status">
            {status ? `${status.state}${status.protocol ? ` · ${status.protocol}` : ""}` : "…"}
            <ChevronDownIcon aria-hidden className="size-3.5 opacity-60" />
          </span>
        </Button>
      </CollapsibleTrigger>
      <CollapsibleContent className="flex flex-col gap-3 px-3 pb-3">
        <Field label="Command to run" hint={commandBad ? "name an executable, e.g. crow-cli acp2" : "spawned by the backend; the browser never talks to it directly"}>
          <input
            data-testid="agent-command"
            className={cn(inputClass, "font-mono text-xs", commandBad && "border-destructive")}
            value={command}
            spellCheck={false}
            placeholder="crow-cli acp2"
            aria-invalid={commandBad || undefined}
            onChange={(event) => setCommand(event.target.value)}
          />
        </Field>
        <Field label="Working directory" hint="the host machine's path; empty uses the backend's own directory">
          <input
            data-testid="agent-cwd"
            className={cn(inputClass, "font-mono text-xs")}
            value={cwd}
            spellCheck={false}
            onChange={(event) => setCwd(event.target.value)}
          />
        </Field>
        <Field label="Environment" hint={envBad ? `not KEY=VALUE: ${envBad}` : "one KEY=VALUE per line"}>
          <Textarea
            data-testid="agent-env"
            rows={3}
            spellCheck={false}
            className={cn("font-mono text-xs", envBad && "border-destructive")}
            value={env}
            aria-invalid={envBad ? true : undefined}
            onChange={(event) => setEnv(event.target.value)}
          />
        </Field>
        {status?.lastError && (
          <p className="text-destructive text-[11px]" data-testid="agent-last-error">{status.lastError}</p>
        )}
        {error && <p role="alert" className="text-destructive text-[11px]" data-testid="agent-error">{error}</p>}
        <div className="flex items-center justify-between gap-2">
          <span className="text-muted-foreground text-[11px]">
            {saved ? "Saved to settings.yaml — agent restarting" : "Stored in settings.yaml on the host"}
          </span>
          <Button
            type="button"
            size="sm"
            data-testid="agent-save"
            disabled={!host || commandBad || Boolean(envBad) || busy}
            onClick={() => void save()}
          >
            {busy ? "Saving…" : "Save and restart agent"}
          </Button>
        </div>
      </CollapsibleContent>
    </Collapsible>
  );
}

const inputClass =
  "border-input bg-transparent focus-visible:border-ring focus-visible:ring-ring/50 w-full rounded-lg border px-2.5 py-1.5 text-sm outline-none focus-visible:ring-3 dark:bg-input/30";

function Field({ label, hint, children }: { label: string; hint?: ReactNode; children: ReactNode }) {
  return (
    <label className="flex flex-col gap-1">
      <span className="text-foreground text-xs font-medium">{label}</span>
      {children}
      {hint && <span className="text-muted-foreground text-[11px]">{hint}</span>}
    </label>
  );
}

function ProtocolPicker({ value, onChange }: { value: WebProtocol; onChange(next: WebProtocol): void }) {
  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button variant="outline" size="sm" data-testid="protocol-picker" data-value={value} className="justify-between font-normal">
          <span>protocol {value}</span>
          <ChevronDownIcon aria-hidden className="size-3.5 opacity-60" />
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="start">
        <DropdownMenuRadioGroup value={value} onValueChange={(next) => onChange(next as WebProtocol)}>
          {PROTOCOLS.map((option) => (
            <DropdownMenuRadioItem key={option} value={option} data-testid="protocol-option" className="gap-2 text-xs">
              <span className="flex-1">{option}</span>
              {option === value && <CheckIcon aria-hidden className="size-3.5" />}
            </DropdownMenuRadioItem>
          ))}
        </DropdownMenuRadioGroup>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}

function Form({ settings, onSave }: { settings: WebSettings; onSave(next: WebSettings): void }) {
  const [draft, setDraft] = useState<WebSettings>(settings);
  const set = <K extends keyof WebSettings>(key: K, value: WebSettings[K]) => setDraft((prev) => ({ ...prev, [key]: value }));
  const mcp = parseMcpConfig(draft.mcpConfig);
  const endpointBad = draft.url !== "" && !draft.url.startsWith("ws://") && !draft.url.startsWith("wss://");
  const submit = () => {
    if (endpointBad || mcp.error) return;
    onSave(draft);
  };
  return (
    <form
      className="flex flex-col gap-3"
      onSubmit={(event) => {
        event.preventDefault();
        submit();
      }}
    >
      <Field
        label="Agent endpoint"
        hint={endpointBad ? "must be a ws:// or wss:// URL" : "empty connects to whoever served this page"}
      >
        <input
          data-testid="setting-url"
          className={cn(inputClass, "font-mono text-xs", endpointBad && "border-destructive")}
          value={draft.url}
          spellCheck={false}
          aria-invalid={endpointBad || undefined}
          onChange={(event) => set("url", event.target.value)}
        />
      </Field>
      <Field label="Working directory" hint="the agent machine's path; empty leaves the agent its own default">
        <input
          data-testid="setting-cwd"
          className={cn(inputClass, "font-mono text-xs")}
          value={draft.cwd}
          spellCheck={false}
          onChange={(event) => set("cwd", event.target.value)}
        />
      </Field>
      <div className="flex items-end gap-3">
        <Field label="Protocol">
          <ProtocolPicker value={draft.protocol} onChange={(next) => set("protocol", next)} />
        </Field>
        <Field label="Board">
          <Button
            type="button"
            variant="outline"
            size="sm"
            data-testid="setting-board"
            aria-pressed={draft.board}
            className="font-normal"
            onClick={() => set("board", !draft.board)}
          >
            {draft.board ? "shown" : "hidden"}
          </Button>
        </Field>
      </div>
      <Field label="Conductor endpoint" hint="the prompt-writing agent the loop talks to; empty disables the loop">
        <input
          data-testid="setting-conductor"
          className={cn(inputClass, "font-mono text-xs")}
          value={draft.conductorUrl}
          spellCheck={false}
          onChange={(event) => set("conductorUrl", event.target.value)}
        />
      </Field>
      <Field label="MCP servers" hint={mcp.error ? mcp.error : `${mcp.servers.length} server(s) handed to the agent at session/new`}>
        <Textarea
          data-testid="setting-mcp"
          rows={8}
          spellCheck={false}
          aria-invalid={mcp.error ? true : undefined}
          className={cn("font-mono text-xs", mcp.error && "border-destructive")}
          value={draft.mcpConfig}
          onChange={(event) => set("mcpConfig", event.target.value)}
        />
      </Field>
      <DialogFooter>
        <Button type="submit" data-testid="settings-save" disabled={endpointBad || Boolean(mcp.error)}>
          Save and reconnect
        </Button>
      </DialogFooter>
    </form>
  );
}

export function SettingsDialog({
  open,
  onOpenChange,
  settings,
  warnings,
  onSave,
}: {
  open: boolean;
  onOpenChange(open: boolean): void;
  settings: WebSettings;
  warnings: readonly string[];
  onSave(next: WebSettings): void;
}) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-lg" data-testid="settings-dialog">
        <DialogHeader>
          <DialogTitle>Crow settings</DialogTitle>
          <DialogDescription>
            The agent command lives in settings.yaml on the host. The advanced browser values are
            stored in this browser; ones that match the defaults are forgotten.
          </DialogDescription>
        </DialogHeader>
        {warnings.length > 0 && (
          <ul className="bg-muted/50 text-muted-foreground rounded-md px-3 py-2 text-[11px]" data-testid="settings-warnings">
            {warnings.map((warning) => (
              <li key={warning}>{warning}</li>
            ))}
          </ul>
        )}
        {open && <AgentCard />}
        <Collapsible>
          <CollapsibleTrigger asChild>
            <Button
              type="button"
              variant="ghost"
              size="sm"
              data-testid="advanced-toggle"
              className="text-muted-foreground w-full justify-between font-normal"
            >
              <span className="text-xs">Advanced: browser connection</span>
              <ChevronDownIcon aria-hidden className="size-3.5 opacity-60" />
            </Button>
          </CollapsibleTrigger>
          <CollapsibleContent>{open && <Form settings={settings} onSave={onSave} />}</CollapsibleContent>
        </Collapsible>
      </DialogContent>
    </Dialog>
  );
}
