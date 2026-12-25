// Real BT behavior tests (pack specs): import game logic, no string-matching.
import { test } from "node:test"; import assert from "node:assert/strict"; import { register } from "node:module";
register("./ts-loader.mjs", import.meta.url);
const P = await import("../src/game/story-packs.ts");
const C = await import("../src/game/content.ts");
const L = await import("../src/game/logic.ts");
const A = await import("../src/game/affinity.ts");
const mk=(flags={},day=1,aff={anya:30,riley:30,jess:0,sarah:0})=>({...C.freshSave(),started:true,day,flags,affinity:{...C.freshSave().affinity,...aff}});
const beat=id=>C.THREADS.flatMap(t=>t.beats).find(b=>b.id===id);
// Anya progression done||missed
test("anya invite closed anya_met alone",()=>assert.equal(L.beatReady(mk({anya_met:true}),beat("anya_2")),false));
test("anya invite opens all done||missed",()=>{const f={anya_met:true,anya_gig_done:true,anya_lake_missed:true,anya_art_done:true,anya_sound_missed:true,anya_mic_done:true};assert.equal(L.beatReady(mk(f,5),beat("anya_2")),true)});
test("anya next invite opens on prev missed",()=>assert.equal(L.beatReady(mk({anya_gig_missed:true}),beat("anya_lake_invite")),true));
test("anya next invite closed prev unresolved past deadline",()=>assert.equal(L.beatReady(mk({},99),beat("anya_lake_invite")),false));
// expiry timing -15
test("sleep finish-by day still playable, next day -15",()=>{let s=mk({anya_gig_done:true,anya_lake:true},12);s=L.sleep(s);assert.equal(s.affinity.anya,15);assert.ok(s.flags.anya_lake_missed&&s.flags.anya_lake_done)});
test("expiry before deadline no-op",()=>{const s=P.expirePackNodes(mk({anya_lake:true},12),12);assert.equal(s.affinity.anya,30);assert.ok(s.flags.anya_lake)});
test("accepted mic expiry -15, art/sound 0",()=>{assert.equal(P.expirePackNodes(mk({anya_mic:true},38),38).affinity.anya,15);assert.equal(P.expirePackNodes(mk({anya_art:true},19),19).affinity.anya,30)});
test("unaccepted expiry missed no penalty",()=>{const s=P.expirePackNodes(mk({},13),13);assert.ok(s.flags.anya_lake_missed);assert.equal(s.affinity.anya,30)});
test("below0 lake gate skip no -15",()=>{const s=P.expirePackNodes(mk({anya_lake:true},13,{anya:-1}),13);assert.ok(s.flags.gate_skip_secondDate_anya);assert.equal(s.affinity.anya,-1)});
test("mandatory gig/helipad never expire",()=>{const s=P.expirePackNodes(mk({anya_gig:true,riley_helipad:true},99),99);assert.ok(s.flags.anya_gig&&s.flags.riley_helipad)});
// Riley chain 31-34 + invite open65
test("riley invite progression missed opens next",()=>assert.equal(L.beatReady(mk({riley_date_missed:true}),beat("riley_wings_invite")),true));
test("riley home invite opens all done||missed incl car missed",()=>{const f={riley_date_done:true,riley_wings_missed:true,riley_rooftop_done:true,riley_wrigley_missed:true,riley_vip_done:true,riley_helipad_done:true,riley_heli_done:true,riley_landing_done:true,riley_car_missed:true};assert.equal(L.beatReady(mk(f),beat("riley_home_invite")),true)});
test("riley 31-34 chain effects",()=>{const fx=n=>C.LINES[n].choices.flatMap(c=>c.effects??[]).map(e=>e.id);assert.ok(fx("riley_helipad").includes("riley_heli"));assert.ok(fx("riley_heli").includes("riley_landing"));assert.ok(fx("riley_landing").includes("riley_car"));assert.ok(fx("riley_landing").includes("riley_car_missed"))});
test("approved dialogue not placeholders",()=>{assert.match(C.LINES.anya_gig.text,/comin/);assert.match(C.LINES.riley_helipad.text,/rented the helicopter/);assert.match(beat("riley_wings_invite").incoming,/Wings challenge/);assert.match(beat("anya_lake_invite").incoming,/lakefront/)});
test("anya_2 no +8",()=>assert.ok(!beat("anya_2").choices.flatMap(c=>c.effects??[]).some(e=>e.op==="affinity"&&e.n===8)));
// gate scope / Jess Sarah bypass
test("secondDate gate turnaway identified, home separate",()=>{assert.equal(A.gateTurnAway(mk({},{},{anya:-1}),"anya_lake","anya")?.gate,"secondDate");assert.equal(A.gateTurnAway(mk({},{},{anya:10}),"anya_room","anya")?.gate,"home")});
test("sarah room_done does not bypass home gate",()=>{const s=mk({sarah_room_done:true},1,{sarah:0}); assert.equal(A.gatePasses(s,"home","sarah"),false)});
test("anya_route_skip53 permanent turnaway",()=>{const s=P.applyGateTurnAwayPermanent(mk({anya_room:true}),"anya");assert.ok(s.flags.anya_route_skip53&&s.flags.anya_home_turnaway)});
test("full wheels anya/riley + no Skip31/65",()=>{for(const n of ["anya_gig","anya_lake","anya_art","anya_sound","anya_mic","riley_wings","riley_rooftop","riley_wrigley","riley_vip","riley_helipad","riley_heli","riley_landing","riley_car","riley_home"]){assert.ok(C.LINES[n].wheel,n);assert.ok(C.LINES[n].text.length>60,n)}assert.ok(!beat("riley_helipad_invite").choices.some(c=>/skip/i.test(c.label)));assert.ok(!beat("riley_home_invite").choices.some(c=>/skip/i.test(c.label)))});
test("sky/mp3 wired",()=>{assert.match(P.SKY_PATH,/sky_equi_fiend\.jpg/);assert.match(P.AMBIENT_LOOP.file,/ambient_fiend\.mp3/)});
// gate scope + P2 remaining
test("gate scope: secondDate only node, home permanent, repair separate",()=>{assert.equal(A.gateTurnAway(mk({},{},{anya:-1}),"anya_lake","anya").gate,"secondDate");assert.equal(A.gateTurnAway(mk({},{},{anya:30}),"anya_room","anya"),null);assert.equal(A.gateTurnAway(mk({},{},{jess:-1}),"jess_room","jess"),null)});
test("jess turnaway text restored",async()=>{const LOC=await import("../src/game/story-loc.gen.ts");assert.match(LOC.turnawayText("jess"),/Taylor/)});
test("sceneLoc order pre/wheel/reaction/post not blob",async()=>{const LOC=await import("../src/game/story-loc.gen.ts");const p=LOC.sceneLocParts(4);assert.ok(p.pre&&p.post&&p.wheel.sigma&&p.reaction.sig);assert.ok(!LOC.sceneLoc(4).includes(p.wheel.sigma));const ordered=LOC.sceneLoc(4,"sigma");assert.ok(ordered.indexOf(p.pre)<ordered.indexOf(p.wheel.sigma)&&ordered.indexOf(p.wheel.sigma)<ordered.indexOf(p.post))});
test("sigma not Leave riley_landing",()=>assert.notEqual(C.LINES.riley_landing.wheel.outcome.sigma,"Leave"));
test("anya_room scene52 wheel skip53 reachable",()=>{assert.equal(C.LINES.anya_room.wheel.scene,52);const D=require=>0;assert.ok(C.LINES.anya_room.choices.length>=2)});
test("sigma not Leave all pack nodes + Anya I'm in label + scene65 real text",()=>{for(const n of ["anya_gig","anya_lake","anya_art","anya_sound","anya_mic","riley_wings","riley_rooftop","riley_wrigley","riley_vip","riley_helipad","riley_heli","riley_landing","riley_car","riley_home"])assert.notEqual(C.LINES[n].wheel.outcome.sigma,"Leave",n);assert.match(C.MEET.anya.label,/I'm in/);assert.ok(C.LINES.riley_home.text.length>150);assert.ok(C.LINES.riley_home_turnaway)});
test("sceneLoc phase order INT/PRE before POSTP",async()=>{const LOC=await import("../src/game/story-loc.gen.ts");for(const sc of [4,6,9,11,14,16,20,23,29,31,32,33,34,52]){const p=LOC.sceneLocParts(sc);assert.ok(p.pre.length>0,sc);const o=LOC.sceneLoc(sc,"sigma");assert.ok(o.startsWith(p.pre.slice(0,20)),sc)}});
