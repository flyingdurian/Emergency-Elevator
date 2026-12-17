import {floorSeed} from './transit.mjs';
export const PATTERNS=Object.freeze(['stare','tap','punch','ram']);
export function threatPattern(seed,stage){return PATTERNS[Math.floor(floorSeed(seed,stage,0x29b9)*PATTERNS.length)];}
export function doorThreatPlan({seed,stage,hostile,latchAt,holdMs=0}){
 if(!hostile)return null;
 const contact=Math.max(latchAt+80,hostile.thresholdAt),mode=hostile.impactMode??threatPattern(seed,stage);
 const rhythms={stare:[],tap:[180,520,1040,1560],punch:[100,550,1110,1800],ram:[180,920,1710],scratch:[150,820,1530],headbang:[180,860,1530]};
 const hits=rhythms[mode].map((dt,i)=>({at:contact+dt,kind:mode,side:hostile.lane<0?-1:1,strength:mode==='tap'?.23:mode==='scratch'?.20:mode==='punch'?.68:mode==='headbang'?.82:1,index:i}));
 return {id:hostile.id,contact,mode,hits,departAt:latchAt+holdMs};
}
// Door coupling drops smoothly as the originating landing moves away.
export function landingCoupling(offset){return Math.max(0,1-Math.abs(offset)/1.35)**1.5;}
export function impactDisplacement(hit,now,coupling=1){
 if(!hit||now<hit.at||now-hit.at>450)return 0;
 const t=(now-hit.at)/1000;
 return hit.strength*coupling*4.8*Math.exp(-t*12)*Math.sin(t*95);
}
export function impactPose(mode,hit,now){
 if(mode==='scratch'){const t=hit?now-hit.at:Infinity;return t<110?2:t<300?3:t<420?4:0;}
 if(!hit||now-hit.at>420)return mode==='stare'?0:mode==='tap'?2:mode==='punch'?3:6;
 const t=now-hit.at;
 return mode==='tap'?(t<120?1:2):mode==='punch'?(t<120?4:5):(mode==='ram'||mode==='headbang')?(t<170?7:6):0;
}
