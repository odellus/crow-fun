import { describe, test, expect, afterEach } from "bun:test";
import { Window as HappyWindow } from "happy-dom";
import { wsBase, terminalTheme } from "./terminal-canvas";
import { canvasSrc } from "./canvas-panel";

/**
 * Pure contracts of the terminal canvas. The xterm render path needs a real
 * canvas 2D context (happy-dom has none), so the live terminal is verified
 * in the browser; here we pin the theme transfer and URL derivation.
 */

describe("wsBase", () => {
  test("http(s) becomes ws(s)", () => {
    expect(wsBase("http://h:1")).toBe("ws://h:1");
    expect(wsBase("https://h")).toBe("wss://h");
  });
});

describe("terminalTheme", () => {
  let win: HappyWindow | null = null;
  afterEach(() => {
    win = null;
    delete (globalThis as any).document;
    delete (globalThis as any).getComputedStyle;
  });

  test("reads the app theme's CSS variables, with fallbacks when unset", () => {
    win = new HappyWindow({ url: "http://localhost/" });
    (globalThis as any).document = win.document;
    (globalThis as any).getComputedStyle = win.getComputedStyle.bind(win);
    const bare = terminalTheme();
    expect(bare.background).toBe("#1e1e2e");
    expect(bare.green).toBe("#a6e3a1");
    const root = win.document.documentElement;
    root.style.setProperty("--background", "#101010");
    root.style.setProperty("--code-string", "#00ff00");
    root.style.setProperty("--code-keyword", "#ff00ff");
    const themed = terminalTheme();
    expect(themed.background).toBe("#101010");
    expect(themed.green).toBe("#00ff00");
    expect(themed.magenta).toBe("#ff00ff");
    expect(themed.brightGreen).toBe("#00ff00");
  });
});

describe("canvasSrc", () => {
  test("terminal mode has no iframe src", () => {
    expect(canvasSrc("http://h", { open: true, target: "/tmp", kind: "dir", mode: "terminal" })).toBeNull();
  });
});
