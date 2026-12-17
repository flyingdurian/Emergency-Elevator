import {characterProfile} from './character-profile.mjs';
// Deterministic director review, not a change to campaign encounter recipes.
export function retreatReview(seed=1,mode='retreat'){
 if(!['retreat','camp','return'].includes(mode))throw Error('Unknown contact review');
 const actor=(id,nature,appearance,crossingMs,lane,speed,index)=>({id,nature,appearance,crossingMs,lane,speed,variant:0,entry:'corridor',visibleFromMs:0,profile:{...characterProfile(seed,1,index,nature),appearance,speed,cadence:1.3,phase:0,alreadyHostile:nature==='hostile',tellLeadMs:2500,mutationMask:0}});
 return {lighting:'steady',brownout:false,runners:[
  {...actor('cd001-review-hostile','hostile','entity-heavy',3200,.42,1.3,0),postReject:mode,impactMode:'punch'},
  actor('cd001-review-patient','human','patient',4300,-.42,1.1,1)
 ]};
}

// Two-landings real boarding/inspection trial. No campaign assignment or timing override.
// First descent ordinary; second has one persistent eye anomaly among six occupants.
export function groundedInspectionReview(seed=1,stage=1){
 const roles=stage===1?['nurse','doctor','patient']:['janitor','visitor','orderly'];
 return {lighting:'steady',brownout:false,runners:roles.map((appearance,i)=>{const nature=stage===2&&i===1?'mimic':'human',clue=nature==='mimic'?'eyes':null,p=characterProfile(seed,stage,i,nature,clue);return {id:'cd001-inspection-'+stage+'-'+i,nature,appearance,variant:0,speed:1.2,lane:[-.55,.55,0][i],crossingMs:2400+i*1150,visibleFromMs:0,clue,profile:{...p,appearance,speed:1.2,mutationMask:clue?2:0,inspection:clue?{...p.inspection,mode:'persistent'}:null}};})};
}

// Paired identity-matched ordinary and scheduled-reveal cases. No route change.
export function pairedInspectionReview(seed=1,mode='ordinary'){if(!['ordinary','delayed','immediate'].includes(mode))throw Error('Invalid paired inspection mode');const base=groundedInspectionReview(seed,2);return {...base,runners:base.runners.map(r=>r.nature!=='mimic'||mode==='immediate'?r:mode==='delayed'?{...r,profile:{...r.profile,inspection:{...r.profile.inspection,mode:'scheduled'}}}:{...r,nature:'human',clue:null,profile:{...characterProfile(seed,2,1,'human'),appearance:r.appearance,speed:r.speed,mutationMask:0,inspection:null}})};}
