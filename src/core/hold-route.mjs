import {demoEncounter,demoOptions} from './demo-route.mjs';
import {characterProfile} from './character-profile.mjs';
import {floorSeed} from './transit.mjs';
export function holdEncounter(seed,stage){
 const e=demoEncounter(seed,stage),people=e.runners.filter(r=>r.nature!=='hostile'),h=e.runners.find(r=>r.nature==='hostile');
 if(!h||!people.length)return e;
 const mode=Math.floor(floorSeed(seed,stage,0x619a)*4),first=people[0].crossingMs,last=people.at(-1).crossingMs;
 const at=mode===0?Math.max(3200,first-1700):mode===1?first:mode===2?Math.round((first+last)/2):h.crossingMs;
 const threat={...h,...(h.appearance==='nurse'&&floorSeed(seed,stage,0x413b)<.35?{impactMode:'scratch'}:{}),entry:'corridor',visibleFromMs:0,crossingMs:at,spawnDistance:h.speed*at/1000,profile:{...h.profile,tellLeadMs:Math.max(2800,h.profile.tellLeadMs)}};
 return {...e,runners:[...people,threat].sort((a,b)=>a.crossingMs-b.crossingMs||Number(b.nature==='hostile')-Number(a.nature==='hostile'))};
}
export function holdReview(seed,stage){
 const times=stage===1?[7600,5200]:stage===2?[5900,5900]:[6700,5500];
 const make=(nature,appearance,index,speed,lane,crossingMs)=>({id:'cast-hold-'+stage+'-'+index,nature,appearance,variant:0,speed,lane,crossingMs,visibleFromMs:0,profile:{...characterProfile(seed,stage,index,nature),appearance,speed,...(nature==='hostile'?{alreadyHostile:true,morph:'face-warp',mutationMask:stage===2?12:3,tellLeadMs:3200}:{})}});
 const human=make('human',stage===2?'visitor':'patient',0,1.2,-.5,times[0]);
 const hostile={...make('hostile',stage===2?'doctor':'nurse',1,stage===3?1.55:1.2,.5,times[1]),impactMode:stage===3?'scratch':'punch',postReject:stage===2?'return':'retreat'};
 return {runners:[human,hostile].sort((a,b)=>a.crossingMs-b.crossingMs||Number(b.nature==='hostile')-Number(a.nature==='hostile')),lighting:'steady',brownout:false};
}
export function holdOptions(seed,review=false){return {...demoOptions(seed),holdMode:true,encounterFactory:review?holdReview:holdEncounter};}
