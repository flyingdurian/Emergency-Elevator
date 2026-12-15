import {routeFloor,floorAppearance,transitView} from './transit.mjs';
import {characterProfile,approachPresentation,inspectionPresentation} from './character-profile.mjs';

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
  const count=stage===1?2:int(1,3);
  const hostile=stage===1||r()<Math.min(.72,.42+tier*.035);
  const runners=[];
  let crossing=int(2700,3300);
  for(let i=0;i<count;i++){
    const nature=hostile&&i===count-1&&count>1?"hostile":
      stage>1&&r()<Math.min(.45,.12+tier*.035)?"mimic":"human";
    const clue=nature==="mimic"?pick(traits):null;
    const profile=characterProfile(seed,stage,i,nature,clue);
    const {speed,appearance,variant}=profile;
    runners.push({id:`S${stage}-${i}`,nature,appearance,variant,profile,
      clue,
      benign:nature==="human"&&r()<.28?pick(["limp","tremor","torn-badge"]):null,
      speed,lane:int(-2,2)*.34, crossingMs:crossing,spawnDistance:speed*crossing/1000});
    crossing+=int(Math.max(650,1050-tier*45),1450);
  }
  return {runners, brownout:r()<.30};
}

export function validateEncounter(e,closeMs=350,marginMs=250) {
  if(!e||!Array.isArray(e.runners)||e.runners.length<1||e.runners.length>3)throw Error("Invalid runner count");
  const ids=new Set();
  let previous=-1;
  for(const r of e.runners){
    if(!r.id||ids.has(r.id)||!["human","hostile","mimic"].includes(r.nature)||!Number.isInteger(r.crossingMs)||r.crossingMs<=previous||r.crossingMs>6500)throw Error("Invalid runner order or identity");
    if(r.nature==="mimic"&&!r.clue)throw Error("Mimic requires clue");
    ids.add(r.id);
    if(r.nature==="hostile"&&previous>=0&&r.crossingMs-previous<closeMs+marginMs)throw Error("Unfair closure window");
    previous=r.crossingMs;
  }
  return e;
}

export function createSession(options={}) {
  const seed=(options.seed??1)>>>0, stages=options.stages??10, capacity=options.capacity??15;
  const startFloor=options.startFloor??stages;
  routeFloor(startFloor,stages,1);
  const closeMs=350, openingMs=500, transitMs=6000, turnMs=550, returnMs=650;
  const factory=options.encounterFactory??generateEncounter;
  if(!Number.isInteger(stages)||stages<1||stages>100||!Number.isInteger(capacity)||capacity<1||capacity>15)throw Error("Invalid session options");
  let now=0, stage=1, phase="opening", openedAt=openingMs, closingAt=null, latchAt=null, arrival=null;
  let encounter, cursor=0, cabin=[], selected=null, direction=0, turnFrom=0,turnTo=0,turnStart=0,turnEnd=0;
  let blocked=[], revealAt=null, revealed=false, events=[], stats={boarded:0,abandoned:0,purgedHumans:0,purgedMimics:0}, reason=null;
  function log(type,data={}){events.push({at:now,type,...data});}
  function setPhase(p){phase=p;log("phase",{phase:p,stage});}
  function prepare(){
    encounter=validateEncounter(factory(seed,stage),closeMs);blocked=[];cursor=0;closingAt=null;latchAt=null;arrival=null;selected=null;
    revealAt=null;revealed=false;direction=turnFrom=turnTo=0;turnStart=turnEnd=now;openedAt=now+openingMs;setPhase("opening");
  }
  function angle(t=now){if(t>=turnEnd)return turnTo;if(t<=turnStart)return turnFrom;const x=(t-turnStart)/(turnEnd-turnStart);return turnFrom+(turnTo-turnFrom)*x*x*(3-2*x);}
  function turn(target){turnFrom=angle();turnTo=target;turnStart=now;turnEnd=now+turnMs;direction=target;log("camera",{target});}
  function finish(p,why){reason=why;setPhase(p);}
  function board(r){
    if(r.nature==="hostile"){finish("failed","hostile-breach");return;}
    if(cabin.length>=capacity){
      if(r.nature==="mimic"){finish("failed","mimic-overflow");return;}
      stats.abandoned++;log("capacity-denied",{id:r.id});return;
    }
    const used=new Set(cabin.map(o=>o.slot));let slot=0;while(used.has(slot))slot++;
    cabin.push({...r,slot,boardedStage:stage,seenReveal:false});stats.boarded++;log("boarded",{id:r.id,slot});
  }
  function startClosing(){closingAt=now;latchAt=now+closeMs;setPhase("closing");}
  function seal(){
    for(let i=cursor;i<encounter.runners.length;i++)if(encounter.runners[i].nature==="human")stats.abandoned++;
    blocked=encounter.runners.slice(cursor).map(r=>({...r,thresholdAt:openedAt+r.crossingMs}));
    cursor=encounter.runners.length;arrival=now+transitMs;revealAt=now+1800;revealed=false;setPhase("descent");
  }
  function nextEvent(){
    if(phase==="opening")return [openedAt,0,"open"];
    if(phase==="encounter"||phase==="closing"){
      const candidates=[];
      if(phase==="closing")candidates.push([latchAt,0,"latch"]);
      // Manual closure only. An empty candidate list leaves the doors open.
      if(cursor<encounter.runners.length)candidates.push([openedAt+encounter.runners[cursor].crossingMs,1,"cross"]);
      return candidates.sort((a,b)=>a[0]-b[0]||a[1]-b[1])[0];
    }
    if(phase==="descent"){
      const candidates=[[arrival,0,"arrive"]];
      if(!revealed)candidates.push([revealAt,1,"reveal"]);
      if(direction!==0)candidates.push([Math.max(now,arrival-returnMs),2,"return"]);
      return candidates.sort((a,b)=>a[0]-b[0]||a[1]-b[1])[0];
    }
    return null;
  }
  function resolve(event){
    switch(event){
      case "open":setPhase("encounter");break;
      case "latch":seal();break;
      case "cross":board(encounter.runners[cursor++]);break;
      case "return":turn(0);break;
      case "reveal":
        revealed=true;
        if(encounter.brownout)log("brownout",{blackoutMs:400,revealMs:400});
        // Persistent clue is available in rear view after this point, not dependent on flicker.
        for(const o of cabin)if(o.nature==="mimic")o.seenReveal=true;
        break;
      case "arrive":{
        log("arrival",{floor:routeFloor(startFloor,stages,stage+1)});
        if(selected!==null){
          const i=cabin.findIndex(o=>o.id===selected);
          if(i>=0){const [o]=cabin.splice(i,1);if(o.nature==="mimic")stats.purgedMimics++;else stats.purgedHumans++;log("ejected",{id:o.id});}
        }
        if(cabin.some(o=>o.nature==="mimic"&&stage-o.boardedStage>=1)){finish("failed","uncontained-mimic");break;}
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
    for(let e=nextEvent();e&&e[0]<=t;e=nextEvent()){now=e[0];resolve(e[2]);}
    now=t;return snapshot();
  }
  function input(action,t=now){
    advanceTo(t);
    if(action.type==="close"&&phase==="encounter"){startClosing();return true;}
    if(phase==="descent"&&now<arrival-returnMs){
      if(action.type==="turn"){turn(direction===0?180:0);return true;}
      if(action.type==="select"&&angle()>=160&&cabin.some(o=>o.id===action.id)){
        selected=selected===action.id?null:action.id;return true;
      }
    }
    return false;
  }
  function snapshot(debug=false){
    const rear=angle()>=160;
    const floor=routeFloor(startFloor,stages,stage);
    const travel=phase==="descent"?transitView({seed,fromFloor:floor,toFloor:routeFloor(startFloor,stages,stage+1),elapsedMs:transitMs-(arrival-now),durationMs:transitMs}):null;
    const originVisible=travel?.portals.some(p=>p.floor===floor);
    return {seed,stage,stages,floor,displayFloor:travel?.displayFloor??(phase==="extracted"?0:floor),exterior:floorAppearance(seed,floor),travel,
      blockedRunners:originVisible?blocked.map(r=>({id:r.id,appearance:r.appearance,variant:r.variant,lane:r.lane,speed:r.speed,distance:Math.max(.18,r.speed*(r.thresholdAt-now)/1000),silhouette:r.nature==="hostile"?"distorted":"normal",benign:r.benign})):[],
      now,phase,reason,doorProgress:phase==="opening"?Math.max(0,Math.min(1,1-(openedAt-now)/openingMs)):phase==="encounter"?1:phase==="closing"?Math.max(0,1-(now-closingAt)/closeMs):0,
      cameraAngle:angle(),inspectionRemainingMs:phase==="descent"?Math.max(0,arrival-returnMs-now):0,
      arrivalRemainingMs:phase==="descent"?Math.max(0,arrival-now):0,selected,
      brownout:phase==="descent"&&encounter.brownout&&now>=revealAt&&now<revealAt+800?(now<revealAt+400?"blackout":"red"):null,
      runners:["encounter","closing"].includes(phase)?encounter.runners.slice(cursor).map(r=>({id:r.id,appearance:r.appearance,variant:r.variant,lane:r.lane,speed:r.speed,distance:Math.max(0,r.speed*(openedAt+r.crossingMs-now)/1000),silhouette:r.profile?(approachPresentation(r,openedAt+r.crossingMs-now,now-openedAt).cue?"distorted":"normal"):(r.nature==="hostile"?"distorted":"normal"),motion:approachPresentation(r,openedAt+r.crossingMs-now,now-openedAt),benign:r.benign,...(debug?{nature:r.nature,clue:r.clue,crossingAt:openedAt+r.crossingMs}:{})})):[],
      cabin:cabin.map(o=>({id:o.id,slot:o.slot,appearance:o.appearance,variant:o.variant,benign:o.benign,clue:rear&&o.seenReveal?(o.profile?inspectionPresentation(o.profile,true,now-(revealAt??now),encounter.brownout&&now>=revealAt+400&&now<revealAt+800?"red":null)?.cue??null:o.clue):null,...(debug?{nature:o.nature,boardedStage:o.boardedStage}:{})})),
      stats:{...stats},capacity};
  }
  function drainEvents(){const out=events;events=[];return out;}
  prepare();
  return {advanceTo,input,snapshot,drainEvents};
}
