import {characterProfile} from './character-profile.mjs';
import {CROWD_ROLES} from './crowd-route.mjs';
import {ADDITIONAL_CIVILIANS} from './civilian-roster.mjs';
import {ENTITIES} from './supernatural-route.mjs';
import {ENTITY_BEHAVIOR} from './entity-behavior.mjs';
import {ENVIRONMENT_ENTRANCES} from './environment-entrance.mjs';
import {activeModules} from './mutation-matrix.mjs';
import {candidate02Options} from './candidate02-review.mjs';
import {authoredStageCapacity} from './variable-cabin-capacity.mjs';

// Authored Milestone 02 campaign. Stage 2.1 always plays the same landing.
// Seed is accepted so the session factory signature stays stable; it does not
// rewrite the authored cast, timing, hall, or lighting.
export const CAMPAIGN_HALLS=Object.freeze([
 {id:1,hallId:'patient-ward',name:'Patient ward'},
 {id:2,hallId:'school',name:'School'},
 {id:3,hallId:'isolation-ward',name:'Isolation ward'},
 {id:4,hallId:'construction-interior',name:'Construction interior'},
 {id:5,hallId:'observation-ward',name:'Observation ward'},
 {id:6,hallId:'nurses-station',name:'Nurses station'},
 {id:7,hallId:'service-hall',name:'Service hall'},
 {id:8,hallId:'school-night',name:'School night'}
]);
export const CAMPAIGN_STAGES=32;
export const CAMPAIGN_STAGES_PER_HALL=4;
export const CAMPAIGN_START_FLOOR=50;
// Authored skips. Stage 1 starts high so later landings can gather more people.
export const CAMPAIGN_FLOORS=Object.freeze([50,48,46,44,42,40,38,36,34,32,30,28,26,24,22,20,18,17,16,15,14,13,12,11,10,9,8,7,6,5,3,1]);
export const CAMPAIGN_CAPS=Object.freeze([10,11,12,12,13,14,14,15,16,16,17,18,18,19,20,20,21,21,22,22,23,23,24,24,25,25,26,26,27,27,27,27]);

const LANES=Object.freeze([-.96,-.42,.42,.96]);

function rosterRoles({schoolgirl=false,additionalCivilians=[]}={}){
 return [...CROWD_ROLES,...(schoolgirl?['schoolgirl']:[]),...ADDITIONAL_CIVILIANS.filter(role=>additionalCivilians.includes(role))];
}
function pickRole(roles,index){return roles[index%roles.length];}

function human(stage,index,appearance,crossingMs,lane,extra={}){
 const profile={...characterProfile(1,stage,index,'human'),appearance,speed:extra.speed??1.2,mutationMask:0};
 return {id:'campaign-'+stage+'-'+index,nature:'human',appearance,variant:0,speed:profile.speed,lane,crossingMs,visibleFromMs:extra.visibleFromMs??0,entry:extra.entry??'corridor',profile,...extra};
}
function mimic(stage,index,appearance,crossingMs,lane,mask,mode){
 activeModules(mask);
 const profile={...characterProfile(1,stage,index,'mimic','eyes'),appearance,speed:1.2,mutationMask:mask,inspection:{clue:'eyes',mode,offsetMs:0}};
 return {id:'campaign-'+stage+'-'+index,nature:'mimic',appearance,variant:0,speed:1.2,lane,crossingMs,visibleFromMs:0,entry:'corridor',clue:'eyes',profile};
}
function hostile(stage,index,appearance,crossingMs,lane,spec={}){
 const entity=ENTITIES[appearance],speed=spec.speed??entity?.speed??1.2;
 const mask=spec.mutationMask??0;if(mask)activeModules(mask);
 const profile={...characterProfile(1,stage,index,'hostile'),appearance,speed,cadence:spec.cadence??entity?.cadence??1.3,morph:spec.morph??entity?.morph??'face-warp',alreadyHostile:spec.alreadyHostile??true,tellLeadMs:spec.tellLeadMs??3200,mutationMask:mask,...(spec.pace?{pace:spec.pace}:{})};
 return {id:'campaign-'+stage+'-'+index,nature:'hostile',appearance,variant:0,speed,lane,crossingMs,visibleFromMs:spec.visibleFromMs??0,entry:spec.entry??'corridor',impactMode:spec.impactMode??ENTITY_BEHAVIOR[appearance]?.contact??'punch',postReject:spec.postReject??'retreat',profile};
}

function landing(stage,hallId,lighting,runners,extra={}){
 return {hallId,authoredHall:true,lighting,haze:extra.haze!==false,brownout:!!extra.brownout,runners:runners.sort((a,b)=>a.crossingMs-b.crossingMs||Number(b.nature==='hostile')-Number(a.nature==='hostile')),...(extra.entrance?{entrance:extra.entrance}:{}),...(extra.cabinFaultMs!=null?{cabinFaultMs:extra.cabinFaultMs}:{})};
}

export function campaignStageId(stage){
 if(!Number.isInteger(stage)||stage<1||stage>CAMPAIGN_STAGES)throw Error('Invalid campaign stage');
 return Math.ceil(stage/CAMPAIGN_STAGES_PER_HALL)+'.'+((stage-1)%CAMPAIGN_STAGES_PER_HALL+1);
}
export function campaignHall(stage){return CAMPAIGN_HALLS[Math.ceil(stage/CAMPAIGN_STAGES_PER_HALL)-1];}

export function classicEncounter(encounter){
 return {...encounter,runners:encounter.runners.map(runner=>{
  if(runner.nature!=='mimic')return runner;
  const profile={...runner.profile,mutationMask:0,inspection:null};
  const {clue,...rest}=runner;
  return {...rest,nature:'human',profile};
 })};
}

export function campaignEncounter(_seed,stage,roster={}){
 const roles=rosterRoles(roster),hall=campaignHall(stage).hallId;
 const r=(i)=>pickRole(roles,stage*3+i);
 let encounter;
 switch(stage){
  case 1:encounter=landing(stage,hall,'steady',[human(stage,0,r(0),7800,LANES[1])]);break;
  case 2:encounter=landing(stage,hall,'low-light',[
   human(stage,0,r(0),7400,LANES[1]),
   human(stage,1,r(1),10200,-.96,{entry:ENVIRONMENT_ENTRANCES.side.entry,visibleFromMs:6400})
  ],{entrance:{kind:'side',startMs:6200,openMs:800}});break;
  case 3:encounter=landing(stage,hall,'swinging-light',[
   human(stage,0,r(0),7600,LANES[2]),
   hostile(stage,1,r(1),11400,LANES[1],{alreadyHostile:false,tellLeadMs:3000,mutationMask:32,morph:'face-warp'})
  ]);break;
  case 4:encounter=landing(stage,hall,'flicker',[human(stage,0,r(0),8200,LANES[1])]);break;
  case 5:encounter=landing(stage,hall,'burnout',[
   human(stage,0,r(0),7200,LANES[0]),
   human(stage,1,r(1),8800,LANES[3]),
   hostile(stage,2,r(2),12000,LANES[1],{alreadyHostile:true,tellLeadMs:3400,mutationMask:4|16,morph:'face-warp'})
  ]);break;
  case 6:encounter=landing(stage,hall,'steady',[human(stage,0,r(0),7800,LANES[2])]);break;
  case 7:encounter=landing(stage,hall,'flicker',[
   human(stage,0,r(0),7600,LANES[1]),
   hostile(stage,1,'entity-chorus',11800,LANES[3],{entry:'peek-right',visibleFromMs:8400,alreadyHostile:true,tellLeadMs:3400,mutationMask:0})
  ]);break;
  case 8:encounter=landing(stage,hall,'low-light',[
   human(stage,0,r(0),7400,LANES[0]),
   hostile(stage,1,r(1),11200,LANES[2],{alreadyHostile:false,tellLeadMs:2800,mutationMask:128|256,morph:'face-warp'})
  ]);break;
  case 9:encounter=landing(stage,hall,'swinging-light',[human(stage,0,r(0),8400,LANES[1])],{cabinFaultMs:2800});break;
  case 10:encounter=landing(stage,hall,'burnout',[
   human(stage,0,r(0),7000,LANES[0]),
   human(stage,1,r(1),8600,LANES[3]),
   hostile(stage,2,'entity-crawler',11600,LANES[1],{entry:'ceiling-crawl',visibleFromMs:8200,alreadyHostile:true,tellLeadMs:3400,mutationMask:0})
  ]);break;
  case 11:encounter=landing(stage,hall,'steady',[
   human(stage,0,r(0),8000,LANES[2]),
   hostile(stage,1,'entity-crawler',11200,LANES[1],{entry:ENVIRONMENT_ENTRANCES.hatch.entry,visibleFromMs:7800,speed:2.6,alreadyHostile:true,tellLeadMs:3400,mutationMask:0,pace:'ground-charge'})
  ],{entrance:{kind:'hatch',startMs:7600,openMs:800}});break;
  case 12:encounter=landing(stage,hall,'steady',[
   human(stage,0,r(0),7400,LANES[0]),
   human(stage,1,r(1),9000,LANES[3]),
   mimic(stage,2,r(2),10400,LANES[1],1024,'brownout')
  ],{brownout:true});break;
  case 13:encounter=landing(stage,hall,'low-light',[
   human(stage,0,r(0),7600,LANES[2]),
   hostile(stage,1,'entity-shadow',11600,LANES[0],{entry:'peek-left',visibleFromMs:8200,alreadyHostile:true,tellLeadMs:3400,mutationMask:0})
  ]);break;
  case 14:encounter=landing(stage,hall,'low-light',[human(stage,0,r(0),9000,LANES[1])],{haze:true});break;
  case 15:encounter=landing(stage,hall,'flicker',[
   human(stage,0,r(0),7200,LANES[0]),
   mimic(stage,1,r(1),9000,LANES[3],2048|128,'persistent'),
   hostile(stage,2,'entity-tall',12200,LANES[1],{alreadyHostile:true,tellLeadMs:3400,mutationMask:0})
  ]);break;
  case 16:encounter=landing(stage,hall,'steady',[
   human(stage,0,r(0),7800,LANES[2]),
   hostile(stage,1,'entity-crawler',11000,LANES[1],{entry:ENVIRONMENT_ENTRANCES.grate.entry,visibleFromMs:7600,speed:2.6,alreadyHostile:true,tellLeadMs:3400,mutationMask:0,pace:'ground-charge'})
  ],{entrance:{kind:'grate',startMs:7400,openMs:800}});break;
  case 17:encounter=landing(stage,hall,'flicker',[
   human(stage,0,r(0),7600,LANES[0]),
   hostile(stage,1,'entity-red-knife',9800,LANES[2],{speed:2.4,alreadyHostile:true,tellLeadMs:2400,mutationMask:0,pace:'ground-charge',visibleFromMs:0})
  ]);break;
  case 18:encounter=landing(stage,hall,'burnout',[
   human(stage,0,r(0),7000,LANES[1]),
   hostile(stage,1,'entity-heavy',10400,LANES[0],{alreadyHostile:true,tellLeadMs:3400,mutationMask:0,postReject:'camp'}),
   hostile(stage,2,'entity-crawler',11800,LANES[3],{entry:'ceiling-crawl',visibleFromMs:8400,alreadyHostile:true,tellLeadMs:3400,mutationMask:0,postReject:'return'})
  ]);break;
  case 19:encounter=landing(stage,hall,'swinging-light',[human(stage,0,r(0),8400,LANES[2])],{haze:false});break;
  case 20:encounter=landing(stage,hall,'low-light',[
   human(stage,0,r(0),7400,LANES[0]),
   mimic(stage,1,r(1),9200,LANES[3],32768|2048,'persistent'),
   hostile(stage,2,'entity-nurse',11800,LANES[1],{entry:ENVIRONMENT_ENTRANCES.grate.entry,visibleFromMs:8400,alreadyHostile:false,tellLeadMs:2800,mutationMask:0,pace:'ground-charge',speed:2.2})
  ],{entrance:{kind:'grate',startMs:8200,openMs:800}});break;
  case 21:encounter=landing(stage,hall,'steady',[human(stage,0,r(0),7600,LANES[1]),human(stage,1,r(1),9800,LANES[2])]);break;
  case 22:encounter=landing(stage,hall,'flicker',[
   human(stage,0,r(0),7400,LANES[0]),
   hostile(stage,1,'entity-shadow',11200,LANES[3],{entry:'peek-right',visibleFromMs:8000,alreadyHostile:true,tellLeadMs:3200,mutationMask:0})
  ]);break;
  case 23:encounter=landing(stage,hall,'low-light',[
   human(stage,0,r(0),7800,LANES[2]),
   mimic(stage,1,r(1),9600,LANES[1],128,'brief')
  ]);break;
  case 24:encounter=landing(stage,hall,'swinging-light',[human(stage,0,r(0),8200,LANES[1])],{cabinFaultMs:2600});break;
  case 25:encounter=landing(stage,hall,'steady',[
   human(stage,0,r(0),7500,LANES[0]),
   human(stage,1,r(1),9400,LANES[3]),
   hostile(stage,2,r(2),11600,LANES[1],{alreadyHostile:false,tellLeadMs:2900,mutationMask:32,morph:'face-warp'})
  ]);break;
  case 26:encounter=landing(stage,hall,'burnout',[
   human(stage,0,r(0),7200,LANES[2]),
   hostile(stage,1,'entity-crawler',11400,LANES[1],{entry:'ceiling-crawl',visibleFromMs:8000,alreadyHostile:true,tellLeadMs:3400,mutationMask:0})
  ]);break;
  case 27:encounter=landing(stage,hall,'low-light',[
   human(stage,0,r(0),7600,LANES[1]),
   human(stage,1,r(1),10400,-.96,{entry:ENVIRONMENT_ENTRANCES.side.entry,visibleFromMs:6600})
  ],{entrance:{kind:'side',startMs:6400,openMs:800}});break;
  case 28:encounter=landing(stage,hall,'flicker',[
   human(stage,0,r(0),7800,LANES[0]),
   mimic(stage,1,r(1),9800,LANES[3],2048,'persistent'),
   hostile(stage,2,'entity-tall',12000,LANES[1],{alreadyHostile:true,tellLeadMs:3400,mutationMask:0})
  ]);break;
  case 29:encounter=landing(stage,hall,'steady',[
   human(stage,0,r(0),8000,LANES[2]),
   hostile(stage,1,'entity-crawler',11200,LANES[1],{entry:ENVIRONMENT_ENTRANCES.hatch.entry,visibleFromMs:7800,speed:2.5,alreadyHostile:true,tellLeadMs:3400,mutationMask:0,pace:'ground-charge'})
  ],{entrance:{kind:'hatch',startMs:7600,openMs:800}});break;
  case 30:encounter=landing(stage,hall,'swinging-light',[
   human(stage,0,r(0),7400,LANES[0]),
   hostile(stage,1,'entity-red-knife',10000,LANES[2],{speed:2.3,alreadyHostile:true,tellLeadMs:2500,mutationMask:0,pace:'ground-charge'})
  ]);break;
  case 31:encounter=landing(stage,hall,'burnout',[
   human(stage,0,r(0),7100,LANES[1]),
   hostile(stage,1,'entity-heavy',10600,LANES[0],{alreadyHostile:true,tellLeadMs:3400,mutationMask:0,postReject:'camp'})
  ]);break;
  case 32:encounter=landing(stage,hall,'low-light',[
   human(stage,0,r(0),7600,LANES[0]),
   mimic(stage,1,r(1),9400,LANES[3],32768|128,'persistent'),
   hostile(stage,2,'entity-nurse',11800,LANES[1],{entry:ENVIRONMENT_ENTRANCES.grate.entry,visibleFromMs:8400,alreadyHostile:false,tellLeadMs:2800,mutationMask:0,pace:'ground-charge',speed:2.2})
  ],{entrance:{kind:'grate',startMs:8200,openMs:800}});break;
  default:throw Error('Invalid campaign stage');
 }
 return roster.mode==='classic'?classicEncounter(encounter):encounter;
}

export function campaign02Options(seed,roster={}){
 const base=candidate02Options(seed,roster,false);
 const startStage=Number.isInteger(roster.startStage)?roster.startStage:1;
 const mode=roster.mode==='classic'?'classic':'nightmare';
 return {...base,stages:CAMPAIGN_STAGES,startFloor:CAMPAIGN_START_FLOOR,startStage,campaign:true,campaignMode:mode,antiTurtle:false,floorPlan:[...CAMPAIGN_FLOORS],stageCapacityPlan:authoredStageCapacity([...CAMPAIGN_CAPS]),encounterFactory:(s,stage)=>campaignEncounter(s,stage,{...roster,mode}),...(Array.isArray(roster.savedCabin)?{savedCabin:roster.savedCabin}:{}),...(roster.savedStats?{savedStats:roster.savedStats}:{}),...(Number.isInteger(roster.savedOpportunities)?{savedOpportunities:roster.savedOpportunities}:{})};
}
