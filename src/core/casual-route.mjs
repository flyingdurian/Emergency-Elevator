// Casual campaign. Ten levels. Each level is a twelve-stop descent.
// Civilians spawn first and can board. Hostiles spawn last. No mimics, no cabin turn.
import {characterProfile} from './character-profile.mjs';
import {CIVILIAN_ROLES} from './civilian-roster.mjs';
import {ENTITIES} from './supernatural-route.mjs';
import {activeModules} from './mutation-matrix.mjs';
import {hostileMutationLoadout} from './mutation-catalog.mjs';
import {floorSeed} from './transit.mjs';
import {candidate02Options} from './candidate02-review.mjs';
import {authoredStageCapacity} from './variable-cabin-capacity.mjs';
import {ENVIRONMENT_ENTRANCES} from './environment-entrance.mjs';
import {DOOR_HITS} from './door-threat.mjs';
import {CAMPAIGN_FLOORS} from './campaign-route.mjs';

export const CASUAL_LEVEL_COUNT=10;
export const CASUAL_STAGES=12;
export const CASUAL_FLOORS=CAMPAIGN_FLOORS;
export const CASUAL_CLOSE_MS=1000;
export const CASUAL_CIVILIAN_GAP=.20;
export const CASUAL_HOSTILE_GAP=1;
export const CASUAL_BREACH_GAP=CASUAL_CIVILIAN_GAP;
export const CASUAL_WINDOW_MS=800;
const LANES=[-.96,-.42,.42,.96];
const ROLES=CIVILIAN_ROLES;
const MASKS=[4|16,8|128,32|256,1|4,16|1024,4|2048,128|256,1048576|4,32768];
const HITS=DOOR_HITS.filter(hit=>hit!=='stare');
const LEVEL_NAMES=['First descent','Quiet ward','Side doors','Fog floor','Hatch run','Grate hall','Occupied stops','Late arrivals','Mixed pressure','Last casual'];
const HALLS=['patient-ward','nurses-station','service-hall','library','isolation-ward','construction-interior','school-night','observation-ward','patient-ward','school'];

function roleAt(level,stage,index){return ROLES[(level*7+stage*5+index*3)%ROLES.length];}
function maskAt(level,stage,index){return MASKS[(level*3+stage*2+index)%MASKS.length];}
function hitAt(level,stage,index){return HITS[(level*5+stage*3+index)%HITS.length];}
function hallAt(level,stage){return HALLS[(level+stage)%HALLS.length];}
const CASUAL_CASCADE=Object.freeze({farMs:900,midFarMs:1800,midNearMs:2700,nearMs:4000,holdMs:2800,recover:true});
const CASUAL_LIGHTS=['steady','fixture-flicker','steady','fixture-swing','fixture-flicker','red-light','fixture-flicker','spark-light','fixture-flicker','spark-light','fixture-swing','red-light'];
function casualLighting(level,stage,kind){
 if(level===5&&stage===12)return {lighting:'blackout'};
 if(level===10&&stage===12)return {lighting:'blackout'};
 if(level===2&&stage===12)return {lighting:'cascade',cascade:CASUAL_CASCADE};
 if(level===9&&stage===12)return {lighting:'cascade',cascade:{...CASUAL_CASCADE,recover:false}};
 return {lighting:CASUAL_LIGHTS[kind]??'steady'};
}

function human(level,stage,index,crossingMs,lane,extra={}){
 const appearance=extra.appearance??roleAt(level,stage,index);
 const profile={...characterProfile(1,level*20+stage,index,'human'),appearance,speed:extra.speed??1.22,mutationMask:0};
 return {id:'casual-'+level+'-'+stage+'-'+index,nature:'human',appearance,variant:0,speed:profile.speed,lane,crossingMs,visibleFromMs:extra.visibleFromMs??0,entry:extra.entry??'corridor',profile};
}
function hostile(level,stage,index,crossingMs,lane,spec={}){
 const appearance=spec.appearance??roleAt(level,stage,index);
 const entity=ENTITIES[appearance],speed=spec.speed??entity?.speed??1.34;
 const mask=appearance.startsWith('entity-')?(spec.mutationMask??0):(spec.mutationMask??maskAt(level,stage,index));
 if(mask)activeModules(mask);
 const load=appearance.startsWith('entity-')?{mutationMask:mask,mutationTags:[]}:hostileMutationLoadout(level,stage,index,floorSeed(level,stage,0x51c2+index),mask,mask?activeModules(mask).length:0);
 const profile={...characterProfile(1,level*20+stage,index,'hostile'),appearance,speed,cadence:entity?.cadence??1.3,morph:spec.morph??entity?.morph??'face-warp',alreadyHostile:spec.alreadyHostile??true,tellLeadMs:spec.tellLeadMs??2400,mutationMask:load.mutationMask,mutationTags:load.mutationTags,fogMutate:!!spec.fogMutate,...(spec.pace?{pace:spec.pace}:{})};
 return {id:'casual-'+level+'-'+stage+'-'+index,nature:'hostile',appearance,variant:0,speed,lane,crossingMs,visibleFromMs:spec.visibleFromMs??0,entry:spec.entry??'corridor',impactMode:hitAt(level,stage,index),postReject:'camp',profile};
}

function landingPlan(level,stage){
 const hall=hallAt(level,stage);
 const kind=(level+stage)%12;
 const light=casualLighting(level,stage,kind);
 const fog=kind===6||(kind===4&&level%2===0);
 const format=fog?'smoke-screen':null;
 if(kind===1)return {hall,lighting:light.lighting,cascade:light.cascade,format,runners:[
  human(level,stage,1,6200,LANES[1]),
  human(level,stage,2,7600,LANES[2]),
  hostile(level,stage,3,7600+CASUAL_WINDOW_MS+400,LANES[0],{alreadyHostile:false,tellLeadMs:2600,speed:1.42,morph:'sudden-rush'})
 ]};
 if(kind===2)return {hall,lighting:light.lighting,cascade:light.cascade,format,runners:[
  human(level,stage,1,6400,LANES[0]),
  human(level,stage,2,7800,LANES[2]),
  human(level,stage,3,9000,LANES[3])
 ]};
 if(kind===3)return {hall:'service-hall',lighting:light.lighting,cascade:light.cascade,format,runners:[
  hostile(level,stage,1,6200,LANES[1],{appearance:'entity-shadow',speed:1.55,morph:'sudden-rush',pace:'ground-charge'}),
  hostile(level,stage,2,9000,LANES[3],{appearance:'entity-tall',speed:1.48,morph:'sudden-rush'})
 ]};
 if(kind===4)return {hall:'library',lighting:light.lighting,cascade:light.cascade,format,runners:[
  human(level,stage,1,6600,LANES[0]),
  human(level,stage,2,8200,LANES[2])
 ]};
 if(kind===5)return {hall:'patient-ward',lighting:light.lighting,cascade:light.cascade,format,entrance:'side',breakout:true,runners:[
  human(level,stage,1,6800,LANES[1]),
  human(level,stage,2,8000,LANES[2]),
  hostile(level,stage,3,10800,LANES[0],{appearance:'entity-ward',entry:ENVIRONMENT_ENTRANCES.side.entry,visibleFromMs:8000,speed:1.72,morph:'sudden-rush',pace:'ground-charge'})
 ]};
 if(kind===6)return {hall:'isolation-ward',lighting:light.lighting,cascade:light.cascade,format:'smoke-screen',runners:[
  human(level,stage,1,6400,LANES[0]),
  hostile(level,stage,2,8600,LANES[1],{alreadyHostile:false,fogMutate:true,tellLeadMs:2800,speed:1.46,morph:'sudden-rush'})
 ]};
 if(kind===7)return {hall:'patient-ward',lighting:light.lighting,cascade:light.cascade,format,entrance:'side',breakout:true,runners:[
  human(level,stage,1,6600,LANES[1]),
  hostile(level,stage,2,10600,LANES[0],{appearance:'entity-ward',entry:ENVIRONMENT_ENTRANCES.side.entry,visibleFromMs:8000,speed:1.78,morph:'sudden-rush',pace:'ground-charge'}),
  hostile(level,stage,3,11800,LANES[3],{alreadyHostile:false,tellLeadMs:2400,speed:1.40})
 ]};
 if(kind===8)return {hall:'isolation-ward',lighting:light.lighting,cascade:light.cascade,format,entrance:'hatch',breakout:true,runners:[
  human(level,stage,1,6800,LANES[2]),
  hostile(level,stage,2,10800,LANES[1],{appearance:'entity-crawler',entry:ENVIRONMENT_ENTRANCES.hatch.entry,visibleFromMs:8000,speed:1.70,pace:'ground-charge'})
 ]};
 if(kind===9)return {hall:'construction-interior',lighting:light.lighting,cascade:light.cascade,format,entrance:'grate',breakout:true,runners:[
  human(level,stage,1,6400,LANES[0]),
  human(level,stage,2,7800,LANES[2]),
  hostile(level,stage,3,11200,LANES[1],{appearance:'entity-nurse',entry:ENVIRONMENT_ENTRANCES.grate.entry,visibleFromMs:8400,speed:1.82,morph:'sudden-rush',pace:'ground-charge'})
 ]};
 if(kind===10)return {hall:'school-night',lighting:light.lighting,cascade:light.cascade,format,runners:[
  human(level,stage,1,6400,LANES[1]),
  hostile(level,stage,2,8600,LANES[3],{speed:1.68,morph:'sudden-rush',pace:'ground-charge'}),
  hostile(level,stage,3,10400,LANES[0],{appearance:'entity-chorus',entry:'peek-left',visibleFromMs:8000,speed:1.36})
 ]};
 if(kind===11)return {hall,lighting:light.lighting,cascade:light.cascade,format,runners:[
  human(level,stage,1,7000,LANES[0],{visibleFromMs:1800,speed:1.08}),
  human(level,stage,2,8400,LANES[2]),
  hostile(level,stage,3,8400+CASUAL_WINDOW_MS+500,LANES[3],{alreadyHostile:false,tellLeadMs:2500,speed:1.44,morph:'sudden-rush'})
 ]};
 return {hall,lighting:light.lighting,cascade:light.cascade,format,runners:[
  human(level,stage,1,6000,LANES[0]),
  human(level,stage,2,7400,LANES[1]),
  human(level,stage,3,8800,LANES[3]),
  hostile(level,stage,4,8800+CASUAL_WINDOW_MS+400,LANES[2],{alreadyHostile:false,tellLeadMs:2600,speed:1.50,morph:'sudden-rush'})
 ]};
}

export function casualEncounter(stage,level=1){
 const plan=landingPlan(level,stage);
 const extra={format:plan.format??null,weather:null,uvScan:['blackout','cascade'].includes(plan.lighting)||plan.format==='smoke-screen',haze:plan.lighting!=='fire',...(plan.cascade?{cascade:plan.cascade}:{})};
 if(plan.entrance){
  extra.entrance={kind:plan.entrance,startMs:plan.entrance==='side'?7200:plan.entrance==='hatch'?7800:8200,openMs:800,breakout:!!plan.breakout};
  if(ENVIRONMENT_ENTRANCES[plan.entrance].hallId!==plan.hall)throw Error('Casual entrance hall mismatch');
 }
 return {hallId:plan.hall,authoredHall:true,lighting:plan.lighting,runners:[...plan.runners].sort((a,b)=>a.crossingMs-b.crossingMs||Number(b.nature==='hostile')-Number(a.nature==='hostile')),...extra};
}

export const CASUAL_LEVELS=Object.freeze(Array.from({length:CASUAL_LEVEL_COUNT},(_,i)=>{
 const id=i+1;
 const landings=Object.freeze(Array.from({length:CASUAL_STAGES},(_,s)=>({stage:s+1,floor:CASUAL_FLOORS[s],...landingPlan(id,s+1)})));
 const rescue=landings.reduce((n,row)=>n+row.runners.filter(r=>r.nature==='human').length,0);
 return Object.freeze({id,name:LEVEL_NAMES[i],rescue,pace:id%2?'release':'pressure',floors:CASUAL_FLOORS,landings});
}));

export function casualLevel(level=1){
 if(!Number.isInteger(level)||level<1||level>CASUAL_LEVEL_COUNT)throw Error('Invalid casual level');
 return CASUAL_LEVELS[level-1];
}

export function casualOptions(seed,roster={}){
 const base=candidate02Options(seed,roster,false);
 const level=casualLevel(roster.level??1);
 const startStage=Number.isInteger(roster.startStage)?roster.startStage:1;
 return {...base,holdMode:true,stages:CASUAL_STAGES,startFloor:50,startStage,campaign:true,campaignLevel:level.id,campaignLevels:CASUAL_LEVEL_COUNT,campaignLevelName:level.name,campaignMode:'casual',casualMode:true,antiTurtle:false,skipTransit:true,inspectMs:0,descentTiming:true,doorFault:null,closeMs:CASUAL_CLOSE_MS,breachGap:CASUAL_CIVILIAN_GAP,civilianBreachGap:CASUAL_CIVILIAN_GAP,hostileBreachGap:CASUAL_HOSTILE_GAP,autoDepartMs:1000,floorPlan:[...CASUAL_FLOORS],hallPlan:level.landings.map(item=>({hallId:item.hall,lighting:item.lighting,format:item.format??null,weather:null,cascade:item.cascade??null})),stageCapacityPlan:authoredStageCapacity(Array.from({length:CASUAL_STAGES},()=>27)),encounterFactory:(_s,stage)=>casualEncounter(stage,level.id)};
}

export function casualWindowOk(encounter,windowMs=CASUAL_WINDOW_MS){
 const humans=encounter.runners.filter(r=>r.nature==='human');
 const hostiles=encounter.runners.filter(r=>r.nature==='hostile');
 if(!humans.length||!hostiles.length)return true;
 const lastHuman=Math.max(...humans.map(r=>r.crossingMs));
 const firstHostile=Math.min(...hostiles.map(r=>r.crossingMs));
 return firstHostile-lastHuman>=Math.min(500,windowMs);
}
