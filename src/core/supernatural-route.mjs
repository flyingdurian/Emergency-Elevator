import {crowdOptions,crowdEncounter,CROWD_ROLES} from './crowd-route.mjs';
import {characterProfile} from './character-profile.mjs';
import {ENTITY_BEHAVIOR} from './entity-behavior.mjs';
import {floorSeed} from './transit.mjs';
import {ADDITIONAL_CIVILIANS} from './civilian-roster.mjs';
export const APPROACH_LANES=Object.freeze([-.96,-.42,.42,.96]);
export const ENTITIES=Object.freeze({
 'entity-crawler':{height:.58,cadence:2.6,morph:'crawl',speed:1.55,entry:'ceiling'},
 'entity-tall':{height:1.24,cadence:1.05,morph:'dark-emergence',speed:1.2,entry:'corridor'},
 'entity-apparition':{height:1.02,cadence:.65,morph:'dark-emergence',speed:1.2,entry:'corridor'},
 'entity-chorus':{height:1.12,cadence:1.8,morph:'sudden-rush',speed:1.35,entry:'side-right'},
 'entity-heavy':{height:1.15,cadence:1.25,morph:'sudden-rush',speed:1.3,entry:'corridor'},
 'entity-mannequin':{height:1,cadence:1.5,morph:'dark-emergence',speed:1.1,entry:'corridor'},
 'entity-plague':{height:1.07,cadence:.8,morph:'dark-emergence',speed:1.1,entry:'corridor'},
 'entity-shadow':{height:1.16,cadence:1.5,morph:'dark-emergence',speed:1.3,entry:'side-left'},
 'entity-needle':{height:1.48,cadence:.95,morph:'dark-emergence',speed:1.2,entry:'corridor'},
 'entity-ward':{height:1.01,cadence:1.65,morph:'sudden-rush',speed:1.3,entry:'side-right'},
 'entity-jaw':{height:1.02,cadence:1.35,morph:'dark-emergence',speed:1.2,entry:'corridor'},
 'entity-asymmetric':{height:1.28,cadence:1.05,morph:'sudden-rush',speed:1.35,entry:'corridor'},
 'entity-shadow-bare':{height:1.2,cadence:1.15,morph:'dark-emergence',speed:1.2,entry:'corridor'},
 'entity-display-doll':{height:1,cadence:1.5,morph:'dark-emergence',speed:1.1,entry:'corridor'},
 'entity-nurse':{height:1,cadence:1.35,morph:'sudden-rush',speed:1.3,entry:'side-right'},
 'entity-tongue':{height:1.02,cadence:1.1,morph:'dark-emergence',speed:1.2,entry:'corridor'},
 'entity-red-knife':{height:1,cadence:1.65,morph:'sudden-rush',speed:1.3,entry:'corridor'},
 'entity-dragger':{height:1.25,cadence:1.65,morph:'sudden-rush',speed:1.35,entry:'corridor'},
 'entity-painted-doll':{height:1,cadence:1.5,morph:'dark-emergence',speed:1.1,entry:'corridor'},
 'entity-backturned':{height:1.428,cadence:1.10,morph:'dark-emergence',speed:1.12,entry:'corridor'}
});
export const NEW_RECIPES=[1024,2048,4096,16384,1024|128,2048|128,32|256,32768,1024|1,2048|4|16,32768|65536,4096|4,65536,131072|16,32768|2048,16384|1];
export const ENTITY_ROUTES=Object.freeze([
 {1:'entity-tall',4:'entity-apparition',6:'entity-crawler',8:'entity-chorus'},
 {1:'entity-mannequin',4:'entity-plague',6:'entity-shadow',8:'entity-ward'},
 {1:'entity-needle',4:'entity-jaw',6:'entity-asymmetric',8:'entity-heavy'},
 {1:'entity-shadow-bare',4:'entity-display-doll',6:'entity-nurse',8:'entity-tongue'},
 {1:'entity-red-knife',4:'entity-dragger',6:'entity-crawler',8:'entity-chorus'},
 {1:'entity-backturned',4:'entity-painted-doll',6:'entity-shadow',8:'entity-nurse'}
]);
export function supernaturalEncounter(seed,stage,{schoolgirl=false,additionalCivilians=[]}={}){
 const e=crowdEncounter(seed,stage),special=ENTITY_ROUTES[((seed-1)%ENTITY_ROUTES.length+ENTITY_ROUTES.length)%ENTITY_ROUTES.length][stage];
 const shift=Math.floor(floorSeed(seed,stage,0x45af)*4);
 const runners=e.runners.map((source,i)=>{
  const r={...source,lane:APPROACH_LANES[(i+shift)%4]};
  if(r.nature==='human'){const extra=ADDITIONAL_CIVILIANS.filter(role=>additionalCivilians.includes(role));const slot=({2:0,4:1,6:2,9:3,1:4,7:5})[stage];const appearance=schoolgirl&&stage===5&&i===0?'schoolgirl':i===e.runners.findIndex(a=>a.nature==='human')&&slot!==undefined&&extra[slot]?extra[slot]:CROWD_ROLES[(CROWD_ROLES.indexOf(r.appearance)+5)%CROWD_ROLES.length];return {...r,appearance,benign:stage===2&&i===0?'blood-stain':r.benign,profile:{...r.profile,appearance}};}
  if(r.nature==='mimic'){
   const pool=[...CROWD_ROLES,...(schoolgirl?['schoolgirl']:[]),...ADDITIONAL_CIVILIANS.filter(a=>additionalCivilians.includes(a))];
   const appearance=additionalCivilians.length?pool[(Math.max(0,seed-1)*2+(stage===9?1:0))%pool.length]:r.appearance;
   return {...r,appearance,profile:{...r.profile,appearance,mutationMask:stage===3?1024:2048|128}};
  }
  if(special){
   const a=ENTITIES[special],late=['ceiling','side-right','side-left'].includes(a.entry);
   const entry=({'ceiling':'ceiling-crawl','side-right':'peek-right','side-left':'peek-left'})[a.entry]??a.entry;
   return {...r,appearance:special,speed:a.speed,impactMode:ENTITY_BEHAVIOR[special].contact,entry,visibleFromMs:late?r.crossingMs-3400:0,profile:{...r.profile,appearance:special,speed:a.speed,cadence:a.cadence,morph:a.morph,alreadyHostile:true,tellLeadMs:3400,mutationMask:0}};
  }
  const pool=[...CROWD_ROLES,...(schoolgirl?['schoolgirl']:[]),...ADDITIONAL_CIVILIANS.filter(a=>additionalCivilians.includes(a))];
  const appearance=additionalCivilians.length?pool[Math.max(0,seed-1)%pool.length]:r.appearance;
  const trail=additionalCivilians.length&&stage===10&&seed%3===1;
  return {...r,appearance,profile:{...r.profile,appearance,mutationMask:trail?262144:32768|2048,tellLeadMs:trail?5000:3400,alreadyHostile:false,...(trail?{morph:'face-warp'}:{})}};
 });
 // Two authored late landings deliberately break the distinct-lane rule.
 if(stage===10&&[2,5].includes(((seed-1)%6+6)%6+1)){
  const leader=runners.filter(r=>r.nature==='human').at(-1),follower=runners.find(r=>r.nature==='hostile');
  if(leader&&follower){follower.followId=leader.id;follower.followStyle=((seed-1)%6+6)%6===4?'tight':'loose';follower.lane=leader.lane;follower.entry='shadow-follow';follower.profile={...follower.profile,cadence:leader.profile.cadence,phase:leader.profile.phase};}
 }
 // Harmless lookalike formation: proximity alone cannot identify a hostile.
 const route=(seed-1)%6+1;
 if(stage===2&&route===5){const [leader,follower]=runners;follower.followId=leader.id;follower.followStyle='tight';follower.lane=leader.lane;follower.entry='shadow-follow';follower.profile={...follower.profile,cadence:leader.profile.cadence,phase:leader.profile.phase};}
 // A fast ground crawler is distinct from the approved ceiling-drop encounter.
 if(stage===6&&route===5){const r=runners.find(a=>a.appearance==='entity-crawler');r.entry='corridor';r.visibleFromMs=r.crossingMs-1900;r.speed=2.6;r.profile={...r.profile,speed:2.6,cadence:3.6,tellLeadMs:1900,pace:'ground-charge'};}
 // An early rush from the opening door, followed by rescue opportunities.
 if(stage===1&&route===5){const r=runners.find(a=>a.appearance==='entity-red-knife');r.crossingMs=2400;r.visibleFromMs=0;r.speed=2.4;r.profile={...r.profile,speed:2.4,cadence:3.2,tellLeadMs:2400,pace:'ground-charge'};runners.sort((a,b)=>a.crossingMs-b.crossingMs);}
 // A late trial landing with two independent threats after the civilian.
 // Keep rescue and reaction windows intact; no new role or random punishment.
 if(stage===7&&route===6){
  for(const [i,role,at,postReject] of [[0,'entity-heavy',9900,'camp'],[1,'entity-crawler',11200,'return']]){
   const a=ENTITIES[role],occupied=new Set(runners.map(r=>r.lane)),lane=APPROACH_LANES.find(l=>!occupied.has(l)&&(i===0?l<0:l>0));
   runners.push({id:'dual-7-'+i,nature:'hostile',appearance:role,variant:0,speed:a.speed,lane,crossingMs:at,visibleFromMs:at-3400,entry:'corridor',postReject,impactMode:ENTITY_BEHAVIOR[role].contact,profile:{...characterProfile(seed,stage,4+i,'hostile'),appearance:role,speed:a.speed,cadence:a.cadence,morph:a.morph,alreadyHostile:true,tellLeadMs:3400,mutationMask:0}});
  }
  runners.sort((a,b)=>a.crossingMs-b.crossingMs);
 }
 return {...e,runners};
}
export function supernaturalOptions(seed=1,options={}){return {...crowdOptions(seed),extendedWorld:true,encounterFactory:(s,stage)=>supernaturalEncounter(s,stage,options)};}
export function entityReview(seed,index){
 const role=Object.keys(ENTITIES)[index-1],a=ENTITIES[role];
 return {id:'entity-review-'+index,appearance:role,nature:'hostile',variant:0,lane:0,speed:a.speed,crossingMs:8500,visibleFromMs:0,entry:'corridor',profile:{...characterProfile(seed,1,index,'hostile'),appearance:role,speed:a.speed,morph:a.morph,cadence:a.cadence,alreadyHostile:true,tellLeadMs:3400,mutationMask:0}};
}
