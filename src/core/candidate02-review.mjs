import {seededStageCapacity,authoredStageCapacity,LEGACY_CABIN_CAPACITY,DIRECTOR_REVIEW_CAPACITY} from './variable-cabin-capacity.mjs';
import {scheduledFlicker,INSPECTION} from './urgent-inspection.mjs';
import {activeModules} from './mutation-matrix.mjs';
import {floorAppearance} from './transit.mjs';
import {supernaturalOptions} from './supernatural-route.mjs';
import {groundedInspectionReview} from './cd001-review.mjs';
// Milliseconds before arrival when the cabin look ends. Larger shortens the look.
export const CANDIDATE_LOOK_LEAD_MS=2100;
export const CANDIDATE_TRANSIT_MS=14000;
// Explicit integration review only. The original campaign and pinned releases
// remain unchanged. The smoke route exercises the same systems with a known cast.
export function candidate02Options(seed,roster={},smoke=false){const director27=roster.layout!=='legacy26',hardMax=director27?DIRECTOR_REVIEW_CAPACITY:LEGACY_CABIN_CAPACITY;return {...supernaturalOptions(seed,roster),persistentBarrier:true,continuousPresentation:true,enhancedBoarding:true,torsoInspection:true,staggeredCabin:true,director27,capacity:hardMax,stageCapacityPlan:Array.isArray(roster.stageCaps)?authoredStageCapacity(roster.stageCaps,hardMax):(seed,stage)=>seededStageCapacity(seed,stage,hardMax),groundedCabin:false,modularPanel:true,tensionReview:true,characterDistress:true,contextualAudio:true,roleIdle:true,mutationReviewArtwork:'director',returnLeadMs:CANDIDATE_LOOK_LEAD_MS,transitMs:CANDIDATE_TRANSIT_MS,skipTransit:true,inspectMs:5000,descentTiming:true,doorFault:smoke?'half':'random',...(smoke?{stages:2,startFloor:2,encounterFactory:groundedInspectionReview}:{})};}

// Developer audit only; never expose expected cues in the playable HUD.
// Persistent cues remain actionable on quiet landings; scheduled cues can
// remain concealed until an actual lighting event on a later landing.
export function candidateCueAudit(seed,roster={}){
 const opts=candidate02Options(seed,roster),rows=[];let pending=[];
 for(let stage=1;stage<=opts.stages;stage++){
  const e=opts.encounterFactory(seed,stage),plan=scheduledFlicker(seed,stage,opts.stages);
  for(const actor of e.runners.filter(r=>r.nature==='mimic'))pending.push({id:actor.id,appearance:actor.appearance,boardStage:stage,mode:actor.profile?.inspection?.mode,modules:activeModules(actor.profile?.mutationMask??2).map(m=>m.id)});
  const visible=pending.filter(p=>p.mode==='persistent'||plan);
  rows.push({stage,hall:floorAppearance(seed,opts.startFloor-stage+1,true).hallId,humans:e.runners.filter(r=>r.nature==='human').length,hostiles:e.runners.filter(r=>r.nature==='hostile').map(r=>({id:r.id,appearance:r.appearance,leadMs:r.profile?.tellLeadMs,modules:activeModules(r.profile?.mutationMask??0).map(m=>m.id)})),lightingEvent:plan,visibleMimics:visible.map(p=>({...p,windowMs:p.mode==='persistent'?INSPECTION.transitMs-INSPECTION.returnMs-1430:Math.max(0,Math.min(plan.reveal,INSPECTION.transitMs-INSPECTION.returnMs-plan.start-plan.dim))})),pendingMimics:pending.filter(p=>!visible.includes(p)).map(p=>p.id)});
  pending=pending.filter(p=>!visible.includes(p));
 }
 return {seed,rows,unresolved:pending.map(p=>p.id)};
}
