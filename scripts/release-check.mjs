// GM298 release-readiness checklist. Default: print the commands only.
// With --run: execute them in order, stop at the first failure, then report
// .output size and GLB/audio count (must be 0 .glb/.mp3/.wav/.ogg, .output under 10 MB).
// Tests must not invoke --run (no build inside the test suite).
import { spawnSync } from "node:child_process";
import { existsSync, readdirSync, statSync } from "node:fs";
import { join } from "node:path";

export const RELEASE_STEPS = [
  { name: "typecheck", cmd: "npx", args: ["tsc", "--noEmit"] },
  { name: "check:auth", cmd: "npm", args: ["run", "check:auth"] }, // BT347
  { name: "npm test", cmd: "npm", args: ["test"] },
  {
    name: "build (cloudflare_pages)",
    cmd: "npx",
    args: ["vite", "build"],
    env: { NITRO_PRESET: "cloudflare_pages" },
  },
  { name: "publish smoke", cmd: "npm", args: ["run", "smoke"] },
  {
    name: "Anya BT",
    cmd: "node",
    args: ["--test", "docs/story-packs/anya_pre52_v3_3/tests/anya_pre52_bt.test.mjs"],
  },
  {
    name: "Riley BT",
    cmd: "node",
    args: ["--test", "docs/story-packs/riley_pre65_v3/tests/riley_pre65_bt.test.mjs"],
  },
  {
    name: "lock regression",
    cmd: "node",
    args: ["--test", "scripts/dec19-locks.test.mjs"],
  },
];

export function outputStats(dir = ".output") {
  // BT347: count audio alongside GLBs; none may ship in .output (R2-hosted).
  if (!existsSync(dir)) return { bytes: 0, glbs: 0, mp3s: 0, wavs: 0, oggs: 0, audio: 0, exists: false };
  let bytes = 0, glbs = 0, mp3s = 0, wavs = 0, oggs = 0;
  const walk = (d) => {
    for (const e of readdirSync(d, { withFileTypes: true })) {
      const p = join(d, e.name);
      if (e.isDirectory()) walk(p);
      else {
        bytes += statSync(p).size;
        const name = e.name.toLowerCase();
        if (name.endsWith(".glb")) glbs++;
        else if (name.endsWith(".mp3")) mp3s++;
        else if (name.endsWith(".wav")) wavs++;
        else if (name.endsWith(".ogg")) oggs++;
      }
    }
  };
  walk(dir);
  return { bytes, glbs, mp3s, wavs, oggs, audio: mp3s + wavs + oggs, exists: true };
}

if (import.meta.url === `file://${process.argv[1]}`) {
  const run = process.argv.includes("--run");
  console.log("WCD release check (GM298):");
  for (const s of RELEASE_STEPS)
    console.log(`  ${s.name}: ${s.env ? Object.entries(s.env).map(([k, v]) => `${k}=${v}`).join(" ") + " " : ""}${s.cmd} ${s.args.join(" ")}`);
  console.log("  then: .output under 10 MB, 0 GLBs, 0 mp3/wav/ogg; record exact pass/skip/fail counts.");
  if (run) {
    for (const s of RELEASE_STEPS) {
      console.log(`\n== ${s.name} ==`);
      const r = spawnSync(s.cmd, s.args, { stdio: "inherit", env: { ...process.env, ...s.env } });
      if (r.status !== 0) { console.error(`release-check: ${s.name} failed (${r.status})`); process.exit(r.status ?? 1); }
    }
    const st = outputStats();
    console.log(`\n.output: ${(st.bytes / 1e6).toFixed(2)} MB, ${st.glbs} GLBs, ${st.audio} audio (mp3 ${st.mp3s} / wav ${st.wavs} / ogg ${st.oggs})`);
    if (!st.exists || st.glbs !== 0 || st.audio !== 0 || st.bytes >= 10e6) process.exit(1);
    console.log("release-check: all steps passed");
  }
}
