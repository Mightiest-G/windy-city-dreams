// Real audio wiring: 6 BGM + 103 SFX catalog, district mapping, no procedural tones.
import { test } from "node:test"; import assert from "node:assert/strict"; import { register } from "node:module";
import { readFileSync } from "node:fs";
register("./ts-loader.mjs", import.meta.url);
const A = await import("../src/game/audio.ts");

test("catalog: 6 BGM tracks, 103 unique SFX, R2 paths", () => {
  assert.equal(Object.keys(A.BGM_TRACKS).length, 6);
  assert.equal(A.SFX_IDS.length, 103);
  assert.equal(new Set(A.SFX_IDS).size, 103);
  for (const p of Object.values(A.BGM_TRACKS)) assert.match(p, /^\/audio\/bgm\/[a-z0-9-]+\.mp3$/);
  for (const id of A.SFX_IDS) assert.equal(A.sfxPath(id), `/audio/sfx/${id}.mp3`);
});
test("title/district/scene BGM mapping covers all 6 tracks", () => {
  assert.equal(A.trackForScene("city", "south", "title"), "main-theme");
  assert.equal(A.trackForScene("train", "north", "play"), "l-train-ride");
  assert.equal(A.trackForScene("city", "central", "play"), "the-loop");
  assert.equal(A.trackForScene("city", "north", "play"), "wrigley-neighborhood");
  assert.equal(A.trackForScene("city", "edgewater", "play"), "river-north-nights");
  assert.equal(A.trackForScene("bronzeville", "south", "play"), "south-side-blues");
  const used = new Set(["south","central","north","farnorth","edgewater","west","northwest","nearwest","southwest","beverly"].map(w=>A.trackForScene("city",w,"play")));
  assert.ok(used.size >= 4);
});
test("ambience beds + event pools only reference catalog SFX", () => {
  const ids = new Set(A.SFX_IDS);
  for (const sc of ["city","bronzeville","train","cafe","argyle","theater","edgewater","track","store","crossroads","factory","dungeon","basement","laundry","wells"])
    { const a = A.ambienceForScene(sc, "central"); if (a) assert.ok(ids.has(a), a); }
  for (const id of A.CITY_EVENT_POOL) assert.ok(ids.has(id), id);
  for (const pool of Object.values(A.WARD_EVENT_POOL)) for (const id of pool) assert.ok(ids.has(id), id);
  assert.equal(A.ambienceForScene("train","north"), "l-train-rumble");
  assert.equal(A.ambienceForScene("city","central"), "crowd-murmur-downtown");
});
test("procedural oscillator music is gone; store/world wired to real audio", () => {
  const audio = readFileSync(new URL("../src/game/audio.ts", import.meta.url), "utf8");
  assert.doesNotMatch(audio, /createOscillator|AudioContext/);
  const store = readFileSync(new URL("../src/game/store.ts", import.meta.url), "utf8");
  for (const id of ["footsteps-concrete","l-train-horn","train-door-chime","phone-ring","shield-block","boss-roar","defeat-stinger","cash-register"])
    assert.ok(store.includes(`"${id}"`) || audio.includes(`"${id}"`), id);
  const world = readFileSync(new URL("../src/game/world.tsx", import.meta.url), "utf8");
  assert.match(world, /trackForScene/); assert.match(world, /tickAudio\(dt, \{/);
});
