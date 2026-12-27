import {boardingTurn} from '../core/continuous-presentation.mjs';
import {stepContact} from '../core/step-contact.mjs';
import {depthVisibility} from '../art/hall-depth.mjs';
import {spatialCue} from './spatial-cue.mjs';
// Only public presentation data. No nature, clue, mutation truth or future actor.
// A civilian-looking mimic sounds like the same civilian until visibly changed.
const clamp=(x,a=0,b=1)=>Math.max(a,Math.min(b,x));
const QUIET=new Set(['glide']);
const STEP_STYLES={heavy:'boot',crawl:'crawl',drag:'drag',stutter:'doll',rush:'shoe',stalk:'shoe'};
const SOFT=new Set(['patient','schoolgirl','russian-schoolgirl']);
const BOOTS=new Set(['security','janitor','mechanic','delivery-man','orderly']);
export function stepMaterial(r){
 const style=r.motion?.entityStyle;
 if(r.appearance?.startsWith('entity-')&&style)return QUIET.has(style)?null:STEP_STYLES[style]??'shoe';
 return SOFT.has(r.appearance)?'soft':BOOTS.has(r.appearance)?'boot':'shoe';
}
export function hallSurface(hall){
 if(['library','school'].includes(hall))return {name:'quiet-cement',gain:.7,cutoff:.7,reflection:.05};
 if(['maintenance','utility','construction-interior','basement'].includes(hall))return {name:'rough-cement',gain:.92,cutoff:.62,reflection:.14};
 return {name:'cement',gain:.84,cutoff:.66,reflection:.09};
}
export function corridorAcoustics(s,r){
 const distance=Math.max(0,r.distance??0),door=clamp(s.doorProgress??0),lane=clamp(r.motion?.projectionLane??r.lane??0,-2,2);
 const azimuth=Math.atan2(lane*1.8,1.8+distance)*180/Math.PI;
 const q=spatialCue(azimuth,s.cameraAngle??0);
 const openness=.16+.84*door;
 const clarity=depthVisibility(distance,s.exterior?.encounterLighting??'steady',r.motion?.remainingMs??Infinity,!!s.extendedWorld).detail;
 const heard=clarity<.3?Math.pow(clarity/.3,3)*.045:.045+Math.pow((clarity-.3)/.7,1.6)*.42;
 return {pan:q.pan,gain:q.gain*openness*heard,cutoff:(420+2600*door)*(.45+.55*Math.min(1,clarity))*(q.rear?.64:1),rear:q.rear};
}
export function createPhysicalCues(){
 let key=null,lastTime=-Infinity,actors=new Map(),entrance=null;
 function reset(){key=null;lastTime=-Infinity;actors.clear();entrance=null;}
 function update(s){
  const current=[s.seed,s.stage,s.floor].join(':'),dt=s.now-lastTime,out=[];
  if(current!==key||dt<0){actors.clear();entrance=null;key=current;}else if(dt>500)actors.clear();
  lastTime=s.now;
  const corridor=!s.travel&&['opening','encounter','closing','sealed','reopening','door-fault'].includes(s.phase),boarding=s.enhancedBoarding?(s.boardingActors??[]):[];
  if(!s.extendedWorld||(!corridor&&!boarding.length)){actors.clear();entrance=null;return out;}
  const opening=s.exterior?.entrance;
  if(opening&&opening.progress>0&&opening.progress<1&&entrance!==opening.kind){
   entrance=opening.kind;const material=opening.kind==='side'?'hinge':opening.kind==='hatch'?'hatch':'grate';
   out.push({kind:'breakout',material,variant:0,...corridorAcoustics(s,{distance:1,lane:opening.kind==='side'?-1:.35})});
  }
  const live=new Set();
  for(const r of [...(corridor?s.runners??[]:[]),...(corridor?(s.heldActors??[]).filter(a=>a.leaving||a.reentering&&!a.peeking):[]),...boarding]){
   if(r.waiting||r.contact||r.retreating||!r.motion)continue;
   live.add(r.id);const frame=r.motion.frame??0,half=frame<4?0:1,old=actors.get(r.id);const insideSoon=!!r.enhancedBoarding;const baseMaterial=stepMaterial(r);const material=!insideSoon&&['shoe','boot','soft','heel'].includes(baseMaterial)?'cement':baseMaterial;
   const ingress=r.motion.entry,age=r.motion.ingressAgeMs??0;
   const peekSpan=Math.max(1,age+(r.motion.remainingMs??3400));
   const peeking=(['peek-left','peek-right'].includes(ingress)||r.peeking)&&age/peekSpan<.94;
   const air=ingress==='environment-hatch'&&age<900||ingress==='environment-grate'&&age<1500||ingress==='ceiling-crawl'&&age<1750||peeking;
   const inside=!!r.enhancedBoarding,t=r.boardingProgress??0,d=inside?-t*2:Math.max(0,r.distance??0),lane=inside?(r.motion.projectionLane??r.lane??0)+(r.lane<0?-1:1)*boardingTurn(t)*2.75:(r.motion.projectionLane??r.lane??0);
   const current={half,d,lane,age,index:old?.index??0,air,lastStep:old?.lastStep??-Infinity,travelled:old?.travelled??0};
   if(old&&dt>0&&dt<=500){
    const moved=Math.hypot(old.d-d,(old.lane-lane)*.7);current.travelled+=moved;
    if(old.air&&!air){out.push({kind:peeking?'peek-land':'breakout',material:ingress==='environment-grate'?'grate':'boot',variant:current.index%3,...corridorAcoustics(s,r)});current.lastStep=s.now;current.travelled=0;}
    else if(!air&&material&&half!==old.half&&moved>.0001&&current.travelled>.012&&s.now-old.lastStep>=90){
     current.index++;current.lastStep=s.now;current.travelled=0;
     const closing=Math.max(0,Math.min(1,1-(r.distance??0)/6)),hostile=r.silhouette==='distorted'||String(r.appearance??'').startsWith('entity-');
     const a=inside?{pan:clamp(lane*.52,-.85,.85),gain:.94,cutoff:5200,rear:false}:corridorAcoustics(s,r),surface=inside?{gain:1.12,cutoff:1,reflection:.18}:hallSurface(s.exterior?.hallId),pace=clamp(moved*1000/dt,.2,4)*(hostile?1+closing*.35:1),contact=stepContact(key,r,r.motion?.contactIndex??current.index);
     const wet=!inside&&['rain','rain-muddy','leak-clear','leak-muddy'].includes(s.exterior?.format);
     out.push({kind:wet?'splash':'step',boarding:inside,actorId:r.id,frame,variant:current.index%3,material,...a,gain:a.gain*surface.gain*(.85+.10*Math.min(2,pace))*(hostile?1+closing*.55:1)*contact.soundGain,weight:contact.weight*(hostile?1+closing*.25:1),cutoff:a.cutoff*surface.cutoff,reflection:surface.reflection,rate:clamp(.95+.035*pace+(current.index%3-1)*.035+(hostile?closing*.08:0),.88,1.22)});
    }
   }
   actors.set(r.id,current);
  }
  for(const id of actors.keys())if(!live.has(id))actors.delete(id);
  // Limit simultaneous transients to the closest/strongest events.
  return out.sort((a,b)=>b.gain-a.gain).slice(0,4);
 }
 return {update,reset};
}
