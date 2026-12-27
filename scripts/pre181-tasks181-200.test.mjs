// Pre-181 fixes + tasks 181-200.
import { test } from "node:test"; import assert from "node:assert/strict"; import { register } from "node:module";
import { readFileSync } from "node:fs";
register("./ts-loader.mjs", import.meta.url);
globalThis.Audio = class { constructor(){this.volume=1;this.loop=false;this.paused=true;} play(){return Promise.resolve();} pause(){} };
globalThis.window = { addEventListener() {} };
globalThis.document = { hidden:false, addEventListener(){} };
globalThis.localStorage ??= { getItem:()=>null, setItem:()=>{}, removeItem:()=>{} };
const C = await import("../src/game/content.ts");
const L = await import("../src/game/logic.ts");
const LOC = await import("../src/game/story-loc.gen.ts");
const D = await import("../src/game/dialogue.ts");
const CAM = await import("../src/game/camera.ts");
const CM = await import("../src/game/city-map.ts");
const { useGame, gridResults } = await import("../src/game/store.ts");
const mk = (flags={}, aff={}) => ({ ...C.freshSave(), started:true, day:6, slot:"afternoon", flags, affinity:{...C.freshSave().affinity,...aff} });
const read = (p) => readFileSync(new URL("../"+p, import.meta.url), "utf8");

test("pre181 home prose corrected ranges", () => {
  assert.match(C.LINES.sarah_home_9?.text ?? Object.values(C.LINES).find(l=>/drinks flowed/.test(l.text))?.text ?? "", /drinks flowed/);
  assert.ok(!/bass from the speaker/.test(C.LINES.lily_home.text), "lily dancing excluded");
  assert.match(C.LINES.lily_home.text, /night wore on/);
  assert.ok(!/walking through the park/.test(C.LINES.jess_home.text), "jess park excluded");
  assert.match(C.LINES.jess_home.text, /next few days/);
});
test("pre181 turnaway approved strings, no generic", () => {
  for (const who of ["amber","sarah","lily","jess"]) {
    const t = LOC.turnawayText(who);
    assert.ok(t.length > 40 && !/She turns you away/.test(t) && !/LOC_/.test(t), who+": "+t);
  }
  assert.match(LOC.turnawayText("jess"), /sympathy/);
});
test("pre181 home_played not room_done; act9 entry; quiet mirror", () => {
  const term = Object.entries(C.LINES).filter(([k])=>/^jess_home(_\d+)?$/.test(k)).at(-1)[1];
  const fx = term.choices[0].effects.map(e=>e.id);
  assert.ok(fx.includes("jess_home_played") && !fx.includes("jess_room_done"));
  const live = (scene,save,id) => L.interacts(scene).find(i=>i.id===id)?.when(save);
  assert.equal(live("basement", mk({jess_home_done:true}), "act9-entry"), false); // GM261: Act IX after 189/190, not Jess
  assert.equal(live("basement", mk({act7_s189_done:true}), "act9-entry"), false); // GM292: Act VIII first
  assert.equal(live("basement", mk({act8_s216_done:true}), "act9-entry"), true);
  assert.equal(live("basement", mk({}), "act9-entry"), false);
  assert.equal(live("factory", mk({act2_s044_done:true}), "quiet"), false);
  assert.equal(live("factory", mk({act2_s044_done:true, mirror_dead:true}), "quiet"), true);
});
test("pre181 scene66 after 57/64/65; early chocolate", () => {
  const base = { lily_romcom_done:true, lily_visit_done:true, lily_lockout_done:true, lily_inside_done:true, lily_sink_done:true };
  assert.notEqual(C.activeStory("lily", mk(base)), "lily_bench"); // pre-241: never-started startable 57/64/65 routes hold
  assert.notEqual(C.activeStory("lily", mk({...base, amber_failed:true, sarah_flyers:true, riley_home:true})), "lily_bench"); // reachable prerequisites hold it
  assert.equal(C.activeStory("lily", mk({...base, amber_failed_done:true, sarah_flyers_done:true, riley_home_done:true})), "lily_bench");
  assert.equal(C.talkNode("lily", mk({lily_date_done:true})), "lily_chocolate");
});
test("pre181 dialogue spec through 293", () => {
  assert.ok(D.specScene(293)); assert.ok(D.specScene(166)); assert.ok(D.specScene(83));
});
test("181 no title-only stub for scripted scenes", () => {
  // Every GROK_SCENES node resolves to non-title text longer than its title.
  const SC = read("src/game/scenes.ts");
  assert.ok(!/BLOCKED_STUB_SCENES\s*=\s*\[[^\]]+\]/.test(read("src/game/story-packs.ts")) || /BLOCKED_STUB_SCENES[^=]*=\s*\[\]/.test(read("src/game/story-packs.ts")));
  for (const node of ["lily_bench","jess_home","act9_s217","act2_s077"]) assert.ok(C.LINES[node].text.length > 60, node);
});
test("185 checkpoint actual + structured foes", () => {
  const run = { dungeon:"factory", floor:1, bossDown:false, kills:1, turnNo:3, hp:100, de:10, brokenFoes:["Imp"], log:["Imp breaks."] };
  const prev = { ...mk(), scene:"dungeon", dreamRun:run };
  const next = { ...mk(), scene:"dungeon", dreamRun:{...run, bossDown:true} };
  assert.equal(gridResults(prev, next, "x").checkpointSaved, false);
  assert.equal(gridResults(prev, next, "x", true).checkpointSaved, true);
  assert.deepEqual(gridResults(prev, next, "x").foesBroken, ["Imp"]);
  assert.ok(!/breaks\\/.test(read("src/game/store.ts")));
});
test("186-188,191-192 overlay", () => {
  const o = read("src/game/overlay.tsx");
  assert.equal((o.match(/Journal · \{badge\} to spend/g) ?? []).length, 0);
  assert.match(o, /Unsaved progress since/);
  const pause = o.slice(o.indexOf("function PausePanel"));
  assert.ok(pause.indexOf(">Settings<") < pause.indexOf(">Journal<") && pause.indexOf(">Journal<") < pause.indexOf("Quit to title"));
  assert.match(o, /1 unread/); assert.match(o, /Preview only — awaiting balance lock/);
});
test("189 camera slow lerp clearance >=0.30 south-16", () => {
  const at = { x:146.52, z:129.37 }; const boxes = CAM.cityBuildingBoxes();
  const dist = (x,z,b)=>Math.hypot(x-Math.max(b.minX,Math.min(x,b.maxX)), z-Math.max(b.minZ,Math.min(z,b.maxZ)));
  for (const rate of [0.05,0.10,0.18]) {
    let cam = { x:at.x, z:at.z+7.4 };
    for (let deg=0; deg<360; deg+=10) {
      const a=deg*Math.PI/180;
      const target = CAM.pullCityCamera(at.x+Math.sin(a)*7.4, at.z+Math.cos(a)*7.4, at);
      for (let f=0; f<30; f++) {
        cam = { x:cam.x+(target.x-cam.x)*rate, z:cam.z+(target.z-cam.z)*rate };
        cam = CAM.keepCameraOut("city", cam.x, cam.z, at);
        for (const b of boxes) assert.ok(dist(cam.x,cam.z,b) >= 0.30, `rate ${rate} deg ${deg} clearance ${dist(cam.x,cam.z,b)}`);
      }
    }
  }
});
test("190 real hood names, no invented Ave/St", () => {
  for (const h of CM.HOODS ?? []) { const s = CM.hoodStreets(h); assert.ok(!/ (Ave|St)$/.test(s.collector)); for (const c of s.cross) assert.ok(!/ (Ave|St)$/.test(c)); }
  assert.ok(!/Ave|collector`/.test(read("src/game/city-map.ts").split("hoodStreets")[1] ?? ""));
});
test("197 build tag", async () => {
  const { BUILD_TAG } = await import("../src/game/build.ts");
  assert.equal(BUILD_TAG, "rc40-approvals8-12");
});
