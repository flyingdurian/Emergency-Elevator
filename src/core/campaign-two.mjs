// Campaign 2. Mutation hostiles lead the cast. Lighting stays mostly bright:
// about half the stops are a normal hall, special fixtures about a fifth,
// and a full blackout shows up about twice in a fifteen-stop stretch.
import {characterProfile} from './character-profile.mjs';
import {CIVILIAN_ROLES} from './civilian-roster.mjs';
import {ENTITIES} from './supernatural-route.mjs';
import {ENTITY_BEHAVIOR} from './entity-behavior.mjs';
import {activeModules} from './mutation-matrix.mjs';
import {hostileMutationLoadout} from './mutation-catalog.mjs';
import {floorSeed} from './transit.mjs';
import {candidate02Options} from './candidate02-review.mjs';
import {authoredStageCapacity} from './variable-cabin-capacity.mjs';
import {CAMPAIGN_FLOORS,CAMPAIGN_HALLS,classicEncounter} from './campaign-route.mjs';

export const CAMPAIGN_TWO_LEVEL_COUNT=8;
const STAGES=12;
const LANES=[-.96,-.42,.42,.96];
const ROLES=CIVILIAN_ROLES;
// Two mutations are the usual hostile. A third shows up less often.
const MASKS=[4|16,8|128,32|256,1|4,64|128,4|256,1|32,16|1024,4|2048,128|256,1|8|128,4|16|256,32|4|128,1|64|256,1048576|4,65536|4,32768];
const CREATURES=['entity-shadow','entity-crawler','entity-tall','entity-chorus','entity-nurse','entity-heavy'];
const SPECIAL=['flicker','swinging-light','smoke','fire','storm'];
const NAMES=['Mutation ward','Second shift','Unsealed wing','Glass clinic','Service strain','Night clinic','Red stair','Last registry'];

function human(level,stage,index,appearance,crossingMs,lane){
 const profile={...characterProfile(2,level*20+stage,index,'human'),appearance,speed:1.25,mutationMask:0};
 return {id:'c2-'+level+'-'+stage+'-'+index,nature:'human',appearance,variant:0,speed:profile.speed,lane,crossingMs,visibleFromMs:0,entry:'corridor',profile};
}
function hostile(level,stage,index,appearance,crossingMs,lane,spec={}){
 const entity=ENTITIES[appearance],speed=spec.speed??entity?.speed??1.35;
 const mask=appearance.startsWith('entity-')?(spec.mutationMask??0):(spec.mutationMask??maskAt(level,stage,index));if(mask)activeModules(mask);
 const load=appearance.startsWith('entity-')?{mutationMask:mask,mutationTags:[]}:hostileMutationLoadout(level,stage,index,floorSeed(level,stage,0x51c2+index),mask,mask?activeModules(mask).length:0);
 const profile={...characterProfile(2,level*20+stage,index,'hostile'),appearance,speed,cadence:entity?.cadence??1.3,morph:spec.morph??entity?.morph??'face-warp',alreadyHostile:spec.alreadyHostile??true,tellLeadMs:spec.tellLeadMs??2600,mutationMask:load.mutationMask,mutationTags:load.mutationTags};
 return {id:'c2-'+level+'-'+stage+'-'+index,nature:'hostile',appearance,variant:0,speed,lane,crossingMs,visibleFromMs:0,entry:spec.entry??'corridor',impactMode:ENTITY_BEHAVIOR[appearance]?.contact??'punch',postReject:'retreat',profile};
}

export function campaignTwoLighting(level,stage){
 if(stage===12)return 'blackout';
 if(stage===7&&level%2===0)return 'low-light';
 if(stage===3&&level%2===1)return 'low-light';
 if(stage===10&&level<=4)return 'low-light';
 if(stage===8&&level%2===1)return 'low-light';
 if(stage===4||stage===9)return (level+stage)%5===0?'cascade':SPECIAL[(level+stage)%SPECIAL.length];
 return 'steady';
}

function roleAt(level,stage,index){return ROLES[(level*11+stage*5+index*3)%ROLES.length];}
function maskAt(level,stage,index){return MASKS[(level*3+stage*2+index)%MASKS.length];}
function freeLane(used,prefer){
 if(!used.has(prefer))return prefer;
 return LANES.find(lane=>!used.has(lane))??prefer;
}

function landing(level,stage){
 const hall=CAMPAIGN_HALLS[(level*3+stage)%CAMPAIGN_HALLS.length].hallId;
 const lighting=campaignTwoLighting(level,stage);
 const pattern=(level*5+stage)%6;
 const runners=[],usedLanes=new Set(),hostileLanes=new Set();
 const addHuman=(index,cross,lane)=>{
  const placed=freeLane(usedLanes,lane);usedLanes.add(placed);
  runners.push(human(level,stage,index,roleAt(level,stage,index),cross,placed));
 };
 const addHostile=(index,cross,lane,spec)=>{
  const placed=freeLane(hostileLanes,lane);hostileLanes.add(placed);usedLanes.add(placed);
  runners.push(hostile(level,stage,index,spec.appearance,cross,placed,spec));
 };
 if(pattern===0){
  addHostile(1,5600,LANES[stage%4],{appearance:roleAt(level,stage,1),alreadyHostile:true,tellLeadMs:2400,speed:1.32});
  addHuman(2,7800,LANES[(stage+1)%4]);
  addHuman(3,9800,LANES[(stage+2)%4]);
 }else if(pattern===1){
  addHuman(1,6200,LANES[stage%4]);
  addHostile(2,8600,LANES[(stage+2)%4],{appearance:roleAt(level,stage,2),alreadyHostile:true,tellLeadMs:2600,speed:1.3});
 }else if(pattern===2){
  addHuman(1,6000,LANES[0]);
  addHuman(2,7600,LANES[1]);
  addHuman(3,9400,LANES[3]);
  addHostile(4,11200,LANES[2],{appearance:roleAt(level,stage,4),alreadyHostile:true,tellLeadMs:2500,speed:1.34});
 }else if(pattern===3){
  addHostile(1,5400,LANES[stage%4],{appearance:roleAt(level,stage,1),alreadyHostile:true,tellLeadMs:2300,speed:1.36});
  addHuman(2,8200,LANES[(stage+1)%4]);
  const creature=(level+stage)%2===0?'entity-shadow':CREATURES[1+(level+stage)%(CREATURES.length-1)];
  const side=creature==='entity-shadow';
  addHostile(3,side?11800:10800,LANES[(stage+3)%4],{appearance:creature,alreadyHostile:true,speed:creature==='entity-crawler'?1.45:1.22,visibleFromMs:0,entry:side?(stage%2?'side-left':'side-right'):(stage%2?'peek-left':'corridor')});
 }else if(pattern===4){
  addHostile(1,5800,LANES[(stage+1)%4],{appearance:roleAt(level,stage,1),alreadyHostile:true,tellLeadMs:2500,speed:1.33});
  addHostile(2,9000,LANES[(stage+3)%4],{appearance:roleAt(level,stage,2),alreadyHostile:true,tellLeadMs:2700,speed:1.28});
 }else{
  addHuman(1,6400,LANES[stage%4]);
  addHuman(2,8400,LANES[(stage+2)%4]);
  addHostile(3,10600,LANES[(stage+1)%4],{appearance:roleAt(level,stage,3),alreadyHostile:true,tellLeadMs:2500,speed:1.31});
 }
 return {hall,lighting,runners};
}

export const CAMPAIGN_TWO_LEVELS=Object.freeze(Array.from({length:CAMPAIGN_TWO_LEVEL_COUNT},(_,i)=>{
 const id=i+1;
 const landings=Object.freeze(Array.from({length:STAGES},(_,s)=>landing(id,s+1)));
 return Object.freeze({id,name:NAMES[i],rescue:8,pace:id>=3?'pressure':'release',floors:CAMPAIGN_FLOORS,landings});
}));

export function campaignTwoLevel(level=1){
 if(!Number.isInteger(level)||level<1||level>CAMPAIGN_TWO_LEVEL_COUNT)throw Error('Invalid campaign level');
 return CAMPAIGN_TWO_LEVELS[level-1];
}

export function campaignTwoEncounter(stage,level=1,{mode='nightmare'}={}){
 const plan=campaignTwoLevel(level).landings[stage-1];
 const lighting=plan.lighting;
 const encounter={hallId:plan.hall,authoredHall:true,lighting,haze:lighting!=='fire',format:null,weather:null,uvScan:lighting==='blackout'||lighting==='cascade',runners:[...plan.runners].sort((a,b)=>a.crossingMs-b.crossingMs),...(lighting==='cascade'?{cascade:{farMs:900,midFarMs:1800,midNearMs:2700,nearMs:4000,holdMs:2800,recover:level%2===0}}:{})};
 return mode==='classic'?classicEncounter(encounter):encounter;
}

export function campaignTwoOptions(seed,roster={}){
 const base=candidate02Options(seed,roster,false);
 const level=campaignTwoLevel(roster.level??1);
 const startStage=Number.isInteger(roster.startStage)?roster.startStage:1;
 const mode=roster.mode==='classic'?'classic':'nightmare';
 return {...base,stages:level.landings.length,startFloor:50,startStage,campaign:true,campaignLevel:level.id,campaignLevels:CAMPAIGN_TWO_LEVEL_COUNT,campaignLevelName:level.name,campaignPace:level.pace,rescueQuota:level.rescue,campaignMode:mode,antiTurtle:true,skipTransit:true,inspectMs:5000,descentTiming:true,floorPlan:[...level.floors],hallPlan:level.landings.map(item=>({hallId:item.hall,lighting:item.lighting,format:null,weather:null})),stageCapacityPlan:authoredStageCapacity(Array.from({length:STAGES},()=>27)),encounterFactory:(s,stage)=>campaignTwoEncounter(stage,level.id,{mode}),...(Array.isArray(roster.savedCabin)?{savedCabin:roster.savedCabin}:{}),...(roster.savedStats?{savedStats:roster.savedStats}:{}),...(Number.isInteger(roster.savedOpportunities)?{savedOpportunities:roster.savedOpportunities}:{})};
}
