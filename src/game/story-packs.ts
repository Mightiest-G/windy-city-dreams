// Story packs anya_pre52_v3_3 + riley_pre65_v3 + diner_mall_v3 (docs/story-packs/).
// Decisions settled Dec 19 2026: old-save turnaway global, deadlines as below.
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
export const RILEY_LEGACY_REMOVED = ["riley_2_true", "riley_2_bit", "riley_2_bail", "riley_return"] as const; // riley_later kept
type Flags = Record<string, unknown>;
const resolved = (f: Flags, n: string) => !!(f[n + "_done"] || f[n + "_missed"]);
export let anyaHomeMode="hold", rileyHomeMode="hold", anyaOldSavePolicy="turnaway", rileyOldSavePolicy="turnaway";
export const setAnyaHomeModeForTests=(m:any)=>{anyaHomeMode=m??"hold"}; export const setRileyHomeModeForTests=(m:any)=>{rileyHomeMode=m??"hold"};
export const setAnyaOldSavePolicyForTests=(m:any)=>{anyaOldSavePolicy=m??"turnaway"}; export const setRileyOldSavePolicyForTests=(m:any)=>{rileyOldSavePolicy=m??"turnaway"};
export function anyaStepResolved(s:any,node?:any){const f=s.flags??s; const n=typeof node==="string"?node:ANYA_PRE52[node??0]?.node; if(!n)return false; if(f[n+"_done"]||f[n+"_missed"])return true; if(n==="anya_lake"&&f.gate_skip_secondDate_anya)return true; const x=ANYA_PRE52.find(y=>y.node===n); return !!(x&&!x.mandatory&&typeof s.day==="number"&&s.day>x.finishBy)}
export const anyaInviteOpen = (f: Flags) => ANYA_PRE52.every((s) => resolved(f, s.node));
export const rileyInviteOpen = (f: Flags) => RILEY_PRE65.every((s) => resolved(f, s.node));
export const gateTurnAway = (affinity: number, gate: number) => affinity < gate; // old saves not grandfathered
export const expiredOnSleep = (day: number, finishBy?: number, mandatory?: boolean) =>
  !mandatory && finishBy != null && day > finishBy;
// Diner-mall v3: parks OFF, WCD-2780 held, GLBs on R2 nested models/{diner,storefronts,parks}/
export const PARKS_SAMPLE_ON = false;
export const HOTDOG_2780_SLOT = { id: "WCD-2780", url: null as string | null, sha256: null as string | null };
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
export const ANYA_ROUTE_SKIP53_FLAG="anya_route_"+"skip53";
export const anyaSkips53=(f:Flags)=>!!(f.anya_home_done||f[ANYA_ROUTE_SKIP53_FLAG]);
export type PackSave={day:number;flags:Record<string,any>;affinity:Record<string,number>;tally?:any};
export function stepResolved(save:PackSave,node:string,finishBy?:number,mandatory?:boolean){
 const f=save.flags; if(f[node+"_done"]||f[node+"_missed"])return true;
 if(node==="anya_lake"&&f.gate_skip_secondDate_anya)return true;
 if(node==="riley_car"&&f.riley_33_left)return true;
 if(!mandatory&&finishBy!=null&&save.day>finishBy)return true;
 return false;
}
export const anyaPre52Resolved=(s:PackSave)=>ANYA_PRE52.every(x=>stepResolved(s,x.node,x.finishBy,x.mandatory));
export const rileyPre65Resolved=(s:PackSave)=>!!s.flags.riley_date_done&&RILEY_PRE65.slice(1).every(x=>stepResolved(s,x.node,(x as any).finishBy,x.mandatory));
export const anyaInviteReady=(s:PackSave)=>!!s.flags.anya_met&&anyaPre52Resolved(s)&&!s.flags.anya_room_done&&!s.flags.anya_home_turnaway;
export const rileyInviteReady=(s:PackSave)=>rileyPre65Resolved(s)&&!s.flags.riley_home_done&&!s.flags.riley_home_turnaway;
// Invite progression: previous step done||missed opens next invite (incl. scene 65 via rileyInviteReady).
export const INVITE_PREV:Record<string,string>={anya_lake_invite:"anya_gig",anya_art_invite:"anya_lake",anya_sound_invite:"anya_art",anya_mic_invite:"anya_sound",riley_wings_invite:"riley_date",riley_rooftop_invite:"riley_wings",riley_wrigley_invite:"riley_rooftop",riley_vip_invite:"riley_wrigley",riley_helipad_invite:"riley_vip"};
export const invitePrevResolved=(s:PackSave,beatId:string)=>{const prev=INVITE_PREV[beatId];return prev?!!(s.flags[prev+"_done"]||s.flags[prev+"_missed"]):null};
// Expiry timing: called on sleep with effectiveDay=day+1 (finish-by day itself still playable),
// on burnout with current day. Accepted date scenes anya_lake/anya_mic: -15 once + no-show flag;
// below second-date gate (<0): gate skip, no -15. Unaccepted: _missed, no penalty. Mandatory never.
export function expirePackNodes<T extends PackSave>(save:T,effectiveDay=save.day,attending:string|null=null,burnoutChain=false):T{
 const flags={...save.flags}; const affinity={...save.affinity}; let changed=false; let packNoShows=0;
 const expire=(node:string,finishBy:number|undefined,mandatory:boolean,who:string)=>{
   if(mandatory||finishBy==null||effectiveDay<=finishBy||flags[node+"_done"]||flags[node+"_missed"])return;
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
  for(const n of ["anya_lake","anya_mic","anya_art","anya_sound"]){ const fb=ANYA_PRE52.find(x=>x.node===n)?.finishBy; if(fb==null||effectiveDay<=fb||!flags[n]||flags[n+"_done"]||att(n))continue;
   delete flags[n]; flags[n+"_missed"]=true; changed=true;
   if(n==="anya_lake"&&(save.affinity.anya??0)<0){flags.gate_skip_secondDate_anya=true;flags.anya_lake_done=true;delete flags.anya_lake_missed;}
   else if(n==="anya_lake"||n==="anya_mic"){affinity.anya=(affinity.anya??0)-15;flags[n+"_done"]=true;flags.pack_noshow_anya=(flags.pack_noshow_anya??0)+1;packNoShows++;} }
  for(const x of RILEY_PRE65.slice(1)){const n=x.node; if(x.mandatory||(x as any).finishBy==null||effectiveDay<=(x as any).finishBy||!flags[n]||flags[n+"_done"]||att(n))continue; delete flags[n]; flags[n+"_missed"]=true; changed=true;
   if(n==="riley_wings"&&(save.affinity.riley??0)<0)flags.gate_skip_secondDate_riley=true;}
  if(anyaHomeMode==="gated"&&flags.anya_room&&!flags.anya_room_done&&(save.affinity.anya??0)<20&&!att("anya_room")){
   delete flags.anya_room; flags.anya_home_turnaway=true;flags.anya_home_done=true;flags.anya_room_done=true;flags["anya_route_"+"skip53"]=true;changed=true;}
 }
 const tally=(packNoShows||flags.anya_home_turnaway)&&save.tally?{...save.tally,...(flags.anya_home_turnaway?{skippableAttended:[...new Set([...(save.tally.skippableAttended??[]),52])]}:{}),noShows:(save.tally.noShows??0)+packNoShows,today:{...(save.tally.today?.day===effectiveDay?save.tally.today:{day:effectiveDay,dreamPhases:0,skipped:false}),skipped:packNoShows?true:(save.tally.today?.skipped??false)}}:packNoShows&&save.tally?{...save.tally,noShows:(save.tally.noShows??0)+packNoShows,today:{...(save.tally.today?.day===effectiveDay?save.tally.today:{day:effectiveDay,dreamPhases:0,skipped:false}),skipped:true}}:save.tally; return changed?{...save,flags,affinity,tally}:save;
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
 const flags={...save.flags,[who+"_home_turnaway"]:true,[who+"_home_done"]:true,[who+"_room_done"]:true};
 delete flags[who+"_room"]; delete flags[who+"_date"]; delete flags[who+"_home"];
 if(who==="anya")flags[ANYA_ROUTE_SKIP53_FLAG]=true;
 return {...save,flags};
}
export const AMBIENT_LOOP={file:"https://pub-a669fd60237044f5adcf7d75c30f8eb2.r2.dev/audio/ambient_fiend.mp3",crossfadeSec:2.5,loop:true,smooth:true} as const;

export const getAnyaHomeMode=()=>anyaHomeMode; export const getRileyHomeMode=()=>rileyHomeMode; export const getAnyaOldSavePolicy=()=>anyaOldSavePolicy;
