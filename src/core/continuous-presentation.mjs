// CD001: presentation paths only; no additional collision windows or boarding events.
const clamp=v=>Math.max(0,Math.min(1,v));
const ease=v=>{v=clamp(v);return v*v*(3-2*v);};
export const BOARDING_MS=760;
export const CABIN_BOARDING_MS=1200;
export const DISENGAGE_MS=2300;
export function leaveDuration(mode){return mode==='peek'?4200:mode==='side'?3400:DISENGAGE_MS;}
export function reentryDuration(mode){return mode==='peek'?2600:mode==='side'?2200:1900;}
export function uncannyPeekPose(p,age,edge,span=3400,allowFace=true){
 const t=clamp(age/Math.max(1,span)),entry='glass-peek-'+(edge??'right'),head=t<.72,face=!!allowFace&&t>=.84;
 return {...p,distance:0,lane:p.lane??0,reentering:true,peeking:true,emerging:!head,peekBeat:head?'head':'torso',peekFace:face,contact:false,retreating:false,disengaging:false,peekEdge:edge,motion:{...(p.motion??{}),entry,ingressAgeMs:Math.max(0,age),remainingMs:Math.max(0,span-age),targetLane:p.lane??0,projectionLane:p.lane??0,frame:0,entityLean:0,heightOffset:0,peekFace:face}};
}
export function lingerStandPose(p,lane){
 return {...p,distance:0,lane,reentering:true,peeking:false,staring:true,contact:false,retreating:false,disengaging:false,motion:{...(p.motion??{}),entry:'corridor',ingressAgeMs:0,remainingMs:0,targetLane:lane,projectionLane:lane,lane,frame:0,entityLean:0,heightOffset:0}};
}
export function reentryPose(p,age){
 const mode=p.returnMode??p.leaveMode??'side',side=p.leaveSide??(p.lane<0?-1:1),span=reentryDuration(mode),t=clamp(age/span),doorLane=p.lane??side*.42;
 let lane=doorLane,distance=0,frame=Math.floor(age/180)%8,entry='corridor',ingressAgeMs=0,remainingMs=Math.max(0,span-age);
 if(mode==='side'){const start=side*(Math.abs(doorLane)+.95);lane=start+(doorLane-start)*ease(t);distance=.88*(1-ease(t));}
 else if(mode==='peek'){const edge=side*.98,hold=t<.62;lane=hold?edge:edge+(doorLane-edge)*ease((t-.62)/.38);distance=.70*(1-ease(t));frame=hold?0:frame;}
 else{distance=.62*(1-ease(t));lane=doorLane*(.35+.65*ease(t));}
 return {...p,distance,lane,reentering:true,peeking:mode==='peek'&&t<.68,contact:false,retreating:false,disengaging:false,returnMode:mode,leaveMode:p.leaveMode??mode,leaveSide:side,motion:{...(p.motion??{}),entry,ingressAgeMs,remainingMs,targetLane:doorLane,projectionLane:lane,lane,frame,entityLean:0,heightOffset:0}};
}
export function contactApproach(motion,r,remaining){
 // Existing side, ceiling, environmental and concealed-follower paths are
 // registered separately. Don't overwrite their authored endpoints.
 if(r.followId||!['corridor',undefined].includes(r.entry)||Math.abs(r.lane??0)>=.26)return motion;
 const lane=r.lane??0,target=lane<0?-.42:.42,t=ease(1-remaining/1600);
 return {...motion,lane:motion.lane+(target-motion.lane)*t,projectionLane:(motion.projectionLane??motion.lane)+(target-(motion.projectionLane??motion.lane))*t};
}
export function disengagePose(p,age){
 const mode=p.leaveMode??'center',side=p.leaveSide??(p.lane<0?-1:1),span=leaveDuration(mode),t=clamp(age/span);
 let lane=p.lane,distance=0,heightOffset=0,vanish=t>.72?(t-.72)/.28:0,frame=Math.floor(age/220)%8;
 // Plant the weight on contact, then recover through the approved walking
 // atlas instead of snapping directly to its final reverse-step frame.
 const planted=t<.115,departureStep=Math.max(0,age-span*.115);
 const recoil=Math.sin(Math.PI*clamp(t/.24))*(1-clamp(t/.35));
 const gait=Math.sin(Math.PI*clamp((t-.11)/.82))*Math.sin(departureStep/185*Math.PI);
 const retreatLean=side*(.22*recoil+.065*gait);
 const retreatCompress=.10*recoil;
 if(mode==='side'){lane=p.lane+side*.95*ease((t-.15)/.85);distance=.18*ease(t/.18)+.70*ease((t-.1)/.9);vanish=t>.86?(t-.86)/.14:0;frame=planted?(p.motion?.frame??0):(7-Math.floor(departureStep/205)%8);}
 else if(mode==='peek'){
  const half=side*(Math.abs(p.lane)+.52);
  if(t<.34)lane=p.lane+(half-p.lane)*ease(t/.34);
  else if(t<.62){lane=half;frame=0;}
  else lane=half+side*ease((t-.62)/.38)*.7;
  distance=.28*ease(t/.27)+.42*ease((t-.51)/.49);
  vanish=t>.88?(t-.88)/.12:0;
 }
 else{lane=p.lane*(1-.35*ease(t));distance=.62*ease(t/.88);vanish=t>.82?(t-.82)/.18:0;}
 return {...p,distance,lane,retreating:true,disengaging:true,contact:false,vanish,leaveMode:mode,leaveSide:side,retreatLean,retreatCompress,retreatProgress:t,motion:{...p.motion,entry:'corridor',targetLane:lane,projectionLane:lane,lane,remainingMs:Infinity,frame,entityLean:0,heightOffset}};
}
export function boardingLight(t){return .46+.54*ease(t/.72);}
export function boardingPose(p,age,enhanced=false){
 const t=clamp(age/(enhanced?CABIN_BOARDING_MS:BOARDING_MS));
 const frame=enhanced?((p.motion?.frame??0)+Math.floor(age/105))%8:Math.floor(age/95)%8;
 return {...p,distance:0,boardingProgress:t,...(enhanced?{enhancedBoarding:true,boardingLight:boardingLight(t)}:{}),motion:{...p.motion,frame,remainingMs:Infinity}};
}
export function boardingTurn(t){return ease((t-.55)/.45);}
export function boardingProjection(root,aperture,t,lane,enhanced=false){
 const [, ,w,h]=aperture,u=ease(t),side=lane<0?-1:1;
 if(enhanced){const forward=ease(t/.64),turn=boardingTurn(t);return {...root,cx:root.cx+side*w*1.26*turn,feet:root.feet+h*.38*forward,body:root.body*(1+.55*forward),phase:'boarding'};}
 return {...root,cx:root.cx+side*w*2.45*u,feet:root.feet+h*.85*u,body:root.body*(1+.68*u),phase:'boarding'};
}
