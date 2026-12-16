// CD001: presentation paths only; no additional collision windows or boarding events.
const clamp=v=>Math.max(0,Math.min(1,v));
const ease=v=>{v=clamp(v);return v*v*(3-2*v);};
export const BOARDING_MS=760;
export const DISENGAGE_MS=2300;
export function contactApproach(motion,r,remaining){
 // Existing side, ceiling, environmental and concealed-follower paths are
 // registered separately. Don't overwrite their authored endpoints.
 if(r.followId||!['corridor',undefined].includes(r.entry)||Math.abs(r.lane??0)>=.26)return motion;
 const lane=r.lane??0,target=lane<0?-.42:.42,t=ease(1-remaining/1600);
 return {...motion,lane:motion.lane+(target-motion.lane)*t,projectionLane:(motion.projectionLane??motion.lane)+(target-(motion.projectionLane??motion.lane))*t};
}
export function disengagePose(p,age){
 const t=clamp(age/DISENGAGE_MS),side=p.lane<0?-1:1,lane=p.lane+(side*2.75-p.lane)*ease(t);
 return {...p,distance:0,lane,retreating:true,disengaging:true,contact:false,motion:{...p.motion,entry:'corridor',targetLane:lane,projectionLane:lane,lane,remainingMs:Infinity,frame:Math.floor(age/145)%8,entityLean:0}};
}
export function boardingPose(p,age){
 const t=clamp(age/BOARDING_MS);
 return {...p,distance:0,boardingProgress:t,motion:{...p.motion,frame:Math.floor(age/95)%8,remainingMs:Infinity}};
}
export function boardingProjection(root,aperture,t,lane){
 const [, ,w,h]=aperture,u=ease(t),side=lane<0?-1:1;
 return {...root,cx:root.cx+side*w*2.45*u,feet:root.feet+h*.85*u,body:root.body*(1+.68*u),phase:'boarding'};
}
