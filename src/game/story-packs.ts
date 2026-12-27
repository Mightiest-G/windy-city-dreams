// Story packs anya_pre52_v3_3 + riley_pre65_v3 + diner_mall_v3 (docs/story-packs/).
// Decisions settled Dec 19 2026: old-save turnaway global, deadlines as below.
// Gabriel 2026-12-26: generous finish-by — every non-mandatory deadline gets
// FINISH_BY_GRACE_DAYS extra days before expiry/step-resolved applies. The
// pack finishBy values below stay as authored; effectiveFinishBy() is the
// deadline the game actually enforces.
export const FINISH_BY_GRACE_DAYS = 21;
export const effectiveFinishBy = (finishBy?: number) =>
  finishBy == null ? undefined : finishBy + FINISH_BY_GRACE_DAYS;
export const ANYA_PRE52 = [
  { node: "anya_gig", scene: 4, finishBy: 5, mandatory: true },
  { node: "anya_lake", scene: 9, finishBy: 12, mandatory: false, gate: 0 },
  { node: "anya_art", scene: 14, finishBy: 18, mandatory: false },
  { node: "anya_sound", scene: 20, finishBy: 25, mandatory: false },
  { node: "anya_mic", scene: 29, finishBy: 37, mandatory: false },
] as const;
export const ANYA_HOME_SCENE = 52, ANYA_HOME_GATE = 20;
export const ANYA_OLD_SAVE_POLICY = "turnaway" as const; export const ANYA_OLD_SAVE_POLICY_PENDING_USER=false;
export const RILEY_PRE65 = [
  { node: "riley_date", scene: 2, mandatory: true },
  { node: "riley_wings", scene: 6, finishBy: 7, mandatory: false, gate: 0 },
  { node: "riley_rooftop", scene: 11, finishBy: 13, mandatory: false },
  { node: "riley_wrigley", scene: 16, finishBy: 19, mandatory: false },
  { node: "riley_vip", scene: 23, finishBy: 27, mandatory: false },
  { node: "riley_helipad", scene: 31, mandatory: true },
  { node: "riley_heli", scene: 32, mandatory: true },
  { node: "riley_landing", scene: 33, mandatory: true },
  { node: "riley_car", scene: 34, mandatory: false },
] as const;
export const RILEY_HOME_SCENE = 65, RILEY_HOME_GATE = 20;
export const RILEY_OLD_SAVE_POLICY = "turnaway" as const;

// Batch2 tasks 71-78 (six_women_pregate_audit_v1 + muse_story_pack_v1_1 packs 01/04).
// Canon script+wheel in packs: Jess 5, Sarah 10, Olivia 30, Amber 12/17/28/50/57.
// BLOCKED-STUB: Sarah 22/27/64, Lily 8/13/18/19/26 + 66 wheel lines, Jess 15/21/25/36/60,
// Olivia 67 have NO canon prose/wheel lines in the packs (audit metadata + dialogue.gen
// scores only) — nodes carry the canon scene title as stub text, real wheel scoring,
// pop-ups, gates and flags; no prose invented. Finish-by days are PENDING USER for all
// five women (Amber proposal in pack 04), so no expiry is wired; second-date gates
// (>=0 at 8/12/15/22) enforce at openTalk via gateTurnAway ("Second date skipped.").
export type StagedScene={node:string;scene:number;who:string;mandatory:boolean;gate?:number;canon:boolean};
export const AMBER_PRE83:StagedScene[]=[
 {node:"amber_dinner",scene:12,who:"amber",mandatory:false,gate:0,canon:true},
 {node:"amber_testing",scene:17,who:"amber",mandatory:false,canon:true},
 {node:"amber_pressure",scene:28,who:"amber",mandatory:false,canon:true},
 {node:"amber_lookbook",scene:50,who:"amber",mandatory:false,canon:true},
 {node:"amber_failed",scene:57,who:"amber",mandatory:false,canon:true}];
export const SARAH_PRE93:StagedScene[]=[
 {node:"sarah_protest",scene:22,who:"sarah",mandatory:false,gate:0,canon:true},
 {node:"sarah_reform",scene:27,who:"sarah",mandatory:false,canon:true},
 {node:"sarah_flyers",scene:64,who:"sarah",mandatory:false,canon:true}];
export const LILY_PRE134:StagedScene[]=[
 {node:"lily_romcom",scene:8,who:"lily",mandatory:false,gate:0,canon:true},
 {node:"lily_visit",scene:13,who:"lily",mandatory:false,canon:true},
 {node:"lily_lockout",scene:18,who:"lily",mandatory:false,canon:true},
 {node:"lily_inside",scene:19,who:"lily",mandatory:false,canon:true},
 {node:"lily_sink",scene:26,who:"lily",mandatory:false,canon:true},
 {node:"lily_bench",scene:66,who:"lily",mandatory:false,canon:true}];
export const JESS_PRE166:StagedScene[]=[
 {node:"jess_5k",scene:15,who:"jess",mandatory:false,gate:0,canon:true},
 {node:"jess_hills",scene:21,who:"jess",mandatory:false,canon:true},
 {node:"jess_bootcamp",scene:25,who:"jess",mandatory:false,canon:true},
 {node:"jess_hill",scene:36,who:"jess",mandatory:false,canon:true},
 {node:"jess_door",scene:60,who:"jess",mandatory:false,canon:true}];
export const OLIVIA_STAGED:StagedScene[]=[
 {node:"olivia_call",scene:30,who:"olivia",mandatory:true,canon:true},
 {node:"olivia_criticism",scene:67,who:"olivia",mandatory:false,canon:true}];
export const STAGED_PRE_GATE:StagedScene[]=[...AMBER_PRE83,...SARAH_PRE93,...LILY_PRE134,...JESS_PRE166,...OLIVIA_STAGED];
export const BLOCKED_STUB_SCENES=STAGED_PRE_GATE.filter(x=>!x.canon).map(x=>x.scene);
export const AMBER_HOME_SCENE=83,SARAH_HOME_SCENE=93,LILY_HOME_SCENE=134,JESS_HOME_SCENE=166;
export const stagedResolved=(s:PackSave,node:string)=>stepResolved(s,node);
export const RILEY_LEGACY_REMOVED = ["riley_2_true", "riley_2_bit", "riley_2_bail", "riley_return"] as const; // riley_later kept
type Flags = Record<string, unknown>;
const resolved = (f: Flags, n: string) => !!(f[n + "_done"] || f[n + "_missed"]);
export let anyaHomeMode="gated", rileyHomeMode="gated", anyaOldSavePolicy="turnaway", rileyOldSavePolicy="turnaway";
export const setAnyaHomeModeForTests=(m:any)=>{anyaHomeMode=m??"gated"}; export const setRileyHomeModeForTests=(m:any)=>{rileyHomeMode=m??"gated"};
export const setAnyaOldSavePolicyForTests=(m:any)=>{anyaOldSavePolicy=m??"turnaway"}; export const setRileyOldSavePolicyForTests=(m:any)=>{rileyOldSavePolicy=m??"turnaway"};
export function anyaStepResolved(s:any,node?:any){const f=s.flags??s; const n=typeof node==="string"?node:ANYA_PRE52[node??0]?.node; if(!n)return false; if(f[n+"_done"]||f[n+"_missed"])return true; if(n==="anya_lake"&&f.gate_skip_secondDate_anya)return true; const x=ANYA_PRE52.find(y=>y.node===n); return !!(x&&!x.mandatory&&typeof s.day==="number"&&s.day>effectiveFinishBy(x.finishBy)!)}
export const anyaInviteOpen = (f: Flags) => ANYA_PRE52.every((s) => resolved(f, s.node));
export const rileyInviteOpen = (f: Flags) => RILEY_PRE65.every((s) => resolved(f, s.node));
export const gateTurnAway = (affinity: number, gate: number) => affinity < gate; // old saves not grandfathered
export const expiredOnSleep = (day: number, finishBy?: number, mandatory?: boolean) =>
  !mandatory && finishBy != null && day > effectiveFinishBy(finishBy)!;
// Diner-mall v3: parks OFF, WCD-2780 held, GLBs on R2 nested models/{diner,storefronts,parks}/
// Bug458: single source of truth in storefront-assets.ts; re-exported here
// so pack callers keep one import. PARKS_SAMPLE_ON stays false and the
// WCD-2780 slot stays unplaced (url/sha256 null) until Gabriel releases it.
export { PARKS_SAMPLE_ON, HOTDOG_2780_SLOT } from "./storefront-assets";
export const DINER_MALL = {
  diner: { id: "WCD-2774", block: [-1, -1], front: [-43.56, -55.44], yaw: Math.PI, hood: "north-7" },
  mall: { id: "WCD-2776", block: [3, 3], front: [130.68, 118.8], yaw: Math.PI },
  sixCorners: { id: "WCD-2777", at: [-118.5, -297] },
  catalogue: { diner: 19, storefronts: 39, parks: 25 }, // 83 GLBs, R2 verified
} as const;
// Sky/WAV gap: sky_equi_fiend.jpg + fiend WAVs exist nowhere; placeholder generated
// needs wiring once exact code references are confirmed (no repo code requests them).
export const SKY_PLACEHOLDER = "https://pub-a669fd60237044f5adcf7d75c30f8eb2.r2.dev/art/sky_equi_fiend.jpg"; // seamless equirect, seam-blended edges
export const SKY_PATH = SKY_PLACEHOLDER;

export const ANYA_PRE52_BUILD_FLAG="anya_pre52_build", RILEY_PRE65_BUILD_FLAG="riley_pre65_build";
export type PackSave={day:number;flags:Record<string,any>;affinity:Record<string,number>;tally?:any};
export function stepResolved(save:PackSave,node:string,finishBy?:number,mandatory?:boolean){
 const f=save.flags; if(f[node+"_done"]||f[node+"_missed"])return true;
 if(node==="anya_lake"&&f.gate_skip_secondDate_anya)return true;
 if(node==="riley_car"&&f.riley_33_left)return true;
 if(!mandatory&&finishBy!=null&&save.day>effectiveFinishBy(finishBy)!)return true;
 return false;
}
export const anyaPre52Resolved=(s:PackSave)=>ANYA_PRE52.every(x=>stepResolved(s,x.node,x.finishBy,x.mandatory));
export const rileyPre65Resolved=(s:PackSave)=>!!s.flags.riley_date_done&&RILEY_PRE65.slice(1).every(x=>stepResolved(s,x.node,(x as any).finishBy,x.mandatory));
export const anyaInviteReady=(s:PackSave)=>!!s.flags.anya_met&&anyaPre52Resolved(s)&&!s.flags.anya_room_done&&!s.flags.anya_room_missed&&!s.flags.anya_home_turnaway;
export const rileyInviteReady=(s:PackSave)=>rileyPre65Resolved(s)&&!s.flags.riley_home_done&&!s.flags.riley_home_turnaway;
// Invite progression: previous step done||missed opens next invite (incl. scene 65 via rileyInviteReady).
export const INVITE_PREV:Record<string,string>={anya_lake_invite:"anya_gig",anya_art_invite:"anya_lake",anya_sound_invite:"anya_art",anya_mic_invite:"anya_sound",riley_wings_invite:"riley_date",riley_rooftop_invite:"riley_wings",riley_wrigley_invite:"riley_rooftop",riley_vip_invite:"riley_wrigley",riley_helipad_invite:"riley_vip",amber_dinner_invite:"amber_date",amber_testing_invite:"amber_dinner",amber_pressure_invite:"amber_testing",amber_lookbook_invite:"amber_pressure",amber_failed_invite:"amber_lookbook",sarah_protest_invite:"sarah_room",sarah_reform_invite:"sarah_protest",sarah_flyers_invite:"sarah_reform",lily_romcom_invite:"lily_date",lily_visit_invite:"lily_romcom",lily_lockout_invite:"lily_visit",lily_inside_invite:"lily_lockout",lily_sink_invite:"lily_inside",jess_5k_invite:"jess_room",jess_hills_invite:"jess_5k",jess_bootcamp_invite:"jess_hills",jess_hill_invite:"jess_bootcamp",jess_door_invite:"jess_hill",olivia_criticism_invite:"olivia_call"};
export const invitePrevResolved=(s:PackSave,beatId:string)=>{const prev=INVITE_PREV[beatId];return prev?!!(s.flags[prev+"_done"]||s.flags[prev+"_missed"]):null};
// Expiry timing: called on sleep with effectiveDay=day+1 (finish-by day itself still playable),
// on burnout with current day. Accepted date scenes anya_lake/anya_mic: -15 once + no-show flag;
// below second-date gate (<0): gate skip, no -15. Unaccepted: _missed, no penalty. Mandatory never.
export function expirePackNodes<T extends PackSave>(save:T,effectiveDay=save.day,attending:string|null=null,burnoutChain=false):T{
 const flags={...save.flags}; const affinity={...save.affinity}; let changed=false; let packNoShows=0;
 const expire=(node:string,finishBy:number|undefined,mandatory:boolean,who:string)=>{
   if(mandatory||finishBy==null||effectiveDay<=effectiveFinishBy(finishBy)!||flags[node+"_done"]||flags[node+"_missed"])return;
   if(attending===node||attending?.startsWith(node+"_"))return;
   const accepted=!!flags[node]; delete flags[node]; flags[node+"_missed"]=true; changed=true;
   if(node==="anya_lake"&&(save.affinity.anya??0)<0){flags.gate_skip_secondDate_anya=true;flags.anya_lake_done=true;delete flags.anya_lake_missed;return;}
   if(node==="riley_wings"&&(save.affinity.riley??0)<0){flags.gate_skip_secondDate_riley=true;return;}
   if(accepted&&(node==="anya_lake"||node==="anya_mic")){affinity.anya=(affinity.anya??0)-15;flags[node+"_done"]=true;flags.pack_noshow_anya=(flags.pack_noshow_anya??0)+1;packNoShows++;}
 };
 ANYA_PRE52.forEach(x=>expire(x.node,x.finishBy,x.mandatory,"anya"));
 RILEY_PRE65.forEach(x=>expire(x.node,(x as any).finishBy,x.mandatory,"riley"));
 if(burnoutChain){
  const att=(n:string)=>attending===n||new RegExp("^"+n+"_\\d+$").test(attending??"");
  for(const n of ["anya_lake","anya_mic","anya_art","anya_sound"]){ if(!flags[n]||flags[n+"_done"]||flags[n+"_missed"]||att(n))continue;
   delete flags[n]; flags[n+"_missed"]=true; changed=true;
   if(n==="anya_lake"&&(save.affinity.anya??0)<0){flags.gate_skip_secondDate_anya=true;flags.anya_lake_done=true;delete flags.anya_lake_missed;}
   else if(n==="anya_lake"||n==="anya_mic"){affinity.anya=(affinity.anya??0)-15;flags[n+"_done"]=true;flags.pack_noshow_anya=(flags.pack_noshow_anya??0)+1;packNoShows++;} }
  for(const x of RILEY_PRE65.slice(1)){const n=x.node; if(x.mandatory||(x as any).finishBy==null||effectiveDay<=effectiveFinishBy((x as any).finishBy)!||!flags[n]||flags[n+"_done"]||att(n))continue; delete flags[n]; flags[n+"_missed"]=true; changed=true;
   if(n==="riley_wings"&&(save.affinity.riley??0)<0)flags.gate_skip_secondDate_riley=true;}
  if(anyaHomeMode==="gated"&&flags.anya_room&&!flags.anya_room_done&&(save.affinity.anya??0)<20&&!att("anya_room")){
   delete flags.anya_room; flags.anya_home_turnaway=true;flags.anya_home_done=true;flags.anya_room_done=true;changed=true;}
 }
 const tally=(packNoShows||flags.anya_home_turnaway)&&save.tally?{...save.tally,...(flags.anya_home_turnaway?{skippableAttended:[...new Set([...(save.tally.skippableAttended??[]),52])]}:{}),noShows:(save.tally.noShows??0)+packNoShows,today:{...(save.tally.today?.day===effectiveDay?save.tally.today:{day:effectiveDay,dreamPhases:0,skipped:false}),skipped:packNoShows?true:(save.tally.today?.skipped??false)}}:packNoShows&&save.tally?{...save.tally,noShows:(save.tally.noShows??0)+packNoShows,today:{...(save.tally.today?.day===effectiveDay?save.tally.today:{day:effectiveDay,dreamPhases:0,skipped:false}),skipped:true}}:save.tally; return changed?{...save,flags,affinity,tally}:save;
}
export const ACT1_V42B_BUILD_FLAG="act1_v42b_build";
/** Bug460: Act I v4.2b migration, ported into normalizeSave's chain.
 * Marker-only: stamps act1_v42b_build once so a pre-v4.2b save is examined
 * exactly once. Zero affinity change, no scene flags set or cleared —
 * Act I outcomes already recorded stand as played. */
export function migrateAct1V42b<T extends PackSave>(save:T):T{
 if(save.flags[ACT1_V42B_BUILD_FLAG])return save;
 return {...save,flags:{...save.flags,[ACT1_V42B_BUILD_FLAG]:true}};
}
export function migrateStoryPacks<T extends PackSave>(save:T):T{
 const flags={...save.flags};
 // build markers: old saves stamped once, turnaway stands (no grandfather affinity/flags)
 if(!flags[ANYA_PRE52_BUILD_FLAG])flags[ANYA_PRE52_BUILD_FLAG]=true;
 if(!flags[RILEY_PRE65_BUILD_FLAG])flags[RILEY_PRE65_BUILD_FLAG]=true;
 // permanent skip already recorded stays permanent; legacy riley_return pending dropped
 if(flags.riley_return&&!flags.riley_return_done)delete flags.riley_return;
 return {...save,flags};
}
export function applyGateTurnAwayPermanent<T extends PackSave>(save:T,who:string):T{
 // GATE_TURNAWAY_SPEC_v4_3_3 (batch4 201-202): a turn-away sets only
 // <who>_home_done + <who>_home_turnaway; <who>_home_played is pass-only.
 // Anya's scene-52 gate additionally restores anya_room_done (Anya BT C5);
 // the later home gates (83/93/134/166) never set *_room_done.
 const flags={...save.flags,[who+"_home_turnaway"]:true,[who+"_home_done"]:true};
 if(who==="anya")flags.anya_room_done=true;
 // Story A11: Lily 134 turn-away skips 135-137; record 136/137 explicitly.
 if(who==="lily"){flags.act5_s136_skipped=true;flags.act5_s137_skipped=true;}
 delete flags[who+"_home_played"];
 delete flags[who+"_room"]; delete flags[who+"_date"]; delete flags[who+"_home"];
 return {...save,flags};
}
export const AMBIENT_LOOP={file:"https://pub-a669fd60237044f5adcf7d75c30f8eb2.r2.dev/audio/ambient_fiend.mp3",crossfadeSec:2.5,loop:true,smooth:true} as const;

export const getAnyaHomeMode=()=>anyaHomeMode; export const getRileyHomeMode=()=>rileyHomeMode; export const getAnyaOldSavePolicy=()=>anyaOldSavePolicy;
