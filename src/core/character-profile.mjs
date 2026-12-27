import {mutationMask} from './mutation-matrix.mjs';
import {entityApproach} from './entity-behavior.mjs';
import {castCadence,castStride,castApproach} from '../dev/cast-timing.mjs';
// Seeded character presentation. State contains no hidden truth until a visible cue fires.
import {floorSeed} from './transit.mjs';
export const ROLES=Object.freeze(['doctor','nurse','patient','orderly','security','janitor','visitor','administrator']);
export const APPROACH_MORPHS=Object.freeze(['face-warp','neck-turn','finger-contortion','eye-enlargement','mouth-distortion','backward-gait','crawl','sudden-rush','dark-emergence']);
const pick=(a,r)=>a[Math.min(a.length-1,Math.floor(r*a.length))];
export function characterProfile(seed,stage,index,nature,clue=null){
 const roll=salt=>floorSeed(seed,stage,salt+index*997);
 const appearance=pick(ROLES,roll(201));
 const variant=Math.floor(roll(202)*8);
 // Truth and identity are independent; roles must never identify threats.
 const speed=.95+roll(203)*.60;
 const hostile=nature==='hostile';
 const morph=hostile?pick(APPROACH_MORPHS,roll(204)):null;
 const tellLeadMs=hostile?1250+Math.floor(roll(205)*651):0;
 const cadence=0.92+roll(206)*.16;
 const phase=roll(207);
 const inspection=nature==='mimic'?{clue,mode:pick(['persistent','brief','brownout','subtle','glimpse','pulse'],roll(208)),offsetMs:Math.floor(roll(209)*500)}:null;
 return {appearance,variant,speed,morph,tellLeadMs,cadence,phase,inspection,mutationMask:mutationMask(seed,stage,index,nature)};
}
export function approachPresentation(r,remainingMs,elapsedMs){
 const p=r.profile,remaining=Math.max(0,remainingMs);
 const rush=p?.morph==="sudden-rush";
 // Continuous position; velocity increases smoothly toward threshold for rush only.
 const rawSpeed=castApproach(r.appearance)??r.speed;
 const entry=r.entry??"corridor",since=Math.max(0,elapsedMs-(r.visibleFromMs??0));
 const sideBurst=entry==='side-left'||entry==='side-right'||entry==='environment-side';
 const footing=sideBurst?1800:entry==='environment-grate'?1500:entry==='environment-hatch'?900:entry==='ceiling-crawl'?1750:0;
 const charging=footing>0&&since>=footing;
 const fogMutate=!!p?.fogMutate;
 const fogLead=Math.max(p?.tellLeadMs??0,4800);
 const fogHoldMs=Math.max(0,r.fogHoldMs??p?.fogHoldMs??0);
 const fogMutateStart=fogLead+fogHoldMs;
 const fogHolding=fogMutate&&fogHoldMs>0&&remaining<=fogMutateStart&&remaining>fogLead;
 const fogRunning=fogMutate&&remaining<=fogLead;
 function fogMutateEarly(profile,left){return !!profile?.fogMutate&&left<=Math.max(profile.tellLeadMs??0,4800)+fogHoldMs;}
 const revealed=Boolean(p?.morph&&!p.alreadyHostile&&(remaining<=(p.tellLeadMs??0)||fogMutateEarly(p,remaining)));
 const mutationDone=Boolean(p?.morph&&(p.alreadyHostile||(!fogHolding&&(remaining<=(p.tellLeadMs??0)||fogRunning))));
 const closeRush=mutationDone&&!p?.alreadyHostile&&remaining<=2000;
 const fogRush=fogRunning&&!fogHolding;
 const speed=(charging?rawSpeed*1.9:rawSpeed)*(revealed?1.12:1)*(closeRush?1.28:1)*(fogRush?1.22:1);
 const held=sideBurst&&since<footing;
 const walkRemaining=fogMutate&&fogHoldMs>0?(fogHolding?fogLead:remaining>fogMutateStart?remaining-fogHoldMs:remaining):remaining;
 const t=walkRemaining/1000,u=Math.min(t,.9);
 const distance=held?Math.max(1.35,speed*(t+(rush?1.8*(u-u*u/1.8):0))):speed*(t+(rush||charging?1.8*(u-u*u/1.8):0));
 const active=Boolean(p?.morph&&(p.alreadyHostile||remaining<=p.tellLeadMs||fogMutate&&remaining<=fogMutateStart));
 const cue=active?p.morph:null;
 // Frames are independent of actual rendering frame rate. No animation asset is implied.
 const entryProgress=Math.min(1,since/(entry==="ceiling"?650:sideBurst?900:1050)),smooth=entryProgress*entryProgress*(3-2*entryProgress);
 const lane=r.lane??0,side=entry==="side-left"?-1:entry==="side-right"?1:0;
 const visibleLane=side?side*2.1*(1-smooth)+lane*smooth:lane;
 const heightOffset=entry==="ceiling"?1-entryProgress*entryProgress:0;
 const spawnStride=!!(p?.alreadyHostile&&((p.mutationMask??0)||(p.mutationTags??[]).length));
 const strideLen=(castStride(r.appearance)??(castCadence(r.appearance)?speed/castCadence(r.appearance):null)??(speed/(p?.cadence??1.15)))*(spawnStride?1.38:1);
 const travel=Number.isFinite(r.crossingMs)?Math.max(0,r.crossingMs-(r.visibleFromMs??0))/1000*speed:null;
 const walked=travel==null?Math.max(0,elapsedMs)/1000*speed:Math.max(0,travel-distance);
 const stride=walked/Math.max(.28,strideLen)+(p?.phase??0),cycle=((stride%1)+1)%1;
 const entity=entityApproach(r,remaining);
 const mutateWindow=fogMutate&&!p?.alreadyHostile?fogLead:Math.max(1,p?.tellLeadMs??1);
 const cueProgress=active?(p.alreadyHostile?1:fogHolding?Math.max(0,1-(remaining-fogLead)/Math.max(1,fogHoldMs)):Math.max(0,1-remaining/mutateWindow)):0;
 return {distance:entity?.distance??distance,remainingMs:remaining,lane:visibleLane,targetLane:lane,entry,entryProgress,...(['ceiling-crawl','peek-left','peek-right','environment-side','environment-hatch','environment-grate'].includes(entry)?{ingressAgeMs:since}:{}),heightOffset,gait:fogHolding?'idle':r.appearance==='entity-crawler'&&active&&cue==='crawl'&&!charging?'crawl':(active&&cue==='sudden-rush')||charging||fogRush||closeRush?'sudden-rush':'walk',frame:fogHolding?0:entity?.frame??Math.floor(cycle*8),contactIndex:entity?.contactIndex??Math.floor(stride*2),...(entity?{entityStyle:entity.style,entityLean:entity.lean}:{}),mutationMask:active?(p.mutationMask??0):0,mutationTags:active?(p.mutationTags??[]):[],fogHold:fogHolding,...(active&&(p.mutationMask&(2097152|1048576|4194304))?{cueAgeMs:p.alreadyHostile?since:Math.max(0,(p.tellLeadMs??0)-remaining)}:{}),cue,cueProgress};
}
export function inspectionPresentation(profile,revealed,elapsedMs,brownout){
 const i=profile?.inspection;if(!revealed||!i)return null;
 const t=Math.max(0,elapsedMs-i.offsetMs);
 if(i.mode==='glimpse')return t>280&&t<900?{cue:i.clue,mode:i.mode}:null;
 if(i.mode==='pulse'){const slot=t%4600;return (slot>500&&slot<1100)||(slot>2400&&slot<3100)?{cue:i.clue,mode:i.mode}:null;}
 // Rare flashes repeat; a quiet landing cannot make a mimic permanently impossible to detect.
 const visible=i.mode==='persistent'||i.mode==='subtle'||(i.mode==='brownout'&&brownout==='red')||t%1500<380;
 return visible?{cue:i.clue,mode:i.mode}:null;
}

// A deliberate occlusion encounter: the follower shares the leader's lane and
// cadence. Keep a positive depth gap so painter ordering never flips.
export function followingPresentation(motion,leader,follower,elapsed){
 if(!leader||follower.reentry||leader.crossingMs>=follower.crossingMs)return motion;
 const before=leader.crossingMs-elapsed,tight=follower.followStyle==='tight',gap=tight?.28:.65;
 const lead=approachPresentation(leader,Math.max(0,before),elapsed);
 const smooth=x=>{const t=Math.max(0,Math.min(1,x));return t*t*(3-2*t);};
 const distance=before>=0?gap+lead.distance*smooth(lead.distance/.8):gap*(1-smooth((elapsed-leader.crossingMs)/(follower.crossingMs-leader.crossingMs)));
 // Same physical lane alone projects the distant actor toward the vanishing point.
 // Tight pairs align screen-space silhouettes, then smoothly expose a shoulder.
 const reveal=smooth((elapsed-leader.crossingMs+650)/650);
 const aligned=lead.lane*(1+.5*distance)/(1+.5*lead.distance);
 const projectionLane=tight?lead.lane+(aligned-lead.lane)*(1-reveal):lead.lane;
 return {...motion,distance,lane:lead.lane,projectionLane,frame:before>=0?lead.frame:motion.frame,contactIndex:before>=0?lead.contactIndex:motion.contactIndex};
}
