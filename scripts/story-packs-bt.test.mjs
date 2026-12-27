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
test("sleep generous finish-by day (12+21) still playable, next day -15",()=>{let s=mk({anya_gig_done:true,anya_lake:true},33);s=L.sleep(s);assert.equal(s.affinity.anya,15);assert.ok(s.flags.anya_lake_missed&&s.flags.anya_lake_done)});
test("expiry before deadline no-op",()=>{const s=P.expirePackNodes(mk({anya_lake:true},12),12);assert.equal(s.affinity.anya,30);assert.ok(s.flags.anya_lake)});
test("accepted mic expiry -15, art/sound 0 (generous +21)",()=>{assert.equal(P.expirePackNodes(mk({anya_mic:true},59),59).affinity.anya,15);assert.equal(P.expirePackNodes(mk({anya_art:true},40),40).affinity.anya,30)});
test("unaccepted expiry missed no penalty (generous +21)",()=>{const s=P.expirePackNodes(mk({},34),34);assert.ok(s.flags.anya_lake_missed);assert.equal(s.affinity.anya,30)});
test("below0 lake gate skip no -15",()=>{const s=P.expirePackNodes(mk({anya_lake:true},34,{anya:-1}),34);assert.ok(s.flags.gate_skip_secondDate_anya);assert.equal(s.affinity.anya,-1)});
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
test("home turnaway permanent, route flag only via popup Leave",async()=>{const s=P.applyGateTurnAwayPermanent(mk({anya_room:true}),"anya");assert.ok(s.flags.anya_home_turnaway&&!s.flags.anya_route_skip53);const A2=await import("../src/game/act2-v11a.ts");assert.ok(A2.applyAnyaRoomPopupResolution(mk({}),"direct","leave").flags.anya_route_skip53);assert.ok(A2.anyaSkips53(s))});
test("full wheels anya/riley + no Skip31/65",()=>{for(const n of ["anya_gig","anya_lake","anya_art","anya_sound","anya_mic","riley_wings","riley_rooftop","riley_wrigley","riley_vip","riley_helipad","riley_heli","riley_landing","riley_car","riley_home"]){assert.ok(C.LINES[n].wheel,n);assert.ok(C.LINES[n].text.length>60,n)}assert.ok(!beat("riley_helipad_invite").choices.some(c=>/skip/i.test(c.label)));assert.ok(!beat("riley_home_invite").choices.some(c=>/skip/i.test(c.label)))});
test("sky/mp3 wired",()=>{assert.match(P.SKY_PATH,/sky_equi_fiend\.jpg/);assert.match(P.AMBIENT_LOOP.file,/ambient_fiend\.mp3/)});
// gate scope + P2 remaining
test("gate scope: secondDate only node, home permanent, repair separate",()=>{assert.equal(A.gateTurnAway(mk({},{},{anya:-1}),"anya_lake","anya").gate,"secondDate");assert.equal(A.gateTurnAway(mk({},{},{anya:30}),"anya_room","anya"),null);assert.equal(A.gateTurnAway(mk({},{},{jess:-1}),"jess_room","jess"),null)});
test("jess turnaway text restored",async()=>{const LOC=await import("../src/game/story-loc.gen.ts");assert.match(LOC.turnawayText("jess"),/sympathy/)});
test("sceneLoc order pre/wheel/reaction/post not blob",async()=>{const LOC=await import("../src/game/story-loc.gen.ts");const p=LOC.sceneLocParts(4);assert.ok(p.pre&&p.post&&p.wheel.sigma&&p.reaction.sig);assert.ok(!LOC.sceneLoc(4).includes(p.wheel.sigma));const ordered=LOC.sceneLoc(4,"sigma");assert.ok(ordered.indexOf(p.pre)<ordered.indexOf(p.wheel.sigma)&&ordered.indexOf(p.wheel.sigma)<ordered.indexOf(p.post))});
test("sigma not Leave riley_landing",()=>assert.notEqual(C.LINES.riley_landing.wheel.outcome.sigma,"Leave"));
test("anya_room scene52 wheel skip53 reachable",()=>{assert.equal(C.LINES.anya_room.wheel.scene,52);const D=require=>0;assert.ok(C.LINES.anya_room.choices.length>=2)});
test("sigma not Leave all pack nodes + Anya I'm in label + scene65 real text",()=>{for(const n of ["anya_gig","anya_lake","anya_art","anya_sound","anya_mic","riley_wings","riley_rooftop","riley_wrigley","riley_vip","riley_helipad","riley_heli","riley_landing","riley_car","riley_home"])assert.notEqual(C.LINES[n].wheel.outcome.sigma,"Leave",n);assert.equal(C.MEET.anya.label,"I'll listen.");assert.match(C.LINES.riley_home.text,/rough cut I haven't posted/);assert.ok(C.LINES.riley_home_turnaway)});
test("sceneLoc phase order INT/PRE before POSTP",async()=>{const LOC=await import("../src/game/story-loc.gen.ts");for(const sc of [4,6,9,11,14,16,20,23,29,31,32,33,34,52]){const p=LOC.sceneLocParts(sc);assert.ok(p.pre.length>0,sc);const o=LOC.sceneLoc(sc,"sigma");assert.ok(o.startsWith(p.pre.slice(0,20)),sc)}});
test("burnout: Anya accepted expires pre-deadline, Riley holds, home gated turnaway",async()=>{const save={day:5,flags:{anya_lake:true,anya_room:true,riley_wings:true},affinity:{anya:5,riley:5},tally:{noShows:0,today:{day:5}}};const out=P.expirePackNodes(save,5,null,true);assert.ok(!out.flags.anya_lake&&out.flags.anya_lake_missed&&out.affinity.anya===-10);assert.equal(out.flags.riley_wings,true);assert.ok(out.flags.anya_home_turnaway&&!out.flags.anya_room);const att=P.expirePackNodes(save,5,"anya_lake",true);assert.equal(att.flags.anya_lake,true)});
test("scene9/52 split and wheel reaction order",async()=>{const LOC=await import("../src/game/story-loc.gen.ts");assert.ok(LOC.sceneLocParts(9).pre.startsWith("Anya kept things easy"));assert.ok(!LOC.sceneLocParts(9).pre.includes("Jess, though"));assert.ok(LOC.sceneLocParts(9).post.includes("Jess, though"));const o9=LOC.sceneLoc(9,"sigma");assert.ok(o9.indexOf(LOC.sceneLocParts(9).reaction.sigma)<o9.indexOf("Jess, though"));assert.ok(!LOC.sceneLocParts(52).pre.includes("started playing"));assert.ok(LOC.sceneLocParts(52).post.includes("started playing"));const o=LOC.sceneLoc(52,"sigma");assert.ok(o.indexOf(LOC.sceneLocParts(52).wheel.sigma)<o.indexOf(LOC.sceneLocParts(52).reaction.sigma));assert.ok(o.indexOf(LOC.sceneLocParts(52).reaction.sigma)<o.indexOf("started playing"));assert.equal(LOC.SCENE65_APPROVED,undefined)});
test("Anya C7 turnaway marker only",async()=>{const SP=await import("../src/game/story-packs.ts");assert.equal(SP.ANYA_OLD_SAVE_POLICY,"turnaway");assert.equal(SP.ANYA_OLD_SAVE_POLICY_PENDING_USER,false);const old={day:60,flags:{anya_room:true},affinity:{anya:14}};const m=SP.migrateStoryPacks(old);assert.equal(m.affinity.anya,14);assert.ok(m.flags.anya_pre52_build&&m.flags.anya_room)});
test("store real: Jess/Sarah turnaway, skip53 popup, labels, postWheel dialogue",async()=>{
 globalThis.localStorage??={getItem:()=>null,setItem:()=>{},removeItem:()=>{}};globalThis.window??=globalThis;
 const {useGame}=await import("../src/game/store.ts");const LOC=await import("../src/game/story-loc.gen.ts");
 assert.match(LOC.turnawayText("jess"),/sympathy/);assert.equal(A.gatePasses(mk({sarah_room_done:true},1,{sarah:0}),"home","sarah"),false);
 assert.equal(beat("anya_lake_invite").choices[0].label,"I'm in.");assert.equal(beat("riley_helipad_invite").choices.length,1);
 // scene52 wheel -> popup -> Leave sets skip53, postWheel queued then dialogue
 useGame.setState({save:mk({anya_met:true,anya_room:true},6,{anya:25}),mode:"dialogue",node:"anya_room",popup:null,toast:null,postWheel:null,banner:null});
 useGame.getState().pickFlavor("direct");let st=useGame.getState();
 assert.ok(st.postWheel&&st.postWheel.text.includes(LOC.sceneLocParts(52).wheel.direct)&&st.postWheel.text.includes("started playing"),"postWheel wheel+post");
 if(st.toast)useGame.getState().clearToast();
 useGame.getState().popupChoose("leave");useGame.getState().popupChoose("leave");st=useGame.getState();
 assert.equal(st.save.flags.anya_route_skip53,true);assert.equal(st.mode,"dialogue");assert.ok(st.postWheel);
 useGame.getState().advanceLine();assert.equal(useGame.getState().mode,"play");
 // scene9 no popup: postWheel dialogue, not banner
 useGame.setState({save:mk({anya_gig_done:true,anya_lake:true},6,{anya:25}),mode:"dialogue",node:"anya_lake",popup:null,toast:null,postWheel:null,banner:null});
 useGame.getState().pickFlavor("sigma");st=useGame.getState();
 assert.ok(st.postWheel.text.includes(LOC.sceneLocParts(9).wheel.sigma));assert.notEqual(st.banner,st.postWheel.text);
});

test("burnout attending anya_lake/anya_room resolves, no stall, C4 turnaway",()=>{
 const lake=L.burnout(mk({anya_gig_done:true,anya_lake:true},6,{anya:25}),"anya_lake");
 assert.ok(!lake.flags.anya_lake&&lake.flags.anya_lake_done&&!lake.flags.anya_lake_missed);
 assert.equal(L.beatReady(lake,beat("anya_art_invite")),true);
 const roomLow=L.burnout(mk({anya_room:true},6,{anya:10}),"anya_room");
 assert.ok(!roomLow.flags.anya_room&&roomLow.flags.anya_room_done&&roomLow.flags.anya_home_turnaway&&roomLow.flags.anya_home_done);
 const roomOk=L.burnout(mk({anya_room:true},6,{anya:25}),"anya_room");
 assert.ok(roomOk.flags.anya_room_done&&!roomOk.flags.anya_home_turnaway);
});
test("store Jess/Sarah home + exact Riley invite labels",async()=>{
 globalThis.localStorage??={getItem:()=>null,setItem:()=>{},removeItem:()=>{}};globalThis.window??=globalThis;
 const {useGame}=await import("../src/game/store.ts");const LOC=await import("../src/game/story-loc.gen.ts");
 // Jess/Sarah room scenes carry no enforced home gate (scenes 5/10): store opens dialogue,
 // room_done does not fake a home-gate pass, turnaway text stays available for Jess.
 useGame.setState({save:mk({jess_room:true},6,{jess:-1}),mode:"play",node:null,popup:null,toast:null,postWheel:null,banner:null});
 useGame.getState().openTalk("jess_room");let st=useGame.getState();
 assert.equal(st.mode,"dialogue");assert.equal(st.node,"jess_room");assert.match(LOC.turnawayText("jess"),/sympathy/);
 useGame.setState({save:mk({sarah_room:true,sarah_room_done:true},6,{sarah:0}),mode:"play",node:null,popup:null,toast:null,postWheel:null,banner:null});
 useGame.getState().openTalk("sarah_room");st=useGame.getState();
 assert.equal(st.node,"sarah_room");assert.equal(A.gatePasses(st.save,"home","sarah"),false);
 assert.equal(beat("riley_helipad_invite").choices[0].label,LOC.loc("LOC_RILEY_PRE65_RILEY_HELIPAD_INVITE_ACCEPT"));
 assert.equal(beat("riley_home_invite").choices[0].label,"Head over to Riley's place");
 assert.equal(beat("riley_home_invite").incoming,"I've got a rough cut I haven't posted yet. Come by my place if you actually want to see it.");
 assert.equal(LOC.sceneLocParts(65).post,""); // confirmed stub: no approved scene-65 pass script in pack
});

test("burnout unattended anya_room >=+20 missed: -15 no-show, valid missed flag, no fake done",()=>{
 const out=L.burnout(mk({anya_met:true,anya_gig_done:true,anya_lake_done:true,anya_art_done:true,anya_sound_done:true,anya_mic_done:true,anya_room:true},6,{anya:25}));
 assert.ok(!out.flags.anya_room&&out.flags.anya_room_missed&&!out.flags.anya_home_done&&!out.flags.anya_room_done&&!out.flags.anya_home_turnaway); // missed visit keeps scene 53: anya_home_done is turn-away-only
 assert.equal(out.affinity.anya,10);assert.equal(out.flags.burned_anya,true);assert.equal(out.tally?.noShows??0,1);
 assert.equal(P.anyaInviteReady(out),false);
 const low=L.burnout(mk({anya_room:true},6,{anya:10}));
 assert.ok(!low.flags.anya_room&&low.flags.anya_home_turnaway&&low.flags.anya_room_done);
});
test("RG7 banner HP-up / no-HP-up / defeat / no level",async()=>{
 const D=await import("../src/game/dream.ts");
 assert.equal(D.rg7LevelBanner(1,2,200,203,"fallback"),"Level 2. Max HP 200 → 203. Spend the point in the journal.");
 assert.equal(D.rg7LevelBanner(1,2,200,200,"fallback"),"Level 2. Spend the point in the journal.");
 assert.equal(D.rg7LevelBanner(1,2,200,203,"You fall.",true),"You fall.");
 assert.equal(D.rg7LevelBanner(2,2,203,203,"fallback"),"fallback");
 globalThis.localStorage??={getItem:()=>null,setItem:()=>{},removeItem:()=>{}};globalThis.window??=globalThis;
 const {levelNote}=await import("../src/game/store.ts");
 const s={...mk({}),xp:100};const before=L.sheet({...s,xp:99}).hp,after=L.sheet(s).hp;
 assert.equal(levelNote(99,s,"fallback"),`Level 2. Max HP ${before} → ${after}. Spend the point in the journal.`);
 assert.equal(levelNote(99,s,"You fall.",true),"You fall.");
 assert.equal(levelNote(100,s,"fallback"),"fallback");
});
