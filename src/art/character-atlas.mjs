// Actual anime artwork, not procedural silhouette substitutes.
export function runnerProjection(r,aperture,portalY=aperture[1]){
 const [x,,w,h]=aperture,d=Math.max(0,r.distance);
 const perspective=1/(1+.50*d),body=h*.80*perspective;
 const feet=portalY+h*(.94-.43*d/(d+2.2)-.75*(r.motion?.heightOffset??0));
 const side=r.motion?.entry==='side-left'?-1:r.motion?.entry==='side-right'?1:0;
 const t=r.motion?.entryProgress??1,ease=t*t*(3-2*t);
 const cx=x+w*.5+(side?(side*w*.53*(1-ease)+(r.motion.targetLane??0)*w*.36*perspective*ease):r.lane*w*.36*perspective);
 return {cx,feet,body};
}
export async function loadCharacterAtlases(root='/art/characters/'){
 const manifest=await fetch(root+'manifest.json').then(r=>{if(!r.ok)throw Error('Missing anime atlas manifest');return r.json();});
 const atlases={};
 await Promise.all(Object.entries(manifest.atlases).map(async ([role,m])=>{
  const image=await new Promise((resolve,reject)=>{const im=new Image();im.onload=()=>resolve(im);im.onerror=()=>reject(Error('Missing anime atlas '+m.file));im.src=root+m.file;});
  if(image.naturalWidth!==m.width||image.naturalHeight!==m.height)throw Error('Anime atlas dimensions differ');
  atlases[role]={image,...m};
 }));
 return atlases;
}
export function drawRunner(ctx,atlas,r,aperture,portalY,now){
 const {cx,feet,body}=runnerProjection(r,aperture,portalY);
 const frame=atlas.role.endsWith("-hostile")?Math.min(atlas.frames-1,Math.floor((r.motion?.cueProgress??1)*atlas.frames)):(r.motion?.frame??Math.floor(now/90)%atlas.frames);
 const sh=body/atlas.bodyHeightFraction,sw=sh*atlas.cellWidth/atlas.cellHeight;
 ctx.drawImage(atlas.image,(frame%atlas.columns)*atlas.cellWidth,Math.floor(frame/atlas.columns)*atlas.cellHeight,atlas.cellWidth,atlas.cellHeight,cx-sw/2,feet-sh*atlas.footAnchor,sw,sh);
 return frame;
}
