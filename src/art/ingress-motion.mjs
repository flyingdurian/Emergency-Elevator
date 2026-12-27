// Projection-only ingress for the authored supernatural routes. No changes to collision,
// arrival deadlines, hidden actor filtering, or ordinary civilian side entries.
const clamp=x=>Math.max(0,Math.min(1,x));
const smooth=x=>{const t=clamp(x);return t*t*(3-2*t);};
const lerp=(a,b,t)=>a+(b-a)*t;
export const INGRESS_ENTRIES=Object.freeze(['ceiling-crawl','peek-left','peek-right']);
export const GLASS_PEEK_ENTRIES=Object.freeze(['glass-peek-left','glass-peek-right','glass-peek-bottom','glass-peek-top','glass-peek-corner-left','glass-peek-corner-right']);
export function isGlassPeek(entry){return GLASS_PEEK_ENTRIES.includes(entry);}
export function glassPeekClip(entry,peekBeat,aperture){
 const [x,y,w,h]=aperture;
 if(String(entry).includes('left')&&!String(entry).includes('right'))return [x,y,w*.5,h];
 if(String(entry).includes('right')||String(entry).includes('top')||String(entry).includes('bottom'))return [x+w*.5,y,w*.5,h];
 return [x,y,w,h];
}
function glassPeekPose(motion,{x,w,h,portalY,body}){
 const entry=motion.entry,age=Math.max(0,motion.ingressAgeMs??0);
 const duration=Math.max(1,Number.isFinite(motion.remainingMs)?age+motion.remainingMs:3400),t=clamp(age/duration);
 const head=t<.72,look=smooth(t/.72),emerge=head?0:smooth((t-.72)/.28);
 const standFeet=portalY+h*.94,tilt=.62,twitch=head?Math.sin(age*.018)*body*.004:0;
 const paneRight=x+w*.74,face=smooth((t-.84)/.12);
 if(entry==='glass-peek-left'||entry==='glass-peek-right'){
  const side=entry==='glass-peek-left'?-1:1,edge=side<0?x:x+w;
  const inward=body*lerp(-.37,-.34,look)+body*.02*emerge;
  return {cx:edge-side*inward+twitch,feet:standFeet+h*.08,body,rotation:-side*(tilt-.02*emerge),phase:head?'glass-head':'glass-emerge',reveal:face};
 }
 if(entry==='glass-peek-bottom'){
  const headY=portalY+h-body*lerp(.16,.20,look)-body*.04*emerge;
  return {cx:paneRight+twitch,feet:headY+body,body,rotation:0,phase:head?'glass-head':'glass-emerge',reveal:face};
 }
 if(entry==='glass-peek-top'){
  const headY=portalY+body*lerp(.26,.30,look)+body*.03*emerge;
  return {cx:paneRight+twitch,feet:headY-body,body,rotation:Math.PI,phase:head?'glass-head':'glass-emerge',reveal:face};
 }
 const side=entry==='glass-peek-corner-left'?-1:1,edge=side<0?x:x+w;
 const inward=body*lerp(-.38,-.35,look)+body*.02*emerge;
 return {cx:edge-side*inward+twitch,feet:standFeet+h*.02,body,rotation:-side*(tilt+.04-.02*emerge),phase:head?'glass-head':'glass-emerge',reveal:face};
}
export function ingressPose(motion,{x,w,h,portalY,distance,body,cx,feet}){
 const entry=motion?.entry;
 if(isGlassPeek(entry))return glassPeekPose(motion,{x,w,h,portalY,body});
 if(!INGRESS_ENTRIES.includes(entry))return null;
 const age=Math.max(0,motion.ingressAgeMs??0);
 if(entry==='ceiling-crawl'){
  // Approximate overhead contact in registered corridor perspective, using the
  // existing crawler artwork upside down. Anchor the rotation at its feet.
  const drop=smooth((age-1050)/700);
  const ceiling=portalY+h*(.085+.19*distance/(distance+2.2));
  const settle=age>=1750&&age<2100?Math.sin(Math.PI*(age-1750)/350)**2*.10:0;
  const side=cx<x+w*.5?1:-1,overhead=side*w*.115*(1-smooth(age/1050));
  return {cx:cx+overhead,feet:lerp(ceiling,feet,drop),body:body*(1-settle),rotation:Math.PI*(1-drop),phase:age<1050?'ceiling-cling':age<1750?'ceiling-drop':'ground',recovering:settle>0};
 }
 const side=entry==='peek-left'?-1:1,edge=x+w*(side===1?1:0);
 // Head-led near-jamb rise; the body remains outside the aperture until it straightens.
 // Normalize to the actual crossing clock (including a rescheduled encounter).
 const duration=Math.max(1,Number.isFinite(motion.remainingMs)?age+motion.remainingMs:3400),t=clamp(age/duration);
 const rise=smooth(t),entryEase=smooth((t-.68)/.32);
 const rotation=-side*(Math.PI*.46)*(1-rise);
 const headX=lerp(edge+side*body*lerp(-.065,-.16,rise),cx,entryEase);
 const headY=lerp(portalY+h*.90,feet-body*.92,rise);
 return {cx:headX-Math.sin(rotation)*body*.92,feet:headY+Math.cos(rotation)*body*.92,body,rotation,phase:t>=1?'ground':t<.68?'peripheral-peek':'peripheral-entry',reveal:smooth((t-.18)/.57)};
}
// Near does not mean visible: the first outline is dark, then light catches the emerging head.
export function ingressVisibility(motion,base){
 if(motion?.peekFace)return {...base,alpha:1,detail:1,enhanced:true,stage:'lit',band:'clear'};
 if(motion?.entry==='environment-side'){
  const detail=smooth(((motion.ingressAgeMs??0)-520)/1100);
  return {...base,alpha:1,detail,stage:detail<.32?'silhouette':detail<.90?'emerging':'lit',band:detail<.12?'outline':detail<.90?'partial-detail':'clear'};
 }
 if(isGlassPeek(motion?.entry)){
  const age=motion.ingressAgeMs??0,duration=Math.max(1,Number.isFinite(motion.remainingMs)?age+motion.remainingMs:3400),t=clamp(age/duration);
  const lift=smooth((t-.76)/.08),face=smooth((t-.84)/.12);
  const detail=.02+.03*smooth(t/.80)+.16*lift+.24*face,alpha=.90+.10*face;
  return {...base,alpha,detail,enhanced:true,stage:face<.35?'silhouette':face<.92?'emerging':'lit',band:detail<.08?'outline':face<.85?'partial-detail':'clear'};
 }
 if(!['peek-left','peek-right'].includes(motion?.entry))return base;
 const age=motion.ingressAgeMs??0,duration=Math.max(1,Number.isFinite(motion.remainingMs)?age+motion.remainingMs:3400),t=clamp(age/duration);
 const detail=smooth((t-.18)/.57);return {...base,alpha:1,detail,stage:detail<.32?'silhouette':detail<.90?'emerging':'lit',band:detail<.12?'outline':detail<.57?'partial-detail':detail<.98?'mostly-emerged':'clear'};
}
