// Playtest-7 fixes (Gabriel loop seventh round, 2026-12-29): SW unconditional
// R2 re-download on cache hit, runtime byte cap, media cache wiped per deploy,
// install failure not persistent/surfaced, manifest overclaim, save rotation
// quota, partial import, navigate caching non-OK shell, save slots scroll.
// Approvals constants asserted unchanged at the end.
import { test } from "node:test";
import assert from "node:assert/strict";
import { register } from "node:module";
import { readFileSync } from "node:fs";
register("./ts-loader.mjs", import.meta.url);
globalThis.localStorage ??= { getItem: () => null, setItem() {}, removeItem() {} };
const read = (p) => readFileSync(new URL("../" + p, import.meta.url), "utf8");
const C = await import("../src/game/content.ts");
const SS = await import("../src/game/save-slots.ts");

function fakeStorage(capBytes = Infinity, map = new Map()) {
  const size = () => [...map.entries()].reduce((n, [k, v]) => n + k.length + v.length, 0);
  return {
    map,
    getItem: (k) => map.get(k) ?? null,
    setItem: (k, v) => {
      const next = size() - (map.has(k) ? k.length + map.get(k).length : 0) + k.length + String(v).length;
      if (next > capBytes) { const e = new Error("quota"); e.name = "QuotaExceededError"; throw e; }
      map.set(k, String(v));
    },
    removeItem: (k) => map.delete(k),
  };
}
const save = (day, extra = {}) => ({ ...C.freshSave(), started: true, day, scene: "bronzeville", ...extra });

test("SW: cache-first hit creates no fetch; media cache stable + byte-capped", () => {
  const sw = read("public/sw.js");
  // Hit returns before the refresh fetch is created.
  const hitIdx = sw.indexOf("if (hit && !revalidate) {");
  const fetchIdx = sw.indexOf("const refresh = fetch(request)");
  assert.ok(hitIdx > 0 && fetchIdx > hitIdx, "no unconditional fetch before hit check");
  // Stable media cache name (not per-build), legacy migration on activate.
  assert.match(sw, /const RUNTIME_CACHE = "wcd-runtime-media-v1";/);
  assert.ok(!sw.includes("wcd-runtime-${BUILD}"), "runtime cache not versioned by build");
  assert.match(sw, /legacy.*wcd-runtime-/s);
  assert.match(sw, /key\.startsWith\("wcd-"\)[\s\S]*key !== RUNTIME_CACHE[\s\S]*key !== META_CACHE/);
  // Byte cap as well as count cap.
  assert.match(sw, /RUNTIME_MAX_BYTES = 48 \* 1024 \* 1024/);
  assert.match(sw, /total <= RUNTIME_MAX_BYTES/);
  assert.match(sw, /MEDIA_MAX_BYTES = 6 \* 1024 \* 1024/);
});

test("SW: install failures persist and surface; navigate caches only OK shell", () => {
  const sw = read("public/sw.js");
  assert.match(sw, /META_CACHE = "wcd-sw-meta-v1"/);
  assert.match(sw, /persistInstallStatus/);
  assert.match(sw, /\.then\(readInstallStatus\)/); // playtest-9: status waits for install
  assert.match(sw, /response\.ok && url\.pathname === "\/"/);
  assert.match(sw, /if \(!response\.ok\) \{[\s\S]*?shellHit\(\)/); // playtest-10: this build's shell cache only
  const app = read("src/game/GameApp.tsx");
  assert.match(app, /wcd-sw-failures/);
  const overlay = read("src/game/overlay.tsx");
  assert.match(overlay, /Offline copy incomplete/); // playtest-9 short note
  assert.match(overlay, /__wcdSwFailures/);
});

test("manifest is truthful about offline scope", () => {
  const m = JSON.parse(read("public/manifest.webmanifest"));
  assert.equal(m.id, "/");
  assert.equal(m.scope, "/");
  assert.ok(!/reopen offline for places already visited/.test(m.description));
  assert.match(m.description, /large models may still need a connection/);
  assert.deepEqual(m.categories, ["games"]);
});

test("save rotation under quota: oldest copies pruned, real save lands", () => {
  // Fill chains, then cap storage just above current size so the next
  // manual save + rotation cannot fit without pruning.
  const st = fakeStorage();
  for (const day of [1, 2, 3, 4]) SS.writeSlot(1, save(day), { storage: st });
  for (const day of [10, 11, 12, 13]) SS.writeSlot("auto", save(day), { storage: st });
  const used = [...st.map.entries()].reduce((n, [k, v]) => n + k.length + v.length, 0);
  const capped = fakeStorage(used + 200, st.map);
  const rec = SS.writeSlot(1, save(5), { storage: capped });
  assert.ok(rec, "manual save landed despite quota");
  assert.equal(SS.readSlot(1, capped).record.save.day, 5);
  assert.equal(SS.readSlot("backup", capped).record.save.day, 4, "newest undo copy kept");
  // Autosave under quota likewise lands.
  const rec2 = SS.writeSlot("auto", save(14), { storage: capped });
  assert.ok(rec2, "autosave landed despite quota");
  assert.equal(SS.readSlot("auto", capped).record.save.day, 14);
});

test("import is atomic: quota failure changes nothing", () => {
  const src = fakeStorage();
  for (const day of [1, 2, 3]) SS.writeSlot(1, save(day), { storage: src });
  SS.writeSlot("auto", save(10), { storage: src });
  const data = SS.parseSaveExport(JSON.stringify(SS.buildSaveExport(src)));
  const dst = fakeStorage();
  SS.writeSlot(1, save(99), { storage: dst });
  SS.writeSlot(2, save(98), { storage: dst });
  const before = new Map(dst.map);
  // Cap so the import cannot complete: barely above current usage.
  const used = [...dst.map.entries()].reduce((n, [k, v]) => n + k.length + v.length, 0);
  const capped = fakeStorage(used + 10, dst.map);
  const written = SS.importSaveExport(data, capped);
  assert.deepEqual(written, [], "partial import reports failure, not partial success");
  assert.deepEqual(new Map(capped.map), before, "pre-import state restored exactly");
  // And a roomy import still lands whole.
  const roomy = fakeStorage();
  SS.writeSlot(1, save(99), { storage: roomy });
  const ok = SS.importSaveExport(data, roomy);
  assert.ok(ok.length >= 3);
  assert.equal(SS.readSlot(1, roomy).record.save.day, 3);
  const overlay = read("src/game/overlay.tsx");
  assert.match(overlay, /Nothing was changed; your current saves are untouched/);
  assert.ok(!overlay.includes("Anything replaced is kept in the rotating backups"));
});

test("save/load panel scrolls itself and its confirm into view", () => {
  const overlay = read("src/game/overlay.tsx");
  assert.match(overlay, /max-h-\[88dvh\] w-full max-w-md flex-col gap-2 overflow-y-auto overscroll-contain[^>]*aria-label=\{kind === "save"/);
  assert.match(overlay, /confirmRef\.current\?\.scrollIntoView/);
});

test("build tag rc68-playtest23", async () => {
  const { BUILD_TAG } = await import("../src/game/build.ts");
  assert.equal(BUILD_TAG, "rc68-playtest23");
  assert.ok(read("README.md").includes("Build tag: `rc68-playtest23`"));
  assert.match(read("docs/RELEASE_NOTES.md"), /Current build tag: `rc68-playtest23`/);
});

test("approvals constants unchanged: transport, gifts, thresholds, 2780/parks", async () => {
  const N = await import("../src/game/neighborhoods.ts");
  for (const hood of N.HOODS.filter((_, i) => i % 17 === 0)) {
    assert.ok(N.busFare(0, 0, hood) < N.trainFare(0, 0, hood));
    assert.ok(N.trainFare(0, 0, hood) < N.taxiFare(0, 0, hood));
  }
  const G = await import("../src/game/gifts.ts");
  assert.equal(G.GIFT_COOLDOWN_DAYS, 5);
  assert.equal(G.GIFT_AFFINITY, 5);
  assert.ok(G.GIFTS.every((g) => g.price >= 25 && g.price <= 150));
  const E = await import("../src/game/endings.data.ts");
  assert.equal(E.TRUE_RULE.minAffinityAll, 320);
  assert.deepEqual({ ...E.BANDS }, { good: 290, bad: -150 });
  const SA = await import("../src/game/storefront-assets.ts");
  assert.equal(SA.PARKS_SAMPLE_ON, false);
  assert.equal(SA.HOTDOG_2780_SLOT.url, null);
  assert.equal(SA.HOTDOG_2780_SLOT.sha256, null);
});
