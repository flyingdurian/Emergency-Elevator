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
