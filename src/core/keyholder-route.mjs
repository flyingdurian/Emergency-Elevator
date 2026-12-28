// Campaign 3: Keyholder. Pure deterministic simulation; renderer/input are adapters.
import {createKeyholderShowcaseEncounter,keyholderShowcaseBeatsBetween,keyholderShowcaseCivilianProgress,keyholderShowcaseStage} from './keyholder-showcase.mjs';
// Each landing uses fresh lock cuts and an ordered shift card; memorizing a
// previously solved sequence never solves the next floor.
export const KEYHOLDER_STOPS_PER_LEVEL=12;
export const KEYHOLDER_LEVELS=Object.freeze([
 {id:1,name:'First Shift',keys:2,threatBonusMs:3300},
 {id:2,name:'Interlock Drill',keys:2,threatBonusMs:1800},
 {id:3,name:'Isolation Wing',keys:3,threatBonusMs:2200},
 {id:4,name:'Red Shift',keys:3,threatBonusMs:1000},
 {id:5,name:'Power Fault',keys:3,threatBonusMs:600},
 {id:6,name:'Night Transfer',keys:3,threatBonusMs:200},
 {id:7,name:'Pressure Lock',keys:4,threatBonusMs:1200},
 {id:8,name:'Last Descent',keys:4,threatBonusMs:0}
]);
export const KEYHOLDER_LEVEL_COUNT=KEYHOLDER_LEVELS.length;
export const KEY_PROFILES=Object.freeze([
 {id:'K1',cuts:[0,1,3,2],metal:'steel'},
 {id:'K2',cuts:[2,0,1,3],metal:'brass'},
 {id:'K3',cuts:[3,2,0,1],metal:'steel'},
 {id:'K4',cuts:[1,3,2,0],metal:'brass'},
 {id:'K5',cuts:[0,3,1,2],metal:'steel'},
 {id:'K6',cuts:[2,1,3,0],metal:'brass'},
 {id:'K7',cuts:[1,0,2,3],metal:'steel'}
]);
const CIVILIANS=Object.freeze(['doctor','nurse','patient','security','janitor','visitor','grandmother','courier','orderly','student','mechanic','retiree']);
const CREATURES=Object.freeze(['entity-nurse','entity-jaw','entity-heavy','entity-shadow-bare','entity-ward','entity-mannequin']);
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
function random(seed){
 let s=seed>>>0;
 return ()=>{s=(Math.imul(s,1664525)+1013904223)>>>0;return s/4294967296;};
}
function mixedSeed(seed,level,stop){
 let s=(Number(seed)||1)>>>0;
 for(const value of [level,stop,0x4b4559]){s^=Math.imul(value+0x9e3779b9,0x85ebca6b);s=Math.imul(s^(s>>>16),0x7feb352d)>>>0;}
 return s>>>0;
}
const shuffled=(list,rng)=>{
 const a=[...list];
 for(let i=a.length-1;i>0;i--){const j=Math.floor(rng()*(i+1));[a[i],a[j]]=[a[j],a[i]];}
 return a;
};
export function keyProfile(id){return KEY_PROFILES.find(p=>p.id===id)??null;}
export function makeKeyholderEncounter(seed=1,level=1,stop=1){
 if(!Number.isInteger(level)||level<1||level>KEYHOLDER_LEVEL_COUNT)throw RangeError('Invalid Keyholder level');
 if(!Number.isInteger(stop)||stop<1||stop>KEYHOLDER_STOPS_PER_LEVEL)throw RangeError('Invalid Keyholder stop');
 const plan=KEYHOLDER_LEVELS[level-1],rng=random(mixedSeed(seed,level,stop));
 const keys=shuffled(KEY_PROFILES,rng).slice(0,5);
 const sequence=shuffled(keys,rng).slice(0,plan.keys+(level<5&&stop>=9?1:0)).map(k=>k.id);
 const count=2+Math.floor(rng()*(level>=4?3:2));
 const civilians=Array.from({length:count},(_,i)=>({
  id:'civilian-'+i,role:CIVILIANS[Math.floor(rng()*CIVILIANS.length)],
  lane:(i-(count-1)/2)*.57,startMs:Math.round(150+i*175+rng()*250),
  boardAtMs:Math.round(2050+i*(2050+rng()*620)+rng()*400)
 }));
 const mutant=rng()<.29;
 const hostileRole=mutant?CIVILIANS[Math.floor(rng()*CIVILIANS.length)]:CREATURES[Math.floor(rng()*CREATURES.length)];
 const threatStartMs=4600+Math.round(rng()*1000);
 // Hard-floor margins avoid impossible key sequences when boarding is delayed.
 const lastBoard=civilians[civilians.length-1].boardAtMs;
 const threatArrivalMs=Math.max(lastBoard+4700,14000+plan.threatBonusMs+Math.round(rng()*2350)-(stop%6)*240);
 const panicStartMs=Math.min(
  threatArrivalMs-3500,
  Math.max(threatStartMs+700,lastBoard-(level>=4?1800:850)+Math.round(rng()*1150))
 );
 const anomaly=(stop+level)%5===0?'relay-delay':(stop+level)%7===0?'stiff-turn':null;
 return {seed,level,stop,name:plan.name,keys,sequence,civilians,
  hostile:{role:hostileRole,mutant,tags:mutant?['cyclops-eye']:[],lane:rng()*.7-.35},
  threatStartMs,threatArrivalMs,panicStartMs,
  anomaly,landing:['maintenance','patient-ward','isolation-wing','utility','surgical-ward'][Math.floor(rng()*5)],
  requiredRescues:Math.max(1,count-1),bonusThreats:level>=5&&stop%3===0?1:0};
}
// Human acceleration begins only after panic becomes audible; the same
// corrected arrival time is used by logic and sprite projection.
export function keyholderBoardAtMs(encounter,civilian){
 const time=civilian.boardAtMs,panic=encounter.panicStartMs;
 return time>panic?Math.round(panic+(time-panic)*.72):time;
}
// A rescue shortfall makes later landings harder. Emergency departure is still
// possible, but repeatedly abandoning everybody is no longer a winning tactic.
// The adjusted deadline always preserves a fixed post-boarding safety margin.
export function keyholderPressure(encounter,rescueDebt=0){
 const penalty=Math.min(2600,Math.max(0,Number(rescueDebt)||0)*650);
 if(!penalty)return encounter;
 const lastBoard=encounter.civilians.at(-1).boardAtMs;
 const arrival=Math.max(lastBoard+3400,encounter.threatArrivalMs-penalty);
 return {...encounter,threatArrivalMs:arrival,
  panicStartMs:Math.min(encounter.panicStartMs,arrival-3100)};
}

// Piecewise motion: people don't accelerate until the panic audio occurs.
// Visual position and logical boarding both reach the same adjusted deadline.
export function keyholderCivilianProgress(encounter,civilian,now){
 const start=civilian.startMs,finish=civilian.boardAtMs;
 if(now<=start)return 0;
 const boarding=keyholderBoardAtMs(encounter,civilian);
 if(boarding===finish||now<=encounter.panicStartMs)return keyholderShowcaseCivilianProgress(encounter,civilian,now,clamp((now-start)/(finish-start),0,1));
 const panic=encounter.panicStartMs;
 const before=clamp((panic-start)/(finish-start),0,1);
 return keyholderShowcaseCivilianProgress(encounter,civilian,now,
  clamp(before+(1-before)*(now-panic)/Math.max(1,boarding-panic),0,1));
}

export function createKeyholderSession({seed=1,level=1,stop=1,carry=null,showcase=false}={}){
 if(showcase){level=1;stop=1;}
 let rescueDebt=clamp(Number(carry?.rescueDebt)||0,0,8),
     emergencyEscapes=Math.max(0,Number(carry?.emergencyEscapes)||0);
 let encounter=showcase?createKeyholderShowcaseEncounter(makeKeyholderEncounter(seed,1,1)):
  keyholderPressure(makeKeyholderEncounter(seed,level,stop),rescueDebt);
 let time=0,phase='boarding',view='hall',chosen=null,inserted=null,turnAmount=0,progress=0,jamUntil=0,armReadyAt=null,door=0,closeAt=null;
 let rescuedTotal=carry?.rescued??0,abandonedTotal=carry?.abandoned??0,mistakesTotal=carry?.mistakes??0,cleared=carry?.cleared??0;
 let boarded=new Set(),misses=0,log=[],events=[];
 const emit=(kind,message)=>{const item={kind,message,at:Math.round(time)};events.push(item);log.push(item);if(log.length>8)log.shift();};
 const panic=()=>time>=encounter.panicStartMs&&phase==='boarding';
 const threatRemaining=()=>Math.max(0,encounter.threatArrivalMs-time);
 function snapshot(){
  return {seed,level,stop,phase,view,now:Math.round(time),encounter,
   showcase:!!showcase,showcaseStage:keyholderShowcaseStage(encounter,time),
   selectedKey:chosen,insertedKey:inserted,turnAmount,progress,door,jamRemainingMs:Math.max(0,jamUntil-time),
   boarded:[...boarded],boardedCount:boarded.size,civilianCount:encounter.civilians.length,
   rescuedTotal,abandonedTotal,mistakesTotal,cleared,misses,rescueDebt,emergencyEscapes,
   requiredRescues:encounter.requiredRescues,quotaMet:boarded.size>=encounter.requiredRescues,
   armed:progress===encounter.sequence.length&&(armReadyAt===null||time>=armReadyAt),
   threatRemainingMs:threatRemaining(),threatProgress:clamp((time-encounter.threatStartMs)/(encounter.threatArrivalMs-encounter.threatStartMs),0,1),
   panic:panic(),log:[...log],events:[...events]};
 }
 function tick(deltaMs){
  const dt=clamp(Number(deltaMs)||0,0,160);if(phase==='failed'||phase==='complete'||phase==='clear')return snapshot();
  const before=time;time+=dt;
  if(phase==='boarding'){
   for(const c of encounter.civilians)if(!boarded.has(c.id)&&time>=keyholderBoardAtMs(encounter,c)){
    boarded.add(c.id);emit('board',c.role+' boarded');
    if(showcase&&boarded.size===encounter.requiredRescues)
     emit('load-ready','CABIN LOAD CONTACT — final tumbler can turn now');
   }
   if(armReadyAt!==null&&before<armReadyAt&&time>=armReadyAt)emit('armed','Interlock relay engaged — seal available');
   if(before<encounter.threatStartMs&&time>=encounter.threatStartMs)emit('steps','Footsteps in the hallway');
   for(const beat of keyholderShowcaseBeatsBetween(encounter,before,time))emit(beat.kind,beat.message);
   if(!showcase&&before<encounter.panicStartMs&&time>=encounter.panicStartMs)emit('panic','Passengers hear something approaching');
   if(!showcase&&before<encounter.threatArrivalMs-2100&&time>=encounter.threatArrivalMs-2100)emit('rush','Something is running toward the elevator');
   if(time>=encounter.threatArrivalMs){phase='failed';emit('breach','Hostile reached the open cabin');}
  }else if(phase==='closing'){
   door=clamp((time-closeAt)/720,0,1);
   if(time>=encounter.threatArrivalMs&&door<1){phase='failed';emit('breach','Door failed to seal in time');}
   else if(door>=1){
    phase='clear';
    const shortfall=Math.max(0,encounter.requiredRescues-boarded.size);
    if(shortfall){rescueDebt=clamp(rescueDebt+shortfall,0,8);emergencyEscapes++;}
    else rescueDebt=Math.max(0,rescueDebt-1);
    rescuedTotal+=boarded.size;abandonedTotal+=encounter.civilians.length-boarded.size;cleared++;
    if(showcase&&encounter.threatArrivalMs-time<2300)
     emit('impact','Something slams into the closed elevator door. The lock holds.');
    emit('sealed','Landing sealed; departure authorized');
   }
  }
  return snapshot();
 }
 const chooseKey=id=>{
  if(phase!=='boarding'||view!=='keys'||inserted!==null||jamUntil>time||!encounter.keys.some(k=>k.id===id))return false;
  chosen=id;return true;
 };
 const insertKey=()=>{
  if(phase!=='boarding'||view!=='keys'||inserted!==null||!chosen||jamUntil>time)return false;
  if(chosen!==encounter.sequence[progress]){
   misses++;mistakesTotal++;jamUntil=time+(misses%3===0?1050:430);emit('wrong','The teeth stop against solid metal');chosen=null;return false;
  }
  inserted=chosen;chosen=null;turnAmount=0;emit('insert','Key seats in the interlock');return true;
 };
 const turnKey=amount=>{
  if(phase!=='boarding'||view!=='keys'||inserted===null||jamUntil>time)return false;
  const needed=encounter.anomaly==='stiff-turn'?1.28:1;
  const delta=clamp(Number(amount)||0,0,1.75);
  // Physical final detent: the rescue cabin's load contact prevents
  // the last 18% of rotation until the final passenger is aboard.
  // Pre-seating and partial turning are permitted. Procedural remains unchanged.
  if(showcase&&progress===encounter.sequence.length-1&&boarded.size<encounter.requiredRescues){
   const previous=turnAmount;
   turnAmount=Math.min(.82,turnAmount+delta);
   if(previous<.82&&turnAmount===.82)
    emit('load-hold','LOAD CONTACT OPEN — the last tumbler cannot release until everyone boards');
   return false;
  }
  turnAmount=clamp(turnAmount+delta,0,needed);
  if(turnAmount>=needed){
   progress++;inserted=null;turnAmount=0;
   const final=progress===encounter.sequence.length;
   if(final&&encounter.anomaly==='relay-delay')armReadyAt=time+650;
   emit(final?(armReadyAt!==null?'relay':'armed'):'turn',final?(armReadyAt!==null?'Relay engaging — keep listening':'Departure interlock ARMED'):'Tumblers released');
   return true;
  }
  return false;
 };
 const look=direction=>{
  if(!['hall','keys'].includes(direction)||phase==='complete'||
     (phase==='failed'&&(!showcase||direction!=='hall')))return false;
  view=direction;return true;
 };
 const closeDoor=()=>{
  if(phase!=='boarding'||(showcase&&view!=='hall')||progress!==encounter.sequence.length||(armReadyAt!==null&&time<armReadyAt))return false;
  phase='closing';closeAt=time;door=0;
  emit('closing',boarded.size<encounter.requiredRescues?'Emergency departure; rescue quota missed':'Closing the elevator doors');
  return true;
 };
 const nextFloor=()=>{
  if(phase!=='clear')return false;
  if(showcase){phase='complete';emit('complete','Keyholder 2.0 showcase concluded');return true;}
  if(stop===KEYHOLDER_STOPS_PER_LEVEL){if(level===KEYHOLDER_LEVEL_COUNT){phase='complete';emit('complete','Keyholder campaign completed');return true;}level++;stop=1;}
  else stop++;
  encounter=keyholderPressure(makeKeyholderEncounter(seed,level,stop),rescueDebt);
  time=0;phase='boarding';view='hall';chosen=null;inserted=null;turnAmount=0;progress=0;jamUntil=0;armReadyAt=null;door=0;closeAt=null;boarded=new Set();misses=0;log=[];events=[];
  emit('arrival','Landing '+stop+' · '+KEYHOLDER_LEVELS[level-1].name);
  return true;
 };
 const drainEvents=()=>{const out=events;events=[];return out;};
 emit('arrival','Landing '+stop+' · '+encounter.name);
 return {snapshot,tick,chooseKey,insertKey,turnKey,look,closeDoor,nextFloor,drainEvents};
}
