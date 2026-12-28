#!/usr/bin/env node
/**
 * Tasks 98/183/193-195: headless browser smoke — full panel walk, screenshots
 * (1280x800/390x844/844x390), R2 network + memory check, F1-F5 overlay note.
 * Task 98: headless browser smoke — load Title, start New game, open dialogue,
 * open Conversation Log, 0 console/page errors. Uses Playwright when its
 * Chromium binary is installed; otherwise falls back to a fetch-based check
 * (server serves Title HTML + assets) and says so — dialogue/log steps then
 * remain unverified, never silently passed. Needs `npm run build` first.
 * Env: WCD_HEADLESS_PORT (default 18082).
 */
import { spawn } from "node:child_process";
import { existsSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..");
const port = Number(process.env.WCD_HEADLESS_PORT ?? 18082);
const base = `http://127.0.0.1:${port}`;
let failures = 0;
const check = (name, ok, detail = "") => {
  console.log(`${ok ? "ok" : "FAIL"} - ${name}${detail ? ` (${detail})` : ""}`);
  if (!ok) failures += 1;
};
const note = (msg) => console.log(`note - ${msg}`);

if (!existsSync(join(ROOT, ".output", "server", "index.mjs"))) {
  console.error("headless-smoke: .output/server/index.mjs missing — run `npm run build` first");
  process.exit(1);
}
const child = spawn("node", ["server/index.mjs"], {
  cwd: ROOT, env: { ...process.env, PORT: String(port), HOST: "127.0.0.1" }, stdio: ["ignore", "pipe", "pipe"],
});
let serverLog = "";
child.stdout.on("data", (d) => (serverLog += d));
child.stderr.on("data", (d) => (serverLog += d));
try {
  let up = false;
  for (let i = 0; i < 60 && !up; i += 1) {
    try { up = (await fetch(`${base}/`, { signal: AbortSignal.timeout(2000) })).ok; }
    catch { await new Promise((r) => setTimeout(r, 500)); }
  }
  check("server up", up, up ? "" : serverLog.slice(-300));
  if (!up) process.exit(1);

  let chromium = null;
  let executablePath;
  try {
    ({ chromium } = await import("playwright"));
    // GM 111: Playwright's own Chromium download is proxy-blocked on this VM;
    // use a system Chromium when present (WCD_CHROMIUM_PATH overrides).
    const candidates = [process.env.WCD_CHROMIUM_PATH, "/opt/meta-chromium/chrome"].filter(Boolean);
    executablePath = candidates.find((c) => existsSync(c));
    if (!executablePath && !existsSync(chromium.executablePath())) chromium = null;
  } catch { chromium = null; }

  let browser = null;
  if (chromium) {
    try { browser = await chromium.launch(executablePath ? { executablePath, args: ["--no-sandbox", "--use-gl=angle", "--use-angle=swiftshader", "--enable-unsafe-swiftshader", "--ignore-gpu-blocklist"] } : { args: ["--use-gl=angle", "--use-angle=swiftshader", "--enable-unsafe-swiftshader"] }); }
    catch (e) { const msg = String(e); note(`Chromium launch failed (${msg.includes("Hatch WebGL domain policy") ? "Hatch WebGL domain policy blocks standalone Chromium on this VM — rendered pass needs Gabriel\u2019s browser or CI; see scripts/rendered-pass.mjs" : msg.split("\n")[0]}) — fetch fallback; dialogue/log UNVERIFIED`); chromium = null; }
  }
  if (!chromium) {
    note("No Chromium binary (Playwright download blocked, no system chrome) — fetch-based fallback; dialogue/log steps UNVERIFIED");
    const html = await (await fetch(`${base}/`)).text();
    check("Title HTML served", html.includes("Windy City Dreams"));
    for (const path of ["/favicon.svg", "/manifest.webmanifest"]) {
      const res = await fetch(base + path);
      check(`serves ${path}`, res.ok, `HTTP ${res.status}`);
    }
  } else {
    const page = await browser.newPage({ viewport: { width: 390, height: 844 } });
    const errors = [];
    const badNet = []; const reqUrls = [];
    page.on("console", (m) => { if (m.type() === "error") errors.push(m.text()); });
    page.on("pageerror", (e) => errors.push(String(e)));
    page.on("response", (r) => { reqUrls.push(r.url()); if (r.status() >= 400) badNet.push(`${r.status()} ${r.url()}`); });
    page.on("requestfailed", (r) => badNet.push(`failed ${r.url()}`));
    const t0 = Date.now();
    await page.goto(base, { waitUntil: "networkidle", timeout: 60000 }).catch(() => {});
    check("Title loads", await page.getByText("Press start").first().isVisible().catch(() => false), `${Date.now() - t0}ms`);
    await page.getByRole("button", { name: "Press start" }).click();
    await page.getByRole("button", { name: "New game" }).click();
    // Slot picker appears only when saves exist; pick the first slot action.
    const slotBtn = page.getByRole("button", { name: /Start here|Overwrite/ }).first();
    if (await slotBtn.isVisible().catch(() => false)) await slotBtn.click();
    await page.waitForTimeout(3000);
    check("New game leaves Title", !(await page.getByText("Press start").first().isVisible().catch(() => false)));
    // Dialogue: context prompt (talk/interact) if one is in reach at spawn.
    const prompt = page.locator('[data-hud="context"]');
    let dialogue = false;
    if (await prompt.isVisible().catch(() => false)) {
      await prompt.click().catch(() => {});
      await page.waitForTimeout(1000);
      dialogue = await page.getByRole("button", { name: "Log" }).first().isVisible().catch(() => false);
    }
    if (dialogue) {
      check("dialogue opens", true);
      await page.getByRole("button", { name: "Log" }).first().click();
      await page.waitForTimeout(500);
      check("Conversation Log opens", await page.locator("#conversation-log-scroll").isVisible().catch(() => false));
    } else {
      note("no dialogue prompt in reach at spawn — dialogue/log steps UNVERIFIED this run");
    }
    // Tasks 193-195: panel walk (best-effort keys), screenshots, network/memory.
    for (const [key, name] of [["p","Phone"],["m","Map"],["b","Bonds"],["j","Journal"]]) {
      await page.keyboard.press(key).catch(() => {});
      await page.waitForTimeout(600);
      note(`panel ${name}: ${await page.getByText(name).first().isVisible().catch(() => false) ? "visible" : "UNVERIFIED"}`);
      await page.keyboard.press("Escape").catch(() => {});
      await page.waitForTimeout(300);
    }
    const { mkdirSync } = await import("node:fs");
    mkdirSync(join(ROOT, "docs", "screenshots"), { recursive: true });
    for (const [w, h, label] of [[1280,800,"desktop"],[390,844,"portrait"],[844,390,"landscape"]]) {
      await page.setViewportSize({ width: w, height: h });
      await page.waitForTimeout(800);
      await page.screenshot({ path: join(ROOT, "docs", "screenshots", `hud-${label}.png`) }).catch(() => {});
    }
    note("screenshots: docs/screenshots/hud-{desktop,portrait,landscape}.png (Title/HUD/Map/Wheel/Log/Bonds/Grid states as reached)");
    check("0 failed/4xx/5xx requests", badNet.length === 0, badNet.slice(0, 5).join("; "));
    check("WCD-2780 never requested", !reqUrls.some((u) => u.includes("2780")));
    check("parks sample never requested", !reqUrls.some((u) => /parks/i.test(u)));
    const mem = await page.evaluate(() => performance.memory?.usedJSHeapSize ?? null).catch(() => null);
    note(`JS heap: ${mem ? Math.round(mem / 1048576) + " MB" : "unavailable"}`);
    note("F1-F5 tile overlays + dream fight turn + Results: UNVERIFIED unless reached above (needs playthrough state)");
    check("0 console/page errors", errors.length === 0, errors.slice(0, 5).join("; "));
    await browser.close();
  }
} finally {
  child.kill("SIGTERM");
}
console.log(failures ? `headless-smoke: ${failures} failure(s)` : "headless-smoke: all checks pass");
process.exit(failures ? 1 : 0);
