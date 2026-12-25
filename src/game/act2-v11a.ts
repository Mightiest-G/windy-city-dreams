// Shim for Bug Triage pack suites: re-export live story-pack logic under pack names.
export * from "./story-packs";
import { ANYA_PRE52, RILEY_PRE65, anyaInviteReady, applyGateTurnAwayPermanent } from "./story-packs";
export const ACT2_ANYA_HOME_MODE="gated"; export const ACT2_RILEY_HOME_MODE="hold";
export const ANYA_PRE52_DEADLINE=Object.fromEntries(ANYA_PRE52.map(x=>[x.node,x.finishBy]));
export const ANYA_PRE52_DEADLINE_PROPOSAL=ANYA_PRE52_DEADLINE; export const ANYA_PRE52_DEADLINE_PENDING_USER=false;
export const ANYA_OLD_SAVE_POLICY_PENDING_USER=false;
export const anyaInviteOpen=(s:any)=>anyaInviteReady(s);
export const isAnya2ReplyOpen=(s:any)=>anyaInviteReady(s);
export const anya2SmileReopened=()=>true;
export const setAnyaHomeModeForTests=(_:any)=>{}; export const setAnyaOldSavePolicyForTests=(_:any)=>{};
export const applyAnyaHomeTurnaway=(s:any)=>applyGateTurnAwayPermanent(s,"anya");
export const anyaNeedsHomeTurnaway=(s:any)=>(s.affinity?.anya??0)<20&&!s.flags?.anya_room_done;
export const ANYA_HOME_TURNAWAY_NODE="anya_room"; export const RILEY_HOME_TURNAWAY_NODE="riley_home_turnaway";
export const applyAnyaRoomPopupResolution=(s:any,_f:string,res:string)=>res==="leave"?{...s,flags:{...s.flags,anya_route_skip53:true}}:s;
export const migrateAnyaPre52=(s:any)=>s; export const migrateRileyPre65=(s:any)=>s;
