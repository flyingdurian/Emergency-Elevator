// Native pose selection is state based. The eight-frame phase contract remains
// intact, avoiding changes to encounter clocks or other characters.
export function nativePose(atlas,r,frame){
 if(!atlas.nativeAlpha)return frame;
 if(atlas.reactionRig&&atlas.role==='entity-backturned-impact'){
  const beat=r.contactMotion??{},strike=beat.strike??0,wind=beat.wind??0;
  if(strike>.74)return 7;if(strike>.40)return 4;if(strike>.12)return 5;
  if(wind>.50)return 2;if(wind>.12)return 1;return 0;
 }
 if(Number.isInteger(r.impactPose))return r.impactPose;
 if(r.waiting||r.contact&&!r.retreating)return atlas.idleFrame??0;
 if(!r.appearance?.startsWith('entity-')&&!r.retreating&&Number.isFinite(r.motion?.remainingMs)&&r.motion.remainingMs<=100)return atlas.idleFrame??0;
 return frame;
}
