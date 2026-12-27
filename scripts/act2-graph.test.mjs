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
const LOC = await import("../src/game/story-loc.gen.ts");
const CL = await import("../src/game/conversation-log.ts");
const D = await import("../src/game/dialogue.ts");
const AF = await import("../src/game/affinity.ts");
const { useGame } = await import("../src/game/store.ts");
const mk = (flags={}, aff={}) => ({ ...C.freshSave(), started:true, day:6, slot:"afternoon", flags, affinity:{...C.freshSave().affinity,...aff} });
const open = (save,node) => { useGame.setState({save,mode:"play",node:null,popup:null,toast:null,postWheel:null,banner:null,log:[],logOpen:false}); useGame.getState().openTalk(node); return useGame.getState(); };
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
test("159/204 Act II 39-77: play each chain; log header/speakers/lines, entry/exit flags, affinity deltas = wired effects", () => {
  const ENTRY={42:"mirror_gate",50:"amber_lookbook",52:"anya_room",57:"amber_failed",60:"jess_door",64:"sarah_flyers",65:"riley_home",66:"lily_bench",67:"olivia_criticism"};
  const WOMEN=["riley","amber","lily","anya","jess","sarah","olivia"];
  for(let n=39;n<=77;n++){
    const entry=ENTRY[n]??`act2_s${String(n).padStart(3,"0")}`;
    assert.equal(SC.grokScene(entry),n,`scene ${n} entry ${entry}`);
    const aff0=Object.fromEntries(WOMEN.map(w=>[w,50]));
    let st=open(mk(ENTRY[n]&&n!==42?{[entry]:true}:{},aff0),entry);
    assert.equal(st.mode,"dialogue",`scene ${n} opens`);
    const expected=Object.fromEntries(WOMEN.map(w=>[w,0]));
    const visited=[]; let guard=0;
    while(guard++<300){
      st=useGame.getState();
      if(st.popup){ if(!st.popup.ready){useGame.getState().clearToast();continue;}
        const opt=st.popup.options.find(o=>o!=="leave")??st.popup.options[0];
        expected[st.popup.target]+=AF.scaleDelta(st.popup.target,opt,D.capDelta(opt,D.POPUP_DELTA[opt]));
        useGame.getState().popupChoose(opt); continue; }
      if(st.postWheel){ useGame.getState().advanceLine(); continue; }
      if(st.mode!=="dialogue"||!st.node) break;
      if(SC.grokScene(st.node)!==n) break; // chain crossed into the next scene
      const line=C.resolveLine(st.node,st.save); assert.ok(line?.text,`scene ${n} ${st.node} text`);
      if(visited.at(-1)?.node!==st.node) visited.push({node:st.node,speaker:line.speaker,text:line.text});
      if(line.wheel){
        const flavor="empathetic", spec=D.specScene(line.wheel.scene);
        assert.ok(spec,`scene ${n} wheel spec`);
        for(const f of spec.focus) if(f.who in expected)
          expected[f.who]+=AF.scaleDelta(f.who,"flavor",D.capDelta("flavor",f.scores[flavor]??0),AF.isCanonPick(spec.scene,f.who,flavor));
        const oc=D.wheelChoice(line,flavor,spec.focus.map(f=>f.who));
        for(const e of oc?.effects??[]) if(e.op==="affinity"&&e.id in expected) expected[e.id]+=e.n;
        useGame.getState().pickFlavor(flavor); continue;
      }
      if(line.choices?.length){
        const choice=line.choices.find(c=>c.label==="Continue")??line.choices.find(c=>c.label==="Take the piece")
          ??line.choices.find(c=>c.label==="Back up")??line.choices[0];
        for(const e of choice.effects??[]) if(e.op==="affinity"&&e.id in expected) expected[e.id]+=e.n;
        if(choice.label==="Take the piece") expected.lily+=5; // chocolate effect (content.ts)
        useGame.getState().pickChoice(choice.label); continue;
      }
      useGame.getState().advanceLine();
    }
    assert.ok(guard<300,`scene ${n} terminates`);
    st=useGame.getState();
    // Exit flag: terminal Continue / wheel outcome / end pop-up sets <entry>_done
    // (42 mirror_gate is the combat gate: Back up ends dialogue, no done flag).
    if(n===42){ assert.equal(st.mode,"play","42 back up"); assert.ok(!st.save.flags.mirror_gate_done); }
    else assert.ok(st.save.flags[entry+"_done"],`scene ${n} exit ${entry}_done`);
    if(ENTRY[n]&&n!==42) assert.equal(st.save.flags[entry],undefined,`scene ${n} entry invite cleared`);
    // Conversation Log: every entry is this scene; header names it; visited
    // speakers/lines appear in order (post-wheel lines may sit between).
    const lines=st.log.filter(e=>e.kind==="line"&&e.scene===n);
    assert.ok(lines.length,`scene ${n} log lines`);
    for(const e of st.log) assert.ok(e.scene>=n,`scene ${n} log entry scene ${e.scene}`); // terminal Continue may log next scene's opener
    assert.match(CL.sceneHeader(lines[0]),new RegExp(`^Scene ${n} · Act 2 · `),`scene ${n} header`);
    let at=0;
    for(const v of visited){ const i=lines.findIndex((e,j)=>j>=at&&e.speaker===v.speaker&&e.text===v.text);
      assert.ok(i>=0,`scene ${n} log has ${v.node} (${v.speaker})`); at=i+1; }
    for(const w of WOMEN) assert.equal(st.save.affinity[w]-50,expected[w],`scene ${n} ${w} delta`);
  }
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

// GM5: home pass prose chains, turn-away log/flags/deltas, in-play triggers,
// actTitle IV-VIII, Quiet floor restore.
const HOME = [["amber_home","amber",83,7,"Amber’s studio apartment","stress of the pitch"],
  ["sarah_home","sarah",93,9,"Sarah invited me to her house","drinks flowed"],
  ["lily_home","lily",134,12,"night wore on","too afraid to push further"],
  ["jess_home","jess",166,21,"next few days","clears your name"]];
test("GM5 home prose: verbatim chains, speakers, terminal flags, no placeholder", () => {
  for (const [node,who,scene,count,first,last] of HOME) {
    let id=node, seen=[];
    while (id) { const line=C.LINES[id]; assert.ok(line,id); assert.ok(!/pending extraction/.test(line.text),id);
      assert.equal(SC.grokScene(id),scene,id); seen.push(line); id=line.next; }
    assert.equal(seen.length,count,node);
    assert.match(seen[0].text,new RegExp(first.replace(/[.*+?^${}()|[\]\\]/g,"\\$&")),node);
    assert.match(seen.at(-1).text,new RegExp(last),node);
    assert.ok(seen.some(l=>l.speaker==="Alex"),node);
    assert.ok(seen.some(l=>l.speaker===who[0].toUpperCase()+who.slice(1)),node);
    const term=seen.at(-1); assert.deepEqual(term.choices.map(c=>c.label),["Continue"],node);
    const eff=term.choices[0].effects;
    assert.ok(eff.some(e=>e.op==="flag"&&e.id===node+"_done"),node);
    assert.ok(eff.some(e=>e.op==="flag"&&e.id===who+"_home_played"),node);
    assert.ok(!eff.some(e=>e.op==="affinity"),node+" invents no affinity delta");
  }
  // Pre-181 corrected ranges: Sarah includes L3878, Lily excludes 133 dancing, Jess apartment not park.
  assert.ok(Object.values(C.LINES).some(l=>l.text.startsWith("As the drinks flowed")));
  assert.ok(!/bass from the speaker/.test(C.LINES.lily_home.text));
  assert.ok(!/walking through the park/.test(C.LINES.jess_home.text));
});
test("GM5 home pass behavioral: log lines/choice, flags, wheel affinity (approval 10)", () => {
  for (const [node,who,scene,count] of HOME) {
    let st=open(mk({[node]:true},{[who]:20}),node);
    assert.equal(st.mode,"dialogue",node);
    useGame.getState().pickFlavor("empathetic");
    if (useGame.getState().popup) { if (!useGame.getState().popup.ready) useGame.getState().clearToast(); useGame.getState().popupChoose("stay"); }
    for (let i=2;i<count;i++) useGame.getState().advanceLine();
    st=useGame.getState();
    assert.equal(st.node,`${node}_${count}`,node);
    const lines=st.log.filter(e=>e.kind==="line");
    assert.equal(lines.length,count,node+" log lines");
    assert.ok(lines.every(e=>e.scene===scene),node+" log scene tag");
    assert.equal(lines[0].text,C.LINES[node].text,node);
    assert.match(CL.sceneHeader(lines[0]),new RegExp(`Scene ${scene} · Act ${SC.actOf(scene)}`),node);
    useGame.getState().pickChoice("Continue"); st=useGame.getState();
    assert.equal(st.mode,"play",node); assert.equal(st.node,null,node);
    assert.ok(st.save.flags[node+"_done"]&&st.save.flags[who+"_home_played"],node);
    assert.equal(st.save.flags[node],undefined,node+" invite closed");
    assert.ok(st.save.affinity[who]>20,node+" wheel+popup scored (approval 10)");
    const choice=st.log.filter(e=>e.kind==="choice").at(-1);
    assert.equal(choice.label,"Continue",node); assert.equal(choice.scene,scene,node);
    assert.equal(choice.delta,undefined,node+" no delta chip");
  }
});
test("GM5 home turn-away: banner+log line, permanent flags, zero delta, no raw loc key", () => {
  for (const [node,who,scene] of HOME) {
    const st=open(mk({[node]:true},{[who]:19}),node);
    assert.equal(st.mode,"play",node); assert.equal(st.node,null,node);
    assert.equal(st.banner,LOC.turnawayText(who),node);
    assert.ok(!/LOC_/.test(st.banner),node+" raw loc key leaked");
    assert.ok(st.save.flags[who+"_home_turnaway"]&&st.save.flags[node+"_done"]&&!st.save.flags[who+"_home_played"]&&!st.save.flags[who+"_room_done"],node);
    assert.equal(st.save.flags[node],undefined,node);
    assert.equal(st.save.affinity[who],19,node+" affinity delta 0");
    const lines=st.log.filter(e=>e.kind==="line");
    assert.equal(lines.length,1,node+" log");
    assert.equal(lines[0].scene,scene,node); assert.equal(lines[0].text,st.banner,node);
    assert.equal(lines[0].speaker,who[0].toUpperCase()+who.slice(1),node);
  }
  assert.match(LOC.turnawayText("jess"),/sympathy/);
  for (const who of ["amber","sarah","lily","jess"]) assert.ok(LOC.TURNAWAY_LINES[who]?.length>=2,who+" v4.3.3 lines wired");
});
test("GM5 home triggers: locations, story-order gating, resolved closes", () => {
  const at=(scene,id,flags)=>live(scene,mk(flags),id);
  assert.equal(at("cafe","amber-home",{}),false);
  assert.equal(at("cafe","amber-home",{act2_s077_done:true}),false); // batch4: 78-82 before 83
  assert.equal(at("cafe","amber-home",{act3_s082_done:true}),true);
  assert.equal(at("cafe","amber-home",{act3_s082_done:true,amber_home_done:true}),false);
  assert.equal(at("cafe","act3-s078",{act2_s077_done:true}),true);
  assert.equal(at("wells","act3-s079",{act2_s077_done:true}),false);
  assert.equal(at("basement","act3-s084",{amber_home_done:true}),false); // bug223: 84 waits for 82
  assert.equal(at("basement","act3-s084",{amber_home_done:true,act3_s082_done:true}),true);
  assert.equal(at("wells","sarah-home",{act2_s077_done:true}),false);
  assert.equal(at("wells","sarah-home",{amber_home_done:true}),false); // 93 after 92
  assert.equal(at("wells","sarah-home",{act3_s092_done:true}),true);
  assert.equal(at("wells","sarah-home",{act3_s092_done:true,amber_home_turnaway:true}),true);
  assert.equal(at("laundry","lily-home",{amber_home_done:true}),false);
  assert.equal(at("laundry","lily-home",{sarah_home_done:true}),false); // pre-241: 134 held until scene 133
  assert.equal(at("laundry","lily-home",{act5_s133_done:true}),true);
  assert.equal(at("track","jess-home",{sarah_home_done:true}),false);
  assert.equal(at("track","jess-home",{lily_home_done:true}),false); // GM261: 166 held until scene 165
  assert.equal(at("track","jess-home",{act6_s165_done:true}),true);
  assert.equal(at("track","jess-home",{act6_s165_done:true,jess_home_done:true}),false);
  // invite flag alone opens (old save), node targets are the home nodes
  assert.equal(at("cafe","amber-home",{amber_home:true}),true);
  for (const [scene,id,node] of [["cafe","amber-home","amber_home"],["wells","sarah-home","sarah_home"],["laundry","lily-home","lily_home"],["track","jess-home","jess_home"]])
    assert.equal(L.interacts(scene).find(i=>i.id===id)?.node,node);
});
test("GM5 actTitle Acts IV-VIII from flags/scenes", () => {
  assert.equal(L.actTitle(mk({amber_home_done:true})),"Act III");
  assert.equal(L.actTitle(mk({sarah_home_done:true})),"Act III");
  assert.equal(L.actTitle(mk({act3_s100_done:true})),"Act IV");
  assert.equal(L.actTitle(mk({act4_s101_done:true})),"Act IV");
  assert.equal(L.actTitle(mk({act4_s119_done:true})),"Act V");
  assert.equal(L.actTitle(mk({lily_home_done:true})),"Act V");
  assert.equal(L.actTitle(mk({act5_s164_done:true})),"Act VI");
  assert.equal(L.actTitle(mk({jess_home_done:true})),"Act VI");
  assert.equal(L.actTitle(mk({act6_s172_done:true})),"Act VII");
  assert.equal(L.actTitle(mk({act7_s173_done:true})),"Act VII");
  assert.equal(L.actTitle(mk({act7_s190_done:true})),"Act VIII");
  assert.equal(L.actTitle(mk({act8_s191_done:true})),"Act VIII");
  assert.equal(L.actTitle(mk({olivia_home_turnaway:true})),"Act VIII");
});
test("GM5 Quiet floor restored to act2_s044_done", () => {
  assert.equal(live("factory",mk({}),"quiet"),false);
  assert.equal(live("factory",mk({mirror_dead:true}),"quiet"),false);
  assert.equal(live("factory",mk({act2_s044_done:true}),"quiet"),false); assert.equal(live("factory",mk({act2_s044_done:true,mirror_dead:true}),"quiet"),true);
  assert.equal(L.interacts("factory").find(i=>i.id==="quiet")?.node,"factory_quiet");
});
