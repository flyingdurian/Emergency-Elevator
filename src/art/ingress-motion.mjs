// Projection-only ingress for the authored supernatural routes. No changes to collision,
// arrival deadlines, hidden actor filtering, or ordinary civilian side entries.
const clamp=x=>Math.max(0,Math.min(1,x));
const smooth=x=>{const t=clamp(x);return t*t*(3-2*t);};
const lerp=(a,b,t)=>a+(b-a)*t;
export const INGRESS_ENTRIES=Object.freeze(['ceiling-crawl','peek-left','peek-right']);
export function ingressPose(motion,{x,w,h,portalY,distance,body,cx,feet}){
 const entry=motion?.entry;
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
 if(motion?.entry==='environment-side'){
  const detail=smooth(((motion.ingressAgeMs??0)-520)/1100);
  return {...base,alpha:1,detail,stage:detail<.32?'silhouette':detail<.90?'emerging':'lit',band:detail<.12?'outline':detail<.90?'partial-detail':'clear'};
 }
 if(!['peek-left','peek-right'].includes(motion?.entry))return base;
 const age=motion.ingressAgeMs??0,duration=Math.max(1,Number.isFinite(motion.remainingMs)?age+motion.remainingMs:3400),t=clamp(age/duration);
 const detail=smooth((t-.18)/.57);return {...base,alpha:1,detail,stage:detail<.32?'silhouette':detail<.90?'emerging':'lit',band:detail<.12?'outline':detail<.57?'partial-detail':detail<.98?'mostly-emerged':'clear'};
}
