// Native pose selection is state based. The eight-frame phase contract remains
// intact, avoiding changes to encounter clocks or other characters.
export function nativePose(atlas,r,frame){
 if(!atlas.nativeAlpha)return frame;
 if(Number.isInteger(r.impactPose))return r.impactPose;
 if(r.waiting||r.contact&&!r.retreating)return atlas.idleFrame??0;
 if(r.appearance==='schoolgirl'&&!r.retreating&&Number.isFinite(r.motion?.remainingMs)&&r.motion.remainingMs<=100)return atlas.idleFrame??0;
 return frame;
}
