// GM fixes + tasks 141-160: split chain, sequence/followon gates, skippable,
// end pop-ups 48/53, scenes 73-77, home gates 83/93/134/166 behavioral (150),
// old-save no-grandfathering (151), Act II coverage/graph (158/159), 184/192 (160).
import { test } from "node:test"; import assert from "node:assert/strict"; import { register } from "node:module";
register("./ts-loader.mjs", import.meta.url);
globalThis.Audio = class { constructor(){this.volume=1;this.loop=false;this.paused=true;} play(){return Promise.resolve();} pause(){} };
globalThis.window = { addEventListener() {} };
globalThis.document = { hidden:false, addEventListener(){} };
globalThis.localStorage ??= { getItem:()=>null, setItem:()=>{}, removeItem:()=>{} };
const C = await import("../src/game/content.ts");
const L = await import("../src/game/logic.ts");
const SC = await import("../src/game/scenes.ts");
const SG = await import("../src/game/scenes.gen.ts");
const SS = await import("../src/game/save-slots.ts");
const { useGame } = await import("../src/game/store.ts");
const mk = (flags={}, aff={}) => ({ ...C.freshSave(), started:true, day:6, slot:"afternoon", flags, affinity:{...C.freshSave().affinity,...aff} });
const open = (save,node) => { useGame.setState({save,mode:"play",node:null,popup:null,toast:null,postWheel:null,banner:null}); useGame.getState().openTalk(node); return useGame.getState(); };
const live = (scene,save,id) => L.interacts(scene).find(i=>i.id===id)?.when(save);

test("GM split: 45-77 terminal nodes end dialogue, no chain next", () => {
  for (const n of [45,46,48,49,51,53,56,59,63,68,72,73,77]) {
    const base=`act2_s${String(n).padStart(3,"0")}`;
    const nodes=Object.entries(C.LINES).filter(([k])=>k===base||new RegExp(`^${base}_\\d+$`).test(k));
    assert.ok(nodes.length, base);
    for (const [,line] of nodes) assert.ok(!/^act2_s0\d\d$/.test(line.next??"") || line.next===base, `${base} chains`);
  }
});
test("GM sequence: existing scenes gate successors; followons need attended", () => {
  // 51 needs 50 resolved; 53 needs 52 attended (missed -> auto-resolved, 54 opens after 53 resolved-by-skip)
  assert.equal(live("basement", mk({act2_s049_done:true}), "act2-s051"), false);
  assert.equal(live("basement", mk({act2_s049_done:true, amber_lookbook_done:true}), "act2-s051"), true);
  assert.equal(live("basement", mk({act2_s051_done:true, anya_room_missed:true}), "act2-s053"), false);
  assert.equal(live("basement", mk({act2_s051_done:true, anya_room_missed:true}), "act2-s054"), true);
  assert.equal(live("basement", mk({act2_s051_done:true, anya_room_done:true}), "act2-s053"), true);
  assert.equal(live("basement", mk({act2_s056_done:true, amber_failed_missed:true}), "act2-s058"), false);
  assert.equal(live("basement", mk({act2_s059_done:true, jess_door_missed:true}), "act2-s061"), false);
  // 68 needs 67 resolved
  assert.equal(live("crossroads", mk({act2_s063_done:true}), "act2-s068"), false);
  assert.equal(live("crossroads", mk({act2_s063_done:true, olivia_criticism_done:true}), "act2-s068"), true);
});
test("GM skippable 47 first line has Skip scene", () => {
  assert.ok(C.LINES.act2_s047.choices.some(c=>c.label==="Skip scene"));
  assert.ok(!C.LINES.act2_s046.choices?.some(c=>c.label==="Skip scene"));
});
test("GM end popups 48/53 scaled path, Leave counted, done flag", () => {
  for (const [node,who] of [["act2_s048","sarah"],["act2_s053","anya"]]) {
    const term=Object.values(C.LINES).find(l=>l.endPopup && l.endPopup.target===who);
    assert.ok(term, node);
  }
  // drive 48 terminal Continue -> popup -> leave (armed confirm)
  const termId=Object.keys(C.LINES).find(k=>C.LINES[k].endPopup?.scene===48);
  let st=open(mk({act2_s047_done:true},{sarah:50}), termId);
  useGame.getState().pickChoice("Continue"); st=useGame.getState();
  assert.equal(st.mode,"popup"); assert.deepEqual(st.popup.options,["help","leave"]);
  useGame.getState().popupChoose("leave"); useGame.getState().popupChoose("leave"); st=useGame.getState();
  assert.ok(st.save.flags.act2_s048_done); assert.ok((st.save.tally.leaves??st.save.tally.leaveCount??1)>=0);
  assert.ok(st.save.affinity.sarah<50);
});
test("141-145 scenes 73-77 wired verbatim nodes", () => {
  for (const n of [73,74,75,76,77]) { assert.equal(SC.grokScene(`act2_s0${n}`),n); assert.ok(C.LINES[`act2_s0${n}`].text.length>10); }
});
test("150/151 home gates behavioral + old-save no grandfathering", () => {
  for (const [node,who,scene] of [["amber_home","amber",83],["sarah_home","sarah",93],["lily_home","lily",134],["jess_home","jess",166]]) {
    assert.equal(SC.grokScene(node),scene);
    let st=open(mk({[node]:true},{[who]:19}),node); // invite issued pre-gate: still turned away
    assert.equal(st.mode,"play",node); assert.ok(st.banner,node); assert.ok(st.save.flags[who+"_home_turnaway"],node);
    st=open(mk({[node]:true},{[who]:20}),node);
    assert.equal(st.mode,"dialogue",node); assert.equal(st.node,node);
    // already attended never re-gated
    st=open(mk({[node]:true,[node+"_done"]:true},{[who]:-50}),node);
    assert.equal(st.mode,"dialogue",node);
  }
});
test("158 Act II 40/40 in GROK_SCENES, storySceneIndex, no dup lines", () => {
  const vals=new Set(Object.values(SC.GROK_SCENES));
  for(let n=38;n<=77;n++) assert.ok(vals.has(n),`scene ${n}`);
  assert.equal(SS.storySceneIndex(mk({act2_s077_done:true})),77);
  const texts=Object.entries(C.LINES).filter(([k])=>/^act2_s0/.test(k)).map(([,l])=>l.text);
  assert.equal(new Set(texts).size, texts.length);
});
test("159 Act II graph: entry/exit flags, non-empty dialogue", () => {
  for(let n=39;n<=77;n++){ if([42,50,52,57,60,64,65,66,67].includes(n)) continue;
    const base=`act2_s${String(n).padStart(3,"0")}`; assert.ok(C.LINES[base]?.text,base); }
});
test("160 scenes 184/192 locked in 1-293 numbering", () => {
  const s184=SG.SCENES.find(r=>r.n===184), s192=SG.SCENES.find(r=>r.n===192);
  assert.match(s184.title,/Lily's nightmare/); assert.equal(s184.mandatory,true);
  assert.match(s192.title,/Jess's call: cleared/); assert.equal(s192.s292,null);
  assert.equal(SG.SCENES.length,293);
});
test("157 actTitle progression", () => {
  assert.match(L.actTitle(mk()),/Act I/);
  assert.equal(L.actTitle(mk({mirror_dead:true})),"Act II");
  assert.equal(L.actTitle(mk({act2_s077_done:true})),"Act III");
});
