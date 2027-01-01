// Playtest-8 fixes (Gabriel loop eighth round, 2026-12-29): SW shell trim
// evicted "/" first, runtime eviction oldest-inserted not LRU, install
// failure note never cleared / stale-build status, import undo overwritten
// by the file's own backup chain, quota pruning could delete the newest
// undo copy, media cache.put delayed first byte + content-length gate,
// title note/build tag overlapped the card. Approvals asserted unchanged.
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

test("SW: shell trim protects '/' and install files; runtime eviction is LRU", () => {
  const sw = read("public/sw.js");
  assert.match(sw, /SHELL\.includes\(new URL\(request\.url\)\.pathname\)/);
  assert.match(sw, /LRU_KEY = "\/__wcd_runtime_lru__"/);
  assert.match(sw, /touchRuntime\(request\.url\)/);
  assert.match(sw, /sort\(\(a, b\) => \(lru\[a\.url\] \|\| 0\) - \(lru\[b\.url\] \|\| 0\)\)/);
});

test("SW: clean install broadcasts empty failures; stale-build status ignored", () => {
  const sw = read("public/sw.js");
  assert.match(sw, /data\.build === BUILD && Array\.isArray\(data\.failures\)/);
  // Broadcast is outside the failures-length branch.
  const idx = sw.indexOf("Broadcast even when clean");
  assert.ok(idx > 0 && sw.indexOf("postMessage({ type: \"wcd-sw-install\"", idx) > idx);
  const app = read("src/game/GameApp.tsx");
  assert.match(app, /Array\.isArray\(e\.data\.failures\)\) \{/);
  assert.ok(!app.includes("e.data.failures.length) {"), "empty list no longer ignored");
  assert.match(app, /reg\.installing \?\? reg\.waiting \?\? reg\.active/);
  assert.match(app, /updatefound/);
});

test("SW: media stored in background; size gate reads decoded bytes", () => {
  const sw = read("public/sw.js");
  assert.match(sw, /event\.waitUntil\(store\(response\.clone\(\)\)\);\s*\n\s*return response;/);
  assert.match(sw, /const blob = await response\.blob\(\);\s*\n\s*if \(blob\.size > MEDIA_MAX_BYTES\) return;/);
  assert.ok(!sw.includes("unknown length on media is treated"), "missing content-length no longer blocks caching");
});

test("import undo survives the file's own backup chain", () => {
  const src = fakeStorage();
  for (const day of [1, 2, 3, 4]) SS.writeSlot(1, save(day), { storage: src });
  SS.writeSlot("auto", save(10), { storage: src });
  const data = SS.parseSaveExport(JSON.stringify(SS.buildSaveExport(src)));
  assert.ok(data.slots.backup, "export carries a backup chain");
  const dst = fakeStorage();
  SS.writeSlot(1, save(99), { storage: dst });
  SS.writeSlot("auto", save(98), { storage: dst });
  const written = SS.importSaveExport(data, dst);
  assert.ok(written.length >= 3);
  assert.equal(SS.readSlot(1, dst).record.save.day, 4, "imported save landed");
  const backups = ["backup", "backup2", "backup3"].map((id) => SS.readSlot(id, dst));
  assert.ok(
    backups.some((b) => b.state === "used" && b.record.save.day === 99),
    "pre-import manual save is in the undo chain, not overwritten by the file's chain",
  );
  const autos = ["auto2", "auto3"].map((id) => SS.readSlot(id, dst));
  assert.ok(
    autos.some((b) => b.state === "used" && b.record.save.day === 98),
    "pre-import autosave is in the previous-autosave chain",
  );
  const overlay = read("src/game/overlay.tsx");
  assert.match(overlay, /What it replaced is kept in the rotating backups/);
});

test("quota pruning never deletes the newest undo copy", () => {
  const st = fakeStorage();
  for (const day of [1, 2, 3, 4]) SS.writeSlot(1, save(day), { storage: st });
  for (const day of [10, 11, 12, 13]) SS.writeSlot("auto", save(day), { storage: st });
  const used = [...st.map.entries()].reduce((n, [k, v]) => n + k.length + v.length, 0);
  // Tight enough that rotation + write need pruning, roomy enough to land.
  const capped = fakeStorage(used + 200, st.map);
  const rec = SS.writeSlot(1, save(5), { storage: capped });
  assert.ok(rec, "save lands");
  assert.equal(SS.readSlot("backup", capped).record.save.day, 4, "newest undo kept");
  const slots = read("src/game/save-slots.ts");
  assert.match(slots, /QUOTA_PRUNE_ORDER: readonly SlotId\[\] = \["backup3", "auto3", "backup2", "auto2"\]/);
  assert.match(slots, /chain\.slice\(i \+ 1\)\.reverse\(\)/);
});

test("title note and build tag are in flow, not overlapping the card", () => {
  const overlay = read("src/game/overlay.tsx");
  assert.match(overlay, /flex flex-col items-start justify-end gap-2/);
  assert.ok(!overlay.includes("absolute bottom-6 left-2"), "note no longer absolute over card");
  assert.ok(!overlay.includes("absolute right-2 bottom-1"), "build tag no longer absolute over card");
  assert.match(overlay, /self-end text-sm text-mute">build \{BUILD_TAG\}/);
});

test("build tag rc67-playtest22", async () => {
  const { BUILD_TAG } = await import("../src/game/build.ts");
  assert.equal(BUILD_TAG, "rc67-playtest22");
  assert.ok(read("README.md").includes("Build tag: `rc67-playtest22`"));
  assert.match(read("docs/RELEASE_NOTES.md"), /Current build tag: `rc67-playtest22`/);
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
