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
  const settle=age>=1750&&age<1950?Math.sin(Math.PI*(age-1750)/200)*.075:0;
  return {cx,feet:lerp(ceiling,feet,drop),body:body*(1-settle),rotation:Math.PI*(1-drop),phase:age<1050?'ceiling-cling':age<1750?'ceiling-drop':'ground'};
 }
 const side=entry==='peek-left'?-1:1,edge=x+w*(side===1?1:0);
 // The compositor already clips to the portal; show only part of the sprite
 // during the peek, then move its root into the usual lane without teleporting.
 const lean=smooth(age/320),release=smooth((age-800)/900);
 const nearBody=Math.max(body,h*.84),peekBody=lerp(nearBody,body,release);
 const edgeCx=edge+side*peekBody*lerp(.55,.17,lean);
 // Body stays behind the opaque cabin wall, legs below the opening during peek.
 const peekFeet=lerp(Math.max(feet,portalY+h*1.18),feet,release);
 return {cx:lerp(edgeCx,cx,release),feet:peekFeet,body:peekBody,rotation:-side*.48*lean*(1-release),phase:age<800?'peripheral-peek':age<1700?'peripheral-entry':'ground'};
}
