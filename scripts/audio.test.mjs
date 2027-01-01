// Real audio wiring: 6 BGM + 103 SFX catalog, district mapping, no procedural tones.
import { test, mock } from "node:test"; import assert from "node:assert/strict"; import { register } from "node:module";
import { readFileSync } from "node:fs";
register("./ts-loader.mjs", import.meta.url);
// Task 12: stubbed Audio + window installed before import so behavioral tests drive the real module.
const instances = [];
class StubAudio {
  constructor(src) { this.src = src; this.volume = 1; this.loop = false; this.paused = true; this.playbackRate = 1; instances.push(this); }
  play() { this.paused = false; return Promise.resolve(); }
  pause() { this.paused = true; }
}
globalThis.Audio = StubAudio;
globalThis.window = { addEventListener() {} };
const A = await import("../src/game/audio.ts");
// Playtest-9: deterministic fake timers. The fade/SFX tests used real
// setTimeout waits + polling (120ms/220ms/up-to-6s), so they flaked
// under load when intervals lagged. Mock timers tick the exact fade
// steps (50ms interval, 0.02/step) with no wall clock involved.
mock.timers.enable({ apis: ["setInterval", "setTimeout"] });
const tick = (ms) => mock.timers.tick(ms);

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

test("task 12 track choice: unlock starts pending music, setMusic switches track", async () => {
  instances.length = 0;
  A.setMusic("the-loop"); // before unlock: remembered, not started
  assert.equal(instances.length, 0);
  A.unlockAudio();
  assert.equal(instances.length, 1);
  assert.match(instances[0].src, /the-loop\.mp3$/);
  assert.equal(instances[0].paused, false);
  assert.equal(instances[0].loop, true);
  A.setMusic("the-loop"); // same id: no-op
  assert.equal(instances.length, 1);
  A.setMusic("south-side-blues");
  assert.equal(instances.length, 2);
  assert.match(instances[1].src, /south-side-blues\.mp3$/);
});

test("tasks 11-12 crossfade: per-track timers, old fades out (no 900ms hard cut), rapid switch does not stall", () => {
  A.setMusic("main-theme");
  const old = instances.at(-2), cur = instances.at(-1);
  tick(150); // 3 fade steps of 0.02
  assert.ok(cur.volume > 0, `new track fading in, vol=${cur.volume}`);
  // Rapid switch mid-fade: the newest track must still reach full music volume.
  A.setMusic("river-north-nights");
  const newest = instances.at(-1);
  tick(5000); // 100 fade steps: every fade settles deterministically
  assert.equal(newest.volume, 0.32, `newest vol=${newest.volume}`);
  assert.equal(cur.paused, true, "previous track faded out then paused");
  assert.equal(cur.volume, 0);
  assert.equal(old.paused, true);
});

test("task 12 dur SFX slicing pauses after dur; volume/mute scale SFX + music", () => {

  A.setAudioVolumes({ master: 1, music: 1, sfx: 1, muted: false });
  A.playSfx("atm-beep", 0.5, 0.1);
  const sfx = instances.at(-1);
  assert.match(sfx.src, /atm-beep\.mp3$/);
  assert.equal(sfx.volume, 0.5);
  assert.equal(sfx.paused, false);
  tick(99);
  assert.equal(sfx.paused, false, "not paused before dur elapses");
  tick(1); // exactly dur=0.1s
  assert.equal(sfx.paused, true, "dur slice paused the clip");
  // Mute silences without zeroing sliders; unmute restores.
  A.setAudioVolumes({ muted: true });
  A.playSfx("atm-beep", 0.5);
  assert.equal(instances.at(-1).volume, 0);
  assert.deepEqual(A.getAudioVolumes(), { master: 1, music: 1, sfx: 1, muted: true });
  A.setAudioVolumes({ muted: false, master: 0.5, sfx: 0.5 });
  A.playSfx("atm-beep", 0.8);
  assert.equal(instances.at(-1).volume, 0.2);
  A.setAudioVolumes({ master: 1, music: 1, sfx: 1, muted: false });
});

test("playtest-26 one-shots pause on hide/context-loss and never resume stale", () => {
  A.setAudioVolumes({ master: 1, music: 1, sfx: 1, muted: false });
  A.playSfx("cash-register", 0.4, 5);
  const sfx = instances.at(-1);
  assert.equal(sfx.paused, false);
  A.handleVisibilityChange(true);
  assert.equal(sfx.paused, true, "one-shot paused into hidden tab");
  A.handleVisibilityChange(false);
  assert.equal(sfx.paused, true, "stale one-shot not resumed on return");
  A.playSfx("cash-register", 0.4, 5);
  assert.equal(sfx.paused, false);
  A.handleContextLostAudio(true);
  assert.equal(sfx.paused, true, "one-shot paused on context loss");
  A.playSfx("atm-beep", 0.4);
  const beep = instances.filter((i) => /atm-beep/.test(i.src)).at(-1);
  assert.equal(beep.paused, true, "no SFX starts while context lost");
  A.handleContextLostAudio(false);
  assert.equal(sfx.paused, true, "stale one-shot not resumed after restore");
});
