// Starts the built VS Code's own web server with a throwaway profile and opens a TypeScript file in headless
// Chrome. In the middle of the file, a call is typed with real keys; when VS Code's own TypeScript support shows
// the parameter hints, where they are is read back against the cursor's line. The workbench is the same code as
// in the desktop app.
//
//   node parameter-hints.mjs above    without the setting the hints show above the cursor's line  (guard)
//   node parameter-hints.mjs below    with "editor.parameterHints.position": "below" they show below it, and the
//                                     lines above stay in view  (proof)
//   node parameter-hints.mjs suggest  with "below", opening suggestions (Ctrl+Space) moves the hints above, out
//                                     of the list's way; closing the list moves them back below  (proof)
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { spawn } from "node:child_process";

const mode = process.argv[2];
if (!["above", "below", "suggest"].includes(mode)) {
  console.error("usage: node parameter-hints.mjs above|below|suggest");
  process.exit(2);
}
const app = process.cwd();
const main = path.join(app, "out/server-main.js");
if (!fs.existsSync(main)) {
  console.error("no built VS Code in " + app + " (run the build first)");
  process.exit(2);
}
const browser = [
  process.env.CHROME,
  "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome",
  "/Applications/Chromium.app/Contents/MacOS/Chromium",
  "/usr/bin/google-chrome", "/usr/bin/chromium", "/usr/bin/chromium-browser",
].find((c) => c && fs.existsSync(c));
if (!browser) {
  console.error("no Chrome/Chromium found; set CHROME");
  process.exit(2);
}

// inside the app's own ignored build folder: a short path, which the server needs for its sockets
fs.mkdirSync(path.join(app, ".build"), { recursive: true });
const dir = fs.mkdtempSync(path.join(app, ".build", "ph-"));
const profile = fs.mkdtempSync(path.join(os.tmpdir(), "ph-chrome-"));
const settings = path.join(dir, "data/data/Machine/settings.json");
// the folder and the shared settings beside it: in the temporary folder, outside the app
const root = fs.mkdtempSync(path.join(os.tmpdir(), "ph-ws-"));
const work = path.join(root, "work");
fs.mkdirSync(path.dirname(settings), { recursive: true });
fs.mkdirSync(work);
fs.writeFileSync(path.join(work, "main.ts"), ["export function greet(name: string, times: number): string {", "  return name.repeat(times);", "}", "", ...Array.from({ length: 36 }, (_, i) => `const value${i + 1} = ${i + 1};`), ""].join("\n"));
const machine = path.dirname(settings);
const json = (file, value) => { fs.mkdirSync(path.dirname(file), { recursive: true }); fs.writeFileSync(file, JSON.stringify(value, null, 2)); };
const base = {
  "workbench.startupEditor": "none", "telemetry.telemetryLevel": "off", "extensions.autoCheckUpdates": false,
  "workbench.secondarySideBar.defaultVisibility": "hidden", "chat.disableAIFeatures": true, "git.enabled": false,
  "security.workspace.trust.enabled": false,
};
if (mode === "user") {
  json(path.join(machine, "base.json"), { "window.title": "from-base ${activeEditorShort}", "workbench.statusBar.visible": false });
  json(settings, { ...base, "extends": "./base.json", "workbench.statusBar.visible": true });
} else if (mode === "folder") {
  json(settings, { ...base, "window.title": "settings-extends-check ${activeEditorShort}" });
  const shared = path.join(root, "shared");
  json(path.join(shared, "team.json"), { "extends": ["./company.json"], "files.exclude": { "**/hidden.txt": true }, "editor.detectIndentation": false, "[plaintext]": { "editor.tabSize": 7 } });
  // extends team.json back: a loop must not hang or fail
  json(path.join(shared, "company.json"), { "extends": "./team.json", "[plaintext]": { "editor.tabSize": 3 } });
  json(path.join(work, ".vscode/settings.json"), { "extends": "../../shared/team.json", "[plaintext]": { "editor.insertSpaces": false } });
} else {
  json(settings, { ...base, "window.title": "settings-extends-check ${activeEditorShort}", "editor.detectIndentation": false, "editor.tabSize": 5 });
  json(path.join(work, ".vscode/settings.json"), { "files.exclude": { "**/hidden.txt": true }, "[plaintext]": { "editor.tabSize": 6, "editor.insertSpaces": false } });
}

json(settings, { ...base, "editor.quickSuggestions": { "other": false, "comments": false, "strings": false }, "editor.suggestOnTriggerCharacters": false,
  "window.title": "parameter-hints ${activeEditorShort}", ...(mode === "above" ? {} : { "editor.parameterHints.position": "below" }) });
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
let log = "";
const start = (command, args, env = {}) => {
  const child = spawn(command, args, { cwd: app, env: { ...process.env, ...env }, stdio: ["ignore", "pipe", "pipe"] });
  child.stdout.on("data", (d) => (log += d));
  child.stderr.on("data", (d) => (log += d));
  return child;
};
const server = start(process.execPath, [main, "--host", "127.0.0.1", "--port", "0", "--without-connection-token", "--accept-server-license-terms", "--disable-workspace-trust",
  "--server-data-dir", path.join(dir, "data"), "--telemetry-level", "off"], { NODE_ENV: "development", VSCODE_DEV: "1" });
// --no-sandbox: a browser cannot start its own sandbox inside the operating-system sandbox this check runs in
const chrome = start(browser, ["--headless=new", "--no-sandbox", "--disable-gpu", "--disable-crash-reporter", "--disable-breakpad",
  "--no-first-run", "--no-default-browser-check", "--disable-extensions", "--disable-background-networking", "--disable-sync",
  "--window-size=1280,800", "--user-data-dir=" + profile, "--remote-debugging-port=0", "about:blank"]);
const end = async (code) => {
  for (const child of [chrome, server]) { try { child.kill("SIGKILL"); } catch {} }
  await sleep(1500);
  for (const d of [dir, profile, root]) { try { fs.rmSync(d, { recursive: true, force: true, maxRetries: 5 }); } catch {} }
  process.exit(code);
};
const fail = (message) => { console.error("FAIL: " + message); return end(1); };
const until = async (what, seconds, f) => {
  for (let i = 0; i < seconds * 4; i++) { const v = await f().catch(() => null); if (v) return v; await sleep(250); }
  console.error(log.slice(-1500));
  await fail(what);
};

const web = await until("the VS Code server did not start", 60, async () => /Extension host agent listening on (\d+)/.exec(log)?.[1]);
const port = await until("the browser did not start", 60, async () => /DevTools listening on ws:\/\/[^:]+:(\d+)/.exec(log)?.[1]);
const page = await until("no browser page", 30, async () => (await (await fetch(`http://127.0.0.1:${port}/json`)).json()).find((t) => t.type === "page"));
const ws = new WebSocket(page.webSocketDebuggerUrl);
await new Promise((r) => (ws.onopen = r));
let id = 0;
const waiting = new Map();
ws.onmessage = (m) => { const d = JSON.parse(m.data); waiting.get(d.id)?.(d.result ?? {}); waiting.delete(d.id); };
const send = (method, params = {}) => new Promise((r) => { waiting.set(++id, r); ws.send(JSON.stringify({ id, method, params })); });
const js = async (expression) => (await send("Runtime.evaluate", { expression, returnByValue: true })).result?.value;
const file = "vscode-remote://127.0.0.1:" + web + path.join(work, "main.ts");
await send("Page.enable");
await send("Page.navigate", { url: `http://127.0.0.1:${web}/?folder=${encodeURIComponent(work)}&payload=${encodeURIComponent(JSON.stringify([["openFile", file]]))}` });
await send("DOM.enable");
await send("CSS.enable");
const box = (selector) => js(`(() => { const e = ${selector}; if (!e) return null; const r = e.getBoundingClientRect(); return { x: r.left, y: r.top, w: r.width, h: r.height }; })()`);
const mouse = async (type, x, y, button = "left", clickCount = 1) => send("Input.dispatchMouseEvent", { type, x, y, button, buttons: type === "mouseReleased" ? 0 : (button === "middle" ? 4 : 1), clickCount });
const click = async (b, { button = "left", count = 1 } = {}) => {
  const x = b.x + b.w / 2, y = b.y + b.h / 2;
  await send("Input.dispatchMouseEvent", { type: "mouseMoved", x, y });
  for (let c = 1; c <= count; c++) { await mouse("mousePressed", x, y, button, c); await mouse("mouseReleased", x, y, button, c); }
};

const title = () => js("document.title");
const key = async (k, code, kc, modifiers = 0) => { await send("Input.dispatchKeyEvent", { type: "rawKeyDown", key: k, code, windowsVirtualKeyCode: kc, modifiers }); await send("Input.dispatchKeyEvent", { type: "keyUp", key: k, code, windowsVirtualKeyCode: kc, modifiers }); };
const quickInput = () => js(`(() => { const q = document.querySelector(".quick-input-widget"); return !!q && q.checkVisibility(); })()`);
const hints = () => box(`(() => { const w = document.querySelector(".monaco-editor .parameter-hints-widget.visible"); return w && w.checkVisibility() && w.getBoundingClientRect().height > 0 ? w : null; })()`);
const suggest = () => box(`(() => { const w = document.querySelector(".monaco-editor .suggest-widget.visible"); return w && w.checkVisibility() && w.getBoundingClientRect().height > 0 ? w : null; })()`);
const cursor = () => box(`document.querySelector(".monaco-editor .cursors-layer .cursor")`);
const hintText = () => js(`document.querySelector(".monaco-editor .parameter-hints-widget .signature")?.textContent`);

await until("the editor did not open", 90, async () => (await title())?.includes("main.ts"));
await sleep(2000);
// Go to line 24 (Quick Open, ":24"), end of the line, a new line, and type the call
await click(await box(`document.querySelector(".monaco-editor .view-lines")`));
await key("F1", "F1", 112); await until("no command palette", 10, quickInput); await sleep(300);
await key("Backspace", "Backspace", 8); await send("Input.insertText", { text: ":24" }); await sleep(500); await key("Enter", "Enter", 13); await sleep(500);
await key("End", "End", 35);
await send("Input.dispatchKeyEvent", { type: "keyDown", key: "Enter", code: "Enter", windowsVirtualKeyCode: 13, text: "\r" }); await send("Input.dispatchKeyEvent", { type: "keyUp", key: "Enter", code: "Enter", windowsVirtualKeyCode: 13 });
await send("Input.insertText", { text: "greet" });
await sleep(300);
await send("Input.dispatchKeyEvent", { type: "keyDown", key: "(", code: "Digit9", windowsVirtualKeyCode: 57, modifiers: 8, text: "(" }); await send("Input.dispatchKeyEvent", { type: "keyUp", key: "(", code: "Digit9", windowsVirtualKeyCode: 57, modifiers: 8 });
const where = async () => { const h = await hints(), c = await cursor(); if (!h || !c) return null; return { h, c, below: h.y >= c.y + c.h - 1, above: h.y + h.h <= c.y + 1 }; };
const shown = await until("no parameter hints after typing greet( (TypeScript may not have started)", 90, async () => { const w = await where(); return w && /name: string/.test(await hintText() ?? "") ? w : null; });

if (mode === "above") {
  if (!shown.above) await fail(`the hints are not above the cursor's line: hints ${JSON.stringify(shown.h)}, cursor ${JSON.stringify(shown.c)}`);
  console.log(`OK above: "${await hintText()}" shows above the cursor's line (hints end at y ${Math.round(shown.h.y + shown.h.h)}, the line starts at y ${Math.round(shown.c.y)})`);
  await end(0);
}

if (!shown.below) await fail(`with "below" the hints are not below the cursor's line: hints ${JSON.stringify(shown.h)}, cursor ${JSON.stringify(shown.c)}`);

if (mode === "below") {
  // the lines just above the cursor are not covered
  const covered = await js(`(() => { const h = document.querySelector(".monaco-editor .parameter-hints-widget.visible").getBoundingClientRect(); const c = document.querySelector(".monaco-editor .cursors-layer .cursor").getBoundingClientRect(); return [...document.querySelectorAll(".monaco-editor .view-line")].filter(l => { const r = l.getBoundingClientRect(); return r.bottom <= c.top + 1 && r.bottom > c.top - 4 * r.height && r.bottom > h.top && r.top < h.bottom; }).length; })()`);
  if (covered) await fail(`the hints cover ${covered} of the four lines above the cursor`);
  console.log(`OK below: "${await hintText()}" shows below the cursor's line (hints start at y ${Math.round(shown.h.y)}, the line ends at y ${Math.round(shown.c.y + shown.c.h)}) and the four lines above stay in view`);
  await end(0);
}

// suggest
await key(" ", "Space", 32, 2);
await until("Ctrl+Space did not open suggestions", 20, suggest);
const s = await suggest();
const moved = await until("with suggestions open, the hints did not move above the cursor's line", 10, async () => { const w = await where(); return w?.above ? w : null; });
if (s.y < moved.c.y) await fail("the suggestions opened above the cursor, so this does not show the move");
await key("Escape", "Escape", 27);
await until("suggestions did not close", 10, async () => !(await suggest()));
const back = await until("after the suggestions closed the hints did not go back below", 10, async () => { const w = await where(); return w?.below ? w : null; });
console.log(`OK suggest: with suggestions open below (y ${Math.round(s.y)}), the hints moved above the cursor's line (end at y ${Math.round(moved.h.y + moved.h.h)}); after Escape they went back below (y ${Math.round(back.h.y)})`);
await end(0);
