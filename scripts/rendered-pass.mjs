#!/usr/bin/env node
/**
 * Rendered play pass (playtest-18: dialogue prompt search spawn+4 directions; playtest-17: panel-walk Escape fix (Esc in play opens Pause, panel keys need play mode — first panel failed in CI when dialogue had not opened), single summary annotation (GitHub caps notice annotations per step, per-line notes past ~10 were invisible incl. outfit/video evidence), outfit theater reach is a hard check, video context closed on failure too; playtest-16: outfit evidence — seeded theater date screenshot, no *_alt.glb requested; playtest-15 shell-failure check — entry JS
 * chunks blocked, the watchdog fallback must show with Reload;
 * booted flag asserted on the healthy flow. Playtest-14: notes annotate too, dialogue check
 * verifies the dialogue card actually opens instead of asserting true,
 * canvas size/context state is checked, panel keys report text change;
 * playtest-13 hardening of the playtest-12 CI job,
 * which failed on GitHub with no readable log): drives the built game
 * in headless Chromium with software GL at a phone viewport
 * (390x844): title -> New game -> basement spawn screenshot, walk +
 * camera orbit, context-prompt dialogue, panel walk
 * (phone/map/bonds/journal), forced WebGL context-loss + restore
 * (playtest-12 guard, rendered), Bronzeville staging route
 * screenshot (localhost-only, pooled GLBs guarded — note-level),
 * console errors, failed requests, rAF FPS.
 * Screenshots + result.json land in docs/screenshots/rendered/
 * (override WCD_SHOT_DIR).
 *
 * Playtest-13 changes vs the failing run:
 * - GL flag sets are PROBED in order (SwiftShader ANGLE, unsafe-
 *   SwiftShader only, Mesa llvmpipe via gl-egl, browser default);
 *   the first set that yields a real WebGL2 context wins and is
 *   named in the output. The old `--use-gl=angle` is dropped
 *   (removed/deprecated in current Chrome) and
 *   `--disable-dev-shm-usage` is added (small /dev/shm on CI
 *   runners crashes renderers on big canvases).
 * - deviceScaleFactor 1 (was 2): SwiftShader fill-rate at
 *   780x1688 starved every fixed sleep in the old script.
 * - Condition waits (title visible, spawn HUD) with generous
 *   timeouts instead of fixed 4s/12s sleeps.
 * - Any thrown step is caught: failure screenshot + page text +
 *   console/network diagnostics are printed and the script exits
 *   1 with a named FAIL line instead of an unhandled rejection.
 * - Every check line is also written to result.json so CI can
 *   surface it as annotations (job logs need auth to read).
 *
 * Needs `npm run build` first and a Chromium that can launch
 * standalone (Playwright's download, or WCD_CHROMIUM_PATH). On
 * Gabriel's Muse VM the system Chromium refuses: "Hatch WebGL
 * domain policy is required for browser startup" (exit 13, every
 * flag combination) and the Playwright browser download is blocked
 * by the egress proxy (403 from cdn.playwright.dev, verified
 * playtest-13) — there this script reports the exact blocker and
 * exits 2 instead of pretending. Run it on a normal dev machine /
 * CI for the rendered verdict. WCD_RENDERED_URL skips the local
 * server (e.g. point it at the live site).
 */
import { spawn } from "node:child_process";
import { appendFileSync, existsSync, mkdirSync, readFileSync, readdirSync, writeFileSync } from "node:fs";
import { createHash } from "node:crypto";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..");
const SHOTS = process.env.WCD_SHOT_DIR ?? join(ROOT, "docs", "screenshots", "rendered");
const port = Number(process.env.WCD_RENDERED_PORT ?? 18083);
const base = process.env.WCD_RENDERED_URL ?? `http://127.0.0.1:${port}`;
const results = [];
let failures = 0;
const annotate = (line) => {
  // GitHub Actions parses workflow commands from stdout; job logs
  // and artifacts need auth to read, annotations are public-API
  // readable. Emit our own so diagnosability does not depend on
  // the workflow file (which the connector cannot push: 403).
  if (process.env.GITHUB_ACTIONS) {
    console.log(`::notice title=rendered::${line.replace(/%/g, "%25").replace(/\r/g, "%0D").replace(/\n/g, "%0A")}`);
  }
};
const check = (name, ok, detail = "") => {
  const line = `${ok ? "ok" : "FAIL"} - ${name}${detail ? ` (${detail})` : ""}`;
  console.log(line);
  // Playtest-17: no per-line annotation. GitHub caps notice
  // annotations per step (~10), so later lines (panels, context
  // restore, outfit, video hashes) never surfaced in CI. One
  // summary annotation with every line is emitted at the end.
  results.push({ name, ok: Boolean(ok), detail: String(detail) });
  if (!ok) failures += 1;
};
const note = (msg) => {
  // Playtest-14: notes annotate too. Before, only check() lines became
  // CI annotations, so note-level evidence (FPS, dialogue UNVERIFIED,
  // Bronzeville staging, request counts) was invisible outside the
  // auth-gated job log/artifact — a green run looked like it had
  // verified dialogue/panels/Bronzeville when it had only noted them.
  const line = `note - ${msg}`;
  console.log(line);
  results.push({ name: msg, ok: null, detail: "" });
};
const writeResult = (extra = {}) => {
  try {
    writeFileSync(
      join(SHOTS, "result.json"),
      JSON.stringify({ base, failures, results, ...extra }, null, 2),
    );
  } catch { /* screenshots dir may not exist on early exit */ }
};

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

// Software-GL routes, best first. `--disable-dev-shm-usage` and
// `--no-sandbox` are in every set (CI runner constraints).
const GL_SETS = [
  ["swiftshader-angle", ["--no-sandbox", "--disable-dev-shm-usage", "--use-angle=swiftshader", "--enable-unsafe-swiftshader", "--ignore-gpu-blocklist", "--disable-gpu-sandbox", "--mute-audio"]],
  ["unsafe-swiftshader", ["--no-sandbox", "--disable-dev-shm-usage", "--enable-unsafe-swiftshader", "--ignore-gpu-blocklist", "--mute-audio"]],
  ["mesa-llvmpipe", ["--no-sandbox", "--disable-dev-shm-usage", "--use-angle=gl-egl", "--ignore-gpu-blocklist", "--mute-audio"]],
  ["browser-default", ["--no-sandbox", "--disable-dev-shm-usage", "--mute-audio"]],
];

const probeGl = async (page) =>
  page.evaluate(() => {
    const c = document.createElement("canvas");
    const g = c.getContext("webgl2") ?? c.getContext("webgl");
    if (!g) return null;
    const ext = g.getExtension("WEBGL_debug_renderer_info");
    return ext ? g.getParameter(ext.UNMASKED_RENDERER_WEBGL) : g.getParameter(g.RENDERER);
  }).catch(() => null);

let browser = null;
let page = null;
try {
  if (child) {
    let up = false;
    for (let i = 0; i < 90 && !up; i += 1) {
      try {
        up = (await fetch(`${base}/`, { signal: AbortSignal.timeout(2000) })).ok;
      } catch {
        await new Promise((r) => setTimeout(r, 500));
      }
    }
    check("server up", up, up ? "" : serverLog.slice(-300));
    if (!up) { writeResult(); process.exit(1); }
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
    writeResult({ blocked: "no chromium binary" });
    process.exit(2);
  }

  // Probe GL flag sets: first launch that yields WebGL wins. A
  // Hatch-policy refusal is terminal (no flag set changes it).
  let glRenderer = null;
  let glSet = null;
  let launchError = "";
  for (const [name, args] of GL_SETS) {
    try {
      browser = await chromium.launch(executablePath ? { executablePath, args } : { args });
    } catch (e) {
      launchError = String(e);
      note(`GL set ${name}: launch failed (${launchError.split("\n")[0].slice(0, 160)})`);
      if (launchError.includes("Hatch WebGL domain policy")) break;
      continue;
    }
    const probePage = await browser.newPage().catch(() => null);
    glRenderer = probePage ? await probeGl(probePage) : null;
    await probePage?.close().catch(() => {});
    note(`GL set ${name}: renderer ${glRenderer ?? "none"}`);
    if (glRenderer) { glSet = name; break; }
    await browser.close().catch(() => {});
    browser = null;
  }
  if (!browser) {
    console.error(
      launchError.includes("Hatch WebGL domain policy")
        ? "rendered-pass: BLOCKED — Hatch WebGL domain policy refuses standalone Chromium startup on this VM (exit 13). Rendered verdict needs Gabriel's browser or CI."
        : `rendered-pass: BLOCKED — no GL flag set launched with WebGL. Last error: ${launchError.split("\n")[0]}`,
    );
    writeResult({ blocked: launchError.slice(0, 300) });
    process.exit(2);
  }
  check("WebGL context (probe)", Boolean(glRenderer), `${glSet}: ${glRenderer}`);

  // Round-15 walkthrough evidence: record the whole flow to video
  // (title->spawn/basement->walk/dialogue/panels->context-loss).
  // Video + screenshots ride the existing CI artifact; if Actions
  // storage is blocked, the job summary + frame hashes below are
  // the fallback evidence route (no new secrets, no spend).
  const context = await browser.newContext({
    viewport: { width: 390, height: 844 },
    deviceScaleFactor: 1,
    isMobile: true,
    hasTouch: true,
    recordVideo: { dir: SHOTS, size: { width: 390, height: 844 } },
  });
  page = await context.newPage();
  page.__wcdContext = context;
  page.setDefaultTimeout(30000);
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
  const visible = (loc) => loc.first().isVisible().catch(() => false);
  const t0 = Date.now();
  await page.goto(base, { waitUntil: "domcontentloaded", timeout: 60000 });
  const titleUp = await page.getByText("Press start").first()
    .waitFor({ state: "visible", timeout: 60000 }).then(() => true).catch(() => false);
  check("Title loads", titleUp, `${Date.now() - t0}ms`);
  // Playtest-19 (Gabriel loop r19): the title build tag is the
  // version surface — assert the RENDERED tag matches src/game/
  // build.ts, so a stale live deploy (or stale CI artifact) fails
  // here instead of passing on a screenshot nobody reads. When
  // WCD_RENDERED_URL points at live, this proves live == this tag.
  const expectedTag = readFileSync(join(ROOT, "src/game/build.ts"), "utf8")
    .match(/BUILD_TAG = "([^"]+)"/)?.[1] ?? "";
  const titleText = await page.evaluate(() => document.body.innerText).catch(() => "");
  const shownTag = titleText.match(/build (rc\S+)/)?.[1] ?? "";
  check("title build tag matches build.ts", shownTag === expectedTag && expectedTag !== "",
    `shown=${shownTag || "none"} expected=${expectedTag || "unread"}`);
  const booted = await page.evaluate(() => window.__wcdBooted === true).catch(() => false);
  check("shell watchdog booted flag set", booted);
  await shot("01-title.png");
  if (!titleUp) throw new Error("title never showed Press start");

  await page.getByRole("button", { name: "Press start" }).click();
  await page.getByRole("button", { name: "New game" })
    .waitFor({ state: "visible", timeout: 30000 });
  await shot("02-menu.png");
  await page.getByRole("button", { name: "New game" }).click();
  await page.waitForTimeout(1200);
  const slotBtn = page.getByRole("button", { name: /Start here|Replace|Overwrite/ }).first();
  if (await visible(slotBtn)) await slotBtn.click();
  // Spawn = title gone. Software GL + lazy chunks + GLBs can take a
  // while; wait on the condition, not a fixed sleep.
  const spawned = await page.waitForFunction(
    () => !document.body.innerText.includes("Press start"),
    null,
    { timeout: 90000 },
  ).then(() => true).catch(() => false);
  await page.waitForTimeout(4000);
  await shot("03-spawn.png");
  check("spawn leaves Title (basement)", spawned);
  const canvasInfo = await page.evaluate(() => {
    const c = document.querySelector("canvas");
    if (!c) return { count: 0, w: 0, h: 0, lost: null };
    const gl = c.getContext("webgl2") ?? c.getContext("webgl");
    return {
      count: document.querySelectorAll("canvas").length,
      w: c.width, h: c.height,
      lost: gl ? gl.isContextLost() : null,
    };
  }).catch(() => ({ count: 0, w: 0, h: 0, lost: null }));
  check("3D canvas mounted", canvasInfo.count > 0 && canvasInfo.w > 0 && canvasInfo.h > 0 && canvasInfo.lost === false,
    `${canvasInfo.count} canvas ${canvasInfo.w}x${canvasInfo.h} contextLost=${canvasInfo.lost}`);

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
  ).catch(() => 0);
  note(`FPS (software GL, not a phone): ${fps.toFixed(1)}`);

  await page.keyboard.down("w");
  await page.waitForTimeout(2500);
  await page.keyboard.up("w");
  await shot("04-walk.png");
  await page.keyboard.press("q");
  await page.waitForTimeout(800);
  await shot("05-camera-orbit.png");

  const prompt = page.locator('[data-hud="context"]');
  // Playtest-18: one blind 2.5s walk often left the prompt out of
  // reach (dialogue UNVERIFIED). Search: check at the current spot,
  // then short walks in each direction, stopping when it appears.
  if (!(await visible(prompt))) {
    for (const dir of ["s", "a", "d", "w"]) {
      await page.keyboard.down(dir);
      await page.waitForTimeout(900);
      await page.keyboard.up(dir);
      await page.waitForTimeout(400);
      if (await visible(prompt)) break;
    }
  }
  if (await visible(prompt)) {
    await prompt.click().catch(() => {});
    // Playtest-14: verify the dialogue card actually opened (was an
    // unconditional check(true) after the click — a dead prompt would
    // still have passed rendered).
    const dialogueUp = await page.locator('[data-pad-scope="dialogue"]').first()
      .waitFor({ state: "visible", timeout: 10000 }).then(() => true).catch(() => false);
    await shot("06-dialogue.png");
    check("dialogue opens from context prompt", dialogueUp);
  } else {
    note("no dialogue prompt in reach at spawn — dialogue screenshot UNVERIFIED this run");
  }
  for (const [key, name] of [["p", "phone"], ["m", "map"], ["b", "bonds"], ["j", "journal"]]) {
    // Playtest-17: Escape in play mode opens Pause (escapeKey), and
    // panel binds only fire in play mode — the old unconditional
    // Escape before the first panel put the game in Pause and the
    // phone panel could never open (CI rc64: FAIL panel phone,
    // text 301 -> 301). Only Escape when a panel/dialogue scope is
    // actually open; assert the panel scope itself, retrying the
    // key while the city-loading gate may still be swallowing it.
    const scopeOpen = await page.locator("[data-pad-scope]").first().isVisible().catch(() => false);
    if (scopeOpen) {
      await page.keyboard.press("Escape").catch(() => {});
      await page.waitForTimeout(400);
    }
    const before = await page.evaluate(() => document.body.innerText.length).catch(() => -1);
    let panelUp = false;
    for (let attempt = 0; attempt < 20 && !panelUp; attempt += 1) {
      await page.keyboard.press(key).catch(() => {});
      panelUp = await page.locator(`[data-pad-scope="${name}"]`).first()
        .waitFor({ state: "visible", timeout: 1000 }).then(() => true).catch(() => false);
    }
    await shot(`07-${name}.png`);
    const after = await page.evaluate(() => document.body.innerText.length).catch(() => -1);
    check(`panel ${name} visible (scope + text changed)`, panelUp && after !== before && after > 0,
      `scope=${panelUp} page text ${before} -> ${after} chars`);
  }
  const lastScope = await page.locator("[data-pad-scope]").first().isVisible().catch(() => false);
  if (lastScope) await page.keyboard.press("Escape").catch(() => {});
  await page.waitForTimeout(400);

  // Playtest-12 context-loss guard, rendered: force the loss on the
  // game canvas, the truthful banner must show, then the guard's
  // restore attempt must clear it.
  const forced = await page.evaluate(() => {
    const canvas = document.querySelector("canvas");
    const gl = canvas?.getContext("webgl2") ?? canvas?.getContext("webgl");
    const ext = gl?.getExtension("WEBGL_lose_context");
    if (!ext) return false;
    window.__wcdLoseExt = ext;
    ext.loseContext();
    return true;
  }).catch(() => false);
  if (forced) {
    const banner = await page.getByText(/3D view reset/).first()
      .waitFor({ state: "visible", timeout: 5000 }).then(() => true).catch(() => false);
    await shot("08-context-lost.png");
    check("context-loss banner shows", banner);
    // Playtest-22: banner record — held wording + Reload focused.
    const bannerState = await page.evaluate(() => ({
      held: document.body.innerText.includes("controls are held") || document.body.innerText.includes("Controls are held"),
      reloadFocused: document.activeElement?.hasAttribute("data-context-reload") ?? false,
      exportOffered: [...document.querySelectorAll("[data-context-banner] button")].some((b) => b.textContent?.includes("Export saves")),
    })).catch(() => ({ held: false, reloadFocused: false, exportOffered: false }));
    check("context banner held wording + Reload focused + Export offered",
      bannerState.held && bannerState.reloadFocused && bannerState.exportOffered,
      JSON.stringify(bannerState));
    const cleared = await page.waitForFunction(
      () => !document.body.innerText.includes("3D view reset"),
      null,
      { timeout: 15000 },
    ).then(() => true).catch(() => false);
    await shot("09-context-restored.png");
    check("context restore clears banner", cleared);
  } else {
    note("WEBGL_lose_context unavailable — context-loss guard UNVERIFIED rendered this run");
  }

  note(`screenshots in ${SHOTS}`);
  note(`requests ${reqUrls.length}, GLBs ${reqUrls.filter((u) => u.includes(".glb")).length}`);
  const cleanDetail = [
    badNet.length ? `badNet ${badNet.slice(0, 3).join("; ")}` : "",
    reqUrls.some((u) => u.includes("2780")) ? "WCD-2780 requested" : "",
    reqUrls.some((u) => u.includes("/bronzeville/")) ? "Bronzeville GLB requested" : "",
    errors.length ? `errors ${errors.slice(0, 3).join("; ")}` : "",
  ].filter(Boolean).join(" | ");
  check("network/console clean (0 bad, no 2780, no Bronzeville GLB, 0 errors)",
    cleanDetail === "", cleanDetail);

  // Bronzeville staging route (localhost-only; pooled GLBs missing/
  // guarded by design). Separate page, note-level only: its network
  // must not pollute the main-flow checks above, and a guarded
  // placeholder is the expected state, not a failure.
  try {
    const stage = await browser.newPage({ viewport: { width: 390, height: 844 } });
    const stageBad = [];
    stage.on("response", (r) => { if (r.status() >= 400) stageBad.push(`${r.status()} ${r.url()}`); });
    await stage.goto(`${base}/bronzeville`, { waitUntil: "domcontentloaded", timeout: 60000 });
    await stage.waitForTimeout(6000);
    await stage.screenshot({ path: join(SHOTS, "10-bronzeville-staging.png") }).catch(() => {});
    const stageText = await stage.evaluate(() => document.body.innerText.slice(0, 200)).catch(() => "");
    note(`Bronzeville staging: text "${stageText.replace(/\s+/g, " ").slice(0, 120)}", ${stageBad.length} failed/4xx (guarded GLBs expected)`);
    await stage.close().catch(() => {});
  } catch (e) {
    note(`Bronzeville staging UNVERIFIED this run: ${String(e).split("\n")[0].slice(0, 160)}`);
  }

  // Playtest-15 shell failure: block every app JS chunk, the SSR
  // title shell must not sit silent — the watchdog fallback shows
  // with a Reload exit (truthful message, saves untouched).
  try {
    const shell = await browser.newPage({ viewport: { width: 390, height: 844 } });
    await shell.route("**/assets/*.js", (r) => r.abort());
    await shell.goto(`${base}/?shellwatch=700`, { waitUntil: "domcontentloaded", timeout: 60000 });
    const fbUp = await shell.locator("#wcd-shell-fallback").first()
      .waitFor({ state: "visible", timeout: 10000 }).then(() => true).catch(() => false);
    const fbText = await shell.evaluate(() =>
      document.getElementById("wcd-shell-fallback")?.innerText ?? "").catch(() => "");
    await shell.screenshot({ path: join(SHOTS, "11-shell-fallback.png") }).catch(() => {});
    check("shell JS failure shows fallback with reload",
      fbUp && fbText.includes("did not finish loading") && fbText.includes("Reload the game"),
      fbText.replace(/\s+/g, " ").slice(0, 120));
    await shell.close().catch(() => {});
  } catch (e) {
    check("shell JS failure shows fallback with reload", false,
      String(e).split("\n")[0].slice(0, 160));
  }

  // Playtest-16 outfit evidence: date outfits (*_alt.glb) are still
  // pre-canon and DATE_ALT is disabled, so the canon base model must
  // show in a date scene and no *_alt.glb may ever be requested.
  // Seed the existing save into the theater with outfit_riley set,
  // reload, Continue, and screenshot it for Gabriel's eye. The
  // screenshot step is note-level (save-shape drift must not fail
  // the whole rendered verdict); the no-_alt request check is hard.
  const reqBeforeOutfit = reqUrls.length;
  try {
    const seeded = await page.evaluate(() => {
      let touched = 0;
      const walk = (v) => {
        if (!v || typeof v !== "object") return;
        if (typeof v.scene === "string" && v.flags && typeof v.flags === "object") {
          v.scene = "theater";
          v.flags.outfit_riley = true;
          touched += 1;
        }
        for (const x of Object.values(v)) walk(x);
      };
      for (let i = 0; i < localStorage.length; i += 1) {
        const k = localStorage.key(i);
        if (!k || !k.startsWith("wcd-")) continue;
        try {
          const parsed = JSON.parse(localStorage.getItem(k));
          const before = touched;
          walk(parsed);
          if (touched > before) localStorage.setItem(k, JSON.stringify(parsed));
        } catch { /* non-JSON record: leave it */ }
      }
      return touched;
    }).catch(() => 0);
    await page.reload({ waitUntil: "domcontentloaded", timeout: 60000 }).catch(() => {});
    await page.getByRole("button", { name: "Press start" }).click({ timeout: 30000 }).catch(() => {});
    await page.getByRole("button", { name: /Continue/ }).first().click({ timeout: 15000 }).catch(() => {});
    // Playtest-17: reaching the theater is a hard check, not a
    // note — a screenshot of the title screen used to pass as
    // outfit evidence. Wait for theater/Riley text after Continue.
    const theaterUp = await page.waitForFunction(
      () => /theater|Riley/i.test(document.body.innerText) && !document.body.innerText.includes("Press start"),
      null,
      { timeout: 30000 },
    ).then(() => true).catch(() => false);
    await page.waitForTimeout(4000);
    await shot("12-outfit-theater.png");
    const outfitText = await page.evaluate(() => document.body.innerText.slice(0, 160)).catch(() => "");
    const glbAfter = reqUrls.slice(reqBeforeOutfit).filter((u) => u.includes(".glb")).length;
    check("outfit theater reached (seeded save, canon model loads)",
      seeded > 0 && theaterUp && glbAfter > 0,
      `seeded ${seeded}, theater=${theaterUp}, glbAfterReload=${glbAfter}, text "${outfitText.replace(/\s+/g, " ").slice(0, 80)}"`);
  } catch (e) {
    check("outfit theater reached (seeded save, canon model loads)", false,
      String(e).split("\n")[0].slice(0, 160));
  }
  check("no pre-canon date-outfit (*_alt.glb) requested",
    !reqUrls.some((u) => u.includes("_alt.glb")),
    reqUrls.filter((u) => u.includes("_alt.glb")).slice(0, 2).join("; "));

  await page.__wcdContext?.close().catch(() => {});
  await browser.close();
  browser = null;
} catch (e) {
  check("rendered flow completes", false, String(e).split("\n")[0].slice(0, 240));
  if (page) {
    await page.screenshot({ path: join(SHOTS, "99-failure.png") }).catch(() => {});
    const text = await page.evaluate(() => document.body.innerText.slice(0, 600)).catch(() => "");
    note(`failure page text: ${text.replace(/\s+/g, " ").slice(0, 400)}`);
    note(`failure url: ${page.url()}`);
  }
  if (serverLog) note(`server log tail: ${serverLog.slice(-300).replace(/\s+/g, " ")}`);
} finally {
  // Close the recording context first so the walkthrough .webm
  // flushes even on the failure path (was success-path only).
  await page?.__wcdContext?.close().catch(() => {});
  await browser?.close().catch(() => {});
  child?.kill("SIGTERM");
}
// Evidence manifest: frame hashes + video file, written to
// result.json, a walkthrough summary file, and the GitHub job
// summary when present (storage-blocked fallback route).
try {
  const frames = readdirSync(SHOTS).filter((f) => f.endsWith(".png") || f.endsWith(".webm")).sort()
    .map((f) => {
      const buf = readFileSync(join(SHOTS, f));
      return { file: f, bytes: buf.length, sha256: createHash("sha256").update(buf).digest("hex").slice(0, 16) };
    });
  const summary = [
    "## WCD rendered walkthrough (playtest-17, rc64)",
    "",
    ...results.map((r) => `- ${r.ok === null ? "note" : r.ok ? "ok" : "FAIL"} - ${r.name}${r.detail ? ` (${r.detail})` : ""}`),
    "",
    "### Evidence frames/video (sha256[:16])",
    ...frames.map((f) => `- ${f.file} ${f.bytes}B ${f.sha256}`),
    "",
  ].join("\n");
  writeFileSync(join(SHOTS, "walkthrough-summary.md"), summary);
  if (process.env.GITHUB_STEP_SUMMARY) appendFileSync(process.env.GITHUB_STEP_SUMMARY, summary);
  writeResult({ frames });
  // Single summary annotation: every result line + evidence hashes
  // in one notice, under GitHub's per-step annotation cap.
  annotate(summary.slice(0, 6000));
} catch { writeResult(); }
console.log(failures ? `rendered-pass: ${failures} failure(s)` : "rendered-pass: all checks pass");
process.exit(failures ? 1 : 0);
