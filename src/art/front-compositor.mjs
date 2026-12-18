import {doorJamMotion} from '../core/cabin-systems.mjs';
import {jamAtmosphere} from '../core/door-fault-atmosphere.mjs';
import {createModularPanel,drawModularPanel,modularPanelHit,drawDoorFaultSparks,panelPoint} from './modular-control-panel.mjs';
import {drawInspectionTension} from './inspection-tension.mjs';
import {createSpatialCabinReview} from './spatial-cabin-review.mjs';
import {mergeHallExpansion,selectHall} from './hall-expansion.mjs';
import {drawEnvironmentEntrance} from './environment-entrance.mjs';
import {createBloodTrail} from './blood-trail.mjs';
import {createGlassBlood} from './glass-blood.mjs';
import {impactDust,drawImpactDust} from './impact-dust.mjs';
import {createCornerMirror} from './corner-mirror.mjs';
import {cabinMotion} from './cabin-motion.mjs';
import {createHallHaze,HAZE_PLANES} from './hall-haze.mjs';
import {applyFarShadow,depthVisibility} from './hall-depth.mjs';
import {loadMutationArt} from './mutation-art.mjs';
import {createCabinYaw,createCabinYawFallback} from './cabin-yaw.mjs';
import {PLANAR_REVIEW} from './grounded-cabin.mjs';
import {masterFrame,buildAuthoredReview,buildBusinessmanPilot,nativeRoleMaster} from './authored-blink-review.mjs';
import {drawPassengers,passengerAt,visiblePassengerPixel} from './cabin-passengers.mjs';
import {drawStaggeredOverheadSpill} from './staggered-cabin.mjs';
import {DIRECTOR27_PRESET} from './director27-layout.mjs';
import {applyHallLight,hallLight,fixtureLayers,drawHallFixture,drawSparkRain} from './hall-light.mjs';
import {loadCharacterAtlases,drawRunner,runnerProjection} from './character-atlas.mjs';
import {drawFloorDisplay} from './floor-display.mjs';
import {watcherPerformance} from './passing-sighting.mjs';
import {ingressVisibility} from './ingress-motion.mjs';
import {frontFraming,unframePoint} from './front-framing.mjs';
// Visible scenery is registered photographic imagery; no drawn environment or character substitutes.
export function exteriorFrame(s,reg,shaftImageHeight){
 const [x,y,w,h]=reg.aperture,scale=h/2.23;
 const p=Math.max(0,Math.min(1,s.doorProgress)),[lw,rw]=reg.doorWidths;
 const resolve=f=>f.entrance?.asset&&Object.values(reg.exterior.halls).includes(f.entrance.asset)?f.entrance.asset:selectHall(reg,f.hallId,f.floor??s.floor,s.extendedWorld);
 const portals=(s.travel?s.travel.portals:[{...s.exterior,offsetY:0,sighting:null}]).map(f=>{
  const dy=(f.offsetY??0)*scale,kind=f.sighting?.kind;
  // An already registered photographic watcher subtly moves as its floor passes.
  const side=(f.sighting?.lane??0)<0?-1:1,near=kind==='near-glass',motion=watcherPerformance(kind,f.offsetY??0,w,h,{lamp:!!s.operator?.lamp});
  const sh=h*(near?.73:.47)*motion.scale,sw=sh*220/700;
  const center=x+w*(side<0?.25:.75)+(f.sighting?.lane??0)*w*.09+motion.driftX;
  return {...f,asset:resolve(f),y:y+dy,watcher:f.sighting?{x:center-sw/2,y:y+dy+h*.91-sh,w:sw,h:sh,opacity:(f.lighting==='dim'?.72:.92)*motion.alpha}:null};
 });
 const repeat=shaftImageHeight*w/678,shaftOffset=s.travel?((s.travel.position*3.6*scale)%repeat+repeat)%repeat:0;
 return {portals,repeat,shaftOffset,left:x-lw*p,right:x+lw+rw*p};
}
const loadImage=src=>new Promise((resolve,reject)=>{const im=new Image();im.onload=()=>resolve(im);im.onerror=()=>reject(Error('Missing photographic asset: '+src));im.src=src;});
export async function createFrontCompositor(canvas,root='/art/',provided=null){
 const base=provided?.registration??await fetch(root+'front-registration.json').then(r=>{if(!r.ok)throw Error('Missing registration');return r.json();});
 const expansion=provided?null:await fetch(root+'hall-expansion.json').then(r=>{if(!r.ok)throw Error('Missing expansion registration');return r.json();});
 const reg=mergeHallExpansion(base,expansion);
 const names=['front-cabin.png','door-left.png','door-right.png','glass-left.png','glass-right.png','close-pressed.png',...(!provided?['control-plate-cd001.webp']:[]),reg.exterior.shaft,reg.exterior.watcher,...Object.values(reg.exterior.halls),...(!provided&&reg.mirror?[reg.mirror.rim,reg.mirror.glass]:[])];
 const images=Object.fromEntries(await Promise.all(names.map(async n=>[n,await loadImage(provided?.assets[n]??root+n)])));
 const atlases=provided?{}:await loadCharacterAtlases(root+'characters/');
 const parts=provided?{}:await loadMutationArt(root+'mutations/');
 const haze=createHallHaze(),blood=createBloodTrail(),glassBlood=createGlassBlood(reg);
 let director27Image=null,director27Loading=false,directorYaw=null,directorPlatePromise=null;
 let lastRenderedState=null,drawn=[],passengers=[],yawRenderer=null,doorMotion=0,hazePlanes=0,mechanical={x:0,y:0,warp:0};
 const interior=provided?null:await fetch(root+'interior/manifest.json').then(r=>{if(!r.ok)throw Error('Missing interior registration');return r.json();});
 const views=interior?Object.fromEntries(await Promise.all(Object.entries(interior.views).map(async ([key,v])=>{const im=await loadImage(root+'interior/'+v.file);if(im.naturalWidth!==v.width||im.naturalHeight!==v.height)throw Error('Interior asset dimensions differ');return [key,im];}))):{};
 const {width:W,height:H,aperture:[x,y,w,h],doorWidths:[lw,rw],display:[dx,dy,dw,dh],closeButton:[bx,by,bw,bh]}=reg;
 const mirror=reg.mirror&&views.rear?createCornerMirror(views.rear,images[reg.mirror.rim],images[reg.mirror.glass],reg.mirror.rect,atlases,parts):null;
 const hasDistress=role=>!!atlases[role+'-distress'];
 let yawFallback=false,yawError=null,reviewPair=null,reviewYaw=null,reviewYawError=null,authoredReview=null,spatialRoom=null,spatialMaterialB=null,torsoViews=null,torsoYaw=null,modularControlPlate=null,modularControlPlateV3=null,panelInfo=null,doorSparks=[];
 // Review-only local photo inputs. Never replace registered production assets.
 function setReviewPair(pair){reviewYaw?.dispose?.();reviewYaw=null;reviewYawError=null;reviewPair=pair;}
 let mirrorInfo=null,framing=frontFraming(false,0),frontMatrix=null,fixtureInfo=null,entranceInfo=null;
 canvas.width=W;canvas.height=H;const ctx=canvas.getContext('2d',{alpha:false});
 const draw=(n,...a)=>ctx.drawImage(images[n],...a);
 const sampleBlood=s=>blood.update([s.seed,s.stage,s.floor].join(':'),s.now,[...s.runners,...(s.heldActors??[])],r=>runnerProjection(r,reg.aperture,y));
 const sampleGlassBlood=s=>glassBlood.update(s,r=>runnerProjection(r,reg.aperture,y));
 function loadDirectorPlate(){
  if(director27Image)return Promise.resolve(director27Image);
  if(directorPlatePromise)return directorPlatePromise;
  director27Loading=true;
  directorPlatePromise=loadImage(root+'interior/director-cabin-27.webp').then(im=>{director27Image=im;directorYaw=null;return im;}).catch(e=>{yawError='Director backplate: '+String(e.message??e);throw e;}).finally(()=>{director27Loading=false;directorPlatePromise=null;});
  return directorPlatePromise;
 }
 function render(s,{reducedFlash=true,showPassengers=false,modular=false,playable=false,atmosphere=false}={}){
  if(s.director27&&!director27Image&&!director27Loading)void loadDirectorPlate().catch(()=>{});
  if(mirror)mirror.setRear(s.director27&&director27Image?director27Image:views.rear);
  lastRenderedState=s;passengers=[];panelInfo=null;doorSparks=[];hazePlanes=0;mirrorInfo=null;fixtureInfo=null;entranceInfo=null;doorMotion=(s.doorThreats??(s.doorThreat?[s.doorThreat]:[])).reduce((sum,t)=>sum+t.vibration,0)+(s.heldActors??[]).reduce((sum,r)=>sum+(hasDistress(r.appearance)?r.distressVibration??0:0),0);
  if(s.cameraAngle>0&&!interior)throw Error('Interior artwork unavailable');
  const f=exteriorFrame(s,reg,images[reg.exterior.shaft].naturalHeight);drawn=[];if(playable&&s.extendedWorld)sampleGlassBlood(s);
  ctx.fillStyle='#101311';ctx.fillRect(0,0,W,H);
  mechanical=cabinMotion(s,reducedFlash&&globalThis.matchMedia?.('(prefers-reduced-motion: reduce)').matches);
  ctx.save();
  if(mechanical.x||mechanical.y){ctx.translate(W/2+mechanical.x,H/2+mechanical.y);ctx.scale(1.009,1.009);ctx.translate(-W/2,-H/2);}
  framing=frontFraming(s.extendedWorld,s.cameraAngle);ctx.translate(W/2,H/2);ctx.scale(framing,framing);ctx.translate(-W/2,-H/2);frontMatrix=ctx.getTransform();
  // At a fully rear-facing descent the front composition is wholly overwritten.
  // Keep state/audio/glass sampling and transforms; skip only invisible painting.
  const rearOnly=s.phase==='descent'&&s.cameraAngle>=179.999;
  if(!rearOnly){
  ctx.save();ctx.beginPath();ctx.rect(x,y,w,h);ctx.clip();
  if(s.travel){
   const start=y+f.shaftOffset-f.repeat;
   for(let sy=start;sy<y+h;sy+=f.repeat)draw(reg.exterior.shaft,x,sy,w,f.repeat+.5);
  }
  for(const p of f.portals){
   if(p.y>=y+h||p.y+h<=y)continue;
   ctx.save();ctx.beginPath();ctx.rect(x,p.y,w,h);ctx.clip();
   ctx.filter=s.extendedWorld?'brightness('+(p.lighting==='dim'?.52:.72)+') saturate(.82)':p.lighting==='dim'?'brightness(.69)':'none';
   const style=s.exterior.encounterLighting,elapsed=s.exterior.lightElapsedMs,reduced=!!(reducedFlash&&globalThis.matchMedia?.('(prefers-reduced-motion: reduce)').matches),grade=ctx.filter;
   const fixture=!s.travel&&['swinging-light','flicker','burnout'].includes(style)?fixtureLayers(images[p.asset],p.asset):null;
   if(mechanical.warp&&!s.travel&&!fixture){
    const im=images[p.asset],strips=24;
    for(let i=0;i<strips;i++){const u=i/strips,dx=Math.sin(u*7+s.now*.006)*mechanical.warp;ctx.drawImage(im,0,im.naturalHeight*u,im.naturalWidth,im.naturalHeight/strips,x-3+dx,p.y+h*u,w+6,h/strips+.75);}
   }else if(fixture){ctx.drawImage(fixture.base,x,p.y,w,h);const light=hallLight(style,elapsed,reduced);fixtureInfo={asset:p.asset,style,...light};}
   else draw(p.asset,x,p.y,w,h);
   if(!s.travel&&s.exterior.entrance)entranceInfo=drawEnvironmentEntrance(ctx,images[p.asset],p.asset,reg.aperture,p.y,s.exterior.entrance,grade);
   applyFarShadow(ctx,reg.aperture,p.y,p.asset,s.exterior.encounterLighting);
   const bloodVisible=!s.travel&&s.extendedWorld&&playable;
   if(bloodVisible)sampleBlood(s);
   // Floor deposits and falling liquid share the same depth ordering as actors.
   // Near marks must not sit underneath every distant fog plane.
   const liquid=bloodVisible?[...blood.inspect().map(m=>({depth:m.depth,mark:m})),...blood.inspectDrops().map(d=>({depth:d.depth,drop:d}))].sort((a,b)=>b.depth-a.depth):[];
   let liquidIndex=0;
   let hazeIndex=0;
   function hazeBefore(distance){
    if(!atmosphere)return;
    while(hazeIndex<HAZE_PLANES.length&&HAZE_PLANES[hazeIndex].depth>=distance){
     haze.draw(ctx,reg.aperture,p.y,hazeIndex++,s.now,s.exterior.encounterLighting);hazePlanes++;
    }
   }
   function liquidBefore(distance){while(liquidIndex<liquid.length&&liquid[liquidIndex].depth>=distance){const q=liquid[liquidIndex++];hazeBefore(q.depth);if(q.mark)blood.draw(ctx,parts['blood-streaks'],[q.mark]);else blood.drawDrops(ctx,parts['blood-streaks'],[q.drop]);}}
   if(!s.travel&&['encounter','closing','sealed','reopening','door-fault'].includes(s.phase)){
    for(const r of [...s.runners,...(s.heldActors??[])].sort((a,b)=>b.distance-a.distance)){
     liquidBefore(r.distance);hazeBefore(r.distance);
     const mask=modular?((r.motion?.mutationMask??0)|(r.benign==="blood-stain"?131072:0)):0;
     const contact=r.contact&&!r.retreating?(s.doorThreats??[s.doorThreat]).find(t=>t?.id===r.id)??null:null;
     const atlas=r.waiting&&atlases[r.appearance+'-distress']?atlases[r.appearance+'-distress']:contact?.mode==='scratch'&&atlases[r.appearance+'-scratch']?atlases[r.appearance+'-scratch']:contact&&atlases[r.appearance+'-impact']?atlases[r.appearance+'-impact']:mask?atlases[r.appearance]:r.silhouette==='distorted'?(atlases[r.appearance+'-hostile']??(r.appearance.startsWith('entity-')?atlases[r.appearance]:undefined)):atlases[r.appearance];
     // Distorted poses require identity-matched art; do not pass a normal atlas off as a finished threat.
     if(atlas&&(playable||r.id.startsWith('cast-'))){
      const visibility=ingressVisibility(r.motion,depthVisibility(r.distance,s.exterior.encounterLighting,r.motion?.remainingMs,atmosphere));
      const projection=runnerProjection(r,reg.aperture,p.y);
      if(atmosphere)haze.wake(ctx,projection,r.distance,visibility,s.now,r.id,false);
      const actor=r.waiting&&atlas.role.endsWith('-distress')?{...r,impactPose:r.distressPose}:r.retreating?{...r,motion:{...r.motion,remainingMs:Infinity}}:contact&&(atlas.role.endsWith('-impact')||atlas.role.endsWith('-scratch'))?{...r,impactPose:contact.pose}:r;
      let modules=[];const frame=drawRunner(ctx,atlas,{...actor,contactPose:contact?.pose??null,contactMode:contact?.mode,contactMotion:contact?.motion},reg.aperture,p.y,s.now,{parts,mask,chestArtwork:s.mutationReviewArtwork,onModules:v=>{modules=v;},dim:p.lighting==='dim'||s.exterior.encounterLighting!=='steady',lighting:s.exterior.encounterLighting,enhanced:atmosphere});
      if(atmosphere)haze.wake(ctx,projection,r.distance,visibility,s.now,r.id,true);
      drawn.push({id:r.id,role:r.appearance,atlas:atlas.role,frame,mask,visibility,modules,reactionRig:!!atlas.reactionRig,poseSource:atlas.poseSource??null,projection,waiting:!!r.waiting,contact:!!contact,retreating:!!r.retreating,disengaging:!!r.disengaging});}
    }
   }
   if(s.travel&&p.floor===s.travel.fromFloor){
    for(const r of [...s.blockedRunners].sort((a,b)=>b.distance-a.distance)){
     if(!playable&&!r.id.startsWith('cast-'))continue;
     hazeBefore(r.distance);
     const contact=(s.doorThreats??[s.doorThreat]).find(t=>t?.id===r.id)??null;
     const mask=modular?((r.motion?.mutationMask??0)|(r.benign==="blood-stain"?131072:0)):0;
     const atlas=playable&&contact?.mode==='scratch'&&atlases[r.appearance+'-scratch']?atlases[r.appearance+'-scratch']:contact&&atlases[r.appearance+'-impact']?atlases[r.appearance+'-impact']:mask?atlases[r.appearance]:contact?atlases[r.appearance+'-impact']??atlases[r.appearance+'-hostile']??(r.appearance.startsWith('entity-')?atlases[r.appearance]:undefined):r.silhouette==='distorted'?(atlases[r.appearance+'-hostile']??(r.appearance.startsWith('entity-')?atlases[r.appearance]:undefined)):atlases[r.appearance];
     if(!atlas)continue;
     const actor=contact?{...r,distance:s.continuousPresentation?0:.18,impactPose:atlas.role.endsWith('-impact')||atlas.role.endsWith('-scratch')?contact.pose:undefined}:r;
     const frame=drawRunner(ctx,atlas,{...actor,contactPose:contact?.pose??null,contactMode:contact?.mode,contactMotion:contact?.motion},reg.aperture,p.y,s.now,{parts,mask,chestArtwork:s.mutationReviewArtwork,dim:p.lighting==='dim',lighting:s.exterior.encounterLighting});drawn.push({id:r.id,role:r.appearance,atlas:atlas.role,frame,mask,blocked:true,disengaging:!!r.disengaging,projection:runnerProjection(actor,reg.aperture,p.y)});
    }
   }
   liquidBefore(-1);hazeBefore(-1);
   if(!s.travel){applyHallLight(ctx,reg.aperture,p.y,s.exterior.encounterLighting,s.exterior.lightElapsedMs,reduced);if(fixture){drawHallFixture(ctx,fixture,reg.aperture,p.y,fixtureInfo,grade);if(style==='burnout')fixtureInfo.sparkCount=drawSparkRain(ctx,reg.aperture,p.y,elapsed,reduced);}}
   if(p.watcher){const q=p.watcher;ctx.globalAlpha=q.opacity;draw(reg.exterior.watcher,q.x,q.y,q.w,q.h);}
   ctx.restore();
  }
  // Leaves and their corresponding glass move together; extend edges so a vibration never exposes a gap.
  function leaf(side,px,pw){const jam=doorJamMotion(s.doorFault,s.now,!!(reducedFlash&&globalThis.matchMedia?.('(prefers-reduced-motion: reduce)').matches));const dy=Math.max(-8,Math.min(8,(s.doorThreats??(s.doorThreat?[s.doorThreat]:[])).reduce((sum,t)=>sum+t.vibration*(t.hit?.side===side?1:.43),0)+(s.heldActors??[]).reduce((sum,r)=>sum+(hasDistress(r.appearance)?r.distressVibration??0:0)*((r.lane<0?-1:1)===side?1:.25),0)+(side<0?jam.left:jam.right))),extra=Math.abs(dy);const suffix=side<0?'left':'right';
   draw('door-'+suffix+'.png',px,y+dy-extra,pw,h+2*extra);
   draw('glass-'+suffix+'.png',px,y+dy-extra,pw,h+2*extra);
   if(playable&&s.extendedWorld)glassBlood.draw(ctx,side,px,y+dy-extra,pw,h+2*extra,parts,s.now);
  }
  leaf(-1,f.left,lw);leaf(1,f.right,rw);ctx.restore();
  draw('front-cabin.png',0,0,W,H);
  // A passenger already across the threshold belongs in front of the cabin
  // plate. Keep the same actor/scale at crossing and move it past the viewer.
  if(s.cameraAngle<1)for(const r of s.boardingActors??[]){const a=atlases[r.appearance];if(!a)continue;const projection=runnerProjection(r,reg.aperture,y),light=r.boardingLight??1,frame=drawRunner(ctx,a,r,reg.aperture,y,s.now,{parts,mask:r.benign==='blood-stain'?131072:0,enhanced:true});drawn.push({id:r.id,role:r.appearance,atlas:a.role,frame,projection,boarding:true,boardingProgress:r.boardingProgress,boardingLight:light});}
  if(playable&&s.extendedWorld)drawImpactDust(ctx,impactDust(s,reg),!!(reducedFlash&&globalThis.matchMedia?.('(prefers-reduced-motion: reduce)').matches));
  if(!s.modularPanel&&s.phase==='closing')draw('close-pressed.png',bx,by,bw,bh);
  drawFloorDisplay(ctx,s,[dx,dy,dw,dh],reducedFlash&&globalThis.matchMedia?.('(prefers-reduced-motion: reduce)').matches);
  // Cabin power is independent of corridor illumination. Keep the registered aperture
  // and original floor/close controls legible, without inventing a replacement panel.
  if(s.cabinPower<1){
   ctx.save();ctx.beginPath();ctx.rect(0,0,W,H);ctx.rect(x,y,w,h);ctx.rect(dx-3,dy-3,dw+6,dh+6);const buttonX=bx+bw*.5,buttonY=by+bh*.5,buttonRX=bw*.35,buttonRY=bh*.36;ctx.moveTo(buttonX+buttonRX,buttonY);ctx.ellipse(buttonX,buttonY,buttonRX,buttonRY,0,0,Math.PI*2);ctx.clip('evenodd');
   ctx.fillStyle='rgba(1,3,4,'+(.92*(1-s.cabinPower))+')';ctx.fillRect(0,0,W,H);ctx.restore();
  }
  if(s.modularPanel){const reduced=!!(reducedFlash&&globalThis.matchMedia?.('(prefers-reduced-motion: reduce)').matches);const plate=s.panelMaterial==='v3'?(modularControlPlateV3??=createModularPanel(images['control-plate-cd001.webp'])):(modularControlPlate??=createModularPanel(images['control-plate-cd001.webp'],images['front-cabin.png']));panelInfo=drawModularPanel(ctx,plate,s,reduced);doorSparks=drawDoorFaultSparks(ctx,s,reg,f,reduced);
   if(s.doorFault?.active){const stress=jamAtmosphere(s.doorFault,s.now,reduced);if(stress.intensity>0){ctx.save();const [ax,ay,aw,ah]=reg.aperture;ctx.beginPath();ctx.rect(ax,ay,aw,ah);ctx.clip();ctx.globalCompositeOperation='screen';const edge=ctx.createLinearGradient(ax,ay,ax+aw,ay+ah);edge.addColorStop(0,'rgba(255,156,74,'+(stress.intensity*stress.pulse*.25)+')');edge.addColorStop(.5,'rgba(255,161,85,0)');edge.addColorStop(1,'rgba(253,177,97,'+(stress.intensity*stress.pulse*.16)+')');ctx.fillStyle=edge;ctx.fillRect(ax,ay,aw,ah);ctx.restore();}}}
  if(reg.intercom&&s.extendedWorld&&!s.modularPanel){
   const q=reg.intercom,[sx,sy,sw,sh]=q.source,[ix,iy,iw,ih]=q.rect;
   // Use the real grille pixels; mask off the copied rectangular plate edges.
   ctx.save();ctx.translate(ix,iy);ctx.transform(1,.12,-.10,1,0,0);
   ctx.shadowColor='rgba(0,0,0,.70)';ctx.shadowBlur=5;ctx.shadowOffsetX=2;ctx.shadowOffsetY=3;
   ctx.beginPath();ctx.ellipse(iw*.5,ih*.5,iw*.42,ih*.46,0,0,Math.PI*2);ctx.fillStyle='#2a2721';ctx.fill();
   ctx.shadowColor='transparent';ctx.clip();ctx.filter='brightness('+(.28+.34*(s.cabinPower??1))+') saturate(.62)';
   ctx.drawImage(images['front-cabin.png'],sx,sy,sw,sh,0,0,iw,ih);ctx.restore();
  }
  if(mirror&&s.extendedWorld&&s.cameraAngle<.001){mirror.draw(ctx,s);mirrorInfo=mirror.inspect();}
  // Auxiliary light originates at the actual small panel indicator, and
  // overlays both mirror and panel instead of disappearing behind them.
  if(s.operator?.lamp){ctx.save();ctx.globalCompositeOperation='screen';const glow=ctx.createRadialGradient(W*.91,H*.23,4,W*.72,H*.44,W*.57);glow.addColorStop(0,'rgba(244,192,115,.18)');glow.addColorStop(.44,'rgba(234,168,95,.085)');glow.addColorStop(1,'rgba(210,138,77,0)');ctx.fillStyle=glow;ctx.fillRect(0,0,W,H);ctx.restore();}
  }
  if(s.spatialReview){const room=s.spatialMaterialB?(spatialMaterialB??=createSpatialCabinReview(W,H,views.rear,{variant:'materials-b',right:views.right})):(spatialRoom??=createSpatialCabinReview(W,H,views.rear));room.render(s.cameraAngle);ctx.drawImage(room.canvas,0,0,W,H);
  }else if(s.planarReview){
   if(!reviewPair)throw Error('Load a matched local photo pair before planar review');
   if(s.cameraAngle>=179.999)ctx.drawImage(reviewPair.rear,0,0,W,H);
   else if(s.cameraAngle<=90.001)ctx.drawImage(reviewPair.right,0,0,W,H);
   else {try{reviewYaw??=createCabinYaw(W,H,reviewPair.right,reviewPair.rear,{pitch:PLANAR_REVIEW.pitch,pairOnly:true});reviewYaw.render(reviewPair.right,s.cameraAngle);ctx.drawImage(reviewYaw.canvas,0,0,W,H);}
    catch(e){reviewYawError=String(e.message??e);throw Error('Planar photo yaw requires WebGL; review the endpoints on this device.');}}
  }else if(s.torsoInspection&&!s.staggeredCabin&&s.cameraAngle>0){
   // Crop both registered photographic plates above the first visible rail.
   // Preserve aspect ratio, original assets and the original forward view.
   if(!torsoViews){const crop=image=>{const c=document.createElement('canvas');c.width=W;c.height=H;const top=image.height*112/720,h=image.height*348/720,w=h*W/H;c.getContext('2d').drawImage(image,(image.width-w)/2,top,w,h,0,0,W,H);return c;};torsoViews={rear:crop(views.rear),right:crop(views.right)};}
   if(s.cameraAngle>=179.999)ctx.drawImage(torsoViews.rear,0,0,W,H);
   else{try{torsoYaw??=createCabinYaw(W,H,torsoViews.right,torsoViews.rear);torsoYaw.render(canvas,s.cameraAngle);}catch(e){yawError=String(e.message??e);yawFallback=true;torsoYaw=createCabinYawFallback(W,H,torsoViews.right,torsoViews.rear);torsoYaw.render(canvas,s.cameraAngle);}ctx.drawImage(torsoYaw.canvas,0,0,W,H);}
  }else if(s.cameraAngle>=179.999){ctx.drawImage(s.director27&&director27Image?director27Image:views.rear,0,0,W,H);}
  else if(s.cameraAngle>0){
   try{if(s.director27&&director27Image){directorYaw??=createCabinYaw(W,H,views.right,director27Image);directorYaw.render(canvas,s.cameraAngle);}else{yawRenderer??=createCabinYaw(W,H,views.right,views.rear);yawRenderer.render(canvas,s.cameraAngle);}}
   catch(e){yawError=String(e.message??e);yawFallback=true;if(s.director27&&director27Image){directorYaw=createCabinYawFallback(W,H,views.right,director27Image);directorYaw.render(canvas,s.cameraAngle);}else{yawRenderer=createCabinYawFallback(W,H,views.right,views.rear);yawRenderer.render(canvas,s.cameraAngle);}}
   ctx.drawImage(s.director27&&directorYaw?directorYaw.canvas:yawRenderer.canvas,0,0,W,H);
  }
  if(s.staggeredCabin&&s.cameraAngle>=160&&!s.spatialReview&&!s.planarReview)drawStaggeredOverheadSpill(ctx,W,H,s.director27?DIRECTOR27_PRESET.lighting:null);
  if(showPassengers&&s.cameraAngle>0)passengers=drawPassengers(ctx,s.blinkReview==='authored'||s.roleIdle&&authoredReview?{...s,authoredReview}:s,atlases,W,H,modular?parts:null);
  if(s.urgentInspection&&s.cameraAngle>0){
   // A single dim/reveal cycle, not a rapid strobe. Hallway spill remains visible in the front view.
   const rearWeight=Math.min(1,s.cameraAngle/160),off=1-s.cabinPower;
   const beat=s.inspectionBeat;
   const opacity=beat==='reveal'?.10:beat==='dim'?Math.max(.46,off*.88):off*.89;
   if(opacity>0){ctx.fillStyle='rgba(1,3,4,'+opacity*rearWeight+')';ctx.fillRect(0,0,W,H);}
   if(beat==='reveal'){ctx.fillStyle='rgba(108,18,12,'+(.18*rearWeight)+')';ctx.fillRect(0,0,W,H);}
  }
  if(s.tensionReview)drawInspectionTension(ctx,s,W,H,!!(reducedFlash&&globalThis.matchMedia?.('(prefers-reduced-motion: reduce)').matches));
  if(!s.tensionReview&&s.inspectionBlink>0){ctx.fillStyle='rgba(0,0,0,'+s.inspectionBlink+')';ctx.fillRect(0,0,W,H);}
  if(s.brownout){ctx.fillStyle=s.brownout==='red'?'rgba(105,7,5,.25)':reducedFlash?'rgba(0,0,0,.23)':'rgba(0,0,0,.75)';ctx.fillRect(0,0,W,H);}
  ctx.restore();
 }
 function panelHit(clientX,clientY){const r=canvas.getBoundingClientRect(),px=(clientX-r.left)*W/r.width,py=(clientY-r.top)*H/r.height;const [u,v]=frontMatrix?unframePoint(frontMatrix,px,py):[px,py];if(lastRenderedState?.modularPanel)return modularPanelHit(u,v);if(u>=bx-10&&u<=bx+bw+10&&v>=by-10&&v<=by+bh+10)return 'close';const [ox,oy,ow,oh]=reg.openButton??[1475,582,39,44];if(u>=ox&&u<=ox+ow&&v>=oy&&v<=oy+oh)return 'reopen';return null;}
 function closeHit(x,y){return panelHit(x,y)==='close';}
 function mirrorHit(clientX,clientY){const r=canvas.getBoundingClientRect(),px=(clientX-r.left)*W/r.width,py=(clientY-r.top)*H/r.height;const [u,v]=frontMatrix?unframePoint(frontMatrix,px,py):[px,py];const box=reg.mirror?.rect;if(!box)return false;const [x,y,w,h]=box;return u>=x&&u<=x+w&&v>=y&&v<=y+h;}
 function hitPassenger(clientX,clientY){const r=canvas.getBoundingClientRect();const px=(clientX-r.left)*W/r.width,py=(clientY-r.top)*H/r.height;const [u,v]=frontMatrix?unframePoint(frontMatrix,px,py):[px,py];return passengerAt(passengers,u,v,(p,x,y)=>visiblePassengerPixel(atlases[p.atlas],p,x,y));}
 // Director-only sampled visibility audit; source alpha, same ordering and transform as actual hit testing.
 function reviewTargets(id=null){const bounds=canvas.getBoundingClientRect(),m=frontMatrix;const hit=(x,y)=>passengerAt(passengers,x,y,(p,u,v)=>visiblePassengerPixel(atlases[p.atlas],p,u,v));
  return (id===null?passengers:passengers.filter(p=>p.id===id)).map(p=>{const a=atlases[p.atlas],f=a.anchors[p.frame],r=p.hitRect??p;const scaleX=r.w/a.cellWidth,scaleY=r.h/a.cellHeight;
   function sample(cx,cy,w,h){let own=0,visible=0,best=null,bestScore=-1;for(let iy=0;iy<11;iy++)for(let ix=0;ix<11;ix++){const x=r.x+(cx+w*(ix/10-.5))*scaleX,y=r.y+(cy+h*(iy/10-.5))*scaleY;if(!visiblePassengerPixel(a,p,x,y))continue;own++;const u=m?m.a*x+m.c*y+m.e:x,v=m?m.b*x+m.d*y+m.f:y;if(u<0||u>=W||v<0||v>=H||hit(x,y)!==p.id)continue;visible++;let score=0;for(const [dx,dy] of [[-3,0],[3,0],[0,-3],[0,3],[-3,-3],[3,3]])if(hit(x+dx,y+dy)===p.id)score++;if(score>bestScore){bestScore=score;best={x:bounds.left+u/W*bounds.width,y:bounds.top+v/H*bounds.height,score};}}
    return {own,visible,fraction:own?visible/own:0,point:best};}
   return {id:p.id,role:p.appearance,slot:p.slot,face:sample(f.face.x,f.face.y+f.face.h*.5,f.face.w,f.face.h),torso:sample(f.head.x,f.top+f.h*.29,f.head.w*1.4,f.h*.16)};});
 }
 // Promote the already hand-painted businessman blink/concern pilot from the
 // review-only pipeline to real Candidate02 gameplay. A source-pixel mismatch
 // keeps that actor on the original approved sprite rather than crashing.
 let nativePilotError=null;
 if(atlases.businessman){try{authoredReview=(await buildBusinessmanPilot(atlases.businessman)).review;}
 catch(e){nativePilotError=String(e.message??e);authoredReview=null;}}
 return {render,loadDirectorPlate,sampleBlood,sampleGlassBlood,hasDistress,closeHit,panelHit,mirrorHit,hitPassenger,reviewTargets,setReviewPair,blinkMaster:()=>masterFrame(atlases.businessman),nativeRoleMaster:role=>nativeRoleMaster(atlases[role]),setAuthoredReview:(half,closed)=>{authoredReview=half&&closed?buildAuthoredReview(atlases.businessman,half,closed):null;return authoredReview?.changes??null;},loadBusinessmanPilot:async()=>{const result=await buildBusinessmanPilot(atlases.businessman);authoredReview=result.review;return {changes:authoredReview.changes,native:result.native};},registration:reg,inspect:()=>({authoredBlinkReady:!!authoredReview,authoredReactionReady:!!authoredReview?.reaction,authoredReactionError:authoredReview?.reactionError??nativePilotError,framing,yawFallback,yawError,reviewPair:!!reviewPair,reviewYawError,torsoInspection:!!lastRenderedState?.torsoInspection,directorPlateReady:!!director27Image,rearFraming:lastRenderedState?.director27?'director27-wide':lastRenderedState?.staggeredCabin?'registered-wide':lastRenderedState?.torsoInspection?'legacy-crop':'registered',modularPanel:!!lastRenderedState?.modularPanel,panel:panelInfo,doorSparks,panelTargets:lastRenderedState?.modularPanel?{door:panelPoint(135,510),depart:panelPoint(135,663)}:null,spatialReview:lastRenderedState?.spatialReview?(lastRenderedState.spatialMaterialB?spatialMaterialB:spatialRoom)?.inspect():null,drawn:[...drawn],passengers:[...passengers],doorMotion,hazePlanes,mechanical,mirror:mirrorInfo,fixture:fixtureInfo,entrance:entranceInfo,blood:blood.inspect(),bloodDrops:blood.inspectDrops(),bloodStats:blood.stats(),glassBlood:glassBlood.inspect(),glassSeep:glassBlood.inspectSeep(),impactDust:impactDust(lastRenderedState??{},reg),roles:Object.keys(atlases)})};
}
