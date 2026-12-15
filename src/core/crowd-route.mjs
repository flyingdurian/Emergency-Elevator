import {trialOptions} from './trial-route.mjs';
import {characterProfile} from './character-profile.mjs';
export const CROWD_ROLES=['nurse','doctor','patient','janitor','visitor','orderly','security','administrator','relative','technician','grandmother','courier','commuter','retiree','student','teacher','businessman','mechanic','young-woman','young-man'];
// Ten compatible hostile presentations. Distinct combinations, not ten bespoke monsters.
export const HOSTILE_RECIPES=[1,2,32,4|16,64,128,256,512,1|4|16,8,32|128,64|256,128|256,1|32,4|128,1|512,4|256,32|256,64|16,1|128];
const counts=[1,2,0,3,1,2,1,2,1,2]; // 15 human opportunities; two additional concealed mimics.
export function crowdEncounter(seed,stage){
 const make=(nature,appearance,i,at,lane,extra={})=>({id:'crowd-'+stage+'-'+i,nature,appearance,variant:0,speed:1.2,lane,crossingMs:at,visibleFromMs:0,clue:nature==='mimic'?'eyes':null,profile:{...characterProfile(seed,stage,i,nature,nature==='mimic'?'eyes':null),appearance,speed:1.2,mutationMask:nature==='mimic'?2:0},...extra});
 const before=counts.slice(0,stage-1).reduce((a,b)=>a+b,0);
 const runners=Array.from({length:counts[stage-1]},(_,i)=>make('human',CROWD_ROLES[(before+i)%CROWD_ROLES.length],i,7600+i*1150,[-.55,.5,0][i]));
 if([3,9].includes(stage)){
  const m=make('mimic',CROWD_ROLES[stage===3?1:7],3,9000,.35);
  m.profile={...m.profile,mutationMask:stage===3?2:128|256,inspection:{...m.profile.inspection,mode:stage===3?'brownout':'persistent'}};
  runners.push(m);
 }
 if([1,4,6,8,10].includes(stage)){
  const appearance=CROWD_ROLES[(stage+3)%CROWD_ROLES.length],r=make('hostile',appearance,4,stage===1?5000:11000,.35,{postReject:stage===6?'return':'retreat'});
  r.profile={...r.profile,morph:'face-warp',alreadyHostile:[4,8].includes(stage),tellLeadMs:3400,mutationMask:({1:32,4:4|16,6:64,8:512,10:128|256})[stage]};runners.push(r);
 }
 // Limit to three non-hostiles, sort ties hostile first.
 return {runners:runners.sort((a,b)=>a.crossingMs-b.crossingMs),lighting:stage%3===0?'swinging-light':stage%3===1?'steady':'low-light',...(stage===6?{cabinFaultMs:2500}:{})};
}
export function crowdOptions(seed=1){return {...trialOptions(seed),stages:10,startFloor:10,capacity:20,scheduledInspection:true,encounterFactory:crowdEncounter};}

export function recipeEncounter(seed,stage){
 const appearance=CROWD_ROLES[(stage-1)%CROWD_ROLES.length],profile={...characterProfile(seed,stage,0,'hostile'),appearance,speed:1.2,morph:'face-warp',alreadyHostile:true,mutationMask:HOSTILE_RECIPES[stage-1],tellLeadMs:3200};
 return {runners:[{id:'recipe-'+stage,nature:'hostile',appearance,variant:0,speed:1.2,lane:0,crossingMs:8500,visibleFromMs:0,profile,postReject:'retreat'}],lighting:'steady'};
}
