import {floorSeed} from './transit.mjs';
import {castImpact} from '../dev/cast-impacts.mjs';
import {castIntensity} from '../dev/cast-timing.mjs';
export const PATTERNS=Object.freeze(['stare','tap','punch','ram']);
export const DOOR_HITS=Object.freeze(['stare','scratch','sparks','jar','blood','blood-smear','blood-heavy','blood-slather','blood-slather-2','dust','light','heavy','heavier','glass','menace','blackout']);
export const MENACE_CROSS_MS=1500,MENACE_WIND_MS=520,MENACE_HOLD_MS=260;
const menaceLaneAbs=base=>Math.max(.46,Math.abs(base)||.46);
export function menaceCrosses(seed,stage,id=''){return 2+Math.floor(floorSeed(seed,stage,0x4d3e+Array.from(String(id)).reduce((n,c)=>n+c.charCodeAt(0),0))*2);}
export function menaceHits(contact,startLane,crosses,strength){
 const start=startLane<0?-1:1,hits=[{at:contact+180,kind:'menace',side:start,strength,index:0}];
 let t=180+MENACE_HOLD_MS,side=start;
 for(let i=0;i<crosses;i++){t+=MENACE_CROSS_MS+MENACE_WIND_MS;side=-side;hits.push({at:contact+t,kind:'menace',side,strength,index:i+1});t+=MENACE_HOLD_MS;}
 return hits;
}
export function menaceState(now,contact,base=0,crosses=2){
 const start=(base<0?-1:1)*menaceLaneAbs(base),age=Math.max(0,now-contact);
 let t=age,from=start,to=-start;
 if(t<180+MENACE_HOLD_MS)return {lane:start,walking:false,side:start<0?-1:1};
 t-=180+MENACE_HOLD_MS;
 for(let i=0;i<crosses;i++){
  if(t<MENACE_CROSS_MS){const u=t/MENACE_CROSS_MS,ease=u*u*(3-2*u);return {lane:from+(to-from)*ease,walking:true,side:to<0?-1:1};}
  t-=MENACE_CROSS_MS;
  if(t<MENACE_WIND_MS+MENACE_HOLD_MS)return {lane:to,walking:false,side:to<0?-1:1};
  t-=MENACE_WIND_MS+MENACE_HOLD_MS;from=to;to=-to;
 }
 return {lane:from,walking:false,side:from<0?-1:1};
}
export function menaceLane(now,contact,base=0,crosses=2){return menaceState(now,contact,base,crosses).lane;}
export function threatPattern(seed,stage){return PATTERNS[Math.floor(floorSeed(seed,stage,0x29b9)*PATTERNS.length)];}
export function doorThreatPlan({seed,stage,hostile,latchAt,holdMs=0}){
 if(!hostile)return null;
 const contact=Math.max(latchAt+80,hostile.thresholdAt),picked=hostile.lingerReturned?(hostile.impactMode??castImpact(hostile.appearance)??threatPattern(seed,stage)):(castImpact(hostile.appearance)??hostile.impactMode??threatPattern(seed,stage)),mode=picked==='rattle'?'menace':picked;
 const rhythms={stare:[],tap:[180,920,1860,2920],punch:[100,980,1960,3040],ram:[180,1280,2580],scratch:[150,1180,2360],headbang:[180,1280,2480],sparks:[140,1120,2260],jar:[200,1480],blood:[160,1240,2460],'blood-smear':[180,1100,2200],'blood-heavy':[160,1280,2500],'blood-slather':[200,1400,2700],'blood-slather-2':[200,1400,2700],dust:[220,1420,2740],light:[180,1280,2520],heavy:[160,1240,2480],heavier:[180,1460,2920],glass:[140,1080,2140,3280],blackout:[240,1480]};
 const strength={tap:.23,scratch:.28,punch:.68,headbang:.82,ram:1,sparks:.7,jar:.86,blood:.55,'blood-smear':.7,'blood-heavy':.95,'blood-slather':1.2,'blood-slather-2':1.35,dust:.78,light:.38,heavy:1,heavier:1.35,glass:.5,menace:.62,blackout:.7,stare:0};
 const scale=castIntensity(hostile.appearance),force=(strength[mode]??.6)*scale;
 const crosses=mode==='menace'?menaceCrosses(seed,stage,hostile.id):0;
 const hits=mode==='menace'?menaceHits(contact,hostile.lane??0,crosses,force):(rhythms[mode]??rhythms.punch).map((dt,i)=>({at:contact+dt,kind:mode,side:hostile.lane<0?-1:1,strength:force,index:i}));
 return {id:hostile.id,contact,mode,hits,departAt:latchAt+holdMs,crosses,startLane:hostile.lane??0};
}
// Door coupling drops smoothly as the originating landing moves away.
export function landingCoupling(offset){return Math.max(0,1-Math.abs(offset)/1.35)**1.5;}
export function impactDisplacement(hit,now,coupling=1){
 const span=hit?.kind==='heavier'?780:450;
 if(!hit||now<hit.at||now-hit.at>span)return 0;
 const t=(now-hit.at)/1000;
 return hit.strength*coupling*(hit.kind==='heavier'?8.6:4.8)*Math.exp(-t*(hit.kind==='heavier'?8:12))*Math.sin(t*(hit.kind==='heavier'?118:95));
}
export function impactPose(mode,hit,now){
 if(mode==='scratch'){const t=hit?now-hit.at:Infinity;return t<140?2:t<420?3:t<680?4:0;}
 if(mode==='stare')return 0;
 if(['sparks','jar','blood','blood-smear','blood-heavy','blood-slather','blood-slather-2','dust','light','heavy','heavier','glass','menace','blackout'].includes(mode)){if(!hit||now-hit.at>680)return mode==='heavy'||mode==='heavier'?6:mode==='blackout'||mode==='light'?0:2;const t=now-hit.at;return t<180?4:t<400?5:7;}
 if(!hit||now-hit.at>680)return mode==='tap'?2:mode==='punch'?3:6;
 const t=now-hit.at;
 return mode==='tap'?(t<180?1:2):mode==='punch'?(t<180?4:5):(mode==='ram'||mode==='headbang')?(t<240?7:6):0;
}
