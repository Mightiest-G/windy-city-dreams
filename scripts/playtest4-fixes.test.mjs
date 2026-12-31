// Playtest-4 fixes (Gabriel "Fix all errors", 2026-12-28): save export/import
// + backup slot, camera occlusion sweep (rendered pass is VM-blocked, see
// scripts/rendered-pass.mjs), lazy 3D/peds split, error boundary + WebGL-less
// fallback, Bronzeville staging guard, placeholders/TODOs, PNG icons,
// self-hosted fonts, CSP, service worker. Approvals constants asserted
// unchanged at the end.
import { test } from "node:test";
import assert from "node:assert/strict";
import { register } from "node:module";
import { existsSync, readFileSync, statSync } from "node:fs";
register("./ts-loader.mjs", import.meta.url);
globalThis.localStorage ??= { getItem: () => null, setItem() {}, removeItem() {} };
const read = (p) => readFileSync(new URL("../" + p, import.meta.url), "utf8");
const C = await import("../src/game/content.ts");
const SS = await import("../src/game/save-slots.ts");
const CAM = await import("../src/game/camera.ts");
const L = await import("../src/game/logic.ts");

function fakeStorage() {
  const map = new Map();
  return {
    map,
    getItem: (k) => map.get(k) ?? null,
    setItem: (k, v) => map.set(k, String(v)),
    removeItem: (k) => map.delete(k),
  };
}
const save = (day) => ({ ...C.freshSave(), started: true, day, scene: "bronzeville" });

test("backup slot keeps the record an overwrite replaces", () => {
  const st = fakeStorage();
  SS.writeSlot(1, save(3), { storage: st });
  assert.equal(SS.readSlot("backup", st).state, "empty");
  SS.writeSlot(1, save(9), { storage: st });
  assert.equal(SS.readSlot(1, st).record.save.day, 9);
  assert.equal(SS.readSlot("backup", st).record.save.day, 3);
  // Autosave rotates its own chain (playtest-6 split) and never touches the
  // manual undo backup; backup itself is read-only in the panel policy.
  SS.writeSlot("auto", save(10), { storage: st });
  SS.writeSlot("auto", save(11), { storage: st });
  assert.equal(SS.readSlot("backup", st).record.save.day, 3);
  assert.equal(SS.readSlot("auto2", st).record.save.day, 10);
  const backup = SS.readSlot("backup", st);
  assert.equal(SS.slotActions(backup, "save").canSave, false);
  assert.equal(SS.slotActions(backup, "load").canLoad, true);
  assert.equal(SS.listSlotsWithBackup(st).length, 9); // playtest-6: + auto2/auto3 + 3 rotating backups
});

test("save export/import round-trips and validates", () => {
  const st = fakeStorage();
  SS.writeSlot(2, save(7), { storage: st });
  SS.writeSlot("auto", save(8), { storage: st });
  const data = SS.buildSaveExport(st, new Date("2026-12-28T00:00:00Z"));
  assert.equal(data.kind, "wcd-save-export");
  assert.deepEqual(Object.keys(data.slots).sort(), ["2", "auto"]);
  const parsed = SS.parseSaveExport(JSON.stringify(data));
  assert.ok(parsed);
  const st2 = fakeStorage();
  SS.writeSlot(2, save(1), { storage: st2 });
  const written = SS.importSaveExport(parsed, st2);
  assert.deepEqual(written.sort(), [2, "auto"].sort());
  assert.equal(SS.readSlot(2, st2).record.save.day, 7);
  assert.equal(SS.readSlot("backup", st2).record.save.day, 1); // replaced save kept
  assert.equal(SS.parseSaveExport("not json"), null);
  assert.equal(SS.parseSaveExport(JSON.stringify({ kind: "other", v: 1, slots: {} })), null);
  assert.equal(
    SS.parseSaveExport(JSON.stringify({ kind: "wcd-save-export", v: 1, slots: { 1: { v: 1 } } })),
    null,
  );
  assert.equal(SS.parseSaveExport("x".repeat(2_000_001)), null);
});

test("camera occlusion sweep: Bronzeville boom never ends inside a collider", () => {
  const boxes = L.colliders("bronzeville");
  const inside = (x, z, r) =>
    boxes.some((b) => x > b.minX - r && x < b.maxX + r && z > b.minZ - r && z < b.maxZ + r);
  let checked = 0;
  for (let x = -14; x <= 14; x += 2) {
    for (let z = -36; z <= 24; z += 3) {
      if (inside(x, z, 0.34)) continue; // Alex cannot stand there
      for (let k = 0; k < 8; k += 1) {
        const yaw = (k / 8) * Math.PI * 2;
        const pose = CAM.followPose({
          scene: "bronzeville", talking: false, indoor: false, dream: false, grid: false,
          x, z, yaw, orbit: 0, pitch: 0, roomCam: { height: 2.5, aim: 1.2 },
        });
        const [px, , pz] = pose.pos;
        assert.ok(!inside(px, pz, 0.2), `camera in collider at Alex ${x},${z} yaw ${yaw} -> ${px},${pz}`);
        assert.ok(Math.hypot(px - x, pz - z) >= 0.5, `boom collapsed at ${x},${z} yaw ${yaw}`);
        checked += 1;
      }
    }
  }
  assert.ok(checked > 500, `sweep too thin: ${checked}`);
});

test("camera occlusion sweep: city boom clears building boxes", () => {
  const boxes = CAM.cityBuildingBoxes();
  assert.ok(boxes.length > 50);
  const inside = (x, z, r) =>
    boxes.some((b) => x > b.minX - r && x < b.maxX + r && z > b.minZ - r && z < b.maxZ + r);
  let checked = 0;
  for (let x = -100; x <= 100; x += 20) {
    for (let z = -100; z <= 100; z += 20) {
      if (inside(x, z, 0.4)) continue;
      for (let k = 0; k < 8; k += 1) {
        const yaw = (k / 8) * Math.PI * 2;
        const pose = CAM.followPose({
          scene: "city", talking: false, indoor: false, dream: false, grid: false,
          x, z, yaw, orbit: 0, pitch: 0, roomCam: { height: 3.6, aim: 1.2 },
        });
        const [px, , pz] = pose.pos;
        assert.ok(!inside(px, pz, 0.25), `city camera in building at Alex ${x},${z} yaw ${yaw} -> ${px},${pz}`);
        checked += 1;
      }
    }
  }
  assert.ok(checked > 200, `city sweep too thin: ${checked}`);
});

test("mobile split: lazy canvas, peds warm only in city, overlay has no drei", () => {
  const app = read("src/game/GameApp.tsx");
  assert.match(app, /lazy\(loadWorldCanvas\)/); // playtest-15 fresh-lazy retry
  assert.doesNotMatch(app, /from "@react-three\/fiber"/);
  assert.doesNotMatch(read("src/game/overlay.tsx"), /@react-three\/drei/);
  const world = read("src/game/world.tsx");
  assert.match(world, /scene === "city"\) pedWarmer\.start\(\)/);
  assert.match(world, /warmingAllowed/);
  assert.match(read("src/game/city-view.tsx"), /CITY_PED_URLS/);
  assert.match(read("src/game/loading.ts"), /registerLoadProgress/);
});

test("error boundary retry/export + WebGL-less fallback present", () => {
  const app = read("src/game/GameApp.tsx");
  assert.match(app, /Retry/);
  assert.match(app, /Export saves/);
  assert.match(app, /webglSupported\(\)/);
  assert.match(app, /Text mode is on/);
  assert.match(read("src/game/perf.ts"), /export function webglSupported/);
});

test("Bronzeville staging guard: no request until GLBs are staged", async () => {
  const stage = await import("../src/game/bronzeville-stage.ts");
  assert.equal(stage.BRONZEVILLE_GLBS_STAGED, false);
  assert.equal(Object.keys(stage.SET_URL).length, 4);
  const view = read("src/game/bronzeville-stage-view.tsx");
  assert.ok(view.indexOf("BRONZEVILLE_GLBS_STAGED") < view.indexOf("fetch(assetUrl"));
  assert.match(view, /not uploaded yet/);
  assert.equal(stage.bronzevilleServer404("/bronzeville", "windy-city-dreams.pages.dev"), true);
});

test("placeholders/TODOs resolved: credits, invites, sky, F5, dark, defeat", () => {
  assert.doesNotMatch(read("src/game/overlay.tsx"), /Placeholder roll/);
  const content = read("src/game/content.ts");
  assert.doesNotMatch(content, /title stub remains|title stub PENDING/);
  assert.doesNotMatch(content, /— Rom-com night|— Another chaotic|— After the lockout|— Amber's meeting|— Jess's hill|— Jess arrives|— Unfinished flyers/);
  assert.doesNotMatch(read("src/game/story-packs.ts"), /SKY_PLACEHOLDER|placeholder generated/);
  assert.doesNotMatch(read("src/game/dream.ts"), /PLACEHOLDER, not canon|MR placeholder/);
  assert.doesNotMatch(read("src/game/status.ts"), /TODO\(pending/);
  assert.doesNotMatch(read("src/game/dungeon.ts"), /TODO\(pending|TODO\(dark/);
});

test("PNG icons, self-hosted fonts, no Google Fonts", () => {
  for (const [file, size] of [["public/icon-192.png", 192], ["public/icon-512.png", 512], ["public/apple-touch-icon.png", 180]]) {
    const buf = readFileSync(new URL("../" + file, import.meta.url));
    assert.equal(buf.subarray(1, 4).toString(), "PNG", file);
    assert.equal(buf.readUInt32BE(16), size, file);
    assert.equal(buf.readUInt32BE(20), size, file);
  }
  const manifest = JSON.parse(read("public/manifest.webmanifest"));
  assert.ok(manifest.icons.some((i) => i.sizes === "192x192" && i.type === "image/png"));
  assert.ok(manifest.icons.some((i) => i.sizes === "512x512" && i.type === "image/png"));
  assert.doesNotMatch(read("src/routes/__root.tsx"), /fonts\.googleapis|fonts\.gstatic/);
  // Playtest-5: fonts are same-origin /fonts/* (fetched from R2 at build).
  assert.match(read("src/styles.css"), /@font-face[\s\S]*\/fonts\/fraunces/);
  assert.match(read("src/styles.css"), /@font-face[\s\S]*\/fonts\/outfit/);
  assert.doesNotMatch(read("src/styles.css"), /r2\.dev\/fonts/);
  assert.match(read("package.json"), /gen-icons\.mjs/);
  assert.ok(existsSync(new URL("../scripts/gen-icons.mjs", import.meta.url)));
});

test("CSP copies identical, service worker offline shell", async () => {
  const { CSP } = await import("../src/game/csp.ts");
  assert.ok(read("public/_headers").includes(`Content-Security-Policy: ${CSP}`));
  assert.match(read("src/start.ts"), /Content-Security-Policy", CSP/);
  assert.match(CSP, /frame-ancestors/); // playtest-5: self + Grok preview + localhost
  const sw = read("public/sw.js");
  assert.match(sw, /addEventListener\("fetch"/);
  assert.match(sw, /navigate/);
  assert.match(read("src/game/GameApp.tsx"), /serviceWorker\.register\("\/sw\.js"/);
  assert.ok(existsSync(new URL("../public/sw.js", import.meta.url)));
});

test("approvals constants unchanged: transport, gifts, thresholds, 2780/parks", async () => {
  const N = await import("../src/game/neighborhoods.ts");
  for (const hood of N.HOODS.filter((_, i) => i % 17 === 0)) {
    const bus = N.busFare(0, 0, hood);
    const train = N.trainFare(0, 0, hood);
    const taxi = N.taxiFare(0, 0, hood);
    assert.ok(bus < train && train < taxi, `bus<train<Uber at ${hood.id}: ${bus}/${train}/${taxi}`);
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
