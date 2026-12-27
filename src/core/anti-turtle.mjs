import {floorSeed} from './transit.mjs';
import {characterProfile} from './character-profile.mjs';
import {DOOR_HITS} from './door-threat.mjs';
export const ANTI_TURTLE=Object.freeze({panicAt:4000,leaveMin:9000,leaveMax:15000,hostileLead:1800,leaveSpan:5200,lingerMin:2800,lingerMax:5500,firstGrace:3000,peekHoldMin:1600,peekHoldMax:2800,peekSpan:2550,peekFaceHoldMs:720,blackoutMs:1500,revealMs:700,shareLeadMs:4000,lingerChance:.65,peekHeadFrac:.72,peekFaceAt:.84,sandwichGraceMs:4800,sandwichApproachMs:2200});
export const PEEK_SCARE_MASK=2048;
export function peekScareMask(peeking,peekFace,base=0){
 if(!peeking||!peekFace)return base;
 return base;
}
export const GLASS_PEEK_EDGES=Object.freeze(['left','right','bottom','top','corner-left','corner-right']);
const idSalt=id=>Array.from(String(id)).reduce((n,c)=>n+c.charCodeAt(0),0);
export function civilianLeavePlan(seed,stage,id,waitingAt,{firstLanding=false,hostilePressure=false}={}){
 const span=ANTI_TURTLE.leaveMax-ANTI_TURTLE.leaveMin;
 const leaveAt=waitingAt+ANTI_TURTLE.leaveMin+Math.floor(floorSeed(seed,stage,0xa71e+idSalt(id))*(span+1))+(firstLanding?ANTI_TURTLE.firstGrace:0)-(hostilePressure?ANTI_TURTLE.hostileLead:0);
 const panicAt=waitingAt+ANTI_TURTLE.panicAt;
 return {panicAt,leaveAt:Math.max(panicAt+800,leaveAt),leaveEnd:Math.max(panicAt+800,leaveAt)+ANTI_TURTLE.leaveSpan,leaving:false,panicked:false};
}
export function pressuredLeave(plan,now){
 if(!plan?.leaveAt)return plan;
 const leaveAt=Math.max(now+800,plan.leaveAt-ANTI_TURTLE.hostileLead);
 return {...plan,leaveAt,leaveEnd:leaveAt+ANTI_TURTLE.leaveSpan};
}
export function holdLeaveUntil(plan,clearAt,now=0,waitingAt=plan?.waitingAt){
 if(!plan?.leaveAt||!Number.isFinite(clearAt))return plan;
 const cap=(Number.isFinite(waitingAt)?waitingAt:now)+28000;
 const leaveAt=Math.min(cap,Math.max(plan.leaveAt,clearAt+ANTI_TURTLE.sandwichGraceMs,now+800));
 return {...plan,leaveAt,leaveEnd:leaveAt+ANTI_TURTLE.leaveSpan,heldForClear:true};
}
export function threatClearAt(contact){
 if(!contact)return null;
 if(Number.isFinite(contact.retreatEnd))return contact.retreatEnd;
 if(Number.isFinite(contact.retreatAt))return contact.retreatAt;
 return null;
}
export function sandwichClearAt({contacts=[],approaching=[],linger=null,hidden=[],now=0,openedAt=0}={}){
 let clearAt=null;
 const consider=at=>{if(Number.isFinite(at))clearAt=clearAt==null?at:Math.max(clearAt,at);};
 for(const contact of contacts)consider(threatClearAt(contact));
 if(linger?.holdUntil)consider(linger.holdUntil);
 for(const runner of approaching){
  if(runner?.nature!=='hostile')continue;
  const arrive=openedAt+(runner.crossingMs??0);
  if(arrive>=now-200)consider(arrive+ANTI_TURTLE.sandwichApproachMs);
 }
 return clearAt;
}
export function lingerGapMs(seed,stage,id){
 return ANTI_TURTLE.lingerMin+Math.floor(floorSeed(seed,stage,0xb33c+idSalt(id))*(ANTI_TURTLE.lingerMax-ANTI_TURTLE.lingerMin+1));
}
export function returnStyle(leaveMode,seed,stage,id){
 if(leaveMode==='peek')return 'peek';
 if(leaveMode==='center')return 'center';
 return floorSeed(seed,stage,0xc41a+idSalt(id))<.46?'peek':'side';
}
export function peekEdge(seed,stage,id,forced=null){
 if(forced&&GLASS_PEEK_EDGES.includes(forced))return forced;
 return GLASS_PEEK_EDGES[Math.floor(floorSeed(seed,stage,0x91ab+idSalt(id)+Math.imul(seed>>>0,0x9e3779b1))*GLASS_PEEK_EDGES.length)];
}
export function standLane(seed,stage,id){
 return floorSeed(seed,stage,0xd51f+idSalt(id))<.5?-.42:.42;
}
export function glassPeekEntry(edge){return 'glass-peek-'+edge;}
export function peekHoldMs(seed,stage,id){
 return ANTI_TURTLE.peekHoldMin+Math.floor(floorSeed(seed,stage,0xc41b+idSalt(id))*(ANTI_TURTLE.peekHoldMax-ANTI_TURTLE.peekHoldMin+1));
}
export function peekCommits(seed,stage,id){return floorSeed(seed,stage,0xc41c+idSalt(id))>=.34;}
export function peekFaceAppears(seed,stage,id){return floorSeed(seed,stage,0xf4ce+idSalt(id))<.5;}
export function peekBeat(age,span=ANTI_TURTLE.peekSpan){
 return age<Math.max(1,span)*ANTI_TURTLE.peekHeadFrac?'head':'torso';
}
export function lingerReturnHit(seed,stage,id){
 const hits=DOOR_HITS.filter(hit=>hit!=='stare');
 return hits[Math.floor(floorSeed(seed,stage,0x7e21+idSalt(id))*hits.length)];
}
export function waitPhase(now,plan){
 if(!plan)return 'wait';
 if(plan.leaveEnd&&now>=plan.leaveEnd)return 'gone';
 if(plan.leaveAt&&now>=plan.leaveAt)return 'leaving';
 if(plan.panicAt&&now>=plan.panicAt)return 'panic';
 return 'wait';
}
export function civilianSharesSealedWindow(person,now,openedAt=0){
 if(!person||person.nature==='hostile')return false;
 if(person.waitingAt||person.waiting)return true;
 const arriveAt=openedAt+(person.crossingMs??0);
 return arriveAt>=now&&arriveAt-now<=ANTI_TURTLE.shareLeadMs;
}
export function sharedCivilianWindow({waiting=[],approaching=[],now=0,openedAt=0}={}){
 return [...waiting,...approaching].some(person=>civilianSharesSealedWindow(person,now,openedAt));
}
export function shouldUseAntiTurtleHostile({seed=1,stage=1,id='',waiting=[],approaching=[],now=0,openedAt=0,blocked=false}={}){
 if(blocked)return false;
 if(!sharedCivilianWindow({waiting,approaching,now,openedAt}))return false;
 return floorSeed(seed,stage,0xa71f+idSalt(id))<ANTI_TURTLE.lingerChance;
}
export function legacyHostileReject(seed,stage,forced=null){
 if(forced&&forced!=='linger')return forced;
 return ['retreat','return','camp'][Math.floor(floorSeed(seed,stage,0x91a2)*3)];
}
export function antiTurtleLanding(seed=1,{fixture=null,peek=null}={}){
 const hostileFirst=fixture==='hostile-first';
 const forcedPeek=GLASS_PEEK_EDGES.includes(peek)?peek:null;
 const make=(id,nature,appearance,index,lane,crossingMs,extra={})=>({id,nature,appearance,variant:0,speed:1.2,lane,crossingMs,visibleFromMs:0,profile:{...characterProfile(seed,1,index,nature),appearance,speed:1.2,mutationMask:0,tellLeadMs:nature==='hostile'?3200:0,alreadyHostile:nature==='hostile',morph:nature==='hostile'?'face-warp':null},...extra});
 const runners=hostileFirst?[
  make('turtle-nurse','hostile','nurse',1,.42,5600,{impactMode:'punch',...(forcedPeek?{peekEdge:forcedPeek}:{})}),
  make('turtle-patient','human','patient',0,-.46,11800),
  make('turtle-doctor','human','doctor',2,-.18,13600)
 ]:[
  make('turtle-patient','human','patient',0,-.46,6400),
  make('turtle-nurse','hostile','nurse',1,.42,7900,{impactMode:'punch',...(forcedPeek?{peekEdge:forcedPeek}:{})}),
  make('turtle-doctor','human','doctor',2,-.18,9800)
 ];
 return {lighting:'steady',brownout:false,runners:runners.sort((a,b)=>a.crossingMs-b.crossingMs||Number(b.nature==='hostile')-Number(a.nature==='hostile'))};
}
