// Ported pack BT tests: Anya 54 + Riley 37, adapted to live modules (no tautologies).
import { test } from "node:test"; import assert from "node:assert/strict"; import { register } from "node:module";
register("./ts-loader.mjs", import.meta.url);
const P=await import("../src/game/story-packs.ts"); const C=await import("../src/game/content.ts");
const L=await import("../src/game/logic.ts"); const A=await import("../src/game/affinity.ts"); const LOC=await import("../src/game/story-loc.gen.ts");
const mk=(flags={},day=1,aff={})=>{const s=C.freshSave();return{...s,started:true,day,flags,affinity:{...s.affinity,anya:30,riley:30,...aff}}};
const beat=id=>C.THREADS.flatMap(t=>t.beats).find(b=>b.id===id);
// ---- Anya 54 ----
const AN=[["anya_gig",4,5],["anya_lake",9,12],["anya_art",14,18],["anya_sound",20,25],["anya_mic",29,37]];
for(const [n,sc,by] of AN){
 test(`anya ${n} full loc script`,()=>{assert.ok(C.LINES[n].text.length>200);assert.equal(C.LINES[n].text,LOC.sceneLocParts(sc).pre)});
 test(`anya ${n} wheel scene`,()=>assert.equal(C.LINES[n].wheel.scene,sc));
 test(`anya ${n} deadline spec`,()=>assert.equal(P.ANYA_PRE52.find(x=>x.node===n).finishBy,by));
 test(`anya ${n} done resolves`,()=>assert.ok(P.stepResolved(mk({[n+"_done"]:true}),n)));
 test(`anya ${n} missed resolves`,()=>assert.ok(P.stepResolved(mk({[n+"_missed"]:true}),n)));
 test(`anya ${n} unresolved`,()=>assert.equal(P.stepResolved(mk({}),n),false));
 test(`anya ${n} choices stay/leave`,()=>assert.deepEqual(C.LINES[n].choices.map(c=>c.label),["Stay with it","Leave"]));
 test(`anya ${n} leave no skip53`,()=>assert.ok(!C.LINES[n].choices.flatMap(c=>c.effects??[]).some(e=>e.id==="anya_route_skip53")));
} // 40
test("anya loc count share",()=>assert.equal(Object.keys(LOC.LOC_STRINGS).filter(k=>/^LOC_S0(04|09|14|20|29|52|54)_/.test(k)).length,161));
test("anya invite lake loc label",()=>assert.equal(beat("anya_lake_invite").incoming,LOC.loc("LOC_S009_ANYA_INVITE_01")));
test("anya invite art loc label",()=>assert.equal(beat("anya_art_invite").incoming,LOC.loc("LOC_S014_ANYA_INVITE_01")));
test("anya turnaway loc",()=>assert.match(LOC.turnawayText("anya"),/./)); 
test("anya room full loc",()=>assert.equal(C.LINES.anya_room.text,LOC.sceneLocParts(52).pre));
test("anya Make it pay no skip53",()=>assert.ok(!C.LINES.anya_room.choices.find(c=>c.label==="Make it pay").effects.some(e=>e.id==="anya_route_skip53")));
test("anya expiry lake tally (generous finish-by +21)",()=>{const s=P.expirePackNodes(mk({anya_lake:true},34),34);assert.equal(s.tally.noShows,1);assert.equal(s.affinity.anya,15)});
test("anya expiry mic tally (generous finish-by +21)",()=>{const s=P.expirePackNodes(mk({anya_mic:true},59),59);assert.equal(s.tally.noShows,1)});
test("anya burnout tally",()=>{const s=L.burnout(mk({anya_lake:true},13));assert.ok(s.tally.noShows>=1);assert.equal(s.affinity.anya,15)});
test("anya gate skip no missed",()=>{const s=P.expirePackNodes(mk({anya_lake:true},34,{anya:-1}),34);assert.ok(!s.flags.anya_lake_missed&&s.flags.gate_skip_secondDate_anya)});
test("anya mandatory gig no expiry",()=>assert.ok(P.expirePackNodes(mk({anya_gig:true},99),99).flags.anya_gig));
test("anya home gate 20",()=>assert.equal(P.ANYA_HOME_GATE,20));
test("anya invite ready all resolved",()=>assert.ok(P.anyaInviteReady(mk({anya_met:true,anya_gig_done:true,anya_lake_missed:true,anya_art_done:true,anya_sound_missed:true,anya_mic_done:true}))));
test("anya skip53 flag only in act2",async()=>{const fs=await import("node:fs");assert.ok(!fs.readFileSync(new URL("../src/game/story-packs.ts",import.meta.url),"utf8").includes("anya_route_skip53"))}); // 54
// ---- Riley 37 ----
const RN=[["riley_wings",6,7],["riley_rooftop",11,13],["riley_wrigley",16,19],["riley_vip",23,27]];
for(const [n,sc,by] of RN){
 test(`riley ${n} full loc`,()=>assert.equal(C.LINES[n].text,LOC.sceneLocParts(sc).pre));
 test(`riley ${n} wheel`,()=>assert.equal(C.LINES[n].wheel.scene,sc));
 test(`riley ${n} deadline`,()=>assert.equal(P.RILEY_PRE65.find(x=>x.node===n).finishBy,by));
 test(`riley ${n} invite loc`,()=>assert.match(beat(n+"_invite").incoming,/./));
 test(`riley ${n} invite accept loc label`,()=>assert.ok(beat(n+"_invite").choices[0].label.length>2));
 test(`riley ${n} decline missed`,()=>assert.ok(beat(n+"_invite").choices[1].effects.some(e=>e.id===n+"_missed")));
} // 24
for(const [n,sc] of [["riley_helipad",31],["riley_heli",32],["riley_landing",33],["riley_car",34]]){
 test(`riley ${n} full loc mandatory chain`,()=>{assert.equal(C.LINES[n].text,LOC.sceneLocParts(sc).pre);assert.equal(C.LINES[n].wheel.scene,sc)});
} // 28
test("riley helipad invite no decline",()=>assert.equal(beat("riley_helipad_invite").choices.length,1));
test("riley home invite no decline",()=>assert.equal(beat("riley_home_invite").choices.length,1));
test("riley helipad invite loc",()=>assert.equal(beat("riley_helipad_invite").incoming,LOC.loc("LOC_RILEY_PRE65_RILEY_HELIPAD_INVITE_MSG")));
test("riley home invite loc",()=>assert.equal(beat("riley_home_invite").incoming,LOC.loc("LOC_RILEY_PRE65_HOME_INVITE_01")));
test("riley turnaway loc",()=>assert.match(LOC.turnawayText("riley"),/./));
test("riley mandatory never expire",()=>{const s=P.expirePackNodes(mk({riley_helipad:true,riley_heli:true,riley_landing:true},99),99);assert.ok(s.flags.riley_helipad&&s.flags.riley_heli&&s.flags.riley_landing)});
test("riley legacy removed list",()=>assert.deepEqual([...P.RILEY_LEGACY_REMOVED],["riley_2_true","riley_2_bit","riley_2_bail","riley_return"]));
test("riley home gate 20",()=>assert.equal(P.RILEY_HOME_GATE,20));
test("loc total 647 (622 + 25 pre-321 v4.3.3 later-gate keys, data-only)",()=>assert.equal(LOC.LOC_COUNT,647)); // 37
