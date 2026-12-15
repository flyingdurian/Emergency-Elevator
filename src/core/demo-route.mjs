import {demoMutationMask} from './mutation-matrix.mjs';
// Restrict the randomized technical demo to artwork that is actually available.
import {generateEncounter,validateEncounter} from './session.mjs';
import {floorSeed} from './transit.mjs';
export const DEMO_CAST=Object.freeze(['doctor','nurse','patient','janitor','visitor']);
export const DEMO_STAGES=3,DEMO_CAPACITY=6;
export function demoEncounter(seed,stage){
 const e=generateEncounter(seed,stage);
 let count=0,mimics=0;
 const previous=stage===3?generateEncounter(seed,2).runners.filter(r=>r.nature!=='hostile').length+1:0;
 const runners=e.runners.filter(r=>r.nature==='hostile'||stage!==3||count++<DEMO_CAPACITY-previous).map((r,i)=>{
  const appearance=DEMO_CAST.includes(r.appearance)?r.appearance:DEMO_CAST[Math.floor(floorSeed(seed,stage,0x1180+i)*DEMO_CAST.length)];
  const profile={...r.profile,appearance,variant:0};
  const next={...r,appearance,variant:0,profile};
  // Every admitted mimic has a visible registered eye attachment; other clue art is not ready.
  if(r.nature==='mimic'&&mimics++>0){next.nature='human';next.clue=null;profile.mutationMask=0;profile.inspection=null;}
  else if(r.nature==='mimic'){
   next.clue='eyes';profile.mutationMask=2;
   profile.inspection={...profile.inspection,clue:'eyes',mode:profile.inspection.mode==='persistent'?'persistent':'brief'};
  }
  if(r.nature==='hostile'){
   profile.morph=r.profile.morph==='sudden-rush'?'sudden-rush':'face-warp';
   if(!profile.mutationMask)profile.mutationMask=1;
   profile.mutationMask=demoMutationMask(seed,stage,i,profile.mutationMask);
   // No authored ceiling-drop pose/vent yet; use delayed shadow emergence instead.
   if(r.entry==='ceiling'){next.entry='corridor';next.reveal='shadow-emergence';}
   // Early technical demo keeps a readable >=2.4s warning at each landing.
   profile.tellLeadMs=Math.max(2400,profile.tellLeadMs);
  }
  return next;
 });
 // A corridor arrival should begin in the far recess, not pop in halfway down the hall.
 // Shift the entire floor schedule, preserving spacing and late side/follower onset.
 const required=runners.filter(r=>r.entry==='corridor'&&r.nature!=='hostile').map(r=>Math.ceil(7.45/r.speed*1000)-(r.crossingMs-(r.visibleFromMs??0)));
 const shift=Math.min(18000-(runners.at(-1)?.crossingMs??0),Math.max(0,...required));
 for(const r of runners){
  r.crossingMs+=shift;
  if(r.entry!=='corridor'||r.nature==='hostile'&&r.reveal==='shadow-emergence')r.visibleFromMs=(r.visibleFromMs??0)+shift;
  r.spawnDistance=r.speed*r.crossingMs/1000;
 }
 return validateEncounter({...e,runners});
}
export function demoOptions(seed){return {seed,stages:DEMO_STAGES,startFloor:9,capacity:DEMO_CAPACITY,confirmPurge:true,doorImpactHoldMs:2200,encounterFactory:demoEncounter};}
