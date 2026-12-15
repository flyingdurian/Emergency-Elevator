import {crowdOptions,crowdEncounter,CROWD_ROLES} from './crowd-route.mjs';
import {characterProfile} from './character-profile.mjs';
export const ENTITIES=Object.freeze({
 'entity-crawler':{height:.58,cadence:2.6,morph:'crawl',speed:1.55,entry:'ceiling'},
 'entity-tall':{height:1.24,cadence:1.05,morph:'dark-emergence',speed:1.2,entry:'corridor'},
 'entity-apparition':{height:1.02,cadence:.65,morph:'dark-emergence',speed:1.2,entry:'corridor'},
 'entity-chorus':{height:1.12,cadence:1.8,morph:'sudden-rush',speed:1.35,entry:'side-right'},
 'entity-heavy':{height:1.15,cadence:1.25,morph:'sudden-rush',speed:1.3,entry:'corridor'}
});
export const NEW_RECIPES=[1024,2048,4096,8192,1024|128,2048|128,4096|32,8192|64,1024|1,2048|4|16,8192|1,4096|4];
export function supernaturalEncounter(seed,stage){
 const e=crowdEncounter(seed,stage),special=({1:'entity-tall',4:'entity-apparition',6:'entity-crawler',8:'entity-chorus'})[stage];
 const runners=e.runners.map((r,i)=>{
  if(r.nature==='human'){const appearance=CROWD_ROLES[(CROWD_ROLES.indexOf(r.appearance)+5)%CROWD_ROLES.length];return {...r,appearance,profile:{...r.profile,appearance}};}
  if(r.nature==='mimic')return {...r,profile:{...r.profile,mutationMask:stage===3?1024:2048|128}};
  if(special){
   const a=ENTITIES[special],late=['ceiling','side-right'].includes(a.entry);
   return {...r,appearance:special,speed:a.speed,entry:a.entry,visibleFromMs:late?r.crossingMs-3400:0,profile:{...r.profile,appearance:special,speed:a.speed,cadence:a.cadence,morph:a.morph,alreadyHostile:true,tellLeadMs:3400,mutationMask:0}};
  }
  return {...r,profile:{...r.profile,mutationMask:1024|128,tellLeadMs:3400,alreadyHostile:false}};
 });
 return {...e,runners};
}
export function supernaturalOptions(seed=1){return {...crowdOptions(seed),extendedWorld:true,encounterFactory:supernaturalEncounter};}
export function entityReview(seed,index){
 const role=Object.keys(ENTITIES)[index-1],a=ENTITIES[role];
 return {id:'entity-review-'+index,appearance:role,nature:'hostile',variant:0,lane:0,speed:a.speed,crossingMs:8500,visibleFromMs:0,entry:'corridor',profile:{...characterProfile(seed,1,index,'hostile'),appearance:role,speed:a.speed,morph:a.morph,cadence:a.cadence,alreadyHostile:true,tellLeadMs:3400,mutationMask:0}};
}
