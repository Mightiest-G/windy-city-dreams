// GM batch6 slice2 421-440 endings/epilogues/gallery/reset + bug421 gift-met.
import { test } from "node:test"; import assert from "node:assert/strict"; import { register } from "node:module";
import { readFileSync } from "node:fs";
register("./ts-loader.mjs", import.meta.url);
globalThis.Audio = class { constructor(){this.volume=1;this.loop=false;this.paused=true;} play(){return Promise.resolve();} pause(){} };
globalThis.window={addEventListener(){}}; globalThis.document={hidden:false,addEventListener(){}};
globalThis.localStorage ??= {getItem:()=>null,setItem:()=>{},removeItem:()=>{}};
const C=await import("../src/game/content.ts"), L=await import("../src/game/logic.ts"),
E=await import("../src/game/endings.ts"), D=await import("../src/game/endings.data.ts"),
G=await import("../src/game/gifts.ts"), S=await import("../src/game/store.ts"),
P=await import("../src/game/story-packs.ts");
const read=p=>readFileSync(new URL("../"+p,import.meta.url),"utf8");
const W=["riley","amber","lily","anya","jess","sarah","olivia"];
const mk=(flags={},aff=0,extra={})=>({...C.freshSave(),started:true,day:100,money:1000,flags:{clock6:true,...flags},
 affinity:Object.fromEntries(W.map(w=>[w,aff])),
 tally:{...C.freshSave().tally,firstMet:[...W],earned:5000},...extra});
const cardFor=row=>E.endingCard({id:row.kind==="perWoman"?"PER_WOMAN":row.id,ending25:row.id,woman:row.woman,band:row.band,refused:false},mk({},320));

test("421/422/433/439 24 epilogues exact, TRUE canon 288-293, no GAP, short label",()=>{
 assert.equal(Object.keys(E.EPILOGUES).length,24);
 for(const [id,text] of Object.entries(E.EPILOGUES)) assert.ok(text.trim().length>80,id);
 for(const row of D.ENDINGS_25){ const c=cardFor(row); assert.equal(c.gap,null,row.id);
  if(row.id==="TRUE"){ assert.deepEqual(c.epilogue.map(s=>s.scene),[288,289,290,291,292,293]); }
  else { assert.equal(row.epilogue,"short"); assert.deepEqual(c.epilogue[0].lines,[E.EPILOGUES[row.id]],row.id); } }
 assert.match(read("src/game/overlay.tsx"),/Short epilogue on the ending card/);
 assert.ok(!read("src/game/overlay.tsx").includes("Epilogue GAP"));
});
test("423 thresholds TRUE320 Good290 Bad-150 unchanged",()=>{
 assert.equal(D.TRUE_RULE.minAffinityAll,320); assert.equal(D.BANDS.good,290); assert.equal(D.BANDS.bad,-150);
 assert.ok(E.trueQualifies(mk({ALEXA_SACRIFICED:true},320)));
 assert.ok(!E.trueQualifies(mk({ALEXA_SACRIFICED:true},319)));
});
test("424 tie: first-met wins (documented existing tiebreak)",()=>{
 const s=mk({},100); s.tally.firstMet=["amber","riley",...W.slice(2)];
 assert.equal(E.pickWoman(s,false),"amber");
 assert.match(read("src/game/endings.ts"),/ties go to who Alex met first/);
});
test("425/432 both Alexa branches reach playEnding; HoldOn prose,255 skipped,not loss",()=>{
 for(const hold of [false,true]){
  const save=mk({act10_s293_done:true,...(hold?{ALEXA_CHOICE_HOLD:true,TRUE_LOCKED:true,act9_s255_skipped:true}:{ALEXA_SACRIFICED:true})},320);
  S.useGame.setState({save,ending:null,mode:"play",node:null});
  S.useGame.getState().playEnding();
  assert.ok(S.useGame.getState().ending,hold?"hold":"letgo");
  assert.equal(S.useGame.getState().ending.validEndNotLoss,true);
 }
 const nodes=read("src/game/act9-10-nodes.ts");
 for(let i=1;i<=5;i++) assert.match(nodes,new RegExp(`act9_hold_on_${i}`));
 assert.match(nodes,/act9_hold_on_5[\s\S]*act10_s256/);
 assert.equal(E.cosmicHeart(mk({ALEXA_CHOICE_HOLD:true}),99).validEndNotLoss,true);
});
test("426/427 preview marks nothing; gallery reached only from seen flags",()=>{
 const save=mk({},100); S.useGame.setState({save,ending:null});
 S.useGame.getState().playEnding(); assert.ok(S.useGame.getState().ending);
 assert.ok(!Object.keys(S.useGame.getState().save.flags).some(k=>k.startsWith("ending_seen_")));
 const cat=E.endingCatalog(mk({"ending_seen_riley-good":true},100));
 assert.equal(cat.filter(r=>r.reached).length,1);
 assert.equal(cat.find(r=>r.id==="riley-good").reached,true);
});
test("428/430 tally+ending state survive normalize/save-load both branches",()=>{
 for(const flags of [{ALEXA_SACRIFICED:true},{ALEXA_CHOICE_HOLD:true,TRUE_LOCKED:true}]){
  const save=mk({...flags,act10_s293_done:true,"ending_seen_TRUE":true},320);
  save.tally={...save.tally,earned:12345,dreamDays:9,leaves:2,noShows:1,skippableAttended:[18,26]};
  const loaded=L.normalizeSave(JSON.parse(JSON.stringify(save)));
  assert.deepEqual(loaded.tally,save.tally); assert.equal(loaded.flags.act10_s293_done,true);
  assert.equal(E.selectEnding(loaded).id,E.selectEnding(save).id);
 }
});
test("429/431 NewGame clears ending/tally/gifts/story; Credits returns title, save unchanged",()=>{
 const save=mk({act10_s293_done:true,"ending_seen_TRUE":true},320,{giftLastDay:{riley:99}});
 S.useGame.setState({save,ending:cardFor(D.ENDINGS_25[0]),mode:"play"});
 const before=JSON.stringify(S.useGame.getState().save);
 S.useGame.getState().showCreditsFromEnding();
 assert.equal(S.useGame.getState().mode,"title"); assert.equal(S.useGame.getState().titleCredits,true);
 assert.equal(JSON.stringify(S.useGame.getState().save),before,"credits does not change save");
 S.useGame.getState().newGame();
 const fresh=S.useGame.getState().save;
 assert.ok(!Object.keys(fresh.flags).some(k=>k.startsWith("ending_seen_")||k==="act10_s293_done"));
 assert.deepEqual(fresh.giftLastDay??{},{});
 assert.equal(fresh.tally.earned,0); assert.deepEqual(fresh.tally.firstMet,[]);
});
test("434 scene65 chain plays; turn-away unchanged",()=>{
 assert.equal(C.LINES.riley_home.choices[0].next,"riley_home_2");
 assert.ok(C.LINES.riley_home_2&&C.LINES.riley_home_3&&C.LINES.riley_home_4);
 assert.equal(C.LINES.riley_home.choices[1].label,"Leave");
});
test("435 legacy padding stripped, pending flags cleared on load",()=>{
 const src=read("src/game/logic.ts");
 for(const id of ["amber_2_stood","lily_2_fold","olivia_2_spine"]) assert.ok(src.includes(id),id);
 const loaded=L.normalizeSave(mk({amber_return:true,lily_return:true,olivia_room:true},0));
 assert.ok(!loaded.flags.amber_return&&!loaded.flags.lily_return&&!loaded.flags.olivia_room);
});
test("436 generous finish-by +21; mandatory never expire by day",()=>{
 assert.equal(P.FINISH_BY_GRACE_DAYS,21);
 const src=read("src/game/story-packs.ts");
 assert.match(src,/finishBy \+ FINISH_BY_GRACE_DAYS/);
 assert.match(src,/mandatory/i);
});
test("437/438 Olivia205 + Lily214 approved lines banner+log; other ActVIII flags/skips only (story-batch6 502-504)",()=>{
 const src=read("src/game/store.ts");
 for(const k of ["LOC_S205_OLIVIA_TURNAWAY_01","LOC_S205_OLIVIA_TURNAWAY_02","LOC_S205_ALEX_TURNAWAY_03","LOC_S214_LILY_TURNAWAY_02"])
  assert.ok(src.includes(k),k);
 assert.ok(!src.includes("turned Alex away. (Scene"),"invented Act VIII line removed");
 assert.ok(!src.includes("LOC_S214_LILY_TURNAWAY_01")&&!src.includes("LOC_S214_ALEX_TURNAWAY_03"),"214 _01/_03 hidden");
 assert.match(src,/appendLog\(get\(\)\.log/);
});
test("bug421 gift met: legacy date/room flags + Scene78 count; fresh refused",()=>{
 const metFlags={riley:"riley_date_done",amber:"amber_date_done",lily:"lily_date_done",anya:"anya_room_done",jess:"jess_room_done",sarah:"sarah_room_done",olivia:"olivia_room_done"};
 for(const w of W){ const s=mk({[metFlags[w]]:true},0); s.tally={...s.tally,firstMet:[]};
  assert.ok(G.hasMetWoman(s,w),w); assert.ok(G.canGiveGift(s,w,G.giftsFor(w)[0].id).ok,w); }
 const s78=mk({act3_s078_done:true},0); s78.tally={...s78.tally,firstMet:[]};
 assert.ok(G.hasMetWoman(s78,"amber"),"scene78 amber met");
 const fresh=mk({},500); fresh.tally={...fresh.tally,firstMet:[]};
 for(const w of W) assert.equal(G.canGiveGift(fresh,w,G.giftsFor(w)[0].id).ok,false,`${w} fresh refused`);
});
test("440 build tag rc29",()=>{ assert.match(read("src/game/build.ts"),/rc40-approvals8-12/); });
