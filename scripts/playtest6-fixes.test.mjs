// Playtest-6 fixes (Gabriel loop, 2026-12-28): undo backups separated from
// autosave rotation (3 sleeps flushed Backup 1-3), backup2/backup3 guards,
// SW install all-or-nothing silent failure, R2 SWR full GLB/MP3 data use,
// stale camera comments. Approvals constants asserted unchanged at the end.
import { test } from "node:test";
import assert from "node:assert/strict";
import { register } from "node:module";
import { readFileSync } from "node:fs";
register("./ts-loader.mjs", import.meta.url);
globalThis.localStorage ??= { getItem: () => null, setItem() {}, removeItem() {} };
const read = (p) => readFileSync(new URL("../" + p, import.meta.url), "utf8");
const C = await import("../src/game/content.ts");
const SS = await import("../src/game/save-slots.ts");

function fakeStorage() {
  const map = new Map();
  return {
    map,
    getItem: (k) => map.get(k) ?? null,
    setItem: (k, v) => map.set(k, String(v)),
    removeItem: (k) => map.delete(k),
  };
}
const save = (day, extra = {}) => ({ ...C.freshSave(), started: true, day, scene: "bronzeville", ...extra });

test("3 sleeps (autosaves) no longer flush manual undo backups", () => {
  const st = fakeStorage();
  for (const day of [1, 2, 3, 4]) SS.writeSlot(1, save(day), { storage: st });
  assert.equal(SS.readSlot("backup", st).record.save.day, 3);
  assert.equal(SS.readSlot("backup2", st).record.save.day, 2);
  assert.equal(SS.readSlot("backup3", st).record.save.day, 1);
  // Three sleep autosaves in a row: undo chain untouched, autosave chain rotates.
  for (const day of [10, 11, 12, 13]) SS.writeSlot("auto", save(day), { storage: st });
  assert.equal(SS.readSlot("auto", st).record.save.day, 13);
  assert.equal(SS.readSlot("auto2", st).record.save.day, 12);
  assert.equal(SS.readSlot("auto3", st).record.save.day, 11);
  assert.equal(SS.readSlot("backup", st).record.save.day, 3);
  assert.equal(SS.readSlot("backup2", st).record.save.day, 2);
  assert.equal(SS.readSlot("backup3", st).record.save.day, 1);
  // Manual overwrite still rotates undo only, not the autosave chain.
  SS.writeSlot(1, save(5), { storage: st });
  assert.equal(SS.readSlot("backup", st).record.save.day, 4);
  assert.equal(SS.readSlot("auto2", st).record.save.day, 12);
});

test("auto2/auto3 + backup2/backup3 are read-only, labelled, loadable", () => {
  const st = fakeStorage();
  for (const day of [1, 2, 3, 4]) SS.writeSlot("auto", save(day), { storage: st });
  for (const id of ["auto", "auto2", "auto3", "backup", "backup2", "backup3"]) {
    assert.ok(SS.isAutoSlot(id) || SS.isBackupSlot(id), id);
    const slot = SS.readSlot(id, st);
    assert.equal(SS.slotActions(slot, "save").canSave, false, id);
    assert.equal(SS.slotActions(slot, "load").canDelete, false, id);
    assert.ok(!SS.saveSlotLabel(id).includes("Slot backup"), id);
  }
  assert.equal(SS.slotActions(SS.readSlot("auto2", st), "load").canLoad, true);
  assert.equal(SS.listSlotsWithBackup(st).length, 9);
});

test("export/import carries both chains without cross-clobbering", () => {
  const st = fakeStorage();
  for (const day of [1, 2, 3]) SS.writeSlot(1, save(day), { storage: st });
  for (const day of [10, 11, 12]) SS.writeSlot("auto", save(day), { storage: st });
  const data = SS.buildSaveExport(st);
  assert.deepEqual(Object.keys(data.slots).sort(), ["1", "auto", "auto2", "auto3", "backup", "backup2"]);
  const st2 = fakeStorage();
  SS.writeSlot(1, save(99), { storage: st2 });
  SS.writeSlot("auto", save(98), { storage: st2 });
  SS.importSaveExport(SS.parseSaveExport(JSON.stringify(data)), st2);
  assert.equal(SS.readSlot(1, st2).record.save.day, 3);
  // Playtest-8: pre-import records are the newest undo copies; the file's
  // chains shift down behind them (oldest exported copies fall out).
  assert.equal(SS.readSlot("backup", st2).record.save.day, 99);
  assert.equal(SS.readSlot("backup2", st2).record.save.day, 2);
  assert.equal(SS.readSlot("auto", st2).record.save.day, 12);
  assert.equal(SS.readSlot("auto2", st2).record.save.day, 98);
  assert.equal(SS.readSlot("auto3", st2).record.save.day, 11);
});

test("store guards cover backup2/backup3/auto2/auto3 and banner labels", () => {
  const store = read("src/game/store.ts");
  assert.match(store, /isAutoSlot\(id\) \|\| isBackupSlot\(id\)/); // saveToSlot
  assert.match(store, /!isAutoSlot\(slot\) && !isBackupSlot\(slot\)/); // newGame
  assert.ok(!store.includes('id === "backup"'), "no lone-backup guard left");
  assert.ok(!store.includes('slot !== "backup"'), "no lone-backup newGame guard left");
  assert.match(store, /saveSlotLabel\(id\)\.toLowerCase\(\)/); // banner: no "Slot backup2"
  const overlay = read("src/game/overlay.tsx");
  assert.match(overlay, /!isAutoSlot\(slot\.id\) && !isBackupSlot\(slot\.id\)/);
});

test("SW install is per-file with reported failures, not all-or-nothing", () => {
  const sw = read("public/sw.js");
  assert.ok(!sw.includes("addAll"), "cache.addAll (all-or-nothing) removed");
  assert.match(sw, /Promise\.allSettled\(SHELL\.map/);
  assert.match(sw, /installFailures/);
  assert.match(sw, /wcd-sw-install/);
  assert.match(sw, /console\.warn/);
  const app = read("src/game/GameApp.tsx");
  assert.match(app, /__wcdSwFailures/);
  assert.match(app, /registration failed/);
});

test("SW: R2 GLB/MP3 cache-first, size-capped, no SWR re-download", () => {
  const sw = read("public/sw.js");
  assert.match(sw, /r2Media.*glb\|mp3/);
  assert.match(sw, /MEDIA_MAX_BYTES = 6 \* 1024 \* 1024/);
  assert.match(sw, /const revalidate = !hashedAsset && !r2Media/);
  assert.match(sw, /blob.size > MEDIA_MAX_BYTES/); // playtest-8 decoded-byte gate
  // Small R2 art/json still revalidates so replaced files heal.
  assert.match(sw, /r2Small.*jpg\|png\|json\|woff2/);
});

test("camera comments match playtest-5 talk-clamp reality", () => {
  const cam = read("src/game/camera.ts");
  assert.ok(!cam.includes("unclamped\n * outdoors"), "stale unclamped-outdoors comment gone");
  assert.ok(!cam.includes("Their talk framing is never clamped"));
  assert.match(cam, /Bronzeville\/city talks clamp like walks/);
});

test("build tag rc69-playtest24", async () => {
  const { BUILD_TAG } = await import("../src/game/build.ts");
  assert.equal(BUILD_TAG, "rc69-playtest24");
  assert.ok(read("README.md").includes("Build tag: `rc69-playtest24`"));
  assert.match(read("docs/RELEASE_NOTES.md"), /Current build tag: `rc69-playtest24`/);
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
