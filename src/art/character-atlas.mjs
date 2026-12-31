import {boardingProjection} from '../core/continuous-presentation.mjs';
import {mergeDistressExpansion} from './distress-expansion.mjs';
import {ENTITIES} from '../core/supernatural-route.mjs';
import {undeadPixels} from './undead-material.mjs';
import {atlasAnchors} from './mutation-art.mjs';
import {composeCharacter} from './character-composite.mjs';
import {depthVisibility,smokeScreenReveal} from './hall-depth.mjs';
import {hostileHallVisibility,smokeHall,fogSilhouette} from './hostile-readout.mjs';
import {ingressPose,ingressVisibility} from './ingress-motion.mjs';
import {entityContactPose} from '../core/entity-behavior.mjs';
import {ageMannequin} from './mannequin-material.mjs';
import {repairSpriteMatte} from './sprite-matte.mjs';
import {mergeCharacterExpansion} from './character-expansion.mjs';
import {nativePose} from './native-pose.mjs';
import {buildNativeReactionAtlas} from './native-reaction-rig.mjs';
import {mergeCivilianExpansion} from './civilian-expansion.mjs';
import {environmentProjection,environmentClip} from '../core/environment-entrance.mjs';
import {refineLegacyOutline,recoverSoftKeyGaps} from './contour.mjs';
import {applyLocalCast} from '../dev/local-cast.mjs';
import {castBob,castShadow} from '../dev/cast-timing.mjs';
// Actual anime artwork, not procedural silhouette substitutes.
export function runnerProjection(r,aperture,portalY=aperture[1]){
 const [x,,w,h]=aperture,d=Math.max(['peek-left','peek-right'].includes(r.motion?.entry)?.18:0,r.distance);
 if(typeof r.motion?.entry==='string'&&r.motion.entry.startsWith('glass-peek-')){const body=h*.80*(ENTITIES[r.appearance]?.height??1);const ingress=ingressPose(r.motion,{x,w,h,portalY,distance:0,body,cx:x+w*.5,feet:portalY+h*.94});if(ingress)return {body,...ingress};}
 const perspective=1/(1+.50*d),body=h*.80*perspective*(ENTITIES[r.appearance]?.height??1);
 const feet=portalY+h*(.94-.43*d/(d+2.2)-.75*(r.motion?.heightOffset??0));
 const side=r.motion?.entry==='side-left'?-1:r.motion?.entry==='side-right'?1:0;
 const t=r.motion?.entryProgress??1,ease=t*t*(3-2*t);
 const cx=x+w*.5+(side?(side*w*.53*(1-ease)+(r.motion.targetLane??0)*w*.36*perspective*ease):(r.motion?.projectionLane??r.lane)*w*.36*perspective);
 if(r.boardingProgress!==undefined)return boardingProjection({cx,feet,body},aperture,r.boardingProgress,r.lane,r.enhancedBoarding);
 if(r.retreating)return {cx,feet,body};
 const ingress=ingressPose(r.motion,{x,w,h,portalY,distance:d,body,cx,feet});
 return ingress?{body,...ingress}:environmentProjection(r.motion,{cx,feet,body},{x,w,h,portalY,heightScale:ENTITIES[r.appearance]?.height??1})??{cx,feet,body};
}
// Remove residual chroma-key spill left by source compression and resampling.
// Do this once at load time, not per frame. Muted teal fabric stays intact.
export function despillRgba(data){
 for(let i=0;i<data.length;i+=4){
  if(data[i+3]===0)continue;
  const other=Math.max(data[i],data[i+2]),excess=data[i+1]-other;
  if(excess<=22)continue;
  const strength=Math.min(1,(excess-22)/62);
  data[i+1]=Math.round(data[i+1]-(excess-7)*Math.min(1,strength*2.5));
  data[i+3]=Math.round(data[i+3]*(1-strength));
 }
 return data;
}
// Exported chroma-keyed atlases contain fractional alpha even inside clothing.
// Restore solid interiors only; preserve genuine cutouts and antialiased edges.
export function solidMatteRgba(data,width,height,original=new Uint8ClampedArray(data)){
 for(let y=1;y<height-1;y++)for(let x=1;x<width-1;x++){
  const i=(y*width+x)*4;if(original[i+3]<32)continue;
  let interior=true;
  for(let dy=-1;dy<=1&&interior;dy++)for(let dx=-1;dx<=1;dx++)if(original[i+(dy*width+dx)*4+3]<32){interior=false;break;}
  if(!interior)continue;
  const excess=original[i+1]-Math.max(original[i],original[i+2]);
  // Remove green spill from solid cloth without cutting holes in it.
  data[i]=original[i];data[i+1]=excess>22?Math.round(original[i+1]-(excess-7)*Math.min(1,(excess-22)/20)):original[i+1];data[i+2]=original[i+2];
  data[i+3]=255;
 }
 return data;
}
function cleanAtlas(image,solid,nativeAlpha=false,role=''){
 const c=document.createElement('canvas');c.width=image.naturalWidth;c.height=image.naturalHeight;
 const ctx=c.getContext('2d',{willReadFrequently:true});ctx.drawImage(image,0,0);
 const rgba=ctx.getImageData(0,0,c.width,c.height);
 if(!nativeAlpha){recoverSoftKeyGaps(rgba.data,c.width,c.height,role);repairSpriteMatte(rgba.data,c.width,c.height,{solid});refineLegacyOutline(rgba.data,c.width,c.height,role);}ctx.putImageData(rgba,0,0);return {image:c,rgba:rgba.data};
}
export async function loadCharacterAtlases(root='/art/characters/',{localAuditions=true}={}){
 const base=await fetch(root+'manifest.json').then(r=>{if(!r.ok)throw Error('Missing anime atlas manifest');return r.json();});
 const ext=await fetch(root+'character-expansion.json').then(r=>{if(!r.ok)throw Error('Missing character expansion manifest');return r.json();});
 const extra=await fetch(root+'civilian-expansion.json').then(r=>{if(!r.ok)throw Error('Missing civilian expansion manifest');return r.json();});
 const reactions=await fetch(root+'distress-expansion.json').then(r=>{if(!r.ok)throw Error('Missing authored distress manifest');return r.json();});
 const manifest=mergeDistressExpansion(mergeCivilianExpansion(mergeCharacterExpansion(base,ext),extra),reactions);
 const atlases={};
 await Promise.all(Object.entries(manifest.atlases).map(async ([role,m])=>{
  if(role.endsWith('-distress')&&role!=='patient-distress'&&m.poseSource!=='authored')return;
  const image=await new Promise((resolve,reject)=>{const im=new Image();im.onload=()=>resolve(im);im.onerror=()=>reject(Error('Missing anime atlas '+m.file));im.src=root+m.file;});
  if(image.naturalWidth!==m.width||image.naturalHeight!==m.height)throw Error('Anime atlas dimensions differ');
  const solid=!/^(entity-(apparition|plague|shadow|shadow-bare|tongue))$/.test(role);
  const clean=cleanAtlas(image,solid,m.nativeAlpha,role),anchors=atlasAnchors(clean.rgba,m.width,m.height,m);
  const undead=document.createElement('canvas');undead.width=m.width;undead.height=m.height;
  undead.getContext('2d').putImageData(new ImageData(undeadPixels(clean.rgba,m.width,m,anchors),m.width,m.height),0,0);
  atlases[role]={image:clean.image,undead,anchors,...m};
 }));
 for(const role of ['entity-mannequin','entity-display-doll'])if(atlases[role]){
  const a=atlases[role];if(role==='entity-display-doll')atlases['entity-painted-doll']={...a,role:'entity-painted-doll',image:ageMannequin(a,true)};
  atlases[role]={...a,image:ageMannequin(a,false)};
 }
 for(const [role,baseRole] of [['entity-backturned-impact','entity-backturned']]){
  const a=atlases[role],walk=atlases[baseRole];if(!a||!walk||a.poseSource==='authored')continue;
  const image=buildNativeReactionAtlas(walk,role);if(!image)continue;
  const pixels=image.getContext('2d').getImageData(0,0,image.width,image.height);
  atlases[role]={...a,image,anchors:atlasAnchors(pixels.data,image.width,image.height,a),bodyHeightFraction:walk.bodyHeightFraction,reactionRig:true};
 }
 if(!atlases['entity-backturned']&&atlases['entity-tall'])atlases['entity-backturned']={...atlases['entity-tall'],role:'entity-backturned',intrinsicMask:16384|4};
 if(localAuditions)await applyLocalCast(atlases);
 return atlases;
}
// Public body-language only. Existing approved walk poses become staggered
// weight shifts for civilians without a dedicated authored distress sheet.
// Roles differ by temperament, never by their hidden human/mimic identity.
export function waitingBodyLanguage(r,atlas,now,reduced=false){
 if(!r.waiting||atlas.role.endsWith('-distress')||atlas.role==='nurse-scratch'&&r.appearance==='nurse')return null;
 const name=r.appearance??atlas.role;
 const quiet=['grandmother','retiree','teacher','doctor','administrator'].includes(name);
 const brisk=['security','janitor','courier','mechanic','athletic-man'].includes(name);
 const tempo=quiet?.65:brisk?1.25:1;
 const pose=Math.max(0,Math.min(7,Math.round(r.distressPose??0)));
 const chart=quiet?[0,1,1,3,3,5,2,0]:brisk?[0,2,3,4,6,5,4,1]:[0,1,2,3,5,4,3,0];
 const beat=Math.min(1,Math.abs(r.distressVibration??0)*.9);
 const panic=r.waitPhase==='panic';
 const push=pose===5||pose===7?-1:1;
 const calm=pose===0&&!panic;
 const motion=reduced?0:calm?.007:Math.min(.14,(.028+(pose===4?.035:0)+(panic?.036:0)+beat*.052)*tempo);
 const side=r.lane<0?-1:1;
 return {frame:(chart[pose]??0)%Math.max(1,atlas.frames),lean:side*push*motion,scale:1+(calm?0:Math.min(.04,beat*.022+Math.abs(motion)*.12))};
}
// Oversized upper-body entities previously lost their entire faces above
// the photographic door windows at near-zero distance. Gradually ease their
// artwork into the visible glass without touching simulation geometry or
// shrinking cinematic lunge/boarding shots.
export function nearGlassCreatureFit(role,distance,cinematic=false){
 if(cinematic||!['entity-heavy','entity-asymmetric'].includes(role))return 1;
 const near=Math.max(0,Math.min(1,(1.55-(Number.isFinite(distance)?distance:1.55))/1.55));
 const weight=near*near*(3-2*near);
 return 1-(role==='entity-heavy'?.16:.09)*weight;
}
export function drawRunner(ctx,atlas,r,aperture,portalY,now,{parts=null,mask=0,dim=false,lighting="steady",enhanced=false,chestArtwork='director',onModules=null,shadow=1,format=null}={}){
 const projection=runnerProjection(r,aperture,portalY),{cx,feet}=projection,body=projection.body*nearGlassCreatureFit(atlas.role,r.distance,r.enhancedBoarding||r.peekFace||r.id==='lunge-face');
 const contact=entityContactPose(r.appearance??atlas.role,r.contactMode,r.contactMotion,r.lane);
 const authoredWait=r.waiting&&(atlas.role.endsWith('-distress')||atlas.role==='nurse-scratch'&&r.appearance==='nurse');
 const wait=waitingBodyLanguage(r,atlas,now,!!globalThis.matchMedia?.('(prefers-reduced-motion: reduce)').matches);
 const rotation=(projection.rotation??0)+(contact?.rotation??((!projection.phase||projection.phase==='ground')&&!r.retreating?(r.motion?.entityLean??0):0))+(r.flinch?.angle??0)+(wait?.lean??0)+(r.disengaging?(r.retreatLean??0):0);
 let frame=Number.isInteger(r.impactPose)?r.impactPose:atlas.role.endsWith("-hostile")?Math.min(atlas.frames-1,Math.floor((r.motion?.cueProgress??1)*atlas.frames)):(r.motion?.frame??Math.floor(now/90)%atlas.frames);
 if(["entity-mannequin","entity-display-doll"].includes(atlas.role)&&!Number.isInteger(r.impactPose)&&!r.motion?.entityStyle)frame=[0,0,2,2,4,4,6,6][Math.floor(now/210)%8];
 if(r.retreating&&!r.disengaging&&r.motion?.entityStyle)frame=atlas.frames-1-Math.floor(now/160)%atlas.frames;
 frame=r.waiting&&!authoredWait||r.idleHold?(atlas.idleFrame??0):nativePose(atlas,r,frame);
 if(wait)frame=wait.frame;
 const walking=!r.waiting&&!r.contact&&!r.idleHold&&!Number.isInteger(r.impactPose);
 const sh=body*(contact?.scale??1)*(wait?.scale??1)*(1-(r.flinch?.compression??0))*(1-(r.disengaging?(r.retreatCompress??0):0))/atlas.bodyHeightFraction,sw=sh*atlas.cellWidth/atlas.cellHeight;
 const bob=walking?body*(.012*castBob(r.appearance??atlas.role)*(frame%2)):0;
 const rect={x:cx-sw/2+(r.flinch?.step??0)*body,y:feet-sh*atlas.footAnchor-bob,w:sw,h:sh},progress=r.benign==="blood-stain"?1:(r.motion?.cueProgress??1);
 const visibility=r.enhancedBoarding||r.peekFace||r.motion?.peekFace?{alpha:1,detail:1,enhanced:true,light:r.boardingLight}:((base)=>{if(!smokeHall(lighting,format))return hostileHallVisibility(base,r,{lighting,format});const emerge=smokeScreenReveal(r.motion?.remainingMs??0),held=fogSilhouette(r);return hostileHallVisibility({...base,detail:Math.min(base.detail,held ? .22 : emerge),alpha:Math.max(base.alpha,emerge*.55),legsFirst:!held},r,{lighting,format});})(ingressVisibility(r.motion,depthVisibility(r.distance,lighting,r.motion?.remainingMs,enhanced,r.lightElapsedMs??0)));
 ctx.save();
 try{
  const clip=r.retreating||r.enhancedBoarding?null:environmentClip(r.motion,aperture,portalY);if(clip){ctx.beginPath();ctx.rect(...clip);ctx.clip();}
  if(rotation){ctx.translate(cx,feet);ctx.rotate(rotation);ctx.translate(-cx,-feet);}
  const ground=Math.max(0,shadow)*castShadow(r.appearance??atlas.role)*(lighting==='low-light'?.55:1)*(r.distance>6?.25:1);
  if(ground>.04&&!r.enhancedBoarding){
   ctx.save();ctx.globalAlpha*=.42*ground*(visibility.alpha??1);ctx.fillStyle='#050403';
   ctx.beginPath();ctx.ellipse(cx,feet+rect.h*.01,rect.w*.28,Math.max(3,rect.h*.028),0,0,Math.PI*2);ctx.fill();
   ctx.restore();
  }
  const modules=composeCharacter(ctx,atlas,frame,rect,{parts,blood:r.bloodEffects!==false,mask:mask|(atlas.intrinsicMask??0),tags:r.motion?.mutationTags??r.mutationTags??[],progress:atlas.intrinsicMask?1:progress,dim,visibility,chorusTime:now,materialAge:r.motion?.cueAgeMs??2600,chestArtwork,pose:Math.floor(now/130)%8,contactPose:r.contactPose??null,contact:{mode:r.contactMode,beat:r.contactMotion,side:r.lane},peekScare:!!r.peekScare});
  onModules?.(modules);
 }finally{ctx.restore();}
 return frame;
}
