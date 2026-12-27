// Pack suite surface: live story-pack logic under pack names (modes default hold; shipped constants below).
export * from "./story-packs";
import { ANYA_PRE52, RILEY_PRE65, effectiveFinishBy, getAnyaHomeMode, getRileyHomeMode, getAnyaOldSavePolicy, applyGateTurnAwayPermanent, expirePackNodes } from "./story-packs";
export const ACT2_ANYA_HOME_MODE="gated"; export const ACT2_RILEY_HOME_MODE="gated";
export const ANYA_PRE52_DEADLINE=Object.fromEntries(ANYA_PRE52.map(x=>[x.node,x.finishBy]));
export const ANYA_PRE52_DEADLINE_PROPOSAL=ANYA_PRE52_DEADLINE; export const ANYA_PRE52_DEADLINE_PENDING_USER=false;
export const RILEY_PRE65_DEADLINE=Object.fromEntries(RILEY_PRE65.filter((x:any)=>x.finishBy&&!x.mandatory).map((x:any)=>[x.node,x.finishBy]));
export const RILEY_PRE65_DEADLINE_PENDING_USER=false;
export const ANYA_OLD_SAVE_POLICY="turnaway"; export const ANYA_OLD_SAVE_POLICY_PENDING_USER=false;
export const RILEY_OLD_SAVE_POLICY="turnaway"; export const RILEY_OLD_SAVE_POLICY_PENDING_USER=false;
const res=(f:any,n:string)=>!!(f[n+"_done"]||f[n+"_missed"]);
export const anyaPre52Resolved=(s:any)=>ANYA_PRE52.every(x=>res(s.flags,x.node)||(x.node==="anya_lake"&&s.flags.gate_skip_secondDate_anya)||(!x.mandatory&&s.day>effectiveFinishBy(x.finishBy)!));
export const anyaInviteOpen=(s:any)=>getAnyaHomeMode()==="hold"?false:getAnyaHomeMode()==="exception"?!!s.flags.anya_met:!!s.flags.anya_met&&anyaPre52Resolved(s)&&!s.flags.anya_room_done&&!s.flags.anya_room_missed;
export const isAnya2ReplyOpen=(s:any)=>anyaInviteOpen(s);
export const anya2SmileReopened=(s:any)=>s.phoneChoices?.anya_2==="smile";
export const rileyStepResolved=(s:any,node:string)=>{const x=RILEY_PRE65.find(y=>y.node===node) as any; if(!x)return false; if(res(s.flags,node))return true; if(node==="riley_car"&&s.flags.riley_33_left)return true; return !!(x.finishBy&&!x.mandatory&&s.day>effectiveFinishBy(x.finishBy)!)};
export const rileyInviteOpen=(s:any)=>getRileyHomeMode()!=="gated"?false:!!s.flags.riley_date_done&&RILEY_PRE65.slice(1).every(x=>rileyStepResolved(s,x.node));
export const expireRileyOpenNodes=(s:any)=>{const out:any=expirePackNodes(s,999,null); const flags={...out.flags}; for(const x of RILEY_PRE65)if(flags[x.node+"_missed"])flags[x.node]=false; return {...out,flags}};
export const applyAnyaHomeTurnaway=(s:any)=>{const out:any=applyGateTurnAwayPermanent(s,"anya"); return {...out,tally:out.tally?{...out.tally,skippableAttended:[...new Set([...(out.tally.skippableAttended??[]),52])]}:out.tally}};
export const anyaNeedsHomeTurnaway=(s:any)=>(s.affinity?.anya??0)<20&&!s.flags?.anya_room_done;
export const rileyNeedsHomeTurnaway=(s:any)=>(s.affinity?.riley??0)<20&&!s.flags?.riley_home_done;
export const ANYA_HOME_TURNAWAY_NODE="anya_room"; export const RILEY_HOME_TURNAWAY_NODE="riley_home_turnaway";
export const applyRileyHomeTurnaway=(s:any)=>({...s,flags:{...s.flags,riley_home:false,riley_home_done:true,riley_home_turnaway:true}});
export function applyAnyaRoomPopupResolution(s:any,flavor:string,resolution:string){
 if(resolution==="leave")return {...s,flags:{...s.flags,anya_route_skip53:true},journal:(s.journal??[]).filter((j:any)=>j.id!=="anya_single"&&j.id!=="anya_wrong")};
 if(flavor==="direct"){const journal=[...(s.journal??[])]; if(!journal.some((j:any)=>j.id==="anya_single"))journal.unshift({id:"anya_single",title:"A product",body:"I told her to make it pay. She heard a hobby. She stopped."});
  return {...s,flags:{...s.flags,anya_setlist:true},journal};}
 return s;}
export const anyaSkips53=(s:any)=>!!(s.flags?.anya_home_done||s.flags?.anya_route_skip53);
export function migrateAnyaPre52(s:any){
 if(getAnyaHomeMode()==="hold"||s.flags.anya_pre52_build)return s;
 const flags={...s.flags,anya_pre52_build:true};
 if(getAnyaOldSavePolicy()!=="grandfather")return {...s,flags};
 if(!flags.anya_met&&!flags.anya_room&&!flags.anya_room_done)return {...s,flags};
 for(const x of ANYA_PRE52)flags[x.node+"_done"]=true; flags.anya_grandfathered=true;
 if(flags.anya_room_done)return {...s,flags};
 const tally=s.tally?{...s.tally,skippableAttended:[...new Set([...(s.tally.skippableAttended??[]),9,14,20,29])],firstMet:[...new Set([...(s.tally.firstMet??[]),"anya"])]}:s.tally;
 return {...s,flags,tally,affinity:{...s.affinity,anya:Math.max(s.affinity.anya??0,48)}};}
export function migrateRileyPre65(s:any){
 if(getRileyHomeMode()==="hold"||s.flags.riley_pre65_build)return s;
 return {...s,flags:{...s.flags,riley_pre65_build:true}};}
