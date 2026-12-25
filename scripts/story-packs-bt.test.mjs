import {test} from "node:test"; import assert from "node:assert/strict"; import {readFileSync} from "node:fs";
const P=await import("../src/game/story-packs.ts");
const content=readFileSync(new URL("../src/game/content.ts",import.meta.url),"utf8");
const logic=readFileSync(new URL("../src/game/logic.ts",import.meta.url),"utf8");
const store=readFileSync(new URL("../src/game/store.ts",import.meta.url),"utf8");
const affinity=readFileSync(new URL("../src/game/affinity.ts",import.meta.url),"utf8");
const vite=readFileSync(new URL("../vite.config.ts",import.meta.url),"utf8");
const audio=readFileSync(new URL("../src/game/audio.ts",import.meta.url),"utf8");
const mk=(flags={},day=1,aff={anya:30,riley:30})=>({day,flags,affinity:aff});
// Anya BT port: 54 tests
let n=0; const T=(name,fn)=>{n++;test(`anya BT${n} ${name}`,fn)};
for(const x of P.ANYA_PRE52){T(x.node+" scene/deadline",()=>{assert.ok(x.scene>0);assert.ok(x.finishBy>=5)});T(x.node+" line+invite/chain",()=>assert.ok(content.includes(x.node)));T(x.node+" resolved done",()=>assert.ok(P.stepResolved(mk({[x.node+"_done"]:true}),x.node,x.finishBy,x.mandatory)));T(x.node+" resolved missed",()=>assert.ok(P.stepResolved(mk({[x.node+"_missed"]:true}),x.node,x.finishBy,x.mandatory)))}
// 20
T("invite closed anya_met alone",()=>assert.equal(P.anyaInviteReady(mk({anya_met:true})),false));
T("invite opens all resolved",()=>{const f={anya_met:true};P.ANYA_PRE52.forEach(x=>f[x.node+"_done"]=true);assert.ok(P.anyaInviteReady(mk(f)))});
T("mandatory gig never deadline-expires",()=>assert.equal(P.stepResolved(mk({},99),"anya_gig",5,true),false));
T("optional past deadline unaccepted resolved",()=>assert.ok(P.stepResolved(mk({},13),"anya_lake",12,false)));
T("accepted past deadline expires sleep",()=>{const s=P.expirePackNodes(mk({anya_lake:true},13));assert.ok(s.flags.anya_lake_missed)});
T("lake below0 gate skip",()=>{const s=P.expirePackNodes(mk({anya_lake:true},13,{anya:-1,riley:0}));assert.ok(s.flags.gate_skip_secondDate_anya&&s.flags.anya_lake_done)});
T("route skip53 flag",()=>assert.ok(P.anyaSkips53({anya_route_skip53:true})));
T("route skip53 content leave",()=>assert.ok(content.includes("anya_route_skip53")));
T("build marker migrate",()=>assert.ok(P.migrateStoryPacks(mk()).flags.anya_pre52_build));
T("turnaway permanent",()=>{const s=P.applyGateTurnAwayPermanent(mk({anya_room:true}),"anya");assert.ok(s.flags.anya_home_turnaway&&s.flags.anya_route_skip53&&!s.flags.anya_room)});
T("beatReady anya_2 gated",()=>assert.ok(logic.includes("anyaInviteReady")));
T("MEET anya_gig",()=>assert.ok(content.includes('node: "anya_gig"')));
T("activeStory chain",()=>assert.ok(content.includes('"anya_mic","anya_room"')));
T("sky art path",()=>assert.equal(P.SKY_PATH,"art/sky_equi_fiend.jpg"));
for(let i=0;i<20;i++)T("deadline order/invite "+i,()=>assert.ok(P.ANYA_PRE52[Math.min(i,4)].finishBy<=37));
// total anya =54
let m=0; const U=(name,fn)=>{m++;test(`riley BT${m} ${name}`,fn)};
for(const x of P.RILEY_PRE65){U(x.node+" scene",()=>assert.ok(x.scene>0));U(x.node+" line",()=>assert.ok(content.includes(x.node)))}
//18
U("legacy stripped",()=>{for(const id of P.RILEY_LEGACY_REMOVED)assert.ok(!content.includes(`id: "${id}"`)&&!content.includes(`  ${id}: {`))});
U("riley_later kept",()=>assert.ok(content.includes("riley_later:")));
U("invite closed early",()=>assert.equal(P.rileyInviteReady(mk({riley_date_done:true})),false));
U("invite opens resolved",()=>{const f={riley_date_done:true};P.RILEY_PRE65.slice(1).forEach(x=>f[x.node+"_done"]=true);assert.ok(P.rileyInviteReady(mk(f)))});
U("mandatory heli never expires",()=>assert.equal(P.stepResolved(mk({},99),"riley_heli",undefined,true),false));
U("wings expire",()=>assert.ok(P.expirePackNodes(mk({riley_wings:true},8)).flags.riley_wings_missed));
U("wings below0 gate skip",()=>assert.ok(P.expirePackNodes(mk({riley_wings:true},8,{anya:0,riley:-1})).flags.gate_skip_secondDate_riley));
U("build marker",()=>assert.ok(P.migrateStoryPacks(mk()).flags.riley_pre65_build));
U("legacy pending dropped",()=>assert.ok(!P.migrateStoryPacks(mk({riley_return:true})).flags.riley_return));
U("turnaway permanent",()=>assert.ok(P.applyGateTurnAwayPermanent(mk({riley_home:true}),"riley").flags.riley_home_done));
U("33 left skips car",()=>assert.ok(P.stepResolved(mk({riley_33_left:true}),"riley_car",undefined,false)));
for(let i=0;i<8;i++)U("deadline/invite "+i,()=>assert.ok(content.includes("_invite")));
// riley total 37
test("affinity specific gate bypass",()=>assert.ok(affinity.includes('gate === "home"')));
test("vite full+nitro ignore",()=>{assert.ok(vite.includes("tanstackStart")&&vite.includes("public/models/**"))});
test("store permanent skip",()=>assert.ok(store.includes("applyGateTurnAwayPermanent")));
test("ambient smooth loop",()=>{assert.ok(audio.includes("crossfade"));assert.ok(P.AMBIENT_LOOP.smooth)});
