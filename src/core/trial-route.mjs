import {holdOptions,holdReview} from './hold-route.mjs';
import {characterProfile} from './character-profile.mjs';
// Authored timings, independent of player actions; the floor state survives hold/reopen.
// Three distinct landings are a first engineering trial, not the final 10/10 roster.
export function trialEncounter(seed,stage){
 const e=holdReview(seed,stage);
 if(stage===1){
  const runners=e.runners.map(r=>r.nature==='human'?{...r,appearance:'nurse',profile:{...r.profile,appearance:'nurse'},benign:'fatigue'}:{...r,appearance:'doctor',profile:{...r.profile,appearance:'doctor',mutationMask:12}});
  return {...e,runners};
 }
 if(stage===2){
  const make=(nature,appearance,i,crossingMs,lane)=>({id:'trial-2-'+i,nature,appearance,variant:0,speed:1.2,lane,crossingMs,visibleFromMs:0,clue:nature==='mimic'?'eyes':null,profile:{...characterProfile(seed,stage,i,nature,nature==='mimic'?'eyes':null),appearance,speed:1.2,mutationMask:nature==='mimic'?2:0}});
  return {runners:[make('human','patient',0,7600,-.45),make('mimic','visitor',1,8500,.45)],lighting:'low-light',cabinFaultMs:2200};
 }
 return {...e,lighting:'swinging-light'};
}
export function trialOptions(seed=1){return {...holdOptions(seed),urgentInspection:true,confirmPurge:false,encounterFactory:trialEncounter};}
