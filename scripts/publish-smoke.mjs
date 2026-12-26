#!/usr/bin/env node
/**
 * Publish-infra smoke check (run after `npm run build`): the bundle carries no GLBs, the
 * public basics shipped, the R2 asset base + ready-models manifest are baked in, and the
 * production server entry actually serves the app. Offline by default; set
 * WCD_SMOKE_ONLINE=1 to also HEAD a sample of R2 assets plus ALL 6 BGM and
 * 103 SFX URLs parsed from src/game/audio.ts (task 92, 109 HEAD checks).
 */
import { spawn, execFileSync } from "node:child_process";
import { existsSync, readdirSync, readFileSync, statSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..");
const OUT = join(ROOT, ".output");
const R2 = "https://pub-a669fd60237044f5adcf7d75c30f8eb2.r2.dev";
let failures = 0;
const check = (name, ok, detail = "") => {
  console.log(`${ok ? "ok" : "FAIL"} - ${name}${detail ? ` (${detail})` : ""}`);
  if (!ok) failures += 1;
};

check(".output exists (build first)", existsSync(join(OUT, "server", "index.mjs")));

function walk(dir) {
  return readdirSync(dir, { withFileTypes: true }).flatMap((e) => {
    const p = join(dir, e.name);
    return e.isDirectory() ? walk(p) : [p];
  });
}
const outFiles = existsSync(OUT) ? walk(OUT) : [];
check("0 .glb in .output", outFiles.every((f) => !f.endsWith(".glb")));
try {
  const tracked = execFileSync("git", ["ls-files", "*.glb"], { cwd: ROOT, encoding: "utf8" }).trim();
  check("0 .glb tracked in git", tracked === "", tracked.split("\n")[0] ?? "");
} catch {
  check("0 .glb tracked in git", false, "git ls-files failed");
}
for (const name of ["favicon.svg", "manifest.webmanifest", "robots.txt"]) {
  check(`public/${name} shipped`, existsSync(join(OUT, "public", name)));
}
const bundle = outFiles
  .filter((f) => f.endsWith(".js") && statSync(f).size < 5_000_000)
  .map((f) => readFileSync(f, "utf8"))
  .join("\n");
check("R2 asset base baked into bundle", bundle.includes(R2));
check("ready-models manifest baked in (alex_late)", bundle.includes("alex_late"));

// Task 92: catalog parsed from audio.ts so the smoke can never drift from the game.
const audioSrc = readFileSync(join(ROOT, "src/game/audio.ts"), "utf8");
const bgmPaths = [...audioSrc.matchAll(/"\/audio\/bgm\/[a-z0-9-]+\.mp3"/g)].map((m) => m[0].slice(1, -1));
const sfxBlock = audioSrc.slice(audioSrc.indexOf("SFX_IDS"), audioSrc.indexOf("] as const"));
const sfxPaths = [...sfxBlock.matchAll(/"([a-z0-9-]+)"/g)].map((m) => `/audio/sfx/${m[1]}.mp3`);
check("audio catalog parses to 6 BGM + 103 SFX", bgmPaths.length === 6 && sfxPaths.length === 103,
  `${bgmPaths.length} BGM, ${sfxPaths.length} SFX`);
if (process.env.WCD_SMOKE_ONLINE === "1") {
  const urls = [...bgmPaths, ...sfxPaths];
  const bad = [];
  for (let i = 0; i < urls.length; i += 8) {
    await Promise.all(urls.slice(i, i + 8).map(async (path) => {
      try {
        const res = await fetch(R2 + path, { method: "HEAD", signal: AbortSignal.timeout(15000) });
        if (!res.ok) bad.push(`${path} HTTP ${res.status}`);
      } catch (err) { bad.push(`${path} ${String(err?.message ?? err)}`); }
    }));
  }
  check(`all ${urls.length} BGM/SFX R2 URLs HEAD 200`, bad.length === 0, bad.slice(0, 8).join("; "));
  for (const path of ["/models/alex.glb", "/models/storefronts/WCD-2776.glb", "/art/avatars/alex.jpg", "/audio/ambient_fiend.mp3", "/models/ready.json"]) {
    try {
      const res = await fetch(R2 + path, { method: "HEAD" });
      check(`R2 HEAD ${path}`, res.ok, `HTTP ${res.status}`);
    } catch (err) {
      check(`R2 HEAD ${path}`, false, String(err?.message ?? err));
    }
  }
}

// Serve the built app through server/index.mjs and fetch the basics.
const port = 18081;
const child = spawn("node", ["server/index.mjs"], {
  cwd: ROOT,
  env: { ...process.env, PORT: String(port), HOST: "127.0.0.1" },
  stdio: ["ignore", "pipe", "pipe"],
});
let serverLog = "";
child.stdout.on("data", (d) => (serverLog += d));
child.stderr.on("data", (d) => (serverLog += d));
try {
  let up = false;
  for (let i = 0; i < 60 && !up; i += 1) {
    try {
      const res = await fetch(`http://127.0.0.1:${port}/`, { signal: AbortSignal.timeout(2000) });
      up = res.ok;
      if (up) {
        const html = await res.text();
        check("server serves / with title + favicon link", html.includes("Windy City Dreams") && html.includes("/favicon.svg"));
      }
    } catch {
      await new Promise((r) => setTimeout(r, 500));
    }
  }
  check("server/index.mjs serves the build", up, up ? "" : serverLog.slice(-400));
  if (up) {
    for (const path of ["/favicon.svg", "/manifest.webmanifest", "/robots.txt"]) {
      const res = await fetch(`http://127.0.0.1:${port}${path}`);
      check(`server serves ${path}`, res.ok, `HTTP ${res.status}`);
    }
  }
} finally {
  child.kill("SIGTERM");
}

console.log(failures ? `publish-smoke: ${failures} failure(s)` : "publish-smoke: all checks pass");
process.exit(failures ? 1 : 0);
