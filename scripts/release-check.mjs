// GM298 + GM381-385/399 release-readiness checklist. Default: print the
// commands only. With --run: execute them in order, stop at the first
// failure, print exact pass/skip/fail/todo counts for the script tests, the
// TS tests, and each pack suite (Anya todo reported separately, GM384),
// fail on any pack-suite failure and on build warnings beyond the baseline
// (GM385), then report .output/dist size and GLB/audio counts (must be
// 0 .glb/.mp3/.wav/.ogg and under 10 MB each, GM381).
// Tests must not invoke --run (no build inside the test suite); they import
// the pure parsers below instead.
import { spawnSync } from "node:child_process";
import { existsSync, readdirSync, statSync } from "node:fs";
import { join } from "node:path";

export const RELEASE_STEPS = [
  { name: "typecheck", cmd: "npx", args: ["tsc", "--noEmit"] },
  // BT347. Exit 2 = indeterminate (no dev server to observe in a release
  // environment): reported, not a failure. Exit 1 = diverged: fails.
  { name: "check:auth", cmd: "npm", args: ["run", "check:auth"], allowExit: [2] },
  { name: "npm test", cmd: "npm", args: ["test"] },
  {
    name: "build (cloudflare_pages)",
    cmd: "npx",
    args: ["vite", "build"],
    env: { NITRO_PRESET: "cloudflare_pages" },
  },
  // Default build first so publish smoke checks a fresh .output, not a
  // stale one left by an earlier build (cloudflare build writes dist/).
  { name: "publish smoke", cmd: "sh", args: ["-c", "npx vite build && echo __WCD_BUILD_END__ && npm run smoke"] },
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

/** Steps whose node --test summary must be parsed and gated (GM383/384). */
export const PACK_SUITES = ["Anya BT", "Riley BT", "lock regression"];

/** GM381 bundle budget: each built output stays under 10 MB, 0 GLBs/audio. */
export const BUNDLE_BUDGET_BYTES = 10_000_000;

/**
 * GM385 zero-warning baseline: warning lines the cloudflare_pages build is
 * already known to emit. Any warning not matching one of these fails the
 * release check. Measured rc27 2026-12-26; keep this list exact, do not
 * widen it to silence new noise.
 */
export const BUILD_WARNING_BASELINE = [
  /Some chunks are larger than \d+ kB after minification/,
  /Adjust chunk size limit for this warning via build\.chunkSizeWarningLimit/,
  /\[MODULE_LEVEL_DIRECTIVE\].*module level directive "use client".*may not be preserved/,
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

/** GM381: true when a built output dir is inside the bundle budget. */
export function withinBundleBudget(st) {
  if (!st.exists || st.glbs !== 0 || st.audio !== 0) return false;
  return st.bytes < BUNDLE_BUDGET_BYTES;
}

/**
 * GM383: parse every node --test summary block in `output` into exact
 * {tests, suites, pass, fail, cancelled, skipped, todo} counts. `npm test`
 * prints two blocks (script tests, then TS tests); pack suites print one.
 * Returns [] when no summary is present (caller must treat that as failure
 * for a test step, never as 0/0/0).
 */
export function parseTestCounts(output) {
  const blocks = [];
  let current = null;
  for (const line of String(output).split(/\r?\n/)) {
    const m = line.match(/^[ℹ#]\s+(tests|suites|pass|fail|cancelled|skipped|todo)\s+(\d+)\s*$/);
    if (!m) continue;
    if (m[1] === "tests") {
      current = { tests: 0, suites: 0, pass: 0, fail: 0, cancelled: 0, skipped: 0, todo: 0 };
      blocks.push(current);
    }
    if (current) current[m[1]] = Number(m[2]);
  }
  return blocks;
}

/** One-line exact count summary, e.g. "524 pass / 0 skip / 0 fail / 0 todo (524 tests)". */
export function formatCounts(c) {
  return `${c.pass} pass / ${c.skipped} skip / ${c.fail} fail / ${c.todo} todo (${c.tests} tests)`;
}

/**
 * GM385: warning lines in build output that are NOT in the baseline.
 * A line counts as a warning when it carries a warning marker; baseline
 * patterns match anywhere in the line.
 */
export function newBuildWarnings(output, baseline = BUILD_WARNING_BASELINE) {
  return String(output)
    .split(/\r?\n/)
    .map((l) => l.trim())
    .filter((l) => /warning|⚠|\(\!\)|\[MODULE_LEVEL_DIRECTIVE\]/i.test(l))
    .filter((l) => !baseline.some((re) => re.test(l)));
}

/**
 * Bug600: names of failing tests in node --test output (spec reporter
 * "✖ name (12ms)" lines and TAP "not ok N - name"), de-duplicated in
 * order. A failing suite must be reported by name with exact counts,
 * never only as a missing summary block.
 */
export function failingTestNames(output) {
  const names = [];
  for (const line of String(output).split(/\r?\n/)) {
    const m = line.match(/^\s*(?:✖|×)\s+(.+?)(?:\s+\(\d+(?:\.\d+)?ms\))?\s*$/)
      ?? line.match(/^\s*not ok \d+ - (.+?)\s*$/);
    if (m && !names.includes(m[1])) names.push(m[1]);
  }
  return names;
}

/**
 * Bug600: one-line failure report for a test step, or null when no parsed
 * block has failures/cancellations. Carries exact counts per block plus
 * the failing test names, so a script suite that fails before the TS
 * block runs (one summary block) still names the failing test.
 */
export function testFailureReport(name, blocks, output) {
  const failed = blocks.reduce((n, b) => n + b.fail + b.cancelled, 0);
  if (!failed) return null;
  const counts = blocks.map((b) => formatCounts(b)).join("; ");
  const names = failingTestNames(output);
  return `${name} has ${failed} failing/cancelled test(s): ${counts}` +
    (names.length ? `; failing: ${names.join(" | ")}` : "; failing test names unavailable in output");
}

/**
 * Bug444: npm test must print BOTH summary blocks (script + TS); a single
 * block means one suite never ran and exact counts are unavailable.
 * Pack suites print exactly one. Returns an error string or null.
 */
export function summaryBlockError(name, blocks) {
  const need = name === "npm test" ? 2 : 1;
  if (blocks.length < need)
    return `${name} printed ${blocks.length} test summary block(s), need ${need}; exact counts unavailable`;
  return null;
}

/**
 * Bug446: only the Vite build portion of a step's output is scanned for
 * build warnings. Publish smoke runs `vite build && echo marker && smoke`;
 * smoke output after the marker (its own warnings) is not build output.
 */
export const BUILD_END_MARKER = "__WCD_BUILD_END__";
export function buildOutputOnly(output) {
  const i = String(output).indexOf(BUILD_END_MARKER);
  return i < 0 ? String(output) : String(output).slice(0, i);
}

/**
 * Bug444: after publish smoke both built outputs must exist and be in
 * budget — .output is required, not checked only when present.
 */
export function bundleDirOk(st) {
  return withinBundleBudget(st);
}

function runStep(step) {
  console.log(`\n== ${step.name} ==`);
  const r = spawnSync(step.cmd, step.args, {
    encoding: "utf8",
    maxBuffer: 64 * 1024 * 1024,
    env: { ...process.env, ...step.env },
  });
  const out = `${r.stdout ?? ""}${r.stderr ?? ""}`;
  process.stdout.write(out);
  return { status: r.status ?? 1, out };
}

if (import.meta.url === `file://${process.argv[1]}`) {
  const run = process.argv.includes("--run");
  console.log("WCD release check (GM298 + GM381-385/399):");
  for (const s of RELEASE_STEPS)
    console.log(`  ${s.name}: ${s.env ? Object.entries(s.env).map(([k, v]) => `${k}=${v}`).join(" ") + " " : ""}${s.cmd} ${s.args.join(" ")}`);
  console.log("  then: exact script/TS/pack pass/skip/fail/todo counts (Anya todo separate),");
  console.log("  build warnings beyond baseline fail, .output + dist under 10 MB, 0 GLBs, 0 mp3/wav/ogg.");
  if (run) {
    const counts = {};
    for (const s of RELEASE_STEPS) {
      const { status, out } = runStep(s);
      if (s.name === "npm test" || PACK_SUITES.includes(s.name)) {
        const blocks = parseTestCounts(out);
        counts[s.name] = blocks;
        if (blocks.length && s.name === "npm test") {
          // GM383: script tests first, TS tests second, never merged.
          console.log(`counts: script tests ${formatCounts(blocks[0])}`);
          if (blocks[1]) console.log(`counts: TS tests ${formatCounts(blocks[1])}`);
        } else if (blocks.length) {
          console.log(`counts: ${s.name} ${formatCounts(blocks[0])}`);
          if (s.name === "Anya BT") console.log(`counts: Anya todo ${blocks[0].todo} (reported separately, GM384)`);
        }
        // GM384 + Bug600: any failure in any parsed suite fails the release
        // check with exact counts and the failing test names, even when
        // the failure stopped a later summary block from printing (the
        // old order reported only "printed 1 test summary block(s)").
        const failure = testFailureReport(s.name, blocks, out);
        if (failure) {
          console.error(`release-check: ${failure}`);
          process.exit(1);
        }
        const blockErr = summaryBlockError(s.name, blocks);
        if (blockErr) {
          const names = failingTestNames(out);
          console.error(`release-check: ${blockErr}` +
            (blocks.length ? `; counts so far: ${blocks.map((b) => formatCounts(b)).join("; ")}` : "") +
            (names.length ? `; failing: ${names.join(" | ")}` : ""));
          process.exit(1);
        }
      }
      if (s.name.startsWith("build") || s.name === "publish smoke") {
        const fresh = newBuildWarnings(buildOutputOnly(out));
        if (fresh.length) {
          console.error("release-check: new build warnings beyond baseline (GM385):");
          for (const w of fresh) console.error(`  ${w}`);
          process.exit(1);
        }
        console.log("build warnings: none beyond baseline (GM385)");
      }
      if (status !== 0 && (s.allowExit ?? []).includes(status)) {
        console.log(`release-check: ${s.name} indeterminate (exit ${status}, no dev server observed) — reported, not failed`);
      } else if (status !== 0) { console.error(`release-check: ${s.name} failed (${status})`); process.exit(status); }
    }
    let ok = true;
    for (const dir of [".output", "dist"]) {
      const st = outputStats(dir);
      console.log(`${dir}: ${st.exists ? `${st.bytes} bytes (${(st.bytes / 1e6).toFixed(2)} MB), ${st.glbs} GLBs, ${st.audio} audio (mp3 ${st.mp3s} / wav ${st.wavs} / ogg ${st.oggs})` : "absent"}`);
      // Bug444: dist (cloudflare_pages) and .output (publish smoke's
      // default build) must both exist and be in budget after the run.
      if (!bundleDirOk(st)) ok = false;
    }
    if (!ok) { console.error("release-check: bundle budget exceeded (GM381)"); process.exit(1); }
    console.log("release-check: all steps passed");
    console.log(`exact counts: ${JSON.stringify(counts)}`);
  }
}
