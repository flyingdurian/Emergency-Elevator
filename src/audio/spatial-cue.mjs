// Camera-relative stereo and rear attenuation. Azimuth is cabin-fixed.
export function spatialCue(azimuth,yaw,coupling=1){
 const r=(azimuth-yaw)*Math.PI/180,front=Math.cos(r);
 return {pan:Math.sin(r),gain:Math.max(0,coupling)*(.72+.28*front),rear:front<0};
}
