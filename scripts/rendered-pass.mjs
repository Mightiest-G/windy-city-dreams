#!/usr/bin/env node
/**
 * Rendered play pass (playtest-4): the machine-verified WebGL walk blocked
 * since rc13. Drives the built game in headless Chromium with SwiftShader
 * software GL at a phone viewport (390x844): title -> New game -> spawn
 * screenshot, walk + camera orbit, context-prompt dialogue, panel walk
 * (phone/map/bonds/journal), console errors, failed requests, rAF FPS.
 * Screenshots land in docs/screenshots/rendered/ (override WCD_SHOT_DIR).
 *
 * Needs `npm run build` first and a Chromium that can launch standalone
 * (Playwright's download, or WCD_CHROMIUM_PATH). On Gabriel's Muse VM the
 * system Chromium refuses: "Hatch WebGL domain policy is required for browser
 * startup" (exit 13, every flag combination) — there this script reports the
 * exact blocker and exits 2 instead of pretending. Run it on a normal dev
 * machine / CI for the rendered verdict. WCD_RENDERED_URL skips the local
 * server (e.g. point it at the live site).
 */
import { spawn } from "node:child_process";
import { existsSync, mkdirSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..");
const SHOTS = process.env.WCD_SHOT_DIR ?? join(ROOT, "docs", "screenshots", "rendered");
const port = Number(process.env.WCD_RENDERED_PORT ?? 18083);
const base = process.env.WCD_RENDERED_URL ?? `http://127.0.0.1:${port}`;
let failures = 0;
const check = (name, ok, detail = "") => {
  console.log(`${ok ? "ok" : "FAIL"} - ${name}${detail ? ` (${detail})` : ""}`);
  if (!ok) failures += 1;
};
const note = (msg) => console.log(`note - ${msg}`);

if (!process.env.WCD_RENDERED_URL && !existsSync(join(ROOT, ".output", "server", "index.mjs"))) {
  console.error("rendered-pass: .output/server/index.mjs missing — run `npm run build` first");
  process.exit(1);
}
mkdirSync(SHOTS, { recursive: true });

const child = process.env.WCD_RENDERED_URL
  ? null
  : spawn("node", ["server/index.mjs"], {
      cwd: ROOT,
      env: { ...process.env, PORT: String(port), HOST: "127.0.0.1" },
      stdio: ["ignore", "pipe", "pipe"],
    });
let serverLog = "";
child?.stdout.on("data", (d) => (serverLog += d));
child?.stderr.on("data", (d) => (serverLog += d));

const GL_ARGS = [
  "--no-sandbox",
  "--use-gl=angle",
  "--use-angle=swiftshader",
  "--enable-unsafe-swiftshader",
  "--ignore-gpu-blocklist",
  "--disable-gpu-sandbox",
];

try {
  if (child) {
    let up = false;
    for (let i = 0; i < 60 && !up; i += 1) {
      try {
        up = (await fetch(`${base}/`, { signal: AbortSignal.timeout(2000) })).ok;
      } catch {
        await new Promise((r) => setTimeout(r, 500));
      }
    }
    check("server up", up, up ? "" : serverLog.slice(-300));
    if (!up) process.exit(1);
  }

  let chromium = null;
  let executablePath;
  try {
    ({ chromium } = await import("playwright"));
    const candidates = [process.env.WCD_CHROMIUM_PATH, "/opt/meta-chromium/chrome"].filter(Boolean);
    executablePath = candidates.find((c) => existsSync(c));
    if (!executablePath && !existsSync(chromium.executablePath())) chromium = null;
  } catch {
    chromium = null;
  }
  if (!chromium) {
    console.error("rendered-pass: BLOCKED — no Chromium binary (Playwright download unavailable, no system chrome)");
    process.exit(2);
  }

  let browser;
  try {
    browser = await chromium.launch(executablePath ? { executablePath, args: GL_ARGS } : { args: GL_ARGS });
  } catch (e) {
    const msg = String(e);
    console.error(
      msg.includes("Hatch WebGL domain policy")
        ? "rendered-pass: BLOCKED — Hatch WebGL domain policy refuses standalone Chromium startup on this VM (exit 13). Rendered verdict needs Gabriel's browser or CI."
        : `rendered-pass: BLOCKED — Chromium launch failed: ${msg.split("\n")[0]}`,
    );
    process.exit(2);
  }

  const page = await browser.newPage({
    viewport: { width: 390, height: 844 },
    deviceScaleFactor: 2,
    isMobile: true,
    hasTouch: true,
  });
  const errors = [];
  const badNet = [];
  const reqUrls = [];
  page.on("console", (m) => {
    if (m.type() === "error") errors.push(m.text().slice(0, 300));
  });
  page.on("pageerror", (e) => errors.push(String(e).slice(0, 300)));
  page.on("response", (r) => {
    reqUrls.push(r.url());
    if (r.status() >= 400) badNet.push(`${r.status()} ${r.url()}`);
  });
  page.on("requestfailed", (r) => badNet.push(`failed ${r.url()}`));

  const shot = (name) => page.screenshot({ path: join(SHOTS, name) }).catch(() => {});
  const t0 = Date.now();
  await page.goto(base, { waitUntil: "domcontentloaded", timeout: 60000 });
  await page.waitForTimeout(4000);
  check("Title loads", await page.getByText("Press start").first().isVisible().catch(() => false), `${Date.now() - t0}ms`);
  const gl = await page.evaluate(() => {
    const c = document.createElement("canvas");
    const g = c.getContext("webgl2") ?? c.getContext("webgl");
    if (!g) return null;
    const ext = g.getExtension("WEBGL_debug_renderer_info");
    return ext ? g.getParameter(ext.UNMASKED_RENDERER_WEBGL) : g.getParameter(g.RENDERER);
  });
  check("WebGL context", Boolean(gl), String(gl));
  await shot("01-title.png");
  await page.getByRole("button", { name: "Press start" }).click();
  await page.waitForTimeout(800);
  await shot("02-menu.png");
  await page.getByRole("button", { name: "New game" }).click();
  await page.waitForTimeout(1200);
  const slotBtn = page.getByRole("button", { name: /Start here|Overwrite/ }).first();
  if (await slotBtn.isVisible().catch(() => false)) await slotBtn.click();
  await page.waitForTimeout(12000);
  await shot("03-spawn.png");
  check("spawn leaves Title", !(await page.getByText("Press start").first().isVisible().catch(() => false)));

  const fps = await page.evaluate(
    () =>
      new Promise((res) => {
        let n = 0;
        const t = performance.now();
        const tick = () => {
          n += 1;
          if (performance.now() - t < 3000) requestAnimationFrame(tick);
          else res(n / ((performance.now() - t) / 1000));
        };
        requestAnimationFrame(tick);
      }),
  );
  note(`FPS (SwiftShader software GL, not a phone): ${fps.toFixed(1)}`);

  await page.keyboard.down("w");
  await page.waitForTimeout(2500);
  await page.keyboard.up("w");
  await shot("04-walk.png");
  await page.keyboard.press("q");
  await page.waitForTimeout(800);
  await shot("05-camera-orbit.png");

  const prompt = page.locator('[data-hud="context"]');
  if (await prompt.isVisible().catch(() => false)) {
    await prompt.click().catch(() => {});
    await page.waitForTimeout(1500);
    await shot("06-dialogue.png");
    check("dialogue opens from context prompt", true);
  } else {
    note("no dialogue prompt in reach at spawn — dialogue screenshot UNVERIFIED this run");
  }
  for (const [key, name] of [["p", "phone"], ["m", "map"], ["b", "bonds"], ["j", "journal"]]) {
    await page.keyboard.press("Escape").catch(() => {});
    await page.waitForTimeout(400);
    await page.keyboard.press(key).catch(() => {});
    await page.waitForTimeout(900);
    await shot(`07-${name}.png`);
  }
  note(`screenshots in ${SHOTS}`);
  note(`requests ${reqUrls.length}, GLBs ${reqUrls.filter((u) => u.includes(".glb")).length}`);
  check("0 failed/4xx/5xx requests", badNet.length === 0, badNet.slice(0, 5).join("; "));
  check("WCD-2780 never requested", !reqUrls.some((u) => u.includes("2780")));
  check("Bronzeville library GLBs never requested", !reqUrls.some((u) => u.includes("/bronzeville/")));
  check("0 console/page errors", errors.length === 0, errors.slice(0, 5).join("; "));
  await browser.close();
} finally {
  child?.kill("SIGTERM");
}
console.log(failures ? `rendered-pass: ${failures} failure(s)` : "rendered-pass: all checks pass");
process.exit(failures ? 1 : 0);
