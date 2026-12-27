import {characterProfile} from './character-profile.mjs';
import {CROWD_ROLES} from './crowd-route.mjs';
import {ADDITIONAL_CIVILIANS} from './civilian-roster.mjs';
import {ENTITIES} from './supernatural-route.mjs';
import {ENTITY_BEHAVIOR} from './entity-behavior.mjs';
import {ENVIRONMENT_ENTRANCES} from './environment-entrance.mjs';
import {activeModules} from './mutation-matrix.mjs';
import {hostileMutationLoadout} from './mutation-catalog.mjs';
import {floorSeed} from './transit.mjs';
import {candidate02Options} from './candidate02-review.mjs';
import {authoredStageCapacity} from './variable-cabin-capacity.mjs';

// Campaign 1. Fifteen levels. Each level is a descent of twelve rescue floors.
// A stage is one elevator stop. What separates later campaigns is still open.
export const CAMPAIGN_HALLS=Object.freeze([
 {id:1,hallId:'patient-ward',name:'Patient ward'},
 {id:2,hallId:'school',name:'School'},
 {id:3,hallId:'isolation-ward',name:'Isolation ward'},
 {id:4,hallId:'construction-interior',name:'Construction interior'},
 {id:5,hallId:'observation-ward',name:'Observation ward'},
 {id:6,hallId:'nurses-station',name:'Nurses station'},
 {id:7,hallId:'service-hall',name:'Service hall'},
 {id:8,hallId:'school-night',name:'School night'},
 {id:9,hallId:'smoke-hall',name:'Smoke hall'},
 {id:10,hallId:'fire-hall',name:'Fire hall'},
 {id:11,hallId:'rain-hall',name:'Rain hall'}
]);
export const CAMPAIGN_LEVEL_COUNT=15;
export const CAMPAIGN_STAGES=12;
export const CAMPAIGN_START_FLOOR=50;
export const CAMPAIGN_FLOORS=Object.freeze([50,46,42,38,34,30,26,22,18,14,8,1]);

const LANES=Object.freeze([-.96,-.42,.42,.96]);
const MASKS=Object.freeze([32|128,4|16,8|128,4|256,1|32,128|256,64|4,16|1024,1|8|128,4|16|256]);

function rosterRoles({schoolgirl=false,additionalCivilians=[]}={}){
 return [...CROWD_ROLES,...(schoolgirl?['schoolgirl']:[]),...ADDITIONAL_CIVILIANS.filter(role=>additionalCivilians.includes(role))];
}
function pickRole(roles,index){return roles[index%roles.length];}

function human(level,stage,index,appearance,crossingMs,lane,extra={}){
 const profile={...characterProfile(1,level*20+stage,index,'human'),appearance,speed:extra.speed??(level>=6||stage>=8?1.55:1.2),mutationMask:0};
 return {id:'campaign-'+level+'-'+stage+'-'+index,nature:'human',appearance,variant:0,speed:profile.speed,lane,crossingMs,visibleFromMs:extra.visibleFromMs??0,entry:extra.entry??'corridor',profile,...extra};
}
function mimic(level,stage,index,appearance,crossingMs,lane,mask,mode){
 activeModules(mask);
 const profile={...characterProfile(1,level*20+stage,index,'mimic','eyes'),appearance,speed:level>=6?1.5:1.2,mutationMask:mask,inspection:{clue:'eyes',mode,offsetMs:0}};
 return {id:'campaign-'+level+'-'+stage+'-'+index,nature:'mimic',appearance,variant:0,speed:profile.speed,lane,crossingMs,visibleFromMs:0,entry:'corridor',clue:'eyes',profile};
}
function hostile(level,stage,index,appearance,crossingMs,lane,spec={}){
 const entity=ENTITIES[appearance],speed=spec.speed??entity?.speed??1.2;
 let mask=spec.mutationMask??0;if(!String(appearance).startsWith('entity-')&&!mask)mask=MASKS[(level*3+stage+index)%MASKS.length];if(mask)activeModules(mask);
 const load=String(appearance).startsWith('entity-')?{mutationMask:mask,mutationTags:[]}:hostileMutationLoadout(level,stage,index,floorSeed(level,stage,0x51c2+index),mask,mask?activeModules(mask).length:0);
 const profile={...characterProfile(1,level*20+stage,index,'hostile'),appearance,speed,cadence:spec.cadence??entity?.cadence??1.3,morph:spec.morph??entity?.morph??'face-warp',alreadyHostile:spec.alreadyHostile??true,tellLeadMs:spec.tellLeadMs??3200,mutationMask:load.mutationMask,mutationTags:load.mutationTags,fogMutate:!!spec.fogMutate,...(spec.pace?{pace:spec.pace}:{})};
 return {id:'campaign-'+level+'-'+stage+'-'+index,nature:'hostile',appearance,variant:0,speed,lane,crossingMs,visibleFromMs:0,entry:spec.entry??'corridor',impactMode:spec.impactMode??ENTITY_BEHAVIOR[appearance]?.contact??'punch',postReject:spec.postReject??'retreat',profile};
}

function landing(level,stage,hallId,lighting,runners,extra={}){
 return {hallId,authoredHall:true,lighting,haze:extra.haze!==false,brownout:!!extra.brownout,format:extra.format??null,weather:extra.weather??null,uvScan:!!extra.uvScan,runners:runners.sort((a,b)=>a.crossingMs-b.crossingMs||Number(b.nature==='hostile')-Number(a.nature==='hostile')),...(extra.cascade?{cascade:extra.cascade}:{}),...(extra.entrance?{entrance:extra.entrance}:{}),...(extra.cabinFaultMs!=null?{cabinFaultMs:extra.cabinFaultMs}:{})};
}

function capsFor(level){
 const start=Math.min(27,10+level);
 return CAMPAIGN_FLOORS.map((_,i)=>Math.min(27,start+Math.floor(i/2)));
}

function buildLevel(id,name,theme){
 const landings=theme.map((row,index)=>{
  const stage=index+1,floor=CAMPAIGN_FLOORS[index];
  return {...row,stage,floor,blackout:floor===8||floor===1};
 });
 const rescue=landings.reduce((n,row)=>n+row.cast.filter(c=>c.kind==='human').length,0);
 const pace=id%2===0?'pressure':'release';
 return Object.freeze({id,name,rescue,pace,seesaw:pace==='pressure'?'rise':'fall',floors:CAMPAIGN_FLOORS,caps:Object.freeze(capsFor(id)),landings:Object.freeze(landings)});
}

const H=(kind,lane,cross,extra={})=>({kind,lane,cross,...extra});

export const CAMPAIGN_LEVELS=Object.freeze([
 buildLevel(1,'Ward arrival',[
  {hall:'patient-ward',lighting:'steady',cast:[H('human',LANES[1],7800)]},
  {hall:'school',lighting:'low-light',cast:[H('human',LANES[1],7400),H('human',LANES[3],9800)]},
  {hall:'nurses-station',lighting:'flicker',cast:[H('human',LANES[2],7600),H('hostile',LANES[1],11400,{role:'nurse',already:false,mask:32|128,morph:'face-warp'})]},
  {hall:'service-hall',lighting:'low-light',format:'exhaust-1',weather:'burst-pipe',uv:true,cast:[H('human',LANES[1],8000)]},
  {hall:'observation-ward',lighting:'burnout',uv:true,cast:[H('human',LANES[0],7200),H('human',LANES[3],9000)]},
  {hall:'smoke-hall',lighting:'smoke',format:'smoke-screen',uv:true,cast:[H('human',LANES[1],7800,{speed:1.25}),H('hostile',LANES[0],11800,{role:'entity-shadow',already:false,fog:true,mask:8|128,speed:2.1})]},
  {hall:'patient-ward',lighting:'swinging-light',cast:[H('human',LANES[1],7600),H('hostile',LANES[3],11800,{role:'entity-chorus',entry:'peek-right',visible:8400})]},
  {hall:'school-night',lighting:'low-burnout',uv:true,cast:[H('human',LANES[0],7400),H('hostile',LANES[2],11200,{role:'orderly',already:false,mask:4|128|256})]},
  {hall:'isolation-ward',lighting:'flicker',cast:[H('human',LANES[0],7500),H('mimic',LANES[3],9800,{mask:2048|128,mode:'persistent'})]},
  {hall:'fire-hall',lighting:'fire',format:'fire-1',haze:false,cast:[H('human',LANES[0],7400),H('human',LANES[3],9200)]},
  {hall:'school-night',lighting:'blackout',cast:[H('human',LANES[1],7600)]},
  {hall:'isolation-ward',lighting:'blackout',cast:[H('human',LANES[0],7600),H('mimic',LANES[3],9400,{mask:128|2048,mode:'brief'})]}
 ]),
 buildLevel(2,'Night school',[
  {hall:'school',lighting:'steady',cast:[H('human',LANES[0],7600),H('human',LANES[2],9400)]},
  {hall:'school-night',lighting:'low-light',uv:true,cast:[H('human',LANES[1],7400)]},
  {hall:'school-night',lighting:'flicker',cast:[H('human',LANES[2],7600),H('hostile',LANES[0],11600,{role:'entity-chorus',entry:'peek-left',visible:8200})]},
  {hall:'nurses-station',lighting:'swinging-light',cast:[H('human',LANES[1],7800),H('mimic',LANES[3],9600,{mask:32768|2048,mode:'brownout'})]},
  {hall:'observation-ward',lighting:'burnout',uv:true,cast:[H('human',LANES[0],7300),H('human',LANES[3],9100)]},
  {hall:'smoke-hall',lighting:'smoke',format:'exhaust-2',weather:'pipe-mist',uv:true,cast:[H('human',LANES[1],7700),H('hostile',LANES[2],11800,{role:'entity-shadow',already:false,fog:true,mask:8|128,speed:2.15})]},
  {hall:'service-hall',lighting:'low-burnout',uv:true,cast:[H('human',LANES[0],7500),H('human',LANES[3],9300)]},
  {hall:'construction-interior',lighting:'flicker',entrance:'grate',cast:[H('human',LANES[1],7600),H('hostile',LANES[2],11800,{role:'entity-nurse',entry:ENVIRONMENT_ENTRANCES.grate.entry,visible:8400,already:false,mask:4|16,pace:'ground-charge',speed:2.2})]},
  {hall:'rain-hall',lighting:'storm',format:'leak-clear',weather:'ceiling-leak',cast:[H('human',LANES[2],7800)]},
  {hall:'fire-hall',lighting:'fire',format:'fire-2',haze:false,cast:[H('human',LANES[0],7400),H('human',LANES[3],9200)]},
  {hall:'school-night',lighting:'blackout',cast:[H('human',LANES[1],7600),H('human',LANES[3],10200)]},
  {hall:'isolation-ward',lighting:'blackout',cast:[H('human',LANES[0],7500),H('mimic',LANES[2],9600,{mask:2048|128,mode:'persistent'})]}
 ]),
 buildLevel(3,'Isolation wing',[
  {hall:'isolation-ward',lighting:'steady',cast:[H('human',LANES[1],7700)]},
  {hall:'isolation-ward',lighting:'low-light',entrance:'hatch',cast:[H('human',LANES[2],7600),H('human',-0.2,10400,{entry:ENVIRONMENT_ENTRANCES.hatch.entry,visible:6800})]},
  {hall:'patient-ward',lighting:'flicker',cast:[H('human',LANES[0],7500),H('hostile',LANES[1],11400,{role:'doctor',already:false,mask:4|16|256})]},
  {hall:'service-hall',lighting:'low-light',format:'burst-pipe',weather:'burst-pipe',uv:true,cast:[H('human',LANES[1],8000),H('human',LANES[3],9800)]},
  {hall:'observation-ward',lighting:'burnout',uv:true,cast:[H('human',LANES[2],7300)]},
  {hall:'smoke-hall',lighting:'smoke',format:'smoke-screen',uv:true,cast:[H('human',LANES[0],7600,{speed:1.4}),H('hostile',LANES[1],11800,{role:'entity-tall',already:false,fog:true,mask:1|32|512,morph:'sudden-rush',speed:2.3})]},
  {hall:'nurses-station',lighting:'swinging-light',cast:[H('human',LANES[1],7600),H('mimic',LANES[3],9400,{mask:128|2048,mode:'brief'})]},
  {hall:'school-night',lighting:'low-burnout',uv:true,cast:[H('human',LANES[0],7400),H('hostile',LANES[2],11200,{role:'entity-heavy',already:true,mask:0})]},
  {hall:'rain-hall',lighting:'storm',format:'leak-muddy',weather:'ceiling-leak',cast:[H('human',LANES[0],7600),H('human',LANES[3],9400)]},
  {hall:'fire-hall',lighting:'fire',format:'fire-1',haze:false,cast:[H('human',LANES[1],7400)]},
  {hall:'isolation-ward',lighting:'blackout',cast:[H('human',LANES[1],7600)]},
  {hall:'isolation-ward',lighting:'blackout',entrance:'hatch',cast:[H('human',LANES[0],7800),H('hostile',LANES[2],11600,{role:'entity-crawler',entry:ENVIRONMENT_ENTRANCES.hatch.entry,visible:8200,pace:'ground-charge'})]}
 ]),
 buildLevel(4,'Service decks',[
  {hall:'construction-interior',lighting:'steady',cast:[H('human',LANES[1],7600),H('human',LANES[3],9400)]},
  {hall:'service-hall',lighting:'low-light',format:'exhaust-1',weather:'burst-pipe',uv:true,cast:[H('human',LANES[0],7800)]},
  {hall:'construction-interior',lighting:'flicker',entrance:'grate',cast:[H('human',LANES[1],7500),H('hostile',LANES[2],11800,{role:'entity-nurse',entry:ENVIRONMENT_ENTRANCES.grate.entry,visible:8400,already:false,mask:4|16,speed:2.2,pace:'ground-charge'})]},
  {hall:'nurses-station',lighting:'swinging-light',cast:[H('human',LANES[2],7600),H('mimic',LANES[0],9600,{mask:2048|128,mode:'persistent'})]},
  {hall:'observation-ward',lighting:'burnout',uv:true,cast:[H('human',LANES[0],7200),H('human',LANES[3],9000)]},
  {hall:'smoke-hall',lighting:'smoke',format:'exhaust-2',weather:'pipe-mist',uv:true,cast:[H('human',LANES[1],7700)]},
  {hall:'patient-ward',lighting:'low-burnout',entrance:'side',cast:[H('human',LANES[1],7600),H('human',LANES[0],10400,{entry:ENVIRONMENT_ENTRANCES.side.entry,visible:6600})]},
  {hall:'school',lighting:'flicker',cast:[H('human',LANES[2],7400),H('hostile',LANES[1],11400,{role:'security',already:false,mask:32|128})]},
  {hall:'rain-hall',lighting:'storm',format:'rain-muddy',cast:[H('human',LANES[2],7700),H('human',LANES[0],9500)]},
  {hall:'fire-hall',lighting:'fire',format:'fire-2',haze:false,cast:[H('human',LANES[1],7300)]},
  {hall:'construction-interior',lighting:'blackout',cast:[H('human',LANES[1],7600)]},
  {hall:'service-hall',lighting:'blackout',cast:[H('human',LANES[0],7500),H('mimic',LANES[3],9600,{mask:32768|128,mode:'persistent'})]}
 ]),
 buildLevel(5,'Smoke line',[
  {hall:'smoke-hall',lighting:'smoke',format:'smoke-screen',uv:true,cast:[H('human',LANES[1],7600,{speed:1.35})]},
  {hall:'service-hall',lighting:'low-light',format:'exhaust-1',weather:'burst-pipe',uv:true,cast:[H('human',LANES[0],7800),H('human',LANES[3],9600)]},
  {hall:'smoke-hall',lighting:'smoke',format:'exhaust-2',weather:'pipe-mist',uv:true,cast:[H('human',LANES[2],7500),H('hostile',LANES[0],11800,{role:'entity-shadow',already:false,fog:true,mask:8|128,speed:2.2})]},
  {hall:'nurses-station',lighting:'flicker',cast:[H('human',LANES[1],7600),H('mimic',LANES[3],9800,{mask:128|2048,mode:'brief'})]},
  {hall:'observation-ward',lighting:'burnout',uv:true,cast:[H('human',LANES[0],7300)]},
  {hall:'smoke-hall',lighting:'smoke',format:'smoke-screen',uv:true,cast:[H('human',LANES[1],7400,{speed:1.6}),H('human',LANES[3],9200,{speed:1.6})]},
  {hall:'patient-ward',lighting:'swinging-light',cast:[H('human',LANES[2],7600),H('hostile',LANES[3],11800,{role:'entity-chorus',entry:'peek-right',visible:8400})]},
  {hall:'school-night',lighting:'low-burnout',uv:true,cast:[H('human',LANES[0],7400),H('hostile',LANES[1],11200,{role:'orderly',already:false,mask:4|128|256})]},
  {hall:'rain-hall',lighting:'storm',format:'leak-clear',weather:'ceiling-leak',cast:[H('human',LANES[2],7800)]},
  {hall:'fire-hall',lighting:'fire',format:'fire-1',haze:false,cast:[H('human',LANES[0],7400),H('human',LANES[3],9200)]},
  {hall:'smoke-hall',lighting:'blackout',cast:[H('human',LANES[1],7600)]},
  {hall:'isolation-ward',lighting:'blackout',cast:[H('human',LANES[0],7600),H('mimic',LANES[2],9400,{mask:2048|128,mode:'persistent'})]}
 ]),
 buildLevel(6,'Burn ward',[
  {hall:'fire-hall',lighting:'fire',format:'fire-1',haze:false,cast:[H('human',LANES[1],7400)]},
  {hall:'fire-hall',lighting:'fire',format:'fire-2',haze:false,cast:[H('human',LANES[0],7300),H('human',LANES[3],9100,{speed:1.55})]},
  {hall:'service-hall',lighting:'low-light',format:'burst-pipe',weather:'burst-pipe',uv:true,cast:[H('human',LANES[1],7800)]},
  {hall:'observation-ward',lighting:'burnout',uv:true,cast:[H('human',LANES[2],7200),H('hostile',LANES[1],11600,{role:'entity-heavy',already:true})]},
  {hall:'nurses-station',lighting:'flicker',cast:[H('human',LANES[0],7600),H('mimic',LANES[3],9600,{mask:32768|2048,mode:'brownout'})]},
  {hall:'smoke-hall',lighting:'smoke',format:'smoke-screen',uv:true,cast:[H('human',LANES[1],7500,{speed:1.5}),H('hostile',LANES[0],11800,{role:'entity-tall',already:false,fog:true,mask:1|32|512,speed:2.25})]},
  {hall:'patient-ward',lighting:'swinging-light',entrance:'side',cast:[H('human',LANES[1],7600),H('hostile',LANES[0],11600,{role:'entity-ward',entry:ENVIRONMENT_ENTRANCES.side.entry,visible:8200,already:true})]},
  {hall:'school-night',lighting:'low-burnout',uv:true,cast:[H('human',LANES[2],7400)]},
  {hall:'rain-hall',lighting:'storm',format:'leak-muddy',weather:'ceiling-leak',cast:[H('human',LANES[0],7700),H('human',LANES[3],9500)]},
  {hall:'construction-interior',lighting:'flicker',cast:[H('human',LANES[1],7600),H('hostile',LANES[2],11400,{role:'mechanic',already:false,mask:4|16})]},
  {hall:'fire-hall',lighting:'blackout',cast:[H('human',LANES[1],7600)]},
  {hall:'fire-hall',lighting:'blackout',cast:[H('human',LANES[0],7500),H('mimic',LANES[3],9600,{mask:128|2048,mode:'brief'})]}
 ]),
 buildLevel(7,'Flooded floors',[
  {hall:'rain-hall',lighting:'storm',format:'rain-muddy',cast:[H('human',LANES[1],7600)]},
  {hall:'rain-hall',lighting:'storm',format:'leak-clear',weather:'ceiling-leak',cast:[H('human',LANES[0],7700),H('human',LANES[3],9500)]},
  {hall:'construction-interior',lighting:'low-light',format:'leak-muddy',weather:'ceiling-leak',cast:[H('human',LANES[2],7600),H('hostile',LANES[1],11400,{role:'entity-crawler',visible:8000,pace:'ground-charge'})]},
  {hall:'service-hall',lighting:'flicker',cast:[H('human',LANES[1],7500),H('mimic',LANES[3],9800,{mask:2048|128,mode:'persistent'})]},
  {hall:'observation-ward',lighting:'burnout',uv:true,cast:[H('human',LANES[0],7300)]},
  {hall:'smoke-hall',lighting:'smoke',format:'exhaust-1',weather:'pipe-mist',uv:true,cast:[H('human',LANES[1],7700),H('human',LANES[2],9500)]},
  {hall:'patient-ward',lighting:'swinging-light',cast:[H('human',LANES[1],7600),H('hostile',LANES[3],11800,{role:'entity-chorus',entry:'peek-right',visible:8400})]},
  {hall:'school-night',lighting:'low-burnout',uv:true,cast:[H('human',LANES[0],7400)]},
  {hall:'rain-hall',lighting:'storm',format:'leak-muddy',weather:'ceiling-leak',cast:[H('human',LANES[2],7800),H('human',LANES[0],9600)]},
  {hall:'fire-hall',lighting:'fire',format:'fire-1',haze:false,cast:[H('human',LANES[1],7400)]},
  {hall:'rain-hall',lighting:'blackout',cast:[H('human',LANES[1],7600)]},
  {hall:'isolation-ward',lighting:'blackout',cast:[H('human',LANES[0],7600),H('mimic',LANES[3],9400,{mask:32768|128,mode:'persistent'})]}
 ]),
 buildLevel(8,'Blackout run',[
  {hall:'school-night',lighting:'low-light',uv:true,cast:[H('human',LANES[1],7600),H('human',LANES[3],9400)]},
  {hall:'observation-ward',lighting:'burnout',uv:true,cast:[H('human',LANES[0],7300)]},
  {hall:'nurses-station',lighting:'flicker',cast:[H('human',LANES[2],7600),H('hostile',LANES[1],11400,{role:'nurse',already:false,mask:32|128})]},
  {hall:'service-hall',lighting:'low-burnout',uv:true,cast:[H('human',LANES[1],7500)]},
  {hall:'smoke-hall',lighting:'smoke',format:'smoke-screen',uv:true,cast:[H('human',LANES[0],7600,{speed:1.45}),H('hostile',LANES[1],11800,{role:'entity-shadow',already:false,fog:true,mask:8|128,speed:2.2})]},
  {hall:'patient-ward',lighting:'swinging-light',cast:[H('human',LANES[2],7600),H('mimic',LANES[0],9600,{mask:128|2048,mode:'brief'})]},
  {hall:'construction-interior',lighting:'flicker',entrance:'grate',cast:[H('human',LANES[1],7600),H('hostile',LANES[2],11800,{role:'entity-nurse',entry:ENVIRONMENT_ENTRANCES.grate.entry,visible:8400,speed:2.2,pace:'ground-charge'})]},
  {hall:'school',lighting:'low-light',uv:true,cast:[H('human',LANES[0],7400),H('human',LANES[3],9200)]},
  {hall:'rain-hall',lighting:'storm',format:'leak-clear',weather:'ceiling-leak',cast:[H('human',LANES[2],7800)]},
  {hall:'fire-hall',lighting:'fire',format:'fire-2',haze:false,cast:[H('human',LANES[1],7300)]},
  {hall:'school-night',lighting:'blackout',cast:[H('human',LANES[1],7600),H('human',LANES[3],10200)]},
  {hall:'isolation-ward',lighting:'blackout',cast:[H('human',LANES[0],7500),H('mimic',LANES[2],9600,{mask:2048|128,mode:'persistent'}),H('hostile',LANES[1],11800,{role:'entity-crawler',entry:'ceiling-crawl',visible:8200})]}
 ]),
 buildLevel(9,'Observation',[
  {hall:'observation-ward',lighting:'steady',cast:[H('human',LANES[1],7600)]},
  {hall:'observation-ward',lighting:'low-light',uv:true,cast:[H('human',LANES[0],7400),H('human',LANES[3],9200)]},
  {hall:'nurses-station',lighting:'flicker',brownout:true,fault:2600,cast:[H('human',LANES[2],7600),H('mimic',LANES[0],9600,{mask:32768|2048,mode:'brownout'})]},
  {hall:'service-hall',lighting:'low-light',format:'exhaust-2',weather:'pipe-mist',uv:true,cast:[H('human',LANES[1],7800)]},
  {hall:'patient-ward',lighting:'burnout',uv:true,cast:[H('human',LANES[0],7200),H('human',LANES[3],9000)]},
  {hall:'smoke-hall',lighting:'smoke',format:'smoke-screen',uv:true,cast:[H('human',LANES[1],7500,{speed:1.55}),H('hostile',LANES[2],11800,{role:'entity-tall',already:false,fog:true,mask:1|32|512,speed:2.3})]},
  {hall:'school-night',lighting:'swinging-light',cast:[H('human',LANES[1],7600),H('hostile',LANES[3],11800,{role:'entity-chorus',entry:'peek-left',visible:8400})]},
  {hall:'isolation-ward',lighting:'low-burnout',uv:true,cast:[H('human',LANES[0],7400)]},
  {hall:'rain-hall',lighting:'storm',format:'rain-muddy',cast:[H('human',LANES[2],7700),H('human',LANES[0],9500)]},
  {hall:'fire-hall',lighting:'fire',format:'fire-1',haze:false,cast:[H('human',LANES[1],7400)]},
  {hall:'observation-ward',lighting:'blackout',cast:[H('human',LANES[1],7600)]},
  {hall:'observation-ward',lighting:'blackout',cast:[H('human',LANES[0],7600),H('mimic',LANES[3],9400,{mask:128|2048,mode:'persistent'})]}
 ]),
 buildLevel(10,'Pipe decks',[
  {hall:'service-hall',lighting:'steady',cast:[H('human',LANES[1],7600),H('human',LANES[2],9400)]},
  {hall:'service-hall',lighting:'low-light',format:'exhaust-1',weather:'burst-pipe',uv:true,cast:[H('human',LANES[0],7800)]},
  {hall:'construction-interior',lighting:'flicker',format:'burst-pipe',weather:'burst-pipe',uv:true,cast:[H('human',LANES[1],7600),H('hostile',LANES[2],11400,{role:'mechanic',already:false,mask:4|16|256})]},
  {hall:'nurses-station',lighting:'swinging-light',cast:[H('human',LANES[2],7600),H('mimic',LANES[3],9800,{mask:2048|128,mode:'persistent'})]},
  {hall:'smoke-hall',lighting:'smoke',format:'exhaust-2',weather:'pipe-mist',uv:true,cast:[H('human',LANES[0],7500),H('human',LANES[3],9300)]},
  {hall:'smoke-hall',lighting:'smoke',format:'smoke-screen',uv:true,cast:[H('human',LANES[1],7400,{speed:1.6}),H('hostile',LANES[0],11800,{role:'entity-shadow',already:false,fog:true,mask:8|128,speed:2.25})]},
  {hall:'patient-ward',lighting:'low-burnout',entrance:'side',cast:[H('human',LANES[1],7600),H('human',-0.96,10400,{entry:ENVIRONMENT_ENTRANCES.side.entry,visible:6600})]},
  {hall:'school-night',lighting:'flicker',cast:[H('human',LANES[2],7400),H('hostile',LANES[1],11200,{role:'orderly',already:false,mask:4|128|256})]},
  {hall:'rain-hall',lighting:'storm',format:'leak-muddy',weather:'ceiling-leak',cast:[H('human',LANES[0],7700)]},
  {hall:'fire-hall',lighting:'fire',format:'fire-2',haze:false,cast:[H('human',LANES[1],7300),H('human',LANES[3],9100)]},
  {hall:'service-hall',lighting:'blackout',cast:[H('human',LANES[1],7600)]},
  {hall:'construction-interior',lighting:'blackout',entrance:'grate',cast:[H('human',LANES[0],7600),H('hostile',LANES[2],11800,{role:'entity-nurse',entry:ENVIRONMENT_ENTRANCES.grate.entry,visible:8400,speed:2.25,pace:'ground-charge'})]}
 ]),
 buildLevel(11,'Cross hazards',[
  {hall:'patient-ward',lighting:'steady',cast:[H('human',LANES[0],7500),H('human',LANES[3],9300)]},
  {hall:'school-night',lighting:'low-light',uv:true,cast:[H('human',LANES[1],7400)]},
  {hall:'isolation-ward',lighting:'flicker',entrance:'hatch',cast:[H('human',LANES[2],7600),H('hostile',LANES[1],11600,{role:'entity-crawler',entry:ENVIRONMENT_ENTRANCES.hatch.entry,visible:8200,pace:'ground-charge'})]},
  {hall:'service-hall',lighting:'low-light',format:'exhaust-1',weather:'burst-pipe',uv:true,cast:[H('human',LANES[1],7800),H('mimic',LANES[3],9800,{mask:32768|2048,mode:'brownout'})]},
  {hall:'fire-hall',lighting:'fire',format:'fire-1',haze:false,cast:[H('human',LANES[0],7300)]},
  {hall:'smoke-hall',lighting:'smoke',format:'smoke-screen',uv:true,cast:[H('human',LANES[1],7400,{speed:1.65}),H('hostile',LANES[0],11800,{role:'entity-tall',already:false,fog:true,mask:1|32|512,speed:2.35})]},
  {hall:'rain-hall',lighting:'storm',format:'leak-clear',weather:'ceiling-leak',cast:[H('human',LANES[2],7700),H('human',LANES[0],9500)]},
  {hall:'construction-interior',lighting:'low-burnout',uv:true,cast:[H('human',LANES[1],7400),H('hostile',LANES[2],11400,{role:'entity-heavy',already:true})]},
  {hall:'observation-ward',lighting:'burnout',uv:true,cast:[H('human',LANES[0],7200)]},
  {hall:'nurses-station',lighting:'swinging-light',cast:[H('human',LANES[1],7600),H('mimic',LANES[3],9600,{mask:128|2048,mode:'brief'})]},
  {hall:'school-night',lighting:'blackout',cast:[H('human',LANES[1],7600)]},
  {hall:'isolation-ward',lighting:'blackout',cast:[H('human',LANES[0],7500),H('human',LANES[3],10100),H('mimic',LANES[2],9800,{mask:2048|128,mode:'persistent'})]}
 ]),
 buildLevel(12,'Last descent',[
  {hall:'isolation-ward',lighting:'steady',cast:[H('human',LANES[1],7600)]},
  {hall:'patient-ward',lighting:'low-light',entrance:'side',cast:[H('human',LANES[1],7600),H('human',-0.96,10400,{entry:ENVIRONMENT_ENTRANCES.side.entry,visible:6600})]},
  {hall:'school-night',lighting:'flicker',cast:[H('human',LANES[0],7500),H('hostile',LANES[2],11400,{role:'security',already:false,mask:32|128})]},
  {hall:'smoke-hall',lighting:'smoke',format:'exhaust-2',weather:'pipe-mist',uv:true,cast:[H('human',LANES[1],7700),H('human',LANES[3],9500)]},
  {hall:'fire-hall',lighting:'fire',format:'fire-2',haze:false,cast:[H('human',LANES[0],7300)]},
  {hall:'smoke-hall',lighting:'smoke',format:'smoke-screen',uv:true,cast:[H('human',LANES[2],7400,{speed:1.7}),H('hostile',LANES[1],11800,{role:'entity-shadow',already:false,fog:true,mask:8|128,speed:2.3})]},
  {hall:'rain-hall',lighting:'storm',format:'rain-muddy',cast:[H('human',LANES[1],7600),H('mimic',LANES[3],9600,{mask:128|2048,mode:'brief'})]},
  {hall:'construction-interior',lighting:'low-burnout',entrance:'grate',uv:true,cast:[H('human',LANES[0],7500),H('hostile',LANES[2],11800,{role:'entity-nurse',entry:ENVIRONMENT_ENTRANCES.grate.entry,visible:8400,speed:2.3,pace:'ground-charge'})]},
  {hall:'observation-ward',lighting:'burnout',uv:true,cast:[H('human',LANES[1],7200),H('human',LANES[3],9000)]},
  {hall:'service-hall',lighting:'flicker',cast:[H('human',LANES[2],7600),H('hostile',LANES[0],11400,{role:'entity-crawler',entry:'ceiling-crawl',visible:8000})]},
  {hall:'school-night',lighting:'blackout',cast:[H('human',LANES[1],7600)]},
  {hall:'construction-interior',lighting:'blackout',entrance:'grate',cast:[H('human',LANES[0],7600),H('mimic',LANES[3],9400,{mask:32768|128,mode:'persistent'}),H('hostile',LANES[1],11800,{role:'entity-nurse',entry:ENVIRONMENT_ENTRANCES.grate.entry,visible:8400,speed:2.2,pace:'ground-charge'})]}
 ]),
 buildLevel(13,'Night wards',[
  {hall:'patient-ward',lighting:'low-light',cast:[H('human',LANES[1],7500),H('human',LANES[3],9300)]},
  {hall:'isolation-ward',lighting:'flicker',entrance:'hatch',cast:[H('human',LANES[0],7600),H('hostile',LANES[2],11600,{role:'entity-crawler',entry:ENVIRONMENT_ENTRANCES.hatch.entry,visible:8200,pace:'ground-charge'})]},
  {hall:'nurses-station',lighting:'swinging-light',cast:[H('human',LANES[2],7600),H('mimic',LANES[1],9600,{mask:128|2048,mode:'brief'})]},
  {hall:'observation-ward',lighting:'burnout',uv:true,cast:[H('human',LANES[0],7200)]},
  {hall:'school-night',lighting:'low-burnout',uv:true,cast:[H('human',LANES[1],7400),H('hostile',LANES[3],11400,{role:'orderly',already:false,mask:4|128|256})]},
  {hall:'smoke-hall',lighting:'smoke',format:'smoke-screen',uv:true,cast:[H('human',LANES[2],7500,{speed:1.55}),H('hostile',LANES[0],11800,{role:'entity-shadow',already:false,fog:true,mask:8|128,speed:2.25})]},
  {hall:'service-hall',lighting:'low-light',format:'exhaust-1',weather:'burst-pipe',uv:true,cast:[H('human',LANES[1],7800)]},
  {hall:'rain-hall',lighting:'storm',format:'leak-muddy',weather:'ceiling-leak',cast:[H('human',LANES[0],7700),H('human',LANES[3],9500)]},
  {hall:'fire-hall',lighting:'fire',format:'fire-2',haze:false,cast:[H('human',LANES[1],7300)]},
  {hall:'construction-interior',lighting:'flicker',cast:[H('human',LANES[2],7600),H('hostile',LANES[1],11400,{role:'mechanic',already:false,mask:4|16})]},
  {hall:'patient-ward',lighting:'blackout',cast:[H('human',LANES[1],7600)]},
  {hall:'isolation-ward',lighting:'blackout',cast:[H('human',LANES[0],7500),H('mimic',LANES[3],9600,{mask:2048|128,mode:'persistent'})]}
 ]),
 buildLevel(14,'Deep service',[
  {hall:'service-hall',lighting:'steady',cast:[H('human',LANES[0],7600),H('human',LANES[2],9400)]},
  {hall:'construction-interior',lighting:'low-light',format:'burst-pipe',weather:'burst-pipe',uv:true,cast:[H('human',LANES[1],7800)]},
  {hall:'construction-interior',lighting:'flicker',entrance:'grate',cast:[H('human',LANES[1],7600),H('hostile',LANES[2],11800,{role:'entity-nurse',entry:ENVIRONMENT_ENTRANCES.grate.entry,visible:8400,speed:2.25,pace:'ground-charge'})]},
  {hall:'nurses-station',lighting:'swinging-light',cast:[H('human',LANES[2],7600),H('mimic',LANES[0],9800,{mask:32768|2048,mode:'brownout'})]},
  {hall:'smoke-hall',lighting:'smoke',format:'exhaust-2',weather:'pipe-mist',uv:true,cast:[H('human',LANES[1],7500),H('human',LANES[3],9300)]},
  {hall:'observation-ward',lighting:'burnout',uv:true,cast:[H('human',LANES[0],7200),H('hostile',LANES[1],11600,{role:'entity-heavy',already:true})]},
  {hall:'patient-ward',lighting:'low-burnout',entrance:'side',cast:[H('human',LANES[1],7600),H('human',-0.96,10400,{entry:ENVIRONMENT_ENTRANCES.side.entry,visible:6600})]},
  {hall:'school-night',lighting:'flicker',cast:[H('human',LANES[2],7400),H('hostile',LANES[1],11200,{role:'security',already:false,mask:32|128})]},
  {hall:'rain-hall',lighting:'storm',format:'rain-muddy',cast:[H('human',LANES[0],7700)]},
  {hall:'fire-hall',lighting:'fire',format:'fire-1',haze:false,cast:[H('human',LANES[1],7400),H('human',LANES[3],9100)]},
  {hall:'service-hall',lighting:'blackout',cast:[H('human',LANES[1],7600)]},
  {hall:'construction-interior',lighting:'blackout',entrance:'grate',cast:[H('human',LANES[0],7600),H('mimic',LANES[3],9400,{mask:128|2048,mode:'brief'}),H('hostile',LANES[2],11800,{role:'entity-crawler',visible:8000,pace:'ground-charge'})]}
 ]),
 buildLevel(15,'Ground line',[
  {hall:'isolation-ward',lighting:'steady',cast:[H('human',LANES[1],7600)]},
  {hall:'patient-ward',lighting:'low-light',cast:[H('human',LANES[0],7500),H('human',LANES[3],9300)]},
  {hall:'school',lighting:'flicker',cast:[H('human',LANES[2],7600),H('hostile',LANES[1],11400,{role:'nurse',already:false,mask:32|128})]},
  {hall:'smoke-hall',lighting:'smoke',format:'smoke-screen',uv:true,cast:[H('human',LANES[1],7400,{speed:1.7}),H('hostile',LANES[0],11800,{role:'entity-tall',already:false,fog:true,mask:1|32|512,speed:2.35})]},
  {hall:'fire-hall',lighting:'fire',format:'fire-2',haze:false,cast:[H('human',LANES[0],7300)]},
  {hall:'rain-hall',lighting:'storm',format:'leak-clear',weather:'ceiling-leak',cast:[H('human',LANES[2],7700),H('mimic',LANES[3],9600,{mask:2048|128,mode:'persistent'})]},
  {hall:'observation-ward',lighting:'burnout',uv:true,cast:[H('human',LANES[1],7200)]},
  {hall:'construction-interior',lighting:'low-burnout',entrance:'grate',uv:true,cast:[H('human',LANES[0],7500),H('hostile',LANES[2],11800,{role:'entity-nurse',entry:ENVIRONMENT_ENTRANCES.grate.entry,visible:8400,speed:2.3,pace:'ground-charge'})]},
  {hall:'nurses-station',lighting:'swinging-light',cast:[H('human',LANES[1],7600),H('hostile',LANES[3],11800,{role:'entity-chorus',entry:'peek-right',visible:8400})]},
  {hall:'service-hall',lighting:'flicker',cast:[H('human',LANES[2],7600),H('human',LANES[0],9400)]},
  {hall:'school-night',lighting:'blackout',cast:[H('human',LANES[1],7600),H('human',LANES[3],10200)]},
  {hall:'isolation-ward',lighting:'blackout',cast:[H('human',LANES[0],7500),H('mimic',LANES[2],9600,{mask:32768|128,mode:'persistent'}),H('hostile',LANES[1],11800,{role:'entity-crawler',entry:'ceiling-crawl',visible:8200})]}
 ])
]);

export const CAMPAIGN=Object.freeze({id:1,name:'Campaign 1',levelCount:CAMPAIGN_LEVEL_COUNT,get levels(){return CAMPAIGN_LEVELS;}});

export function campaignLevel(level=1){
 if(!Number.isInteger(level)||level<1||level>CAMPAIGN_LEVEL_COUNT)throw Error('Invalid campaign level');
 return CAMPAIGN_LEVELS[level-1];
}
export function campaignLanding(stage,level=1){
 const plan=campaignLevel(level);
 if(!Number.isInteger(stage)||stage<1||stage>plan.landings.length)throw Error('Invalid campaign stage');
 return plan.landings[stage-1];
}
export function campaignStageId(stage,level=1){
 campaignLanding(stage,level);
 return 'c1.L'+level+'.'+stage;
}
export function campaignHall(stage,level=1){
 const hallId=campaignLanding(stage,level).hall;
 return CAMPAIGN_HALLS.find(hall=>hall.hallId===hallId);
}

export function classicEncounter(encounter){
 return {...encounter,runners:encounter.runners.map(runner=>{
  if(runner.nature!=='mimic')return runner;
  const profile={...runner.profile,mutationMask:0,inspection:null};
  const {clue,...rest}=runner;
  return {...rest,nature:'human',profile};
 })};
}

function castRunner(level,stage,index,roles,spec){
 const role=spec.role??pickRole(roles,level*17+stage*3+index);
 if(spec.kind==='human')return human(level,stage,index,role,spec.cross,spec.lane,{...(spec.speed?{speed:spec.speed}:{}),...(spec.entry?{entry:spec.entry}:{}),...(spec.visible!=null?{visibleFromMs:spec.visible}:{})});
 if(spec.kind==='mimic')return mimic(level,stage,index,role,spec.cross,spec.lane,spec.mask??(2048|128),spec.mode??'persistent');
 return hostile(level,stage,index,role,spec.cross,spec.lane,{alreadyHostile:spec.already??true,tellLeadMs:spec.tell??3200,mutationMask:spec.mask??0,fogMutate:!!spec.fog,morph:spec.morph,speed:spec.speed,pace:spec.pace,entry:spec.entry,visibleFromMs:spec.visible});
}

const DARK_LIGHTS=new Set(['blackout','low-light','low-burnout','burnout','cascade','smoke']);
const WEATHER_HALLS=new Set(['fire-hall','rain-hall','smoke-hall']);
const CREATURES=['entity-shadow','entity-crawler','entity-tall','entity-chorus','entity-nurse','entity-heavy'];

function remixRunners(level,stage,plan,runners,roles){
 const roll=((level*47+stage*19)%100)/100;
 const dark=plan.blackout||DARK_LIGHTS.has(plan.lighting)||plan.hall==='school-night';
 const weather=WEATHER_HALLS.has(plan.hall);
 let next=runners.map((runner,index)=>{
  let speed=runner.speed;
  if(weather&&(level+stage+index)%2===0)speed*=1.18;
  if(level>=6)speed*=1+Math.min(.16,(level-5)*.025);
  return {...runner,speed,profile:runner.profile?{...runner.profile,speed}:runner.profile};
 });
 const creatureOf=runner=>String(runner.appearance??'').startsWith('entity-');
 const creatures=list=>list.filter(creatureOf);
 if(creatures(next).length>1){const keep=creatures(next)[0].id;next=next.filter(r=>!creatureOf(r)||r.id===keep);}
 const hostiles=()=>next.filter(r=>r.nature==='hostile').length;
 const creatureFloor=(level+stage)%3===0&&!(level===1&&stage<=2);
 if(next.length<4&&hostiles()<2&&creatures(next).length===0&&creatureFloor){
  const cross=Math.min(10800,Math.max(7600,...next.map(r=>r.crossingMs),0));
  const role=CREATURES[(level+stage)%CREATURES.length];
  const shadow=role==='entity-shadow';
  const peek=!shadow&&dark&&(level+stage)%2===0;
  const window=shadow?3200:peek?2800:2600;
  const entry=shadow?(stage%2?'side-left':'side-right'):peek?(stage%2?'peek-left':'peek-right'):'corridor';
  next.push(hostile(level,stage,next.length+4,role,Math.max(cross,window+800),LANES[(level+stage)%4],{alreadyHostile:true,speed:role==='entity-crawler'?1.45:shadow?1.18:1.28,entry,visibleFromMs:0,pace:role==='entity-crawler'?'ground-charge':undefined}));
 }
 if(next.length<4&&hostiles()<2&&(level+stage)%4===0&&!(level===1&&stage<=2)){
  const lead=Math.min(...next.map(r=>r.crossingMs));
  const leadIn=(level+stage)%8===0;
  const cross=leadIn?Math.max(4600,lead-800):Math.min(10400,Math.max(lead+700,6800));
  const role=pickRole(roles,level*9+stage*4);
  next.push(hostile(level,stage,next.length+5,role,cross,LANES[(stage+2)%4],{alreadyHostile:true,mutationMask:MASKS[(level+stage)%MASKS.length],tellLeadMs:2800,speed:1.35,visibleFromMs:0}));
 }
 if(!next.length)next.push(human(level,stage,1,pickRole(roles,level+stage),6400,LANES[stage%4]));
 const used=new Set(),hostileLanes=new Set();
 next=next.map(r=>{
  let crossing=r.crossingMs;
  while(used.has(crossing))crossing+=40;
  used.add(crossing);
  let lane=r.lane;
  if(r.nature==='hostile'){
   if([...hostileLanes].some(taken=>Math.abs(taken-lane)<.2))lane=LANES.find(candidate=>![...hostileLanes].some(taken=>Math.abs(taken-candidate)<.2))??lane;
   hostileLanes.add(lane);
  }
  const side=['side-left','side-right','peek-left','peek-right'].includes(r.entry);
  const visible=r.nature==='hostile'?0:Math.min(r.visibleFromMs??0,Math.max(0,crossing-(side?2800:700)));
  return {...r,lane,crossingMs:crossing,visibleFromMs:visible};
 }).sort((a,b)=>a.crossingMs-b.crossingMs||Number(b.nature==='hostile')-Number(a.nature==='hostile'));
 return next.slice(0,4);
}

const KEEP_DARK=new Set(['low-light','smoke','low-burnout','burnout','blackout']);
function brightenCampaignLighting(level,stage,lighting,blackout){
 if(blackout)return 'blackout';
 if(level===1&&stage===2)return lighting;
 if(lighting==='cascade')return lighting;
 if(!KEEP_DARK.has(lighting))return lighting;
 // Floors 8 and 1 stay blackout. Other dark halls stay scarce so most stops
 // are a readable hall, a fixture effect, or steady light.
 if((level+stage)%4===0)return lighting;
 if(lighting==='smoke'&&(level+stage)%5===0)return lighting;
 return (level+stage)%2?'flicker':'steady';
}

export function campaignEncounter(_seed,stage,roster={}){
 const level=campaignLevel(roster.level??1),plan=campaignLanding(stage,level.id),roles=rosterRoles(roster);
 let lighting=plan.blackout?'blackout':plan.lighting;
 if(!plan.blackout&&stage===4&&level.id%3===0)lighting='cascade';
 lighting=brightenCampaignLighting(level.id,stage,lighting,plan.blackout);
 const pace=level.pace==='pressure'?.90:1.08;
 const authored=plan.cast.map((spec,index)=>castRunner(level.id,stage,index,roles,{...spec,cross:Math.round(spec.cross*pace)}));
 const runners=remixRunners(level.id,stage,plan,authored,roles);
 const extra={format:plan.format??null,weather:plan.weather??null,uvScan:!!plan.uv||lighting==='blackout'||lighting==='cascade',haze:plan.haze,brownout:!!plan.brownout,cabinFaultMs:plan.fault,cascade:lighting==='cascade'?{farMs:900,midFarMs:1800,midNearMs:2700,nearMs:4000,holdMs:2800,recover:level.id%2===0}:null};
 if(plan.entrance){
  const entrance=ENVIRONMENT_ENTRANCES[plan.entrance];
  extra.entrance={kind:plan.entrance,startMs:plan.entrance==='side'?6200:8200,openMs:800};
  if(entrance&&plan.hall!==entrance.hallId)throw Error('Entrance hall mismatch');
 }
 const encounter=landing(level.id,stage,plan.hall,lighting,runners,extra);
 return roster.mode==='classic'?classicEncounter(encounter):encounter;
}

export function campaign02Options(seed,roster={}){
 const base=candidate02Options(seed,roster,false);
 const level=campaignLevel(roster.level??1);
 const startStage=Number.isInteger(roster.startStage)?roster.startStage:1;
 const mode=roster.mode==='classic'?'classic':'nightmare';
 return {...base,stages:level.landings.length,startFloor:CAMPAIGN_START_FLOOR,startStage,campaign:true,campaignLevel:level.id,campaignLevels:CAMPAIGN_LEVEL_COUNT,campaignLevelName:level.name,campaignPace:level.pace,rescueQuota:level.rescue,campaignMode:mode,antiTurtle:true,skipTransit:true,inspectMs:5000,descentTiming:true,floorPlan:[...level.floors],hallPlan:level.landings.map(landing=>({hallId:landing.hall,lighting:landing.lighting,format:landing.format??null,weather:landing.weather??null})),stageCapacityPlan:authoredStageCapacity([...level.caps]),encounterFactory:(s,stage)=>campaignEncounter(s,stage,{...roster,mode,level:level.id}),...(Array.isArray(roster.savedCabin)?{savedCabin:roster.savedCabin}:{}),...(roster.savedStats?{savedStats:roster.savedStats}:{}),...(Number.isInteger(roster.savedOpportunities)?{savedOpportunities:roster.savedOpportunities}:{})};
}
