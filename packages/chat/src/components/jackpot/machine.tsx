import { useRef, useState, type ReactNode } from "react";
import { useAcpConnectionState } from "@assistant-ui/acp";
import { useAui, useAuiState } from "@assistant-ui/react";
import { Maximize2Icon, Minimize2Icon, PanelLeftIcon, PlusIcon } from "lucide-react";
import { ThreadSidebar } from "@/components/thread-sidebar";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { ConfettiBurst, JackpotTurnCelebration } from "./confetti-burst";
import { MarqueeFrame } from "./marquee-frame";
import { Pantheon } from "./pantheon";
import { SlotCounter } from "./slot-counter";

export function JackpotWelcome() {
  return (
    <div className="jp-welcome">
      <img src="/jackpot/swirl.webp" alt="" width="34" height="34" />
      <p>
        <strong>AGENT ONLINE</strong>
        <span>CROW-CLI HARNESS DEPLOYED!<br />Ready to spin task…</span>
      </p>
    </div>
  );
}

function Sessions() {
  const aui = useAui();
  const [open, setOpen] = useState(false);
  return (
    <>
      <Dialog open={open} onOpenChange={setOpen}>
        <DialogTrigger asChild>
          <Button variant="ghost" size="icon-sm" aria-label="Sessions" title="Sessions"><PanelLeftIcon /></Button>
        </DialogTrigger>
        <DialogContent aria-describedby={undefined} className="gap-0 p-1 pt-9">
          <DialogTitle className="sr-only">Sessions</DialogTitle>
          <ThreadSidebar className="h-[65dvh] w-full rounded-lg" onSelect={() => setOpen(false)} />
        </DialogContent>
      </Dialog>
      <Button variant="ghost" size="icon-sm" aria-label="New session" title="New session"
        data-testid="new-thread" onClick={() => aui.threads.switchToNewThread()}>
        <PlusIcon />
      </Button>
    </>
  );
}

export function JackpotMachine({ chrome, children }: { chrome: ReactNode; children: ReactNode }) {
  const thread = useRef<HTMLDivElement>(null);
  const connected = useAcpConnectionState() === "connected";
  const running = useAuiState((s) => s.thread.isRunning);
  const active = useAuiState((s) => s.thread.messages.length > 0 || s.thread.isLoading);
  const [expanded, setExpanded] = useState(false);
  const [auto, setAuto] = useState(false);
  const [spin, setSpin] = useState(0);
  const [win, setWin] = useState(0);

  // Use the normal Send control so queue editing, attachments and disabled
  // states keep their semantics. Auto-spin only animates the ornamental reels.
  function pullLever() {
    setSpin((n) => n + 1);
    const send = thread.current?.querySelector<HTMLButtonElement>(".aui-composer-send");
    if (send && !send.disabled) send.click();
    else thread.current?.querySelector<HTMLTextAreaElement>(".aui-composer-input")?.focus();
  }

  return (
    <div className="jp-stage" data-active={active} data-expanded={expanded}>
      <Pantheon />
      <MarqueeFrame className="jp-cabinet">
        <div className="jp-controls">
          <Sessions />
          {chrome}
          <Button variant="ghost" size="icon-sm" aria-label={expanded ? "Restore poster" : "Expand chat"}
            title={expanded ? "Restore poster" : "Expand chat"} onClick={() => setExpanded(!expanded)}>
            {expanded ? <Minimize2Icon /> : <Maximize2Icon />}
          </Button>
        </div>
        <main aria-label="Crow chat" data-host="web" className="jp-reading-surface" ref={thread}>
          {children}
        </main>
        <div className="jp-panel">
          <div className="jp-deck" data-spinning={auto || running}>
            <SlotCounter key={spin} value={777} label="Lucky reels" />
            <button type="button" className="jp-key jp-spin" onClick={pullLever} disabled={!connected}>
              Spin &amp;<br />Harness<br />Agents
            </button>
            <button type="button" className="jp-key jp-auto" aria-label="Auto-spin" title="Animate reels only — never sends messages"
              aria-pressed={auto} onClick={() => setAuto(!auto)}>Auto-<br />spin</button>
            <span className="jp-key jp-bet" aria-hidden="true">Bet: <b>100%</b> Agent<br />Power</span>
          </div>
          <div className="jp-prizes" aria-hidden="true">
            <span>Jackpot:<b>$999,999,999</b></span>
            <span>Winner:<b>You!</b></span>
            <span>Tokens:<b>Unlimited</b></span>
          </div>
        </div>
        <div className="jp-ribbon">“It’s my favorite harness” — Yahweh</div>
      </MarqueeFrame>
      <div className="jp-payout">
        <JackpotTurnCelebration isRunning={running} />
        {win > 0 && <ConfettiBurst key={win} />}
      </div>
      <footer className="jp-footer">
        <div>
          <button className="jp-key" type="button" onClick={() => setWin((n) => n + 1)}>Claim big win now!</button>
          <button className="jp-key" type="button" onClick={pullLever} disabled={!connected}>Pull lever / Spin now!</button>
          <a className="jp-key" href="https://crow-ai.dev/docs/installation/" target="_blank" rel="noreferrer">Download crow‑cli</a>
        </div>
        <p>Free download · Zero latency agent harness · Spin now!</p>
        <code>uv tool install crow-cli --python 3.13</code>
      </footer>
    </div>
  );
}
