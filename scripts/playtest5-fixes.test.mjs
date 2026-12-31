// Playtest-5 fixes (Gabriel loop fix->retest->playtest, 2026-12-28):
// outdoor-talk camera clamp + orbit/pitch/talk sweep (rendered pass still
// VM-blocked: Hatch WebGL domain policy on every Chromium flag combo incl.
// Xvfb; Playwright stock Chromium download blocked; apt chromium/firefox
// are snap stubs), build-versioned SW with stale-while-revalidate R2 +
// eviction caps + truthful repeat-visit offline, 3-deep rotating save
// backups, legacy-only export, deep save validation, ped stagger/grow-in,
// text mode ?text=1 + no-JS fallback, CSP frame-ancestors + style-src-attr
// reduction, same-origin fonts, maskable icon, truthful Bronzeville copy.
// Approvals constants asserted unchanged at the end.
import { test } from "node:test";
import assert from "node:assert/strict";
import { register } from "node:module";
import { existsSync, readFileSync } from "node:fs";
register("./ts-loader.mjs", import.meta.url);
globalThis.localStorage ??= { getItem: () => null, setItem() {}, removeItem() {} };
const read = (p) => readFileSync(new URL("../" + p, import.meta.url), "utf8");
const C = await import("../src/game/content.ts");
const SS = await import("../src/game/save-slots.ts");
const CAM = await import("../src/game/camera.ts");
const L = await import("../src/game/logic.ts");
const LD = await import("../src/game/loading.ts");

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

test("rotating backups: 3-deep chain survives repeated overwrites", () => {
  const st = fakeStorage();
  for (const day of [1, 2, 3, 4, 5]) SS.writeSlot(1, save(day), { storage: st });
  assert.equal(SS.readSlot(1, st).record.save.day, 5);
  assert.equal(SS.readSlot("backup", st).record.save.day, 4);
  assert.equal(SS.readSlot("backup2", st).record.save.day, 3);
  assert.equal(SS.readSlot("backup3", st).record.save.day, 2);
  for (const id of SS.BACKUP_SLOTS) {
    const slot = SS.readSlot(id, st);
    assert.equal(SS.slotActions(slot, "save").canSave, false, id);
    assert.equal(SS.slotActions(slot, "load").canLoad, true, id);
    assert.equal(SS.slotActions(slot, "load").canDelete, false, id);
  }
  assert.equal(SS.listSlotsWithBackup(st).length, 9);
  // Export/import carries the whole chain; importing slots must not clobber it.
  const data = SS.buildSaveExport(st);
  assert.deepEqual(Object.keys(data.slots).sort(), ["1", "backup", "backup2", "backup3"]);
  const st2 = fakeStorage();
  SS.writeSlot(1, save(9), { storage: st2 });
  SS.importSaveExport(SS.parseSaveExport(JSON.stringify(data)), st2);
  assert.equal(SS.readSlot(1, st2).record.save.day, 5);
  // Playtest-8: the pre-import save (day 9) is the newest undo copy; the
  // file's chain shifts down behind it instead of overwriting it.
  assert.equal(SS.readSlot("backup", st2).record.save.day, 9);
  assert.equal(SS.readSlot("backup2", st2).record.save.day, 4);
  assert.equal(SS.readSlot("backup3", st2).record.save.day, 3);
});

test("legacy-only player exports a non-empty file (wcd-save-v1 rides as autosave)", () => {
  const st = fakeStorage();
  assert.deepEqual(Object.keys(SS.buildSaveExport(st).slots), []);
  st.setItem(SS.LEGACY_SAVE_KEY, JSON.stringify({ state: { save: save(12) }, version: 2 }));
  const data = SS.buildSaveExport(st);
  assert.equal(data.slots.auto.save.day, 12);
  assert.ok(SS.parseSaveExport(JSON.stringify(data)));
  // A real autosave slot wins over the legacy mirror.
  SS.writeSlot("auto", save(13), { storage: st });
  assert.equal(SS.buildSaveExport(st).slots.auto.save.day, 13);
  // Unstarted/corrupt legacy saves export nothing.
  const st2 = fakeStorage();
  st2.setItem(SS.LEGACY_SAVE_KEY, JSON.stringify({ state: { save: { ...save(1), started: false } } }));
  assert.deepEqual(Object.keys(SS.buildSaveExport(st2).slots), []);
});

test("deep validation rejects corrupt fields the old gate waved through", () => {
  assert.ok(SS.isValidSave(save(3)));
  assert.ok(SS.isValidSave(save(3, { scene: "parents" }))); // parents was missing from SCENE_IDS
  // Fatal = normalizeSave cannot repair it. Repairable corruption (bag
  // rows, combat, gear, phoneChoices, partial tally) still loads cleaned,
  // per bug521/559 — deep validation must not break that recovery.
  const bad = [
    { bag: "sword" },
    { affinity: { ...save(1).affinity, riley: "high" } },
    { affinity: { riley: 0 } },
    { flags: { a: 1 } },
    { journal: [{ id: "a", title: "t" }] },
    { money: Number.NaN },
    { day: "x" },
    { tally: { noShows: "3" } },
    { tally: { firstMet: ["nobody"] } },
    { scene: "nowhere" },
    { started: "yes" },
  ];
  assert.ok(SS.isValidSave(save(3, { bag: [42, { id: "cap", qty: 1 }], combat: "abc", gear: "sword" })));
  for (const extra of bad) assert.equal(SS.isValidSave(save(3, extra)), false, JSON.stringify(extra));
  // Corrupt record in an import file rejects the whole file.
  const st = fakeStorage();
  SS.writeSlot(1, save(4), { storage: st });
  const data = SS.buildSaveExport(st);
  data.slots["1"].save.affinity.riley = "high";
  assert.equal(SS.parseSaveExport(JSON.stringify(data)), null);
  // A parents-scene slot now reads back used, not damaged.
  SS.writeSlot(2, save(6, { scene: "parents" }), { storage: st });
  assert.equal(SS.readSlot(2, st).state, "used");
});

test("camera sweep: orbit x pitch x talk, Bronzeville + city, never in a wall", () => {
  for (const [scene, boxes, step, range] of [
    ["bronzeville", L.colliders("bronzeville"), 2, 14],
    ["city", CAM.cityBuildingBoxes(), 20, 100],
  ]) {
    const inside = (x, z, r) =>
      boxes.some((b) => x > b.minX - r && x < b.maxX + r && z > b.minZ - r && z < b.maxZ + r);
    let checked = 0;
    for (let x = -range; x <= range; x += step) {
      for (let z = scene === "city" ? -range : -36; z <= (scene === "city" ? range : 24); z += step === 2 ? 3 : step) {
        if (inside(x, z, 0.34)) continue;
        for (let k = 0; k < 8; k += 1) {
          for (const pitch of [-0.55, 0, 0.85]) {
            for (const talking of [false, true]) {
              const pose = CAM.followPose({
                scene, talking, indoor: false, dream: false, grid: false,
                x, z, yaw: 0.7, orbit: (k / 8) * Math.PI * 2, pitch,
                roomCam: { height: 2.5, aim: 1.2 },
              });
              const [px, py, pz] = pose.pos;
              assert.ok(!inside(px, pz, 0.2), `${scene} talk=${talking} pitch=${pitch} Alex ${x},${z} orbit ${k} -> ${px},${pz}`);
              assert.ok(Math.hypot(px - x, pz - z) >= 0.5, `${scene} boom collapsed ${x},${z} orbit ${k}`);
              assert.ok(py >= 0.45, `${scene} camera under floor ${py}`);
              checked += 1;
            }
          }
        }
      }
    }
    assert.ok(checked > 1000, `${scene} sweep too thin: ${checked}`);
  }
  // Outdoor talk is clamped (was raw boom); dream talk stays raw.
  assert.ok(CAM.rigCamera("bronzeville", true, 0, -60, { x: 0, z: 0 }));
  assert.ok(CAM.rigCamera("city", true, 0, -60, { x: 0, z: 0 }));
  assert.equal(CAM.rigCamera("crossroads", true, 0, -60, { x: 0, z: 0 }), null);
  // Lerped point re-clamped in dialogue/popup, not just play.
  assert.match(read("src/game/world.tsx"), /st\.mode === "dialogue" \|\| st\.mode === "popup"/);
});

test("SW: build-versioned caches, SWR R2, eviction caps, truthful offline", () => {
  const sw = read("public/sw.js");
  assert.match(sw, /__WCD_BUILD__/);
  assert.match(sw, /wcd-shell-\$\{BUILD\}/);
  assert.match(sw, /RUNTIME_MAX = 80/); // playtest-6: media cap + lower count
  assert.match(sw, /SHELL_MAX = 90/);
  assert.match(sw, /stale-while-revalidate/i);
  assert.match(sw, /REPEAT-VISIT/);
  assert.match(sw, /status: 503/);
  assert.match(read("vite.config.ts"), /wcd-stamp-sw/);
  assert.match(read("vite.config.ts"), /CF_PAGES_COMMIT_SHA/);
  assert.match(read("src/game/GameApp.tsx"), /updateViaCache: "none"/);
  const manifest = JSON.parse(read("public/manifest.webmanifest"));
  assert.match(manifest.description, /fictionalized/);
  assert.match(manifest.description, /large models may still need a connection/); // playtest-7 truthful scope
});

test("peds stream in staggered with own boundaries and grow-in", () => {
  assert.equal(LD.pedMountDelay(0), 0);
  assert.ok(LD.pedMountDelay(4) > LD.pedMountDelay(2));
  assert.equal(LD.pedMountDelay(99), 4000);
  assert.ok(LD.pedGrow(0) < 1 && LD.pedGrow(0.6) === 1 && LD.pedGrow(5) === 1);
  const city = read("src/game/city-view.tsx");
  assert.match(city, /function PedSpot/);
  assert.match(city, /pedMountDelay\(index\)/);
  assert.match(city, /pedGrow/);
});

test("text mode ?text=1 and no-JS screen-reader fallback", () => {
  assert.match(read("src/game/perf.ts"), /q\.get\("text"\) === "1"/);
  const root = read("src/routes/__root.tsx");
  assert.match(root, /<noscript>/);
  assert.match(root, /needs JavaScript to play/);
  assert.match(root, /\?text=1/);
  assert.doesNotMatch(root, /Walk Bronzeville as Alex/);
});

test("CSP reduced, frame-ancestors scoped, fonts same-origin, maskable icon", async () => {
  const { CSP } = await import("../src/game/csp.ts");
  assert.ok(read("public/_headers").includes(`Content-Security-Policy: ${CSP}`));
  assert.match(CSP, /frame-ancestors 'self' https:\/\/grok\.com https:\/\/\*\.grok\.com/);
  assert.match(CSP, /style-src 'self'; style-src-attr 'unsafe-inline'/);
  assert.match(CSP, /font-src 'self';/);
  assert.doesNotMatch(CSP, /font-src[^;]*r2\.dev/);
  assert.doesNotMatch(read("src/styles.css"), /r2\.dev\/fonts/);
  assert.match(read("src/styles.css"), /url\("\/fonts\/fraunces-560-latin\.woff2"\)/);
  assert.ok(existsSync(new URL("../scripts/fetch-fonts.mjs", import.meta.url)));
  assert.match(read("vite.config.ts"), /fetch-fonts\.mjs/);
  const manifest = JSON.parse(read("public/manifest.webmanifest"));
  const maskable = manifest.icons.find((i) => i.purpose === "maskable");
  assert.equal(maskable.src, "/icon-maskable-512.png");
  const buf = readFileSync(new URL("../public/icon-maskable-512.png", import.meta.url));
  assert.equal(buf.subarray(1, 4).toString(), "PNG");
  assert.equal(buf.readUInt32BE(16), 512);
  assert.match(read("scripts/gen-icons.mjs"), /icon-maskable-512/);
  // Bronzeville copy truthful in credits; bungalow/greystone NOT decided here.
  assert.match(read("src/game/overlay.tsx"), /compressed and fictionalized/);
  assert.match(read("src/game/overlay.tsx"), /library set is still in staging/);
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
  const { BUILD_TAG } = await import("../src/game/build.ts");
  assert.equal(BUILD_TAG, "rc65-playtest18");
});
