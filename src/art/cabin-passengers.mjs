import {staggeredFace,staggeredOverheadStrength,drawStaggeredContactOcclusion,shadeStaggeredCrowd} from './staggered-cabin.mjs';
import {director27Face,DIRECTOR27_PRESET} from './director27-layout.mjs';
import {portraitCabinFace} from './portrait-cabin.mjs';
import {occupancyPresentationOffset,mix} from './crowd-framing.mjs';
import {inspectionReaction} from '../core/crowd-reactivity.mjs';
import {visibleInspectionActing,publicWitnessReaction} from '../core/inspection-performance.mjs';
import {publicReaction} from './businessman-reaction-art.mjs';
import {disposalPose} from './inspection-tension.mjs';
import {idlePose,roleIdlePose,drawBlink,drawRegisteredBlink} from './passenger-idle.mjs';
import {authoredBlinkState} from './authored-blink-review.mjs';
import {composeCharacter} from './character-composite.mjs';
import {projectCabinPoint} from './cabin-yaw.mjs';
import {groundedProjection,planarReviewProjection} from './grounded-cabin.mjs';
// Stable cabin coordinates; slot identity is persistent, not rerolled on a turn.
export function passengerSlot(slot){
 const col=slot%3,row=Math.floor(slot/3);
 return {x:(col-1)*.65,z:-1.65+row*.31};
}
export function crowdFace(slot,width,height,packed=false){
 const col=[2,1,3,0,4][slot%5],row=Math.floor(slot/5),jitter=((slot*13)%7-3)*.003;
 if(packed&&row===0){
  // Four heads between the shoulders of the back visible row, fifth beside the front row.
  if(slot===4)return {x:width*.072,y:height*.64,depth:.8,scale:1.04};
  const order=[1,0,2,3][slot];
  return {x:width*(.208+(order+.5)*.162+jitter),y:height*(.291+(slot%2)*.018),depth:4.2,scale:.78};
 }
 return {x:width*(.16+col*.162+(row%2)*.048+jitter),y:height*((packed?.20:.238)+row*.136+jitter),depth:4-row,scale:.76+row*.105};
}
// Director-selected close framing: preserve face anchors and uniformly scale the
// source sprite until its feet are below the viewport. No per-axis distortion.
export function torsoFrameHeight(faceY,base,viewportHeight,faceFraction,footFraction){return Math.max(base,(viewportHeight-faceY+viewportHeight*.035)/Math.max(.1,footFraction-faceFraction));}
// Close view at knee level: estimate the knee from the registered body bounds,
// rather than trusting the transparent bottom of an atlas cell.
export function kneeFraction(anchor,cellHeight){return (anchor.top+anchor.h*.73)/cellHeight;}
export function kneeFrameHeight(faceY,base,viewportHeight,faceFraction,knee){return Math.max(base,(viewportHeight-faceY+viewportHeight*.012)/Math.max(.1,knee-faceFraction));}
export function passengerFrames(state,atlases,width,height,parts=null){
 const out=[],packed=state.cabin.some(o=>o.slot>=15)||state.ejection?.slot>=15;
 for(const o of [...state.cabin.filter(o=>!o.boarding),...(state.ejection?[{...state.ejection,ghost:true}]:[])]){
  const {x,z}=passengerSlot(o.slot);
  const grounded=!!state.groundedCabin;
  const lineup=!!state.portraitLineup;
  const torso=!!state.torsoInspection&&!grounded&&!lineup&&state.cameraAngle>=160;
  const directorTurn=state.director27&&state.staggeredCabin&&state.phase==='descent'&&state.cameraAngle>=12&&state.cameraAngle<180;
   const crowded=lineup||(!grounded&&(directorTurn||torso||state.crowdMode&&(state.cabin.length>6||state.extendedWorld||state.mirrorView))&&(directorTurn||state.cameraAngle>=160));
  const p=grounded?(state.planarReview?planarReviewProjection:groundedProjection)(o.slot,state.cameraAngle,width,height):crowded?{x:width/2,y:height/2,scale:1,depth:1}:projectCabinPoint(x,z,.98,state.cameraAngle,width,height);
  if(!p)continue;
  const mask=parts?((o.mutationMask??0)|(o.benign==="blood-stain"?131072:0)):0;
  const atlas=!mask&&o.clue&&o.appearance==='nurse'&&atlases['nurse-hostile']?atlases['nurse-hostile']:atlases[o.appearance];
  if(!atlas)continue;
  // Provisional held standing frame; dedicated rear idle and close-up art still required.
  const frame=Number.isInteger(state.mutationReviewFrame)?Math.max(0,Math.min(atlas.frames-1,state.mutationReviewFrame)):(atlas.idleFrame??(atlas.role.endsWith('-hostile')?5:3)),sh=1.68*p.scale/atlas.bodyHeightFraction,sw=sh*atlas.cellWidth/atlas.cellHeight;
  let x0=p.x-sw/2,y0=p.y-sh*atlas.footAnchor,ww=sw,hh=sh,depth=p.depth,face=null,seatFade=1;
  if(grounded){const a=atlas.anchors[frame];face={x:x0+a.head.x/atlas.cellWidth*ww,y:y0+(a.head.y+a.h*.065)/atlas.cellHeight*hh,r:Math.max(7,hh*a.head.w/atlas.cellWidth*.46)};}
  if(crowded){
   const layout=torso&&state.inspectionLayout?.length?state.inspectionLayout:[...state.cabin.map(c=>c.id),...(state.ejection?[state.ejection.id]:[])];const ordinal=Math.max(0,layout.indexOf(o.id)),n=layout.length;
   const f=lineup?portraitCabinFace(o.slot,width,height):state.staggeredCabin?(state.director27?director27Face(o.slot,width,height):staggeredFace(o.slot,width,height)):(state.extendedWorld||state.mirrorView)&&n<=6?{x:width*(.5+(ordinal-(n-1)/2)*Math.min(.17,.80/Math.max(1,n-1))),y:height*((torso&&!state.mirrorView?.355:.32)+(ordinal%2)*.035),depth:2-(ordinal%2)*.12,scale:.85}:crowdFace(o.slot,width,height,packed),a=atlas.anchors[frame];
   const faceFraction=(a.head.y+a.h*.065)/atlas.cellHeight;
   // Preserve the dense face arrangement; enlarge only the small cast or nearest row.
   // More distant knees should be occluded by the foreground rather than huge sprites.
   const kneeCrop=!state.staggeredCabin&&torso&&!state.mirrorView&&(n<=6||f.depth<=1.01||packed&&o.slot===4||n>=7&&n<=10&&f.depth===3);
   const blend=1,dy=state.director27?occupancyPresentationOffset(state.cabin.length,height):0;
   const before=null,seatFade=directorTurn?Math.min(1,Math.max(0,(state.cameraAngle-12)/40)):1;
   const beforeH=before?1.68*before.scale/atlas.bodyHeightFraction:height*f.scale;
   const beforeW=beforeH*atlas.cellWidth/atlas.cellHeight;
   const beforeX=before?before.x+(a.head.x/atlas.cellWidth-.5)*beforeW:f.x;
   const beforeY=before?before.y+(faceFraction-atlas.footAnchor)*beforeH:f.y+dy;
   hh=lineup?height*f.scale:state.staggeredCabin?mix(beforeH,height*f.scale,blend):torso?(kneeCrop?kneeFrameHeight(f.y,height*f.scale,height,faceFraction,kneeFraction(a,atlas.cellHeight)):torsoFrameHeight(f.y,height*f.scale,height,faceFraction,atlas.footAnchor)):height*f.scale;ww=hh*atlas.cellWidth/atlas.cellHeight;
   const vx=lineup?f.x:state.director27?mix(beforeX,f.x,blend):f.x;
   const vy=lineup?f.y:state.director27?mix(beforeY,f.y+dy,blend):f.y;
   x0=vx-a.head.x/atlas.cellWidth*ww;y0=vy-(a.head.y+a.h*.065)/atlas.cellHeight*hh;
   depth=f.depth;face={x:vx,y:vy,r:height*.065};if(state.staggeredCabin){p.row=f.row;p.rowBrightness=f.brightness;p.rowSaturation=f.saturation;p.zIndex=f.zIndex;}
  }
  if(x0>=width||x0+ww<=0||y0>=height||y0+hh<=0)continue;
  out.push({id:o.id,slot:o.slot,appearance:o.appearance,clue:o.clue??null,atlas,mask,mutationTags:o.mutationTags??[],frame,ghost:!!o.ghost,alpha:(o.alpha??1)*(seatFade??1),x:x0,y:y0,w:ww,h:hh,depth,face,torsoInspection:torso,...(state.staggeredCabin?{row:p.row,brightness:p.rowBrightness,saturation:p.rowSaturation,zIndex:p.zIndex}:{}),footY:y0+hh*atlas.footAnchor,kneeY:atlas.anchors?.[frame]?y0+hh*kneeFraction(atlas.anchors[frame],atlas.cellHeight):null,...(grounded?{ground:{x:p.x,y:p.y,row:p.row}}:{})});
 }
 return out.sort((a,b)=>state.tensionReview&&a.ghost!==b.ghost?(a.ghost?-1:1):state.director27?(a.zIndex-b.zIndex||b.depth-a.depth):b.depth-a.depth);
}
let sharedCrowdSurface=null;
export function drawPassengers(ctx,state,atlases,width,height,parts=null){
 // The unified group mask is a dense-crowd feature. During a deadline-
 // bound inspection with fewer than ten actors, render directly to avoid
 // paying for a full-canvas offscreen layer that can delay touch dispatch.
 const useShared=!!state.staggeredCabin&&state.cameraAngle>=160&&typeof document!=='undefined'&&
  ((state.cabin?.length??0)>=10||state.phase!=='descent');
 let target=ctx;
 if(useShared){
  if(!sharedCrowdSurface)sharedCrowdSurface=document.createElement('canvas');
  // The photographic canvas is 1672 px wide even when a phone displays
  // ~360 CSS px. Bound the offscreen actor pass to mobile's actual display
  // scale, then composite back into the original registration coordinates.
  // This changes pixels only, never actor geometry, alpha hit targets or time.
  const cssWidth=ctx.canvas?.getBoundingClientRect?.().width??width;
  const mobile=cssWidth<700;
  const pw=mobile?Math.max(480,Math.min(width,Math.ceil(cssWidth*Math.min(2,globalThis.devicePixelRatio??1)))):width;
  const ph=Math.max(1,Math.round(height*pw/width)),scale=pw/width;
  if(sharedCrowdSurface.width!==pw||sharedCrowdSurface.height!==ph){sharedCrowdSurface.width=pw;sharedCrowdSurface.height=ph;}
  target=sharedCrowdSurface.getContext('2d');
  target.setTransform(scale,0,0,scale,0,0);target.globalAlpha=1;
  target.globalCompositeOperation='source-over';target.filter='none';target.clearRect(0,0,width,height);
 }

 const frames=passengerFrames(state,atlases,width,height,parts);
 const exposed=state.cameraAngle>=160?(state.cabin??[]).filter(actor=>actor.clue).map(actor=>actor.slot):[];
 for(const p of frames){
  if(state.staggeredCabin&&state.cameraAngle>=160)drawStaggeredContactOcclusion(target,p,state.director27?DIRECTOR27_PRESET.lighting:null);
  const a=p.atlas, idle=state.extendedWorld||state.mirrorView?(state.roleIdle?roleIdlePose(p.id,p.appearance,state.now??0):idlePose(p.id,state.now??0)):{breath:0,sway:0,blink:0};
  const reduced=!!globalThis.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
  const acting=state.roleIdle&&state.phase==='descent'&&state.cameraAngle>=160&&Number.isFinite(state.inspectionStartedAt)?visibleInspectionActing({id:p.id,role:p.appearance,clue:p.clue,elapsedMs:(state.now??0)-state.inspectionStartedAt,inspectionLooks:state.inspectionLooks??1,reducedMotion:reduced}):null;
  if(acting)p.inspectionPosture=acting.posture;
  const witness=state.roleIdle&&Number.isFinite(state.inspectionStartedAt)?publicWitnessReaction({id:p.id,role:p.appearance,slot:p.slot,visibleClueSlots:exposed,elapsedMs:(state.now??0)-state.inspectionStartedAt,reducedMotion:reduced}):null;
  if(witness?.active)p.witnessedAnomaly=true;
  const disposal=p.ghost&&state.tensionReview?disposalPose(p.alpha,reduced):null;
  target.save();target.globalAlpha=disposal?.opacity??p.alpha;if(state.staggeredCabin&&p.row!=null){target.shadowColor='rgba(9,7,6,'+(.24+.11*(4-p.row)/4)+')';target.shadowBlur=6+(4-p.row)*1.2;target.shadowOffsetY=3;}
  // Soft floor contact shadow. Do not project the body sprite onto the floor.
  const sx=(p.frame%a.columns)*a.cellWidth,sy=Math.floor(p.frame/a.columns)*a.cellHeight;
  const foot=p.y+p.h*a.footAnchor;
  if(!p.torsoInspection){target.save();target.globalAlpha=.28;target.fillStyle='#050403';
  target.beginPath();target.ellipse(p.x+p.w*.5,foot+p.h*.008,p.w*.26,Math.max(3,p.h*.024),0,0,Math.PI*2);target.fill();
  target.restore();}
  // Keep feet anchored while upper body rises subtly. Face selection remains stable.
  const breath=p.h*.0035*idle.breath*(acting?.breath??1),fall=p.h*(disposal?.drop??0),squash=disposal?.squash??1;const reflected=state.mirrorView&&p.mask?Math.sin((state.now??0)/180+p.slot)*Math.min(3,p.w*.015):0;
  const response=state.roleIdle&&state.phase==='descent'&&state.cameraAngle>=160&&Number.isFinite(state.inspectionStartedAt)?inspectionReaction(p.id,p.appearance,(state.now??0)-state.inspectionStartedAt,{visibleAnomaly:!!p.mask,impact:state.doorThreat?.vibration??0,reducedMotion:!!globalThis.matchMedia?.('(prefers-reduced-motion: reduce)').matches}):null;
  const rect={...p,x:p.x+p.w*.006*idle.sway+p.w*(disposal?.recoil??0)+reflected+(response?.dx??0)+(acting?.dx??0)+(witness?.dx??0),y:p.y-breath+fall+(response?.dy??0)+(acting?.dy??0)+(witness?.dy??0),h:(p.h+breath/a.footAnchor)*squash};
  if(disposal?.tilt){const cx=rect.x+rect.w*.5,cy=rect.y+rect.h*.25;target.translate(cx,cy);target.rotate(disposal.tilt);target.translate(-cx,-cy);}
  const amount=Math.max(state.blinkAmount??idle.blink,acting?.blink??0),authored=(state.blinkReview==='authored'||state.roleIdle)&&state.authoredReview&&a.role==='businessman'&&p.frame===3&&p.mask===0;
  const authoredState=authored?authoredBlinkState(amount):null,reaction=authored&&state.authoredReview.reaction&&publicReaction(state);const renderAtlas=reaction?state.authoredReview.reaction[authoredState]:authoredState&&authoredState!=='open'?state.authoredReview[authoredState]:a;if(reaction)p.authoredReactionState='concern';
  const overhead=state.staggeredCabin&&p.row!=null?staggeredOverheadStrength(p.row,p.face.x,width):0;
  if(state.staggeredCabin)p.overhead=overhead;
  const progress=state.mutationReviewProgress??1;
  p.modules=composeCharacter(target,renderAtlas,p.frame,rect,{parts,mask:p.mask,tags:p.mutationTags??[],progress,materialAge:state.mutationReviewAge??(state.roleIdle&&p.mask&1048576?Math.max(0,Math.min(3400,state.inspectionElapsedMs??2600)):2600),chestArtwork:state.mutationReviewArtwork??'director',dim:!!state.mutationReviewDim,rear:true,...(state.staggeredCabin?{visibility:{light:p.brightness,saturation:p.saturation,overhead}}:{}),pose:Math.floor((state.now??0)/130)%8,onComposite:p.mask||(p.mutationTags??[]).length?image=>compositeHit.set(p,image):null});
  target.shadowColor='transparent';target.shadowBlur=0;target.shadowOffsetY=0;if(authored)p.authoredBlinkState=authoredState;
  p.hitRect={x:rect.x,y:rect.y,w:rect.w,h:rect.h};
  if(!authored&&state.blinkReview!=='neutral'&&!(p.mask&(2|16|128|512|4096|16384|65536|524288|4194304))){
   p.registeredBlink=state.blinkReview==='registered'&&drawRegisteredBlink(target,a,p.frame,rect,amount);
   if(!p.registeredBlink)drawBlink(target,a,p.frame,rect,amount);
  }
  target.restore();
 }
 if(useShared){shadeStaggeredCrowd(target,width,height,state.director27?DIRECTOR27_PRESET.lighting:null);ctx.drawImage(sharedCrowdSurface,0,0,width,height);}
 return frames.filter(p=>!p.ghost).map(frame=>{const {atlas,...p}=frame,out={...p,atlas:atlas.role};const image=compositeHit.get(frame);if(image)compositeHit.set(out,image);return out;});
}
// Cache source alpha once per atlas frame. Select visible foreground pixels,
// not an arbitrary rectangle covering a neighbouring passenger.
const alphaCache=new WeakMap(),compositeHit=new WeakMap(),compositeAlpha=new WeakMap();
export function visiblePassengerPixel(atlas,p,x,y){
 if(!atlas||!atlas.image||typeof document==='undefined')return false;
 const rect=p.hitRect??p,composite=compositeHit.get(p);
 if(composite){const u=Math.floor((x-(rect.x-rect.w))/(rect.w*3)*composite.width),v=Math.floor((y-(rect.y-rect.h*.5))/(rect.h*2)*composite.height);if(u<0||v<0||u>=composite.width||v>=composite.height)return false;if(!compositeAlpha.has(composite))compositeAlpha.set(composite,composite.getContext('2d',{willReadFrequently:true}).getImageData(0,0,composite.width,composite.height).data);return compositeAlpha.get(composite)[(v*composite.width+u)*4+3]>96;}
 const u=Math.floor((x-rect.x)/rect.w*atlas.cellWidth),v=Math.floor((y-rect.y)/rect.h*atlas.cellHeight);
 if(u<0||v<0||u>=atlas.cellWidth||v>=atlas.cellHeight)return false;
 let frames=alphaCache.get(atlas);if(!frames){frames=new Map();alphaCache.set(atlas,frames);}
 if(!frames.has(p.frame)){const c=document.createElement('canvas');c.width=atlas.cellWidth;c.height=atlas.cellHeight;const g=c.getContext('2d',{willReadFrequently:true});g.drawImage(atlas.image,p.frame%atlas.columns*atlas.cellWidth,Math.floor(p.frame/atlas.columns)*atlas.cellHeight,atlas.cellWidth,atlas.cellHeight,0,0,c.width,c.height);frames.set(p.frame,g.getImageData(0,0,c.width,c.height).data);}
 return frames.get(p.frame)[(v*atlas.cellWidth+u)*4+3]>96;
}
export function passengerAt(frames,x,y,pixel=null){
 if(pixel){
  // The nearest opaque sprite wins, including its torso. Empty alpha allows
  // the head of a more distant passenger to remain independently selectable.
  for(let i=frames.length-1;i>=0;i--)if(pixel(frames[i],x,y))return frames[i].id;return null;
 }
 const face=frames.filter(p=>p.face&&Math.hypot(x-p.face.x,y-p.face.y)<p.face.r).sort((a,b)=>Math.hypot(x-a.face.x,y-a.face.y)-Math.hypot(x-b.face.x,y-b.face.y))[0];if(face)return face.id;
 if(frames.some(p=>p.face))return null;
 return [...frames].reverse().find(p=>x>=p.x+p.w*.18&&x<=p.x+p.w*.82&&y>=p.y&&y<=p.y+p.h)?.id??null;
}
