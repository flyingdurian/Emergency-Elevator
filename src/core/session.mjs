import {rememberVisibleMirrorCue} from './public-mirror-evidence.mjs';
import {safeStageCapacity} from './variable-cabin-capacity.mjs';
import {DOOR_FAULT,chooseDoorFault,inspectionTension,panelPowerAt} from './cabin-systems.mjs';
import {createCabinTension} from './cabin-tension.mjs';
import {BOARDING_MS,CABIN_BOARDING_MS,leaveDuration,uncannyPeekPose,lingerStandPose,contactApproach,disengagePose,boardingPose} from './continuous-presentation.mjs';
import {INSPECTION,inspectionBeat,cabinPower,scheduledFlicker,scheduledBeat,publicInspectionCue} from './urgent-inspection.mjs';
import {distressEvent,distressPose,distressVibration,contactEvent,contactPose,contactVibration} from './door-distress.mjs';
import {doorThreatPlan,landingCoupling,impactDisplacement,impactPose,menaceState} from './door-threat.mjs';
import {rescueResult} from './rescue-score.mjs';
export const HOSTILE_RUN_MS=1000,HOSTILE_FACE_MS=320,HOSTILE_LUNGE_MS=HOSTILE_RUN_MS+HOSTILE_FACE_MS;
import {routeFloor,floorAppearance,transitView,floorSeed} from './transit.mjs';
import {characterProfile,approachPresentation,inspectionPresentation,followingPresentation} from './character-profile.mjs';
import {entityContactMotion} from './entity-behavior.mjs';
import {entranceState} from './environment-entrance.mjs';
import {civilianLeavePlan,pressuredLeave,holdLeaveUntil,sandwichClearAt,lingerGapMs,waitPhase,peekEdge,standLane,shouldUseAntiTurtleHostile,legacyHostileReject,lingerReturnHit,peekFaceAppears,ANTI_TURTLE} from './anti-turtle.mjs';
import {descentPauseMs,descentTravelMs} from './descent-timing.mjs';

function rng(seed) {
  let n=seed>>>0;
  return ()=>{n=(n+0x6D2B79F5)>>>0;let t=n;t=Math.imul(t^(t>>>15),t|1);t^=t+Math.imul(t^(t>>>7),t|61);return ((t^(t>>>14))>>>0)/4294967296;};
}

export function generateEncounter(seed,stage) {
  const r=rng((seed^Math.imul(stage,0x9e3779b1))>>>0);
  const pick=a=>a[Math.floor(r()*a.length)];
  const int=(a,b)=>a+Math.floor(r()*(b-a+1));
  const tier=Math.floor((stage-1)/10);
  const traits=["eyes","badge","neck","hands","breathing"];
  // Passenger count and threat presence are independent. Empty and threat-only landings are intentional.
  const count=stage===1?1:int(0,3);
  const hostile=stage===1||r()<Math.min(.76,.40+tier*.04);
  const runners=[];
  let crossing=int(2700,3500);
  const delayed=stage>1&&count>0&&r()<.36;
  if(delayed)crossing+=int(2000,5300);
  const layout=pick(["steady","low-light","swinging-light"]);
  const add=(nature,at,index,extra={})=>{
    const clue=nature==="mimic"?pick(traits):null;
    const profile=characterProfile(seed,stage,index,nature,clue);
    const {speed,appearance,variant}=profile;
    runners.push({id:`S${stage}-${index}`,nature,appearance,variant,profile,clue,
      benign:nature==="human"&&r()<.28?pick(["limp","tremor","torn-badge"]):null,
      speed,lane:int(-2,2)*.34,crossingMs:at,spawnDistance:speed*at/1000,...extra});
    return runners.at(-1);
  };
  for(let i=0;i<count;i++){
    const late=delayed||i>0&&stage>1&&r()<.20;
    const side=stage>1&&r()<.30;
    if(late&&!delayed&&i>0)crossing+=int(900,1700);
    const entry=side?pick(["side-left","side-right"]):"corridor";
    const visibleFromMs=late||side?Math.max(0,crossing-int(2600,3500)):0;
    add(stage>1&&r()<Math.min(.36,.10+tier*.025)?"mimic":"human",crossing,i,{entry,visibleFromMs});
    crossing+=int(900,1500);
  }
  if(hostile){
    const reveal=stage===1?"blend":pick(["blend","already-hostile","shadow-emergence","ceiling-drop",...(count?["shadow-follow"]:[])]);
    const lead=Math.max(1450,2900-tier*145)+int(0,350);
    const last=runners.at(-1)?.crossingMs??0;
    const at=Math.max(last+lead+350,int(3400,4700)+(stage>1&&count===0&&r()<.35?int(1800,4800):0));
    const follow=reveal==="shadow-follow"?runners.at(-1):null;
    const visibleFromMs=follow?Math.max(0,last-int(150,650)):["shadow-emergence","ceiling-drop"].includes(reveal)?at-lead:0;
    const entry=reveal==="ceiling-drop"?"ceiling":follow?"shadow-follow":"corridor";
    const threat=add("hostile",at,count,{visibleFromMs,reveal,entry});
    if(follow){threat.lane=follow.lane;threat.profile={...threat.profile,cadence:follow.profile.cadence,phase:follow.profile.phase};}
    threat.profile={...threat.profile,tellLeadMs:lead,morph:reveal==="shadow-emergence"||reveal==="ceiling-drop"?"dark-emergence":reveal==="already-hostile"?"face-warp":threat.profile.morph,alreadyHostile:reveal==="already-hostile"};
  }
  return {runners,lighting:stage===1?"steady":layout,brownout:r()<.30};
}

export function validateEncounter(e,closeMs=350,marginMs=250,independent=false) {
  if(!e||!Array.isArray(e.runners)||e.runners.length>4)throw Error("Invalid runner count");
  const ids=new Set();
  if(e.runners.filter(r=>r.nature!=="hostile").length>3||e.runners.filter(r=>r.nature==="hostile").length>(independent?2:1))throw Error("Invalid encounter composition");
  let previous=-1;
  for(const r of e.runners){
    if(!r.id||ids.has(r.id)||!["human","hostile","mimic"].includes(r.nature)||!Number.isInteger(r.crossingMs)||(independent?r.crossingMs<previous:r.crossingMs<=previous)||r.crossingMs>18000)throw Error("Invalid runner order or identity");
    if(r.nature==="mimic"&&!r.clue)throw Error("Mimic requires clue");
    if(r.visibleFromMs!==undefined&&(!Number.isInteger(r.visibleFromMs)||r.visibleFromMs<0||r.crossingMs-r.visibleFromMs<closeMs+marginMs))throw Error("Unfair emergence window");
    ids.add(r.id);
    if(!independent&&r.nature==="hostile"&&previous>=0&&r.crossingMs-previous<closeMs+marginMs)throw Error("Unfair closure window");
    previous=r.crossingMs;
  }
  for(const r of e.runners)if(r.followId){const leader=e.runners.find(a=>a.id===r.followId);if(!leader||leader.nature!=='human'||leader.crossingMs>=r.crossingMs)throw Error('Invalid follower relationship');if(r.nature==='hostile'&&r.crossingMs-leader.crossingMs<closeMs+Math.max(1000,marginMs))throw Error('Unfair concealed follower window');}
  return e;
}

const NARROW_LIGHT=new Set(['low-light','blackout','smoke','cascade','flicker','low-burnout','burnout']);
const FOG_HOLD_MS=1400;
function applyFogMutationHold(encounter){
 if(!encounter)return encounter;
 const runners=encounter.runners.map(r=>{
  if(r.nature!=='hostile'||!r.profile?.fogMutate||r.profile?.alreadyHostile)return r;
  return {...r,crossingMs:Math.min(18000,r.crossingMs+FOG_HOLD_MS),fogHoldMs:FOG_HOLD_MS};
 }).sort((a,b)=>a.crossingMs-b.crossingMs||Number(b.nature==='hostile')-Number(a.nature==='hostile'));
 const used=new Set();
 for(const r of runners){let crossing=r.crossingMs;while(used.has(crossing)&&crossing<18000)crossing+=40;r.crossingMs=Math.min(18000,crossing);used.add(r.crossingMs);}
 runners.sort((a,b)=>a.crossingMs-b.crossingMs||Number(b.nature==='hostile')-Number(a.nature==='hostile'));
 return {...encounter,runners};
}
function applyNarrowReveal(encounter){
 if(!encounter||!NARROW_LIGHT.has(encounter.lighting))return encounter;
 const runners=encounter.runners.map(r=>{
  const peek=['peek-left','peek-right'].includes(r.entry);
  const late=r.nature==='hostile'&&(r.visibleFromMs??0)>0;
  if(r.nature!=='hostile'||(!peek&&!late))return r;
  const crossingMs=Math.min(18000,r.crossingMs+1000);
  return {...r,crossingMs,narrowReveal:true,revealIdleMs:1000};
 }).sort((a,b)=>a.crossingMs-b.crossingMs||Number(b.nature==='hostile')-Number(a.nature==='hostile'));
  const used=new Set();
  for(const r of runners){let crossing=r.crossingMs;while(used.has(crossing)&&crossing<18000)crossing+=40;r.crossingMs=Math.min(18000,crossing);used.add(r.crossingMs);}
  runners.sort((a,b)=>a.crossingMs-b.crossingMs||Number(b.nature==='hostile')-Number(a.nature==='hostile'));
  return {...encounter,runners};
}
function narrowRevealPose(r,held,elapsed){
 if(!r.narrowReveal)return held;
 const since=elapsed-(r.visibleFromMs??0),peek=['peek-left','peek-right'].includes(r.entry),peekMs=peek?1050:0,idle=r.revealIdleMs??1000;
 if(since<peekMs||since>=peekMs+idle)return held;
 return {...held,lane:0,projectionLane:0,distance:Math.max(held.distance??2.2,2.2),frame:0,idleHold:true,cue:held.cue,cueProgress:held.cue?1:held.cueProgress};
}

export function createSession(options={}) {
  const seed=(options.seed??1)>>>0, stages=options.stages??10, capacity=options.capacity??15;
  const startFloor=options.startFloor??stages;
  const startStage=options.startStage??1;
  const floorPlan=Array.isArray(options.floorPlan)?options.floorPlan:null;
  if(!Number.isInteger(startStage)||startStage<1||startStage>stages)throw Error("Invalid session options");
  if(floorPlan){
    if(floorPlan.length!==stages||floorPlan.some((floor,index)=>!Number.isInteger(floor)||floor<1||floor>100||(index>0&&floor>=floorPlan[index-1])))throw Error("Invalid floor plan");
  }else routeFloor(startFloor,stages,startStage);
  const floorFor=stage=>stage>stages?0:floorPlan?floorPlan[stage-1]:routeFloor(startFloor,stages,stage);
  const urgent=!!options.urgentInspection,scheduled=!!options.scheduledInspection,extendedWorld=!!options.extendedWorld;
  const closeMs=Number.isFinite(options.closeMs)?options.closeMs:350, openingMs=Number.isFinite(options.openingMs)?options.openingMs:500, breachGap=Number.isFinite(options.breachGap)?options.breachGap:.58, civilianBreachGap=Number.isFinite(options.civilianBreachGap)?options.civilianBreachGap:breachGap, hostileBreachGap=Number.isFinite(options.hostileBreachGap)?options.hostileBreachGap:breachGap, autoDepartMs=Number.isFinite(options.autoDepartMs)?options.autoDepartMs:0, baseTransitMs=Number.isFinite(options.transitMs)?options.transitMs:urgent?INSPECTION.transitMs:6000, turnMs=extendedWorld?1250:scheduled?950:550, returnMs=650, lookLead=Number.isFinite(options.returnLeadMs)?options.returnLeadMs:returnMs;
  let transitMs=baseTransitMs;
  const factory=options.encounterFactory??generateEncounter,holdMode=!!options.holdMode,persistentBarrier=holdMode&&!!options.persistentBarrier,continuousPresentation=persistentBarrier&&!!options.continuousPresentation,antiTurtle=holdMode&&!!options.antiTurtle;
  if(!Number.isInteger(stages)||stages<1||stages>100||!Number.isInteger(capacity)||capacity<1||capacity>(options.director27&&options.staggeredCabin?27:options.staggeredCabin?26:scheduled?20:15))throw Error("Invalid session options");
  let now=0, stage=startStage, phase="opening", openedAt=openingMs, closingAt=null, latchAt=null, arrival=null;
  let encounter, cursor=0, cabin=[], stageCapacity=capacity, selected=null, direction=0, turnFrom=0,turnTo=0,turnStart=0,turnEnd=0;
  let opportunities=0,lateMissed=0,purgeConfirmed=false,firstTurnAt=null,ejection=null,flickerPlan=null;
  let threat=null,impactCursor=0,lastImpact=null,departureAt=null,departed=false;
  let waiting=[],reopenAt=null,resumeBoardAt=null,closeFrom=1,doorFault=null,faultUsed=false,lunge=null,slipAt=null,stillThereAt=null,lingerReturnAt=null,lingerReturnId=null,linger=null,threatHeard=false,threatClearUntil=0,inspectionLayout=[],panelPress={door:-1e9,down:-1e9},lingerUsedStage=0;
  let bumpUntil=null,bumpHold=0,doorFryAt=null,casualDepartAt=null;
  let operator={lamp:false,intercomAt:-1e9,intercomCalls:0,replyAt:null,responseCount:0,diagnosticAt:-1e9};
  let repairedDoor=null;
  const tensionMeter=options.tensionReview?createCabinTension():null;
  // Each sealed hostile owns its own contact clock, hit cursor and retreat.
  const contacts=new Map(),hiddenThreats=new Map();
  let lookCount=0,observedMirrorMasks=new Map(),blocked=[], revealAt=null, revealed=false, events=[], stats={boarded:0,abandoned:0,purgedHumans:0,purgedMimics:0}, reason=null;
  function log(type,data={}){events.push({at:now,type,...data});}
  function setPhase(p){phase=p;log("phase",{phase:p,stage});}
  function prepare(){
    encounter=validateEncounter(applyFogMutationHold(applyNarrowReveal(factory(seed,stage))),closeMs,250,holdMode);stageCapacity=options.stageCapacityPlan?safeStageCapacity(capacity,options.stageCapacityPlan(seed,stage),cabin.length,encounter.runners.filter(r=>r.nature==='human'||r.nature==='mimic').length):capacity;flickerPlan=scheduled?scheduledFlicker(seed,stage,stages):null;waiting=[];contacts.clear();hiddenThreats.clear();reopenAt=null;resumeBoardAt=null;closeFrom=1;doorFault=null;lunge=null;slipAt=null;stillThereAt=null;lingerReturnAt=null;lingerReturnId=null;linger=null;threatHeard=false;threatClearUntil=0;repairedDoor=null;faultUsed=false;inspectionLayout=[];panelPress={door:-1e9,down:-1e9};opportunities+=encounter.runners.filter(r=>r.nature==="human").length;blocked=[];threat=null;impactCursor=0;lastImpact=null;departureAt=null;departed=false;cursor=0;closingAt=null;latchAt=null;arrival=null;selected=null;purgeConfirmed=false;bumpUntil=null;bumpHold=0;doorFryAt=null;casualDepartAt=null;
    revealAt=null;revealed=false;firstTurnAt=null;lookCount=0;observedMirrorMasks.clear();ejection=null;direction=turnFrom=turnTo=0;turnStart=turnEnd=now;openedAt=now+openingMs;tensionMeter?.resetFloor();setPhase("opening");
  }
  function plannedRideMs(){
    if(options.descentTiming)return descentTravelMs(floorFor(stage),floorFor(stage+1),options.descentTiming===true?undefined:options.descentTiming);
    if(!options.skipTransit)return baseTransitMs;
    const from=floorFor(stage),next=floorFor(stage+1),skip=next>0?Math.max(1,from-next):Math.max(1,from);
    return skip<=2?3400:skip<=4?4100:4900;
  }
  function plannedPauseMs(){return options.descentTiming?descentPauseMs(options.descentTiming===true?undefined:options.descentTiming):0;}
  function angle(t=now){if(t>=turnEnd)return turnTo;if(t<=turnStart)return turnFrom;const x=(t-turnStart)/(turnEnd-turnStart);return turnFrom+(turnTo-turnFrom)*x*x*(3-2*x);}
  function turn(target){turnFrom=angle();turnTo=target;turnStart=now;turnEnd=now+turnMs;direction=target;if(target===180&&phase==='descent')lookCount++;log("camera",{target});}
  function finish(p,why){reason=why;setPhase(p);}
  function board(r){
    if(cabin.some(o=>o.id===r.id))return;
    if(r.nature==="hostile"){lunge={appearance:r.appearance,id:r.id,at:now,mutationMask:r.profile?.mutationMask??r.mutationMask??0,mutationTags:r.profile?.mutationTags??r.mutationTags??[]};if(options.casualMode){doorFryAt=now;casualDepartAt=null;if(phase==='closing'||phase==='sealed'){setPhase('encounter');}}log("hostile-breach",{appearance:r.appearance,id:r.id,mutationMask:lunge.mutationMask});if(options.casualMode)log('door-fry',{id:r.id});return;}
    if(cabin.length>=stageCapacity){
      if(r.nature==="mimic"){finish("failed","mimic-overflow");return;}
      stats.abandoned++;log("capacity-denied",{id:r.id});return;
    }
    const used=new Set(cabin.map(o=>o.slot));let slot=0;while(used.has(slot))slot++;
    cabin.push({...r,slot,boardedStage:stage,boardedAt:now,seenReveal:false});stats.boarded++;log("boarded",{id:r.id,slot});
  }
  function startClosing(){if(phase==='encounter'&&!faultUsed&&holdMode&&options.doorFault){const nearest=encounter.runners.slice(cursor).filter(r=>r.nature==='hostile').reduce((min,r)=>Math.min(min,openedAt+r.crossingMs-now),Infinity);faultUsed=true;const kind=chooseDoorFault(seed,stage,options.doorFault,contacts.size?0:nearest);if(kind){const position=kind==='half'?.48:1;doorFault={active:true,kind,startedAt:now,readyAt:now+Math.ceil(closeMs*(1-position)),lastPressAt:now,presses:0,required:DOOR_FAULT.presses,position};setPhase('door-fault');log('door-malfunction',{kind});return;}}closeFrom=phase==='door-fault'?doorFault.position:phase==="reopening"?Math.min(1,Math.max(0,1-(reopenAt-now)/openingMs)):1;closingAt=now;latchAt=now+Math.ceil(closeMs*closeFrom);bumpUntil=null;bumpHold=0;setPhase("closing");}
  function closeGap(t=now){
    if(phase!=='closing')return phase==='reopening'?Math.max(0,Math.min(1,1-(reopenAt-t)/openingMs)):phase==='encounter'||phase==='opening'?1:0;
    if(bumpUntil!=null&&t<bumpUntil)return bumpHold;
    const origin=bumpUntil!=null?bumpUntil:closingAt,from=bumpUntil!=null?bumpHold:closeFrom;
    return Math.max(0,from-(t-origin)/closeMs);
  }
  function sealedCross(r){
    if(options.casualMode&&phase==='closing'){bumpHold=closeGap();bumpUntil=now+320;latchAt+=320;log('door-bump',{id:r.id,gap:bumpHold});}
    if(r.nature!=="hostile"){const pressure=antiTurtle&&(contacts.size>0||!!linger||[...hiddenThreats.values()].some(a=>a.postReject==='linger'||a.postReject==='return'));let plan=antiTurtle?civilianLeavePlan(seed,stage,r.id,now,{firstLanding:stage===1,hostilePressure:pressure}):{};if(antiTurtle){const clearAt=sandwichClearAt({contacts:[...contacts.values()],approaching:encounter.runners.slice(cursor),linger,hidden:[...hiddenThreats.values()],now,openedAt});if(clearAt!=null)plan=holdLeaveUntil(plan,clearAt,now);}waiting.push({...r,waitingAt:now,distressIndex:0,...plan});log("waiting",{id:r.id});return;}
    const approaching=encounter.runners.slice(cursor).filter(person=>person.nature!=='hostile');
    const lingerBlocked=lingerUsedStage===stage||(lingerUsedStage>0&&lingerUsedStage===stage-1);
    const useLinger=antiTurtle&&!r.lingerReturned&&shouldUseAntiTurtleHostile({seed,stage,id:r.id,waiting,approaching,now,openedAt,blocked:lingerBlocked});
    if(useLinger)lingerUsedStage=stage;
    const behavior=options.casualMode?'camp':useLinger?'linger':legacyHostileReject(seed,stage,r.postReject);
    if(antiTurtle)for(const person of waiting)if(person.leaveAt&&!person.leaving){const blocked=contacts.size>0||!!linger;Object.assign(person,blocked?person:pressuredLeave(person,now));}
    const plan=doorThreatPlan({seed,stage,hostile:{...r,thresholdAt:now,impactMode:r.lingerReturned?lingerReturnHit(seed,stage,r.id):r.impactMode},latchAt:options.casualMode?now-80:now-80});
    if(options.casualMode&&plan?.hits?.length){const lead=plan.hits[0].at-now;if(lead>0)for(const hit of plan.hits)hit.at-=lead;}
    const lastHit=plan.hits.at(-1)?.at??now,wait=plan.mode==='stare'?2200+Math.floor(floorSeed(seed,stage,0x51ee)*2800):1000+Math.floor(floorSeed(seed,stage,0x62af+Array.from(r.id).reduce((n,c)=>n+c.charCodeAt(0),0))*4000);
    const leaveMode=r.leaveMode??['side','center','peek'][Math.floor(floorSeed(seed,stage,0x77a1+Array.from(r.id).reduce((n,c)=>n+c.charCodeAt(0),0))*3)];
    const actor={...r,postReject:behavior,leaveMode,leaveSide:r.leaveSide??(r.lane<0?-1:1)},retreatAt=behavior==="camp"?null:lastHit+wait;
    contacts.set(r.id,{actor,plan,cursor:0,last:null,retreatAt,retreatEnd:retreatAt===null?null:retreatAt+(continuousPresentation?leaveDuration(leaveMode):1400)});
    if(antiTurtle)holdSandwichedCivilians();
    syncThreatCue();
    log("contact",{id:r.id});
  }
  function syncThreatCue(){
    const present=contacts.size>0||!!linger;
    if(present&&!threatHeard){threatHeard=true;log('hostile-present');}
    if(!present&&threatHeard){threatHeard=false;threatClearUntil=now+1700;log('hostile-clear');}
  }
  function holdSandwichedCivilians(){
    if(!antiTurtle)return;
    const clearAt=sandwichClearAt({contacts:[...contacts.values()],approaching:encounter.runners.slice(cursor),linger,hidden:[...hiddenThreats.values()],now,openedAt});
    if(clearAt==null)return;
    for(const person of waiting)if(person.nature!=='hostile'&&person.leaveAt&&!person.leaving)Object.assign(person,holdLeaveUntil(person,clearAt,now,person.waitingAt));
  }
  function startLingerReturn(actor){
    const edge=peekEdge(seed,stage,actor.id,actor.peekEdge),lane=standLane(seed,stage,actor.id),side=actor.leaveSide??(actor.lane<0?-1:1);
    hiddenThreats.delete(actor.id);lingerReturnAt=null;lingerReturnId=null;
    const face=peekFaceAppears(seed,stage,actor.id);
    linger={actor:{...actor,leaveSide:side,lane:actor.lane??lane},edge,standLane:lane,side,phase:'peek',startedAt:now,holdUntil:now+ANTI_TURTLE.peekSpan+(face?ANTI_TURTLE.peekFaceHoldMs:0),screamed:false,commit:true,face};
    log('linger-peek',{id:actor.id,edge,side});
    log('anti-turtle-peek',{id:actor.id,edge,side});
    syncThreatCue();
  }
  function lingerHallLight(){
    if(!antiTurtle)return {style:encounter.lighting??'steady',elapsed:Math.max(0,now-openedAt)};
    if(linger?.phase==='blackout')return {style:'blackout',elapsed:now-linger.startedAt};
    return {style:encounter.lighting??'steady',elapsed:Math.max(0,now-openedAt)};
  }
  function reopen(){
    if(persistentBarrier){reopenAt=now+openingMs;resumeBoardAt=now+Math.round(openingMs*.75);lingerReturnAt=null;lingerReturnId=null;if(contacts.size)slipAt=now+160;setPhase('reopening');return;}
    const pending=encounter.runners.slice(cursor),start=now+openingMs;
    function reschedule(r,at,returning=false){
      const crossingMs=at-openedAt;
      return {...r,entry:returning&&r.entry?.startsWith('environment-')?'corridor':r.entry,followId:undefined,followStyle:undefined,crossingMs,visibleFromMs:returning?start-openedAt:Math.min(r.visibleFromMs??0,start-openedAt),...(returning?{profile:{...r.profile,alreadyHostile:true,tellLeadMs:Math.max(2800,r.profile?.tellLeadMs??0)},reentry:true}: {})};
    }
    const queued=waiting.filter(r=>!r.leaveEnd||now<r.leaveEnd).map((r,i)=>reschedule(r,start+520+i*380));waiting=[];
    lingerReturnAt=null;lingerReturnId=null;linger=null;
    for(const r of pending){
      const original=openedAt+r.crossingMs;
      queued.push(original>=start+(r.nature==="hostile"?2800:350)?r:reschedule(r,start+(r.nature==="hostile"?2800:750)));
    }
    let reentries=0;
    for(const c of contacts.values())queued.push(reschedule(c.actor,start+2800+reentries++*700,true));
    for(const r of hiddenThreats.values())if((r.postReject==="return"||antiTurtle&&r.postReject==="linger")&&!r.reentry)queued.push(reschedule(r,start+3700+reentries++*700,true));
    contacts.clear();hiddenThreats.clear();threat=null;lastImpact=null;impactCursor=0;
    encounter={...encounter,runners:queued.sort((a,b)=>a.crossingMs-b.crossingMs||Number(b.nature==="hostile")-Number(a.nature==="hostile"))};cursor=0;reopenAt=start;setPhase("reopening");
  }
  function departHeld(){
    const remaining=[...waiting,...encounter.runners.slice(cursor)];
    for(const r of remaining)if(r.nature==="human"){stats.abandoned++;if(now-openedAt<(r.visibleFromMs??0))lateMissed++;}
    for(const c of contacts.values())if(!continuousPresentation)c.cursor=c.plan.hits.filter(h=>h.at<=now).length;
    blocked=[...remaining,...Array.from(contacts.values(),c=>c.actor)].map(r=>({...r,thresholdAt:contacts.has(r.id)?now:openedAt+r.crossingMs}));
    waiting=[];linger=null;lingerReturnAt=null;lingerReturnId=null;cursor=encounter.runners.length;inspectionLayout=cabin.map(o=>o.id);const pause=plannedPauseMs();departureAt=now+pause;departed=pause===0;transitMs=plannedRideMs();arrival=departureAt+transitMs;revealAt=departureAt+1800;revealed=false;
    setPhase("descent");
  }
  function seal(){
    if(holdMode){setPhase("sealed");if(options.casualMode&&autoDepartMs>0){casualDepartAt=now+autoDepartMs;log('casual-hold',{until:casualDepartAt});}return;}
    for(let i=cursor;i<encounter.runners.length;i++)if(encounter.runners[i].nature==="human"){stats.abandoned++;if(now-openedAt<(encounter.runners[i].visibleFromMs??0))lateMissed++;}
    blocked=encounter.runners.slice(cursor).map(r=>({...r,thresholdAt:openedAt+r.crossingMs}));
    const hostile=blocked.find(r=>r.nature==="hostile");
    const hold=hostile&&hostile.thresholdAt-now<1500?Math.max(0,Math.min(2500,options.doorImpactHoldMs??0)):0;
    const pause=plannedPauseMs();
    departureAt=now+hold+pause;departed=hold===0&&pause===0;
    threat=doorThreatPlan({seed,stage,hostile,latchAt:now,holdMs:hold});
    cursor=encounter.runners.length;transitMs=plannedRideMs();arrival=departureAt+transitMs;revealAt=departureAt+1800;revealed=false;setPhase("descent");
  }
  function nextWorldEvent(){
    if(lunge&&phase!=='failed')return [lunge.at+HOSTILE_LUNGE_MS,0,'lunge-hit'];
    if(phase==="opening")return [openedAt,0,"open"];
    if(phase==="reopening"&&!persistentBarrier)return [reopenAt,0,"reopen-complete"];
    if(phase==="encounter"||phase==="closing"||phase==="sealed"||phase==="reopening"||phase==='door-fault'){
      const candidates=[];
      if(phase==='reopening')candidates.push([reopenAt,0,'reopen-complete']);
      if(phase==='reopening'&&persistentBarrier&&resumeBoardAt)candidates.push([resumeBoardAt,0,'resume-board']);
      if(slipAt)candidates.push([slipAt,0,'slip-in']);
      if(stillThereAt)candidates.push([stillThereAt,7,'still-there']);
      if(lingerReturnAt&&phase==='sealed')candidates.push([lingerReturnAt,6,'linger-return']);
      if(linger?.phase==='peek'&&linger.face&&!linger.screamed)candidates.push([linger.startedAt+Math.round(ANTI_TURTLE.peekSpan*ANTI_TURTLE.peekFaceAt),5,'linger-scream']);
      if(linger?.phase==='peek')candidates.push([linger.holdUntil,6,'linger-blackout']);
      if(linger?.phase==='blackout')candidates.push([linger.holdUntil,6,'linger-reveal']);
      if(linger?.phase==='reveal')candidates.push([linger.holdUntil,2,'linger-arrive']);
      if(phase==="closing")candidates.push([latchAt,0,"latch"]);
      if(phase==="sealed"&&casualDepartAt)candidates.push([casualDepartAt,0,"casual-depart"]);
      if(phase==="sealed"||persistentBarrier){
        for(const person of waiting)if(person.boardFromDoorAt)candidates.push([person.boardFromDoorAt,0,'door-board',person.id]);
        for(const [id,c] of contacts){
          if(c.cursor<c.plan.hits.length)candidates.push([c.plan.hits[c.cursor].at,2,"impact",id]);
          if(c.retreatAt!==null)candidates.push([c.retreatAt,3,"retreat",id]);
          if(c.retreatEnd!==null)candidates.push([c.retreatEnd,4,"hide",id]);
        }
        for(const r of waiting){
          if(!r.leaving)candidates.push([r.waitingAt+(options.characterDistress?contactEvent(r.distressIndex,r.appearance):distressEvent(r.distressIndex)).at,5,"distress",r.id]);
          if(antiTurtle&&phase==='sealed'&&r.panicAt&&!r.panicked)candidates.push([r.panicAt,5,'panic',r.id]);
          if(antiTurtle&&phase==='sealed'&&r.leaveAt&&!r.leaving)candidates.push([r.leaveAt,5,'civilian-leave',r.id]);
          if(antiTurtle&&phase==='sealed'&&r.leaveEnd)candidates.push([r.leaveEnd,6,'civilian-gone',r.id]);
        }
      }
      // Manual closure only. An empty candidate list leaves the doors open.
      if(cursor<encounter.runners.length)candidates.push([openedAt+encounter.runners[cursor].crossingMs,1,"cross"]);
      return candidates.sort((a,b)=>a[0]-b[0]||a[1]-b[1])[0];
    }
    if(phase==="descent"){
      const candidates=[[arrival,0,"arrive"]];
      if(!departed)candidates.push([departureAt,1,"depart"]);
      if(threat&&impactCursor<threat.hits.length&&threat.hits[impactCursor].at<arrival)candidates.push([threat.hits[impactCursor].at,3,"impact"]);
      for(const [id,c] of contacts){
        if(c.cursor<c.plan.hits.length&&c.plan.hits[c.cursor].at<arrival)candidates.push([c.plan.hits[c.cursor].at,3,'impact',id]);
        if(continuousPresentation&&c.retreatAt!==null&&c.retreatAt<arrival)candidates.push([c.retreatAt,4,'retreat',id]);
        if(continuousPresentation&&c.retreatEnd!==null&&c.retreatEnd<arrival)candidates.push([c.retreatEnd,5,'hide',id]);
      }
      if(!urgent&&!revealed)candidates.push([revealAt,1,"reveal"]);
      if(direction!==0)candidates.push([Math.max(now,arrival-lookLead),2,"return"]);
      return candidates.sort((a,b)=>a[0]-b[0]||a[1]-b[1])[0];
    }
    return null;
  }
  function nextEvent(){const world=nextWorldEvent(),reply=operator.replyAt!==null&&!['failed','extracted'].includes(phase)?[operator.replyAt,6,'intercom-response']:null;return !reply||world&&world[0]<=reply[0]?world:reply;}
  function resolve(event,id){
    switch(event){
      case 'intercom-response':operator.replyAt=null;operator.responseCount++;log('intercom-response',{count:operator.responseCount});break;
      case "open":setPhase("encounter");break;
      case "lunge-hit":finish("failed","hostile-breach");break;
      case "latch":seal();break;
      case "casual-depart":casualDepartAt=null;if(phase==='sealed')departHeld();break;
      case "cross":{const r=encounter.runners[cursor++];if(cabin.some(o=>o.id===r.id))break;const gap=phase==='closing'?closeGap():phase==='reopening'?Math.max(0,Math.min(1,1-(reopenAt-now)/openingMs)):1;const need=r.nature==='hostile'?hostileBreachGap:civilianBreachGap;if(phase==="sealed"||persistentBarrier&&phase==='reopening'&&gap<.75||options.casualMode&&r.nature==='hostile'&&phase==='closing'||holdMode&&phase==='closing'&&gap<need)sealedCross(r);else board(r);break;}
      case "distress":{const r=waiting.find(a=>a.id===id);if(r&&!r.leaving){const index=r.distressIndex++,e=options.characterDistress?contactEvent(index,r.appearance):distressEvent(index);log("door-"+e.type,{id:r.id,appearance:r.appearance,lane:r.lane<0?-.8:.8,variant:e.variant,...(e.strength!=null?{strength:e.strength}:{})});}break;}
      case "panic":{const r=waiting.find(a=>a.id===id);if(r&&!r.panicked){r.panicked=true;log("door-panic",{id:r.id,appearance:r.appearance,lane:r.lane<0?-.8:.8});log("door-knock",{id:r.id,appearance:r.appearance,lane:r.lane<0?-.8:.8,variant:1,strength:1.05});}break;}
      case "civilian-leave":{const r=waiting.find(a=>a.id===id);if(r&&!r.leaving){r.leaving=true;log("civilian-leave",{id:r.id,appearance:r.appearance,lane:r.lane});}break;}
      case "civilian-gone":{const i=waiting.findIndex(a=>a.id===id);if(i>=0){const [r]=waiting.splice(i,1);if(r.nature==="human"){stats.abandoned++;log("civilian-gone",{id:r.id});}}break;}
      case "linger-return":{lingerReturnAt=null;const actor=lingerReturnId?hiddenThreats.get(lingerReturnId):null;lingerReturnId=null;if(actor&&phase==="sealed"){startLingerReturn(actor);log("linger-return",{id:actor.id});}break;}
      case "linger-scream":{if(linger?.phase==='peek'&&!linger.screamed){linger.screamed=true;log('anti-turtle-scream',{id:linger.actor.id,edge:linger.edge});}break;}
      case "linger-blackout":{if(linger?.phase==='peek'){linger.phase='blackout';linger.startedAt=now;linger.holdUntil=now+ANTI_TURTLE.blackoutMs;log('linger-blackout',{id:linger.actor.id});}break;}
      case "linger-reveal":{if(linger?.phase==='blackout'){linger.phase='reveal';linger.startedAt=now;linger.holdUntil=now+ANTI_TURTLE.revealMs;log('linger-reveal',{id:linger.actor.id,lane:linger.standLane});log('anti-turtle-reveal',{id:linger.actor.id,lane:linger.standLane});}break;}
      case "linger-arrive":{const actor=linger?.actor,lane=linger?.standLane;linger=null;if(!actor)break;if(phase==='sealed'||phase==='closing'){sealedCross({...actor,lane:lane??actor.lane,thresholdAt:now,postReject:'retreat',lingerReturned:true});log('linger-arrive',{id:actor.id});}else if(['encounter','reopening'].includes(phase)){board({...actor,lane:lane??actor.lane});}break;}
      case "slip-in":{slipAt=null;const entry=[...contacts.entries()][0];if(entry){contacts.delete(entry[0]);board(entry[1].actor);}break;}
      case "still-there":stillThereAt=null;log('still-there');break;
      case "door-board":{
        const person=waiting.find(a=>a.id===id);
        if(!person)break;
        person.boardFromDoorAt=null;
        if(phase!=='reopening'&&phase!=='encounter')break;
        waiting=waiting.filter(a=>a.id!==id);
        board(person);
        break;}
      case "resume-board":{
        resumeBoardAt=null;
        if(!persistentBarrier||lunge||phase!=='reopening')break;
        for(const person of waiting)if(person.nature!=='hostile'&&!person.leaving&&(!person.leaveEnd||now<person.leaveEnd)&&!person.boardFromDoorAt)person.boardFromDoorAt=now+420;
        break;}
      case "reopen-complete":{
        resumeBoardAt=null;
        setPhase('encounter');
        if(persistentBarrier&&!lunge){
          const lurking=[...hiddenThreats.entries()].find(([,a])=>a.postReject==='return');
          if(lurking){hiddenThreats.delete(lurking[0]);board(lurking[1]);break;}
          const hostiles=waiting.filter(r=>r.nature==='hostile');
          const people=waiting.filter(r=>r.nature!=='hostile'&&(!r.leaveEnd||now<r.leaveEnd));
          waiting=people;
          for(const r of hostiles){board(r);if(lunge)break;}
          if(lunge)break;
          for(const r of people)if(!r.boardFromDoorAt)r.boardFromDoorAt=now+200;
          if(antiTurtle&&!linger)for(const actor of [...hiddenThreats.values()])if(actor.postReject==='linger')startLingerReturn(actor);
        }
        break;}
      case "retreat":{const c=contacts.get(id);if(c){c.retreatAt=null;if(continuousPresentation)c.cursor=c.plan.hits.length;log("retreat",{id});}break;}
      case "hide":{const c=contacts.get(id);if(c){hiddenThreats.set(id,c.actor);contacts.delete(id);if(c.actor.postReject==='return'||c.actor.postReject==='linger')stillThereAt=now+1600;if(antiTurtle&&c.actor.postReject==='linger'&&!c.actor.lingerReturned){lingerReturnId=id;lingerReturnAt=now+lingerGapMs(seed,stage,id);}if(antiTurtle)holdSandwichedCivilians();syncThreatCue();}break;}
      case "return":turn(0);break;
      case "depart":departed=true;log("departure");break;
      case "impact":{
        const c=id?contacts.get(id):null,hit=c?c.plan.hits[c.cursor++]:threat.hits[impactCursor++],coupling=phase==='descent'?couplingAt(now):phase==='sealed'?1:phase==='reopening'?Math.max(0,(reopenAt-now)/openingMs):phase==='closing'?Math.max(0,1-closeFrom+(now-closingAt)/closeMs):0;
        if(coupling>.035){const impact={...hit,coupling};if(c)c.last=impact;else lastImpact=impact;log("door-impact",{...impact,...(id?{id}:{}),...(c?.actor?.appearance?{appearance:c.actor.appearance}:{}),floor:floorFor(stage)});}
        break;
      }
      case "reveal":
        revealed=true;
        if(encounter.brownout)log("brownout",{blackoutMs:400,revealMs:400});
        // Persistent clue is available in rear view after this point, not dependent on flicker.
        for(const o of cabin)if(o.nature==="mimic")o.seenReveal=true;
        break;
      case "arrive":{
        // Candidate02 scheduled inspection allows a missed earlier lighting event; the
         // guaranteed final-floor reveal is the last chance. The legacy urgent
         // route retains its original immediate failure rule.
         if(urgent&&(!scheduled||stage===stages)&&cabin.some(o=>o.nature==="mimic")){finish("failed","uncontained-mimic");break;}
        log("arrival",{floor:floorFor(stage+1)});
        if(selected!==null&&(!options.confirmPurge||purgeConfirmed)){
          const i=cabin.findIndex(o=>o.id===selected);
          if(i>=0){const [o]=cabin.splice(i,1);observedMirrorMasks.delete(o.id);if(o.nature==="mimic")stats.purgedMimics++;else stats.purgedHumans++;log("ejected",{id:o.id});}
        }
        if(!scheduled&&cabin.some(o=>o.nature==="mimic"&&stage-o.boardedStage>=1)){finish("failed","uncontained-mimic");break;}
        if(stage===stages){
          if(cabin.some(o=>o.nature==="mimic"))finish("failed","contaminated-extraction");
          else finish("extracted","ground-floor");
        }else{stage++;prepare();}
        break;
      }
    }
  }
  function advanceTo(t){
    if(!Number.isInteger(t)||t<now)throw Error("Time must be monotonic integer milliseconds");
    for(let e=nextEvent();e&&e[0]<=t;e=nextEvent()){now=e[0];resolve(e[2],e[3]);}
    now=t;
    if(tensionMeter){
      const hit=Math.max(lastImpact?.strength??0,...Array.from(contacts.values(),c=>c.last?.strength??0));
      const remainingHumans=encounter.runners.slice(cursor).some(r=>r.nature==='human'||r.nature==='mimic')||waiting.some(r=>r.nature==='human'||r.nature==='mimic');
      tensionMeter.tick(now,{phase,hit,hostile:encounter.runners.some(r=>r.nature==='hostile'&&now-openedAt>=(r.visibleFromMs??0)),doorThreat:contacts.size>0||!!linger,doorClear:now<threatClearUntil,rescued:cabin.some(o=>o.boardedStage===stage&&o.nature==='human'),remainingHumans,scare:!!lunge,reveal:phase==='descent'&&firstTurnAt!==null&&inspectionBeat(firstTurnAt,now)==='reveal',lighting:encounter.lighting});
    }
    return snapshot();
  }
  function input(action,t=now){
    advanceTo(t);
    // Independent equipment: never changes deadlines, mimic truth, or repair count.
    if(options.modularPanel&&['intercom','emergency-lamp','panel-diagnostic'].includes(action.type)){
      if(phase==='failed'||phase==='extracted')return false;
      if(action.type==='emergency-lamp'){operator.lamp=!operator.lamp;log('emergency-lamp',{enabled:operator.lamp});return true;}
      if(!panelPowerAt(now,openedAt,phase,departureAt,encounter.cabinFaultMs,options.panelPowerFaultMs)){log('panel-dead');return false;}
      if(action.type==='intercom'){if(now-operator.intercomAt<6000)return false;operator.intercomAt=now;operator.intercomCalls++;operator.replyAt=now+1100;log('intercom-call',{count:operator.intercomCalls});return true;}
      if(phase!=='door-fault'||now-operator.diagnosticAt<450)return false;
      operator.diagnosticAt=now;log('panel-diagnostic',{jam:doorFault?.kind,required:doorFault?.required,remaining:Math.max(0,(doorFault?.required??0)-(doorFault?.presses??0))});return true;
    }
    if(options.modularPanel&&['door-toggle','close','reopen','depart'].includes(action.type)){
      if(!panelPowerAt(now,openedAt,phase,departureAt,encounter.cabinFaultMs,options.panelPowerFaultMs)){log('panel-dead');return false;}
      const down=action.type==='depart';panelPress[down?'down':'door']=now;log(down?'panel-down-press':'panel-door-press');
      if(action.type==='door-toggle'){if(['opening','reopening'].includes(phase))return true;if(phase==='closing'){if(options.casualMode)log('door-closing-repeat');return true;}if(options.casualMode&&phase==='sealed')return true;action={...action,type:phase==='sealed'?'reopen':'close'};}
    }
    if(action.type==='close'&&phase==='door-fault'){if(now<doorFault.readyAt||now-doorFault.lastPressAt<DOOR_FAULT.minPressMs)return false;doorFault.lastPressAt=now;doorFault.presses++;log('door-repair-press',{presses:doorFault.presses,required:doorFault.required});if(doorFault.presses>=doorFault.required){doorFault.active=false;repairedDoor={kind:doorFault.kind,at:now,stage};stats.repairs=(stats.repairs??0)+1;log('door-repaired',{kind:doorFault.kind,presses:doorFault.presses});startClosing();}return true;}
    if(action.type==="close"&&(phase==="encounter"||phase==="reopening")){startClosing();return true;}
    if(holdMode&&phase==="sealed"){if(options.casualMode)return action.type==="reopen"||action.type==="depart"?false:true;if(action.type==="reopen"){reopen();return true;}if(action.type==="depart"){departHeld();return true;}}
    if(phase==="descent"&&now<arrival-lookLead){
      if(action.type==="turn"){
        if(options.campaignMode==='classic'||options.casualMode)return false;
        if(urgent&&direction===0&&firstTurnAt===null){
          if(!scheduled&&!options.skipTransit&&now>departureAt+INSPECTION.latestStartMs)return false;
          firstTurnAt=now;log("inspection-start");
          if(options.skipTransit){const inspectMs=Number.isFinite(options.inspectMs)?options.inspectMs:5000;arrival=Math.max(arrival,now+inspectMs+lookLead);transitMs=Math.max(transitMs,arrival-departureAt);}
        }
        turn(direction===0?180:0);return true;
      }
      if(action.type==="select"&&angle()>=160&&cabin.some(o=>o.id===action.id)){
        if(options.tensionReview&&snapshot().tension.blink>.15)return false;
        if(urgent){
          const i=cabin.findIndex(o=>o.id===action.id),o=cabin[i];
          const clue=inspectionCueVisible(o,scheduled?scheduledBeat(now-departureAt,flickerPlan):inspectionBeat(firstTurnAt,now));
          ejection={id:o.id,slot:o.slot,appearance:o.appearance,variant:o.variant,clue:clue?"eyes":null,mutationMask:clue?(o.profile?.mutationMask??2):0,at:now};
          cabin.splice(i,1);if(o.nature==="mimic")stats.purgedMimics++;else stats.purgedHumans++;
          log("ejected",{id:o.id});return true;
        }
        selected=selected===action.id?null:action.id;purgeConfirmed=false;return true;
      }
      if(!urgent&&action.type==="confirm-purge"&&angle()>=160&&selected!==null&&options.confirmPurge){purgeConfirmed=true;return true;}
    }
    return false;
  }
  function presentRunner(r,remaining,elapsed,debug=false){
    const base=approachPresentation(r,remaining,elapsed);
    const path=r.followId?followingPresentation(base,encounter.runners.find(a=>a.id===r.followId),r,elapsed):base;
    const motion=continuousPresentation?contactApproach(path,r,remaining):path;
    const held=r.holdAtDoor?{...motion,distance:0,frame:0,remainingMs:Math.max(0,openedAt+r.crossingMs-now)}:motion;
    const revealed=narrowRevealPose(r,held,elapsed);
    return {id:r.id,appearance:r.appearance,variant:r.variant,lane:revealed.lane,speed:r.speed,distance:revealed.distance,lightElapsedMs:lingerHallLight().elapsed,silhouette:r.profile?(revealed.cue?"distorted":"normal"):(r.nature==="hostile"?"distorted":"normal"),hostile:r.nature==="hostile",motion:revealed,benign:r.benign,idleHold:!!r.holdAtDoor||!!revealed.idleHold||!!revealed.fogHold,narrowReveal:!!r.narrowReveal,leaveMode:r.leaveMode,leaveSide:r.leaveSide,fogMutate:!!r.profile?.fogMutate,fogHold:!!revealed.fogHold,...(['entity-heavy','entity-red-knife'].includes(r.appearance)?{bloodEffects:floorSeed(seed,stage,0xb100+Array.from(r.id).reduce((n,c)=>n+c.charCodeAt(0),0))<.65,bloodTrail:floorSeed(seed,stage,0xb900+Array.from(r.id).reduce((n,c)=>n+c.charCodeAt(0),0))<.45}:{}),...(debug?{nature:r.nature,clue:r.clue,crossingAt:openedAt+r.crossingMs}:{})};
  }
  function mirrorGlimpseAt(t){
    if(phase!=='descent'||angle(t)>6||departureAt==null)return null;
    const mimics=cabin.filter(o=>o.nature==='mimic');
    if(!mimics.length||floorSeed(seed,stage,0x51c0)>0.34)return null;
    const start=departureAt+1500+Math.floor(floorSeed(seed,stage,0x51c1)*2000),span=680;
    if(t<start||t>start+span)return null;
    const u=(t-start)/span,alpha=Math.sin(u*Math.PI)*Math.max(0,Math.sin(u*Math.PI*5));
    if(alpha<.12)return null;
    return {id:mimics[Math.floor(floorSeed(seed,stage,0x51c2)*mimics.length)%mimics.length].id,alpha:alpha*.32};
  }
  function travelAt(t){const from=floorFor(stage),to=floorFor(stage+1);return transitView({seed,fromFloor:from,toFloor:to,elapsedMs:Math.max(0,t-departureAt),durationMs:transitMs,extended:extendedWorld,hallAt:floor=>{const plan=options.floorPlan,halls=options.hallPlan;if(!plan||!halls)return null;const i=plan.indexOf(floor);if(i<0)return null;const hall=halls[i];return typeof hall==='string'?{hallId:hall,lighting:'steady'}:hall;}});}
  function couplingAt(t){const p=travelAt(t);return landingCoupling((p.position-p.fromFloor)*3.6);}
  // Opt-in immediate-reveal review: the anomaly first becomes visible when the
  // initial player eyelid sequence is complete, not while the screen closes.
  function inspectionCueVisible(o,beat){const age=firstTurnAt===null?0:now-firstTurnAt;return publicInspectionCue({nature:o.nature,mode:o.profile?.inspection?.mode,beat,settled:firstTurnAt!==null&&angle()>=179.999&&age>=turnMs+180,turning:firstTurnAt!==null&&angle()>30&&angle()<176,turnAge:age,turnMs,scheduled,revealAfterTurn:!!options.revealAfterTurn});}
  function snapshot(debug=false){
    const rear=angle()>=160;
    const beat=urgent&&phase==="descent"?(scheduled?scheduledBeat(now-departureAt,flickerPlan):inspectionBeat(firstTurnAt,now)):null;
    const hitStrength=Math.max(lastImpact?.strength??0,...Array.from(contacts.values(),c=>c.last?.strength??0));
    const dread=tensionMeter?.inspect(now);
    let liveStress=Math.min(1,Math.max(.12,(phase==="descent"?(angle()>0?.58:.32):phase==="sealed"?.46:phase==="encounter"?.28:.22)+(extendedWorld?(encounter.cabinFaultMs!=null&&now-openedAt>encounter.cabinFaultMs?.22:0)+hitStrength*.28:0)+(encounter.lighting&&encounter.lighting!=='steady'?.12:0)+(encounter.runners?.some(r=>r.nature==='hostile')?.16:0)+(cabinPower(now,openedAt,encounter.cabinFaultMs)<.7?.18:0)+(dread?.level??0)*.42));
    const tensionBase=options.tensionReview?inspectionTension({phase,angle:angle(),now,firstTurnAt,turnMs,remaining:phase==='descent'?Math.max(0,arrival-lookLead-now):0,beat,fault:phase==='door-fault'?doorFault:null,stress:liveStress}):null;
    const doorThreatCue=contacts.size>0||linger?'present':now<threatClearUntil?'clear':'idle';
    const threatEdge=doorThreatCue==='present' ? .62 : doorThreatCue==='clear' ? .08 : null;
    const lightBpm=encounter.lighting==='blackout'||encounter.lighting==='cascade'?98:encounter.lighting==='steady'?66:80;
    const pulseBpm=Math.min(220,lightBpm+(dread?.bpmBoost??0)+(doorThreatCue==='present'?26:doorThreatCue==='clear'?-8:0)+Math.round(hitStrength*18));
    if(pulseBpm>=150)liveStress=Math.min(1,liveStress+(pulseBpm-150)/180);
    const tensionFrame=tensionBase?{...tensionBase,...dread,bpm:Math.min(220,tensionBase.bpm+(dread?.bpmBoost??0)+(doorThreatCue==='present'?26:0)),edge:threatEdge==null?tensionBase.edge:doorThreatCue==='present'?Math.max(tensionBase.edge??0,threatEdge):Math.min(tensionBase.edge??0,threatEdge)}:dread?{...dread,edge:threatEdge??dread.fog??0,bpm:pulseBpm}:null;
    const snapshotBlinkAmount=tensionFrame?.blink??0;
    const floor=floorFor(stage);
    const travel=phase==="descent"?travelAt(now):null;
    const coupling=travel?couplingAt(now):phase==='sealed'?1:continuousPresentation&&phase==='reopening'?Math.max(0,(reopenAt-now)/openingMs):continuousPresentation&&phase==='closing'?Math.max(0,1-closeFrom+(now-closingAt)/closeMs):0;
    const presentThreat=(plan,cursor,last)=>plan&&(travel||phase==="sealed"||continuousPresentation&&['reopening','closing'].includes(phase))&&coupling>.035&&now>=plan.contact?{id:plan.id,mode:plan.mode,pose:impactPose(plan.mode,last,now),motion:entityContactMotion(now,plan.contact,plan.hits[cursor],last),coupling,hit:last&&now-last.at<=(last.kind==='jar'||last.kind==='heavier'?980:450)?last:null,vibration:impactDisplacement(last,now,coupling)}:null;
    const interactions=(holdMode?Array.from(contacts.values(),c=>continuousPresentation&&c.retreatEnd!==null&&c.retreatAt===null?null:presentThreat(c.plan,c.cursor,c.last)):[presentThreat(threat,impactCursor,lastImpact)]).filter(Boolean);
    // Legacy singular field is the most recent active impact; rendering can use every actor.
    const interaction=[...interactions].sort((a,b)=>(b.hit?.at??-1)-(a.hit?.at??-1))[0]??null;
    const heldActors=(phase==="sealed"||persistentBarrier&&['reopening','closing','encounter'].includes(phase))?[...waiting.map(r=>{const shown=presentRunner(r,0,now-openedAt,debug),phaseName=antiTurtle?waitPhase(now,r):'wait',leaving=phaseName==='leaving',leaveT=leaving?Math.min(1,(now-r.leaveAt)/Math.max(1,r.leaveEnd-r.leaveAt)):0,hesitate=leaving&&leaveT<.38,lane=leaving?(r.lane<0?-1:1)*(Math.abs(r.lane)+(hesitate?leaveT*.18:0.07+(leaveT-.38)*.7)):(!continuousPresentation?(extendedWorld?r.lane:r.lane<0?-.8:.8):shown.lane);return {...shown,distance:leaving?(hesitate?(persistentBarrier?.04:.18):(persistentBarrier?.12:.30)+(leaveT-.38)/.62*.78):(persistentBarrier?0:.30),lane,waiting:!leaving||hesitate,leaving,waitPhase:phaseName,vanish:leaving&&leaveT>.78?(leaveT-.78)/.22:0,distressPose:leaving&&!hesitate?0:phaseName==='panic'||hesitate?7:(options.characterDistress?contactPose(now-r.waitingAt,r.appearance):distressPose(now-r.waitingAt)),distressVibration:leaving&&!hesitate?0:options.characterDistress?contactVibration(now-r.waitingAt,r.appearance)*(phaseName==='panic'?1.25:1):distressVibration(now-r.waitingAt),motion:{...(shown.motion??{}),frame:leaving&&!hesitate?Math.floor(now/140)%8:shown.motion?.frame,projectionLane:lane}};}),...Array.from(contacts.values(),c=>{const p=presentRunner(c.actor,0,now-openedAt,debug),retreating=c.retreatEnd!==null&&c.retreatAt===null,span=leaveDuration(c.actor.leaveMode);if(continuousPresentation&&retreating)return disengagePose({...p,leaveMode:c.actor.leaveMode,leaveSide:c.actor.leaveSide},now-(c.retreatEnd-span));const menace=c.plan.mode==='menace'?menaceState(now,c.plan.contact,c.actor.lane,c.plan.crosses??2):null,lane=menace?menace.lane:p.lane;return {...p,lane,menaceWalk:!!menace?.walking,motion:{...p.motion,lane,projectionLane:lane,frame:menace?.walking?Math.floor(now/150)%8:p.motion?.frame},distance:retreating?(persistentBarrier?0:.18)+8*Math.min(1,Math.max(0,1-(c.retreatEnd-now)/1400)):(persistentBarrier?0:.18),retreating,contact:true};}),...(linger&&linger.phase==='peek'?[uncannyPeekPose(presentRunner(linger.actor,0,now-openedAt,debug),now-linger.startedAt,linger.edge,ANTI_TURTLE.peekSpan,linger.face!==false)]:linger&&linger.phase==='reveal'?[lingerStandPose(presentRunner(linger.actor,0,now-openedAt,debug),linger.standLane)]:[])]:[];
    const originVisible=travel?.portals.some(p=>p.floor===floor&&Math.abs(p.offsetY)<2.23);
    function presentBlocked(r){
      if(continuousPresentation&&hiddenThreats.has(r.id))return null;
      const c=continuousPresentation?contacts.get(r.id):null;
      if(c){const p=presentRunner(c.actor,0,now-openedAt,debug),span=leaveDuration(c.actor.leaveMode);return c.retreatEnd!==null&&c.retreatAt===null?disengagePose({...p,leaveMode:c.actor.leaveMode,leaveSide:c.actor.leaveSide},now-(c.retreatEnd-span)):{...p,distance:0,contact:true,...(()=>{const menace=c.plan.mode==='menace'?menaceState(now,c.plan.contact,c.actor.lane,c.plan.crosses??2):null;return menace?{lane:menace.lane,menaceWalk:menace.walking}:{};})()};}
      const p=presentRunner(r,r.thresholdAt-now,now-openedAt,debug);return {...p,distance:Math.max(continuousPresentation?0:.18,p.distance)};
    }
    return {seed,stage,stages,floor,displayFloor:travel?.displayFloor??((phase==="extracted"||(phase==="failed"&&stage===stages))?0:floor),haze:encounter.haze!==false,campaignStage:options.campaign?stage:null,campaignLevel:options.campaign?(options.campaignLevel??1):null,campaignLevels:options.campaign?(options.campaignLevels??1):null,campaignLevelName:options.campaign?(options.campaignLevelName??null):null,campaignPace:options.campaign?(options.campaignPace??null):null,rescueQuota:options.campaign?(options.rescueQuota??null):null,campaignMode:options.campaign?(options.campaignMode??'nightmare'):null,antiTurtle,exterior:{...floorAppearance(seed,floor,extendedWorld),...(encounter.hallId?{hallId:encounter.hallId,authoredHall:true}:{}),encounterLighting:lingerHallLight().style,lightElapsedMs:lingerHallLight().elapsed,cascade:encounter.cascade??null,entrance:entranceState(encounter.entrance,Math.max(0,now-openedAt)),format:encounter.format??null,weather:encounter.weather??null,uvScan:!!(encounter.uvScan||encounter.handheld||['blackout','smoke','burnout','low-burnout'].includes(encounter.lighting)||['smoke','smoke-screen','exhaust-1','exhaust-2','burst-pipe'].includes(encounter.format))},travel,
      blockedRunners:originVisible?blocked.filter(r=>now-openedAt>=(r.visibleFromMs??0)).map(presentBlocked).filter(Boolean):[],
      now,phase,reason,lunge:lunge?{appearance:lunge.appearance,age:Math.min(now-lunge.at,HOSTILE_LUNGE_MS),runMs:HOSTILE_RUN_MS,mutationMask:lunge.mutationMask??0,mutationTags:lunge.mutationTags??[]}:null,antiTurtleBlackout:linger?.phase==='blackout',aboard:cabin.filter(o=>o.nature==="human").length,stageExpected:encounter.runners.filter(r=>r.nature==="human").length,holdMode,heldActors,extendedWorld,continuousPresentation,enhancedBoarding:!!options.enhancedBoarding,characterDistress:!!options.characterDistress,contextualAudio:!!options.contextualAudio,roleIdle:!!options.roleIdle,groundedCabin:!!options.groundedCabin,torsoInspection:!!options.torsoInspection&&!options.groundedCabin,staggeredCabin:!!options.staggeredCabin,director27:!!options.director27,inspectionLayout:[...inspectionLayout],mutationReviewArtwork:options.mutationReviewArtwork??'director',modularPanel:!!options.modularPanel,operator:{...operator},panelPower:options.modularPanel?panelPowerAt(now,openedAt,phase,departureAt,encounter.cabinFaultMs,options.panelPowerFaultMs):true,panelPress:{...panelPress},doorFault:phase==='door-fault'?{...doorFault}:null,doorRecovery:repairedDoor&&now-repairedDoor.at<1800?{...repairedDoor,age:now-repairedDoor.at}:null,tensionReview:!!options.tensionReview,tension:tensionFrame,
      boardingActors:continuousPresentation?cabin.filter(o=>o.boardedStage===stage&&now-o.boardedAt<(options.enhancedBoarding?CABIN_BOARDING_MS:BOARDING_MS)).map(o=>boardingPose(presentRunner(o,0,options.enhancedBoarding?o.boardedAt-openedAt:now-openedAt),now-o.boardedAt,!!options.enhancedBoarding)):[],
      inspectionBlink:extendedWorld&&phase==="descent"&&firstTurnAt!==null&&beat==="quiet"?Math.max(0,1-Math.abs(now-firstTurnAt-turnMs-90)/90)*.72:0,urgentInspection:urgent,crowdMode:scheduled,
      stress:liveStress,
      cabinPower:linger?.phase==='blackout'?0:urgent?cabinPower(now,openedAt,encounter.cabinFaultMs):1,inspectionBeat:beat,
      canTurn:phase==="descent"&&now<arrival-lookLead&&options.campaignMode!=='classic'&&!options.casualMode&&(!urgent||scheduled||options.skipTransit||firstTurnAt!==null||now<=departureAt+INSPECTION.latestStartMs),
      ejection:urgent&&ejection&&now-ejection.at<INSPECTION.fadeMs?{...ejection,alpha:Math.max(0,1-(now-ejection.at)/INSPECTION.fadeMs)}:null,departurePending:phase==="descent"&&!departed,doorThreatCue,doorThreat:interaction,doorThreats:interactions,casualMode:!!options.casualMode,doorFry:doorFryAt!=null&&now-doorFryAt<1400,doorProgress:doorFryAt!=null&&now-doorFryAt<900?Math.min(1,(now-doorFryAt)/220):phase==='door-fault'?Math.max(doorFault.position,1-(now-doorFault.startedAt)/closeMs):phase==="opening"?Math.max(0,Math.min(1,1-(openedAt-now)/openingMs)):phase==="reopening"?Math.max(0,Math.min(1,1-(reopenAt-now)/openingMs)):phase==="encounter"?1:phase==="closing"?closeGap():0,
      cameraAngle:angle(),inspectionLooks:lookCount,inspectionStartedAt:firstTurnAt,inspectionElapsedMs:phase==='descent'?Math.max(0,now-departureAt):0,inspectionRemainingMs:phase==="descent"?Math.max(0,arrival-lookLead-now):0,mirrorGlimpse:mirrorGlimpseAt(now),
      arrivalRemainingMs:phase==="descent"?Math.max(0,arrival-now):0,selected,purgeConfirmed,
      brownout:!urgent&&phase==="descent"&&encounter.brownout&&now>=revealAt&&now<revealAt+800?(now<revealAt+400?"blackout":"red"):null,
      runners:["encounter","closing","sealed","reopening","door-fault"].includes(phase)?encounter.runners.slice(cursor).filter(r=>now-openedAt>=(r.visibleFromMs??0)&&!cabin.some(o=>o.id===r.id)).map(r=>presentRunner(r,openedAt+r.crossingMs-now,now-openedAt,debug)):[],
      peekCues:["encounter","closing","reopening","door-fault"].includes(phase)?encounter.runners.slice(cursor).filter(r=>['peek-left','peek-right'].includes(r.entry)&&!cabin.some(o=>o.id===r.id)).map(r=>({id:r.id,entry:r.entry,lane:r.lane,remainingMs:openedAt+r.crossingMs-now,visibleFromMs:r.visibleFromMs??0})):[],
      cabin:cabin.map(o=>{
        const clue=urgent?(rear&&inspectionCueVisible(o,beat)?"eyes":null):rear&&o.seenReveal?(o.profile?inspectionPresentation(o.profile,true,now-(revealAt??now),encounter.brownout&&now>=revealAt+400&&now<revealAt+800?"red":null)?.cue??null:o.clue):null;
        const publicMirrorMask=rememberVisibleMirrorCue(observedMirrorMasks,{id:o.id,clue,mask:clue?(o.profile?.mutationMask??2):0,rear,blink:snapshotBlinkAmount});
         return {id:o.id,slot:o.slot,appearance:o.appearance,variant:o.variant,benign:o.benign,...(continuousPresentation&&o.boardedStage===stage&&now-o.boardedAt<(options.enhancedBoarding?CABIN_BOARDING_MS:BOARDING_MS)&&(!options.enhancedBoarding||angle()<1)?{boarding:true}:{}),...(publicMirrorMask?{mirrorMutationMask:publicMirrorMask}:{}),clue,...(clue?{publicReveal:o.profile?.inspection?.mode??'light'}:{}),mutationMask:clue==="eyes"?(urgent?(scheduled?o.profile?.mutationMask??2:2):o.profile?.mutationMask??0):0,mutationTags:clue==="eyes"?(o.profile?.mutationTags??[]):[],...(debug?{nature:o.nature,boardedStage:o.boardedStage}:{})};
      }),
      stats:{...stats},capacity,stageCapacity,result:rescueResult({phase,opportunities,delivered:cabin.filter(o=>o.nature==="human").length,missed:stats.abandoned,lateMissed,purged:stats.purgedHumans})};
  }
  function drainEvents(){const out=events;events=[];return out;}
  function spawn(appearance,nature='human'){
    if(!appearance||!['opening','encounter','reopening','sealed'].includes(phase)||encounter.runners.length>=4)return false;
    const kind=nature==='hostile'?'hostile':'human';
    const crossingMs=Math.max(now-openedAt+1600,...encounter.runners.map(r=>r.crossingMs),0)+400;
    encounter.runners.push({id:'spawn-'+appearance+'-'+crossingMs+'-'+encounter.runners.length,nature:kind,appearance,variant:0,speed:1.2,lane:encounter.runners.length%2?.22:-.22,crossingMs,visibleFromMs:Math.max(0,now-openedAt),profile:null});
    return true;
  }
  if(Array.isArray(options.savedCabin)){
    const used=new Set();
    for(const o of options.savedCabin){
      if(!o||typeof o.id!=='string'||!o.appearance||!Number.isInteger(o.slot)||o.slot<0||o.slot>=capacity||used.has(o.slot)||cabin.some(p=>p.id===o.id))continue;
      used.add(o.slot);
      cabin.push({...o,variant:o.variant??0,boardedAt:-1e9,boardedStage:Number.isInteger(o.boardedStage)?o.boardedStage:0,seenReveal:!!o.seenReveal,nature:o.nature==='mimic'?'mimic':'human'});
    }
  }
  if(options.savedStats&&typeof options.savedStats==='object')stats={...stats,...options.savedStats};
  function exportRun(){return {seed,stage,floor:floorFor(stage),cabin:cabin.map(o=>({id:o.id,nature:o.nature==='mimic'?'mimic':'human',appearance:o.appearance,variant:o.variant??0,slot:o.slot,profile:o.profile??null,clue:o.clue??null,benign:o.benign,boardedStage:o.boardedStage??stage,seenReveal:!!o.seenReveal})),stats:{...stats},opportunities};}
  prepare();
  if(Number.isInteger(options.savedOpportunities)&&options.savedOpportunities>=0)opportunities=options.savedOpportunities;
  return {advanceTo,input,snapshot,drainEvents,spawn,exportRun};
}
