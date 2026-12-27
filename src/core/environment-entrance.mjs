// Exact registration coordinates in 678x665 source photographic plates.
const size=[678,665];
export const ENVIRONMENT_ENTRANCES=Object.freeze({
 side:{asset:'patient-ward.webp',hallId:'patient-ward',size,closed:[[25,118],[69,157],[70,477],[25,505]],opened:[[25,118],[17,143],[17,488],[25,505]],recess:[221,247,15,124],origin:[48,473],entry:'environment-side'},
 hatch:{asset:'isolation-ward.webp',hallId:'isolation-ward',size,closed:[[166,16],[299,17],[303,96],[194,83]],opened:[[210,164],[287,166],[303,96],[194,83]],recess:[311,43,42,60],origin:[241,83],entry:'environment-hatch'},
 grate:{asset:'construction-interior.webp',hallId:'construction-interior',size,closed:[[185,546],[491,546],[545,630],[130,630]],opened:[[185,546],[491,546],[483,426],[193,426]],recess:[552,245,30,177],origin:[338,591],entry:'environment-grate'}
});
const clamp=x=>Math.max(0,Math.min(1,x));
export const ease=x=>{const t=clamp(x);return t*t*(3-2*t);};
const mix=(a,b,t)=>a+(b-a)*t;
export function entranceState(event,elapsed){
 if(!event||!ENVIRONMENT_ENTRANCES[event.kind])return null;
 const start=event.startMs??200,open=event.openMs??800,progress=ease((elapsed-start)/open);
 return {kind:event.kind,progress,asset:ENVIRONMENT_ENTRANCES[event.kind].asset,breakout:!!event.breakout,flyMs:Math.max(0,elapsed-(start+open))};
}
export function entranceQuad(kind,progress){
 const e=ENVIRONMENT_ENTRANCES[kind];if(!e)return null;
 const t=clamp(progress);
 return e.closed.map(([x,y],i)=>[mix(x,e.opened[i][0],t),mix(y,e.opened[i][1],t)]);
}
export function environmentProjection(motion,base,{x,w,h,portalY,heightScale=1}){
 const e=Object.values(ENVIRONMENT_ENTRANCES).find(q=>q.entry===motion?.entry);if(!e)return null;
 const age=Math.max(0,motion.ingressAgeMs??0),t=ease((age-150)/1350);
 const ox=x+w*e.origin[0]/678,oy=portalY+h*e.origin[1]/665;
 if(motion.entry==='environment-side'){
  // This is a near side doorway, not a remote corridor spawn. Keep the
  // creature proportional to the actual door and never send it backward
  // into the vanishing point after emerging.
  const duration=Math.max(1500,age+(motion.remainingMs??3800)),approach=ease(age/duration);
  const lateral=ease(age/850),nearLane=x+w*.205;
  return {...base,body:h*mix(.54,.80,approach)*heightScale,cx:mix(ox,nearLane,lateral),feet:mix(oy,portalY+h*.94,approach),phase:age<850?'environment-side':'ground'};
 }
 if(motion.entry==='environment-hatch'){
  const drop=ease((age-150)/750),duration=Math.max(1500,age+(motion.remainingMs??2500)),advance=clamp((age-900)/Math.max(1,duration-900))**.85;
  const body=h*mix(.48,.80,advance)*heightScale,ground=portalY+h*mix(.74,.94,advance),recover=age>=900&&age<1120?Math.sin(Math.PI*(age-900)/220)**2*.09:0;
  return {...base,body:body*(1-recover),cx:mix(ox,x+w*.65,t),feet:mix(oy,ground,drop),rotation:Math.PI*(1-drop),phase:age<900?'environment-hatch':'ground'};
 }
 const duration=Math.max(1500,age+(motion.remainingMs??2500)),advance=clamp((age-850)/Math.max(1,duration-850))**.85,rise=ease(age/850);
 // Front strip is too narrow for a four-limbed crawler. Traverse toward the right jamb before declaring ground contact; do not anchor its rear limbs over the hole.
 const lateral=ease((age-300)/1200),body=h*mix(.43,.53,advance)*heightScale;
 const lip=portalY+h*(Math.max(...e.closed.map(p=>p[1]))+5)/665;
 const feet=mix(oy,lip,rise)+body*(1-rise)+(portalY+h*.985-lip)*advance;
 return {...base,body,cx:mix(ox,x+w*.91,lateral),feet,phase:age<1500?'environment-grate':'ground'};
}
// Actor appears only within the physical opening initially, then emerges into
// the corridor. The grate and hatch clip the below/above-floor portion.
export function environmentClip(motion,aperture,portalY){
 const e=Object.values(ENVIRONMENT_ENTRANCES).find(q=>q.entry===motion?.entry);if(!e)return null;
 const age=Math.max(0,motion.ingressAgeMs??0),[x,,w,h]=aperture;
 if(age>=1500)return null;
 const t=ease(age/(motion.entry==='environment-side'?650:1200)),xs=e.closed.map(p=>p[0]),ys=e.closed.map(p=>p[1]);
 const left=x+w*Math.min(...xs)/678,right=x+w*Math.max(...xs)/678;
 const top=portalY+h*Math.min(...ys)/665,bottom=portalY+h*Math.max(...ys)/665;
 if(motion.entry==='environment-side'){
  const l=mix(left,x,t),r=mix(right,x+w,t),u=mix(top,portalY,t),b=mix(bottom,portalY+h,t);
  return [l,u,r-l,b-u];
 }
 if(motion.entry==='environment-hatch'){
  const l=mix(left,x,t),r=mix(right,x+w,t),u=mix(top,portalY,t);
  return [l,u,r-l,portalY+h-u];
 }
 const l=mix(left,x,t),r=mix(right,x+w,t),b=mix(bottom,portalY+h,t);
 return [l,portalY,r-l,b-portalY];
}
