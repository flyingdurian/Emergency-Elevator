import {doorJamMotion} from '../core/cabin-systems.mjs';
import {jamAtmosphere} from '../core/door-fault-atmosphere.mjs';
import {createModularPanel,drawModularPanel,modularPanelHit,drawDoorFaultSparks,panelPoint} from './modular-control-panel.mjs';
import {loadPlateSprites,drawPlateSprites,spritePlateHit} from './plate-sprites.mjs';
import {drawInspectionTension} from './inspection-tension.mjs';
import {createSpatialCabinReview} from './spatial-cabin-review.mjs';
import {mergeHallExpansion,selectHall} from './hall-expansion.mjs';
import {drawEnvironmentEntrance} from './environment-entrance.mjs';
import {createBloodTrail} from './blood-trail.mjs';
import {createGlassBlood} from './glass-blood.mjs';
import {createGlassDamage} from './glass-damage.mjs';
import {impactDust,drawImpactDust} from './impact-dust.mjs';
import {createCornerMirror} from './corner-mirror.mjs';
import {cabinMotion} from './cabin-motion.mjs';
import {createHallHaze,HAZE_PLANES} from './hall-haze.mjs';
import {applyFarShadow,depthVisibility} from './hall-depth.mjs';
import {atlasAnchors,loadMutationArt} from './mutation-art.mjs';
import {keyMagenta} from '../dev/local-cast.mjs';
import {createCabinYaw,createCabinYawFallback} from './cabin-yaw.mjs';
import {PLANAR_REVIEW} from './grounded-cabin.mjs';
import {masterFrame,buildAuthoredReview,buildBusinessmanPilot,nativeRoleMaster} from './authored-blink-review.mjs';
import {drawPassengers,passengerAt,visiblePassengerPixel} from './cabin-passengers.mjs';
import {drawStaggeredOverheadSpill} from './staggered-cabin.mjs';
import {DIRECTOR27_PRESET} from './director27-layout.mjs';
import {applyHallLight,hallLight,fixtureLayers,drawHallFixture,drawSparkRain} from './hall-light.mjs';
import {drawStageWeather,drawWaterSplashes,drawTensionWeather} from './stage-weather.mjs';
import {smokeScreenReveal} from './hall-depth.mjs';
import {drawUvCone,drawUvHand,drawDirectionalShadows,drawLitEntityResponse,flashlightHandPose,hallOriginFromLens} from './uv-flashlight.mjs';
import {loadCharacterAtlases,drawRunner,runnerProjection} from './character-atlas.mjs';
import {civilianGlassImpulse} from './civilian-contact-feedback.mjs';
import {activeImpact,impactCameraOffset,civilianBrace,drawGlassContactFlash,drawCabinImpactFallout,drawBoardingGrounding} from './impact-performance.mjs';
import {hostileHallVisibility,smokeHall} from './hostile-readout.mjs';
import {drawUncannyRunner} from './uncanny-rig.mjs';
import {castCadence} from '../dev/cast-timing.mjs';
import {hitShake,lampFlicker,drawHitSparks,drawHitSmoke,drawShortSmoke,drawCabinSeep,bloodVisionAmount,drawBloodVision} from './door-hit-fx.mjs';
import {drawFloorDisplay} from './floor-display.mjs';
import {watcherPerformance} from './passing-sighting.mjs';
import {ingressVisibility,glassPeekClip} from './ingress-motion.mjs';
import {peekScareMask} from '../core/anti-turtle.mjs';
import {frontFraming,unframePoint} from './front-framing.mjs';
// Visible scenery is registered photographic imagery; no drawn environment or character substitutes.
function descentFlicker(s,reduced){
 if(s.phase!=='descent'||reduced)return 1;
 const unit=n=>{const x=Math.sin(n)*43758.5453;return x-Math.floor(x);};
 const roll=unit((s.seed+1)*12.9898+(s.stage+3)*78.233);
 if(roll>0.2)return 1;
 const kind=Math.floor(unit(roll*91.7+(s.stage+1)*17.3)*4),t=Math.max(0,s.inspectionElapsedMs??0);
 const dip=(at,width,depth)=>Math.abs(t-at)<width?depth:1;
 if(kind===0)return dip(900,140,.42);
 if(kind===1)return Math.min(dip(280,90,.7),dip(620,110,.55),dip(980,80,.78));
 if(kind===2){const gate=unit(Math.floor(t/170)*19.1+s.seed);return gate<.34?gate<.12?.4:.62:1;}
 return Math.min(dip(500,160,.72),dip(1400,180,.8));
}
export function exteriorFrame(s,reg,shaftImageHeight){
 const [x,y,w,h]=reg.aperture,scale=h/2.23;
 const p=Math.max(0,Math.min(1,s.doorProgress)),[lw,rw]=reg.doorWidths;
 const resolve=f=>!f.authoredHall&&f.entrance?.asset&&Object.values(reg.exterior.halls).includes(f.entrance.asset)?f.entrance.asset:selectHall(reg,f.hallId,f.authoredHall?0:(f.floor??s.floor),f.authoredHall?false:s.extendedWorld);
 const portals=(s.travel?s.travel.portals:[{...s.exterior,offsetY:0,sighting:null}]).map(f=>{
  const dy=(f.offsetY??0)*scale,kind=f.sighting?.kind;
  // An already registered photographic watcher subtly moves as its floor passes.
  const side=(f.sighting?.lane??0)<0?-1:1,near=kind==='near-glass',motion=watcherPerformance(kind,f.offsetY??0,w,h,{lamp:!!s.operator?.lamp});
  const sh=h*(near?.73:.47)*motion.scale,sw=sh*220/700;
  const center=x+w*(side<0?.25:.75)+(f.sighting?.lane??0)*w*.09+motion.driftX;
  return {...f,asset:resolve(f),y:y+dy,watcher:f.sighting?{x:center-sw/2,y:y+dy+h*.91-sh,w:sw,h:sh,opacity:(f.lighting==='dim'?.72:.92)*motion.alpha,appearance:f.sighting.appearance??null}:null};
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
 let cabinPlate=images['front-cabin.png'];
 if(!provided){try{cabinPlate=await loadImage(root+'front-cabin-v2.png');}catch{cabinPlate=images['front-cabin.png'];}}
 let plateSprites=null;
 if(!provided){try{plateSprites=await loadPlateSprites(root);}catch{plateSprites=null;}}
 const atlases=provided?{}:await loadCharacterAtlases(root+'characters/');
 let uvHand=null;if(!provided){try{uvHand=await loadImage(root+'industrial-flashlight-hand.png');}catch{uvHand=null;}}
 if(!provided){try{const role='tsundere-girl1',im=await loadImage(root+'experiments/'+role+'-contort.jpg');const c=document.createElement('canvas');c.width=im.naturalWidth;c.height=im.naturalHeight;const g=c.getContext('2d',{willReadFrequently:true});g.drawImage(im,0,0);const rgba=g.getImageData(0,0,c.width,c.height);keyMagenta(rgba.data);g.putImageData(rgba,0,0);const meta={role:role+'-contort',file:role+'-contort.jpg',width:c.width,height:c.height,cellWidth:c.width,cellHeight:c.height,columns:1,frames:1,footAnchor:.96,bodyHeightFraction:.9,poseSource:'authored',nativeAlpha:true};const anchors=atlasAnchors(rgba.data,c.width,c.height,meta);meta.bodyHeightFraction=Math.max(.75,Math.min(.98,(anchors[0]?.h??c.height*.9)/c.height));atlases[role+'-contort']={image:c,undead:c,anchors,...meta,local:true};}catch{}}
 const parts=provided?{}:await loadMutationArt(root+'mutations/');
 const haze=createHallHaze(),blood=createBloodTrail(),glassBlood=createGlassBlood(reg),glassDamage=createGlassDamage(reg);let bloodVisionAt=-1e9,smokeHits=[];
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
 const sampleGlassBlood=s=>{glassBlood.update(s,r=>runnerProjection(r,reg.aperture,y));glassDamage.update(s);};
 function loadDirectorPlate(){
  if(director27Image)return Promise.resolve(director27Image);
  if(directorPlatePromise)return directorPlatePromise;
  director27Loading=true;
  directorPlatePromise=loadImage(root+'interior/director-cabin-27.webp').then(im=>{director27Image=im;directorYaw=null;return im;}).catch(e=>{yawError='Director backplate: '+String(e.message??e);throw e;}).finally(()=>{director27Loading=false;directorPlatePromise=null;});
  return directorPlatePromise;
 }
  function render(s,{reducedFlash=true,showPassengers=false,modular=false,playable=false,atmosphere=false}={}){
  atmosphere=atmosphere&&s.haze!==false;
  if(s.director27&&!director27Image&&!director27Loading)void loadDirectorPlate().catch(()=>{});
  if(mirror)mirror.setRear(s.director27&&director27Image?director27Image:views.rear);
  if(lastRenderedState&&s.now<lastRenderedState.now){smokeHits=[];bloodVisionAt=-1e9;}
  lastRenderedState=s;passengers=[];panelInfo=null;doorSparks=[];hazePlanes=0;mirrorInfo=null;fixtureInfo=null;entranceInfo=null;doorMotion=(s.doorThreats??(s.doorThreat?[s.doorThreat]:[])).reduce((sum,t)=>sum+t.vibration,0)+civilianGlassImpulse(s.heldActors);
  if(s.cameraAngle>0&&!interior)throw Error('Interior artwork unavailable');
  const f=exteriorFrame(s,reg,images[reg.exterior.shaft].naturalHeight);drawn=[];const peekFaces=[];const readableHostiles=[];if(playable&&s.extendedWorld)sampleGlassBlood(s);
  ctx.fillStyle='#101311';ctx.fillRect(0,0,W,H);
  mechanical=cabinMotion(s,reducedFlash&&globalThis.matchMedia?.('(prefers-reduced-motion: reduce)').matches);
  const publicImpact=playable&&s.extendedWorld&&['sealed','closing','door-fault'].includes(s.phase)?activeImpact(s.doorThreats,s.now):null;
  const cameraHit=impactCameraOffset(publicImpact,reducedFlash&&globalThis.matchMedia?.('(prefers-reduced-motion: reduce)').matches);
  ctx.save();
  if(cameraHit.x||cameraHit.y)ctx.translate(cameraHit.x,cameraHit.y);
  if(mechanical.x||mechanical.y){ctx.translate(W/2+mechanical.x,H/2+mechanical.y);ctx.scale(1.009,1.009);ctx.translate(-W/2,-H/2);}
  framing=frontFraming(s.extendedWorld,s.cameraAngle);ctx.translate(W/2,H/2);ctx.scale(framing,framing);ctx.translate(-W/2,-H/2);
  if((s.mirrorFocus??0)>0.001&&s.cameraAngle<12){const k=Math.max(0,Math.min(1,s.mirrorFocus)),[mx,my,mw,mh]=reg.mirror?.rect??[1215,49,213,198],cx=mx+mw*.5,cy=my+mh*.45,zoom=1+k*2.05;ctx.translate(cx+(W/2-cx)*k*.5,cy+(H/2-cy)*k*.35);ctx.scale(zoom,zoom);ctx.translate(-cx,-cy);}
  frontMatrix=ctx.getTransform();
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
   const knownLight=['steady','low-light','swinging-light','fixture-swing','flicker','fixture-flicker','burnout','blackout','smoke','fire','storm','low-burnout','cascade','red-light','spark-light'];
   const style=p.authoredHall&&knownLight.includes(p.lighting)?p.lighting:(s.travel?(p.lighting==='dim'?'low-light':'steady'):s.exterior.encounterLighting),elapsed=s.travel&&p.floor!==s.travel.fromFloor?0:s.exterior.lightElapsedMs,reduced=!!(reducedFlash&&globalThis.matchMedia?.('(prefers-reduced-motion: reduce)').matches);
   const travelDim=s.travel&&style&&style!=='steady';
   ctx.filter=s.extendedWorld?'brightness('+((p.lighting==='dim'||travelDim)?.52:.72)+') saturate(.82)':p.lighting==='dim'||travelDim?'brightness(.69)':'none';
   const grade=ctx.filter;
   const fixture=style==='cascade'?null:['swinging-light','fixture-swing','flicker','fixture-flicker','burnout','blackout','low-burnout','red-light','spark-light'].includes(style)?fixtureLayers(images[p.asset],p.asset):null;
   if(!images[p.asset]){ctx.fillStyle='#050605';ctx.fillRect(x,p.y,w,h);}
   else if(mechanical.warp&&!s.travel&&!fixture){
    const im=images[p.asset],strips=24;
    for(let i=0;i<strips;i++){const u=i/strips,dx=Math.sin(u*7+s.now*.006)*mechanical.warp;ctx.drawImage(im,0,im.naturalHeight*u,im.naturalWidth,im.naturalHeight/strips,x-3+dx,p.y+h*u,w+6,h/strips+.75);}
   }else if(fixture){ctx.drawImage(fixture.base,x,p.y,w,h);const light=hallLight(style,elapsed,reduced);fixtureInfo={asset:p.asset,style,...light};}
   else draw(p.asset,x,p.y,w,h);
   if(!s.travel)drawStageWeather(ctx,reg.aperture,p.y,s.exterior.format,s.now,reduced);
   else if(p.authoredHall&&p.format)drawStageWeather(ctx,reg.aperture,p.y,p.format,s.now,reduced);
   if(!s.travel&&s.exterior.entrance)entranceInfo=drawEnvironmentEntrance(ctx,images[p.asset],p.asset,reg.aperture,p.y,s.exterior.entrance,grade);
   applyFarShadow(ctx,reg.aperture,p.y,p.asset,style,s.uvScan);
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
    if(s.uvScan?.on){const lens=flashlightHandPose(W,H,uvHand,s.uvScan);drawDirectionalShadows(ctx,reg.aperture,p.y,{...s.uvScan,now:s.now,origin:hallOriginFromLens(lens,reg.aperture,p.y)},[...s.runners,...(s.heldActors??[])].map(r=>runnerProjection(r,reg.aperture,p.y)));}
    for(const r of [...s.runners,...(s.heldActors??[])].sort((a,b)=>(a.peeking?1:0)-(b.peeking?1:0)||b.distance-a.distance)){
     liquidBefore(r.distance);hazeBefore(r.distance);
     const peekScare=!!(r.peeking&&r.peekFace);
     const mask=peekScareMask(r.peeking,r.peekFace,modular?((r.motion?.mutationMask??0)|(r.benign==="blood-stain"?131072:0)):0);
     const tags=modular?(r.motion?.mutationTags??[]):[];
     const contact=r.contact&&!r.retreating?(s.doorThreats??[s.doorThreat]).find(t=>t?.id===r.id)??null:null;
     const tell=!!(mask||tags.length);
     const shock=!r.contact?civilianBrace(r.appearance,r.lane,publicImpact,r.distance):null;
     const atlas=r.contort&&atlases[r.appearance+'-contort']?atlases[r.appearance+'-contort']:r.uncanny!=null?atlases[r.appearance]:shock?.atlasRole&&atlases[shock.atlasRole]?atlases[shock.atlasRole]:r.waiting&&atlases[r.appearance+'-distress']?atlases[r.appearance+'-distress']:r.waiting&&r.appearance==='nurse'&&atlases['nurse-scratch']?atlases['nurse-scratch']:r.menaceWalk?(atlases[r.appearance+'-hostile']??atlases[r.appearance]):contact?.mode==='scratch'&&atlases[r.appearance+'-scratch']?atlases[r.appearance+'-scratch']:contact&&contact.mode!=='stare'&&atlases[r.appearance+'-impact']?atlases[r.appearance+'-impact']:tell?atlases[r.appearance]:r.silhouette==='distorted'?(atlases[r.appearance+'-hostile']??atlases[r.appearance]):atlases[r.appearance];
     // Keep the civilian body visible and layer mutations on it when a dedicated hostile atlas is missing.
     if(atlas&&(playable||r.id.startsWith('cast-'))){const fade=r.vanish??0;if(fade){ctx.save();ctx.globalAlpha*=1-fade;}
      const visibility=(()=>{const lighting=s.exterior.encounterLighting,format=s.exterior.format,base=ingressVisibility(r.motion,depthVisibility(r.distance,lighting,r.motion?.remainingMs,atmosphere,s.exterior.lightElapsedMs)),actor={...r,hostile:r.hostile||r.silhouette==='distorted'};if(!smokeHall(lighting,format))return hostileHallVisibility(base,actor,{lighting,format});const emerge=smokeScreenReveal(r.motion?.remainingMs??0),held=!!(r.fogHold||r.motion?.fogHold);return hostileHallVisibility({...base,detail:Math.min(base.detail,held ? .22 : emerge),alpha:Math.max(base.alpha,emerge*.55),legsFirst:!held},actor,{lighting,format});})();
      const projection=runnerProjection(r,reg.aperture,p.y);
      if(atmosphere&&s.exterior.encounterLighting!=='blackout')haze.wake(ctx,projection,r.distance,visibility,s.now,r.id,false);
      const actor=shock?.atlasRole===atlas.role?{...r,impactPose:shock.pose}:r.waiting&&(atlas.role.endsWith('-distress')||atlas.role==='nurse-scratch'&&r.appearance==='nurse')?{...r,impactPose:r.distressPose}:r.retreating?{...r,motion:{...r.motion,remainingMs:Infinity}}:contact&&(atlas.role.endsWith('-impact')||atlas.role.endsWith('-scratch'))?{...r,impactPose:contact.pose}:r;
      let modules=[];
      const drawnActor={...actor,flinch:shock,contactPose:contact?.pose??null,contactMode:contact?.mode,contactMotion:contact?.motion};
      const hall=hallLight(s.exterior.encounterLighting,s.exterior.lightElapsedMs),ground=s.exterior.encounterLighting==='blackout'||s.uvScan?.on?0:hall.power*(s.exterior.encounterLighting==='low-light'?.5:1);
      if(r.disengaging&&(r.leaveMode==='center'||r.leaveMode==='peek')){ctx.save();const side=(r.leaveSide??r.lane)<0?-1:1;ctx.beginPath();ctx.rect(side<0?x:x+w/2,y,w/2,h);ctx.clip();}
      if(r.peeking){ctx.save();const clip=glassPeekClip(r.motion?.entry??'',r.peekBeat??(r.emerging?'torso':'head'),[x,y,w,h]);ctx.beginPath();ctx.rect(...clip);ctx.clip();}
      const peekActor=r.peeking?{...drawnActor,peekScare,peekFace:!!r.peekFace,impactPose:0,motion:{...(drawnActor.motion??{}),frame:0,cueProgress:peekScare?1:0,peekFace:!!r.peekFace}}:drawnActor;
      const frame=r.contort&&atlas.role.endsWith('-contort')?drawRunner(ctx,atlas,{...drawnActor,motion:{...(drawnActor.motion??{}),frame:0}},reg.aperture,p.y,s.now,{parts,mask:0,dim:p.lighting==='dim'||s.exterior.encounterLighting!=='steady',lighting:s.exterior.encounterLighting,enhanced:atmosphere,shadow:ground,format:s.exterior.format}):r.uncanny!=null?drawUncannyRunner(ctx,atlas,drawnActor,reg.aperture,p.y,s.now,{parts,mask:0,chestArtwork:s.mutationReviewArtwork,dim:p.lighting==='dim'||s.exterior.encounterLighting!=='steady',lighting:s.exterior.encounterLighting,enhanced:atmosphere}):drawRunner(ctx,atlas,peekActor,reg.aperture,p.y,s.now,{parts,mask,chestArtwork:s.mutationReviewArtwork,onModules:v=>{modules=v;},dim:p.lighting==='dim'||s.exterior.encounterLighting!=='steady',lighting:s.exterior.encounterLighting,enhanced:atmosphere,shadow:ground,format:s.exterior.format});
      if(r.peeking)ctx.restore();
      if(r.disengaging&&(r.leaveMode==='center'||r.leaveMode==='peek'))ctx.restore();
      const darkHall=['blackout','cascade','low-light','smoke','flicker','low-burnout','burnout'].includes(s.exterior.encounterLighting);
      if(r.peeking&&r.peekFace)peekFaces.push({actor:peekActor,atlas,mask,projection,entry:r.motion?.entry??'',beat:r.peekBeat??'head'});
      if(atmosphere&&s.exterior.encounterLighting!=='blackout')haze.wake(ctx,projection,r.distance,visibility,s.now,r.id,true);
      drawn.push({id:r.id,role:r.appearance,atlas:atlas.role,frame,mask,visibility,modules,reactionRig:!!atlas.reactionRig,poseSource:atlas.poseSource??null,projection,waiting:!!r.waiting,leaving:!!r.leaving,waitPhase:r.waitPhase??null,contact:!!contact,retreating:!!r.retreating,disengaging:!!r.disengaging,reentering:!!r.reentering,peeking:!!r.peeking});if(fade)ctx.restore();}
    }
   }
   if(s.travel&&p.floor===s.travel.fromFloor){
    for(const r of [...s.blockedRunners].sort((a,b)=>b.distance-a.distance)){
     if(!playable&&!r.id.startsWith('cast-'))continue;
     hazeBefore(r.distance);
     const contact=(s.doorThreats??[s.doorThreat]).find(t=>t?.id===r.id)??null;
     const mask=modular?((r.motion?.mutationMask??0)|(r.benign==="blood-stain"?131072:0)):0;
     const tags=modular?(r.motion?.mutationTags??[]):[];
     const tell=!!(mask||tags.length);
     const atlas=playable&&contact?.mode==='scratch'&&atlases[r.appearance+'-scratch']?atlases[r.appearance+'-scratch']:contact&&contact.mode!=='stare'&&atlases[r.appearance+'-impact']?atlases[r.appearance+'-impact']:tell?atlases[r.appearance]:contact?atlases[r.appearance+'-impact']??atlases[r.appearance+'-hostile']??atlases[r.appearance]:r.silhouette==='distorted'?(atlases[r.appearance+'-hostile']??atlases[r.appearance]):atlases[r.appearance];
     if(!atlas)continue;
     const actor=contact?{...r,distance:s.continuousPresentation?0:.18,impactPose:atlas.role.endsWith('-impact')||atlas.role.endsWith('-scratch')?contact.pose:undefined}:r;
     const hall=hallLight(s.exterior.encounterLighting,s.exterior.lightElapsedMs),ground=hall.power*(s.exterior.encounterLighting==='low-light'?.5:1);
     const frame=drawRunner(ctx,atlas,{...actor,contactPose:contact?.pose??null,contactMode:contact?.mode,contactMotion:contact?.motion},reg.aperture,p.y,s.now,{parts,mask,chestArtwork:s.mutationReviewArtwork,dim:p.lighting==='dim',lighting:s.exterior.encounterLighting,shadow:ground});drawn.push({id:r.id,role:r.appearance,atlas:atlas.role,frame,mask,blocked:true,disengaging:!!r.disengaging,projection:runnerProjection(actor,reg.aperture,p.y)});
    }
   }
   liquidBefore(-1);hazeBefore(-1);
   const lens=flashlightHandPose(W,H,uvHand,s.uvScan);
   const beam=s.uvScan?{...s.uvScan,fog:['smoke','smoke-screen','exhaust-1','exhaust-2','burst-pipe'].includes(s.exterior.format)||['smoke','blackout'].includes(s.exterior.encounterLighting),now:s.now,origin:hallOriginFromLens(lens,reg.aperture,p.y),occluders:drawn.map(d=>d.projection).filter(Boolean)}:null;
   applyHallLight(ctx,reg.aperture,p.y,style,elapsed,reduced,s.travel?null:s.floodlight,s.travel?null:beam,p.cascade??s.exterior.cascade);if(!s.travel&&s.exterior.entrance?.breakout&&(s.exterior.entrance.progress??0)>=.92)entranceInfo=drawEnvironmentEntrance(ctx,images[p.asset],p.asset,reg.aperture,p.y,s.exterior.entrance,'brightness(1.08)')||entranceInfo;for(const hostile of readableHostiles){ctx.save();ctx.beginPath();ctx.rect(x,y,w,h);ctx.clip();ctx.globalAlpha=.92;drawRunner(ctx,hostile.atlas,hostile.actor,reg.aperture,p.y,s.now,{parts,mask:hostile.mask,chestArtwork:s.mutationReviewArtwork,dim:false,lighting:'low-light',enhanced:true,shadow:0,format:s.exterior.format});ctx.restore();}for(const peek of peekFaces){ctx.save();const clip=glassPeekClip(peek.entry,peek.beat,[x,y,w,h]);ctx.beginPath();ctx.rect(...clip);ctx.clip();drawRunner(ctx,peek.atlas,{...peek.actor,peekFace:true,motion:{...(peek.actor.motion??{}),peekFace:true}},reg.aperture,p.y,s.now,{parts,mask:peek.mask,chestArtwork:s.mutationReviewArtwork,dim:false,lighting:'steady',enhanced:true,shadow:0});ctx.restore();}if(s.floodlight?.on&&(s.floodlight.brightness??s.floodlight.battery)>0){const glow=Math.max(0,Math.min(1,((s.floodlight.left??1)+(s.floodlight.right??1))/2*(s.floodlight.brightness??s.floodlight.battery)));ctx.save();ctx.beginPath();ctx.rect(x,y,w,h);ctx.clip();ctx.globalCompositeOperation='color';ctx.fillStyle='rgba(196,32,24,'+(.40+.18*glow)+')';ctx.fillRect(x,y,w,h);ctx.globalCompositeOperation='multiply';ctx.fillStyle='rgba(255,214,206,'+(.14+.10*glow)+')';ctx.fillRect(x,y,w,h);ctx.restore();}if(style==='red-light'){ctx.save();ctx.beginPath();ctx.rect(x,p.y,w,h);ctx.clip();ctx.globalCompositeOperation='multiply';ctx.fillStyle='rgba(255,78,70,.52)';ctx.fillRect(x,p.y,w,h);ctx.globalCompositeOperation='screen';ctx.fillStyle='rgba(168,18,16,.16)';ctx.fillRect(x,p.y,w,h);ctx.restore();}if(fixture){drawHallFixture(ctx,fixture,reg.aperture,p.y,fixtureInfo,grade);}if(style==='burnout'||style==='low-burnout'||style==='spark-light'){const sparks=drawSparkRain(ctx,reg.aperture,p.y,elapsed,reduced,style==='spark-light'?380:1950);if(fixtureInfo)fixtureInfo.sparkCount=sparks;}
   if(!s.travel&&['rain','leak-clear','leak-muddy','rain-muddy'].includes(s.exterior.format))drawWaterSplashes(ctx,reg.aperture,p.y,[...s.runners,...(s.heldActors??[])],r=>runnerProjection(r,reg.aperture,p.y),s.now);
   if(!s.travel)drawUvCone(ctx,reg.aperture,p.y,beam,beam?.occluders??[]);
   if(!s.travel)for(const d of drawn)drawLitEntityResponse(ctx,d.projection,beam,reg.aperture,p.y);
   if(p.watcher){const q=p.watcher,atlas=q.appearance?atlases[q.appearance]:null;ctx.globalAlpha=q.opacity;if(atlas){const frame=0,sw=q.h*atlas.cellWidth/atlas.cellHeight;ctx.drawImage(atlas.image,(frame%atlas.columns)*atlas.cellWidth,Math.floor(frame/atlas.columns)*atlas.cellHeight,atlas.cellWidth,atlas.cellHeight,q.x+q.w/2-sw/2,q.y,sw,q.h);}else draw(reg.exterior.watcher,q.x,q.y,q.w,q.h);}
   ctx.restore();
  }
  // Leaves and their corresponding glass move together; extend edges so a vibration never exposes a gap.
  const pry=(s.doorThreats??[]).reduce((n,t)=>{const hit=t.hit;if(!hit||(hit.kind!=='jar'&&hit.kind!=='heavier'))return n;const age=s.now-hit.at,span=hit.kind==='heavier'?980:hit.index%2?980:760,amp=hit.kind==='heavier'?46:hit.index%3===0?34:22;return age<0||age>span?n:Math.max(n,(1-age/span)*amp*hit.strength);},0);
  function leaf(side,px,pw){const jam=doorJamMotion(s.doorFault,s.now,!!(reducedFlash&&globalThis.matchMedia?.('(prefers-reduced-motion: reduce)').matches));const dy=Math.max(-12,Math.min(12,(s.doorThreats??(s.doorThreat?[s.doorThreat]:[])).reduce((sum,t)=>sum+(t.vibration*hitShake(t.hit?.kind,1))*(t.hit?.side===side?1:.43),0)+civilianGlassImpulse(s.heldActors,side)+(side<0?jam.left:jam.right))),extra=Math.abs(dy);const suffix=side<0?'left':'right';
   draw('door-'+suffix+'.png',px,y+dy-extra,pw,h+2*extra);
   draw('glass-'+suffix+'.png',px,y+dy-extra,pw,h+2*extra);
   if(playable&&s.extendedWorld)drawGlassContactFlash(ctx,reg,side,px,y+dy-extra,pw,h+2*extra,publicImpact);
   if(playable&&s.extendedWorld){glassBlood.draw(ctx,side,px,y+dy-extra,pw,h+2*extra,parts,s.now);glassDamage.draw(ctx,side,px,y+dy-extra,pw,h+2*extra,parts,glassBlood.inspect(),s.now);}
  }
  leaf(-1,f.left-pry,lw);leaf(1,f.right+pry,rw);
  if(s.doorFry){ctx.save();ctx.globalCompositeOperation='lighter';for(let i=0;i<18;i++){const px=x+w*(.18+((i*37)%64)/100),py=y+h*(.22+((i*19)%58)/100),spark=2+(i%4);ctx.fillStyle=i%3?'rgba(255,214,120,.85)':'rgba(180,220,255,.8)';ctx.fillRect(px,py,spark,spark);}ctx.restore();}
  drawHitSparks(ctx,reg,s.doorThreats,s.now,!!(reducedFlash&&globalThis.matchMedia?.('(prefers-reduced-motion: reduce)').matches));
  drawHitSmoke(ctx,reg,s.doorThreats,s.now);
  ctx.restore();
  const rideFlicker=Math.min(lampFlicker(s.doorThreats,s.now,!!(reducedFlash&&globalThis.matchMedia?.('(prefers-reduced-motion: reduce)').matches)),descentFlicker(s,!!(reducedFlash&&globalThis.matchMedia?.('(prefers-reduced-motion: reduce)').matches)));
  if(rideFlicker<1)ctx.filter='brightness('+rideFlicker+')';
  ctx.drawImage(cabinPlate,0,0,W,H);ctx.filter='none';
  if(playable&&s.extendedWorld)drawCabinImpactFallout(ctx,reg,publicImpact,reducedFlash&&globalThis.matchMedia?.('(prefers-reduced-motion: reduce)').matches);
  if(playable&&s.extendedWorld)drawCabinSeep(ctx,reg,glassBlood.inspectSeep(),s.now);
  if(s.uncannyGlass){const glass=atlases[s.uncannyGlass.appearance+'-contort']??atlases[s.uncannyGlass.appearance];if(glass){ctx.save();ctx.beginPath();ctx.rect(x,y,w,h);ctx.clip();ctx.globalAlpha*=.78;if(glass.role.endsWith('-contort'))drawRunner(ctx,glass,{...s.uncannyGlass,motion:{frame:0}},reg.aperture,y,s.now,{enhanced:true});else drawUncannyRunner(ctx,glass,s.uncannyGlass,reg.aperture,y,s.now,{enhanced:true});ctx.restore();}}
  // A passenger already across the threshold belongs in front of the cabin
  // plate. Keep the same actor/scale at crossing and move it past the viewer.
  if(s.cameraAngle<1)for(const r of s.boardingActors??[]){const a=atlases[r.appearance];if(!a)continue;const projection=runnerProjection(r,reg.aperture,y),progress=r.boardingProgress??0,hallDark=['blackout','cascade','low-light','smoke'].includes(s.exterior.encounterLighting),light=hallDark?(.38+.62*progress):(r.boardingLight??1);ctx.save();ctx.beginPath();ctx.rect(x,y,w,h);ctx.clip();const frame=(drawBoardingGrounding(ctx,projection,progress,light),drawRunner(ctx,a,{...r,boardingLight:light,lightElapsedMs:s.exterior.lightElapsedMs},reg.aperture,y,s.now,{parts,mask:r.benign==='blood-stain'?131072:0,enhanced:true,shadow:hallDark&&progress<.55?0:1}));ctx.restore();drawn.push({id:r.id,role:r.appearance,atlas:a.role,frame,projection,boarding:true,boardingProgress:progress,boardingLight:light});}
  if(playable&&s.extendedWorld){drawImpactDust(ctx,impactDust(s,reg),!!(reducedFlash&&globalThis.matchMedia?.('(prefers-reduced-motion: reduce)').matches));drawHitSparks(ctx,reg,(s.doorThreats??[]).filter(t=>t.hit?.kind==='jar'||t.hit?.kind==='sparks'),s.now,!!(reducedFlash&&globalThis.matchMedia?.('(prefers-reduced-motion: reduce)').matches));}
  if(!s.modularPanel&&s.phase==='closing')draw('close-pressed.png',bx,by,bw,bh);
  drawFloorDisplay(ctx,s,[dx,dy,dw,dh],reducedFlash&&globalThis.matchMedia?.('(prefers-reduced-motion: reduce)').matches);
  if(s.lunge){const age=s.lunge.age??0,runMs=s.lunge.runMs??1000,body=atlases[s.lunge.appearance],mask=s.lunge.mutationMask??0,tags=s.lunge.mutationTags??[];ctx.save();
   if(age<runMs&&body){const k=Math.min(1,age/runMs),ease=k*k*(3-2*k),actor={id:'lunge',appearance:s.lunge.appearance,lane:0,distance:.48*(1-ease),enhancedBoarding:true,motion:{entry:'corridor',projectionLane:0,frame:Math.floor(age/1000*(castCadence(s.lunge.appearance)??1.25)*(body.frames||8))%(body.frames||8),remainingMs:120,mutationMask:mask,mutationTags:tags,cueProgress:1}};
    const proj=runnerProjection(actor,reg.aperture,y),grow=1+ease*2.15,anchorY=proj.feet-proj.body*1.08;ctx.translate(0,18);ctx.translate(proj.cx,anchorY);ctx.scale(grow,grow);ctx.translate(-proj.cx,-anchorY);drawRunner(ctx,body,actor,reg.aperture,y,s.now,{parts,mask,enhanced:true});}
   else if(body&&(mask||tags.length)){const f=Math.min(1,(age-runMs)/180),actor={id:'lunge-face',appearance:s.lunge.appearance,lane:0,distance:.02,enhancedBoarding:true,idleHold:true,motion:{entry:'corridor',projectionLane:0,frame:0,remainingMs:0,mutationMask:mask,mutationTags:tags,cueProgress:1}};ctx.fillStyle='#050304';ctx.fillRect(0,0,W,H);const proj=runnerProjection(actor,reg.aperture,y);ctx.translate(W*.5,H*.46);ctx.scale(3.4,3.4);ctx.translate(-proj.cx,-(proj.feet-proj.body*.82));drawRunner(ctx,body,actor,reg.aperture,y,s.now,{parts,mask,enhanced:true});ctx.setTransform(1,0,0,1,0,0);ctx.fillStyle='rgba(255,255,255,'+(f*.35)+')';ctx.fillRect(0,0,W,H);}
   else{const f=Math.min(1,(age-runMs)/180);ctx.fillStyle='rgba(255,255,255,'+f+')';ctx.fillRect(0,0,W,H);}
   ctx.restore();}
  // Cabin power is independent of corridor illumination. Keep the registered aperture
  // and original floor/close controls legible, without inventing a replacement panel.
  if(s.cabinPower<1&&!s.antiTurtleBlackout){
   ctx.save();ctx.beginPath();ctx.rect(0,0,W,H);ctx.rect(x,y,w,h);ctx.rect(dx-3,dy-3,dw+6,dh+6);const buttonX=bx+bw*.5,buttonY=by+bh*.5,buttonRX=bw*.35,buttonRY=bh*.36;ctx.moveTo(buttonX+buttonRX,buttonY);ctx.ellipse(buttonX,buttonY,buttonRX,buttonRY,0,0,Math.PI*2);ctx.clip('evenodd');
   ctx.fillStyle='rgba(1,3,4,'+(.92*(1-s.cabinPower))+')';ctx.fillRect(0,0,W,H);ctx.restore();
  }
  if(s.modularPanel){const reduced=!!(reducedFlash&&globalThis.matchMedia?.('(prefers-reduced-motion: reduce)').matches);if(plateSprites)drawPlateSprites(ctx,plateSprites,s);else{const plate=s.panelMaterial==='v3'?(modularControlPlateV3??=createModularPanel(images['control-plate-cd001.webp'])):(modularControlPlate??=createModularPanel(images['control-plate-cd001.webp'],images['front-cabin.png']));panelInfo=drawModularPanel(ctx,plate,s,reduced);}doorSparks=drawDoorFaultSparks(ctx,s,reg,f,reduced);
   if(playable&&s.extendedWorld){for(const t of s.doorThreats??[])if(t.hit&&['sparks','blackout'].includes(t.hit.kind)&&!smokeHits.some(h=>h.at===t.hit.at&&h.kind===t.hit.kind))smokeHits.push({...t.hit});smokeHits=smokeHits.filter(h=>s.now-h.at<(h.kind==='blackout'?2200:1700));drawShortSmoke(ctx,reg,s.doorThreats,s.now,'door',smokeHits);drawShortSmoke(ctx,reg,s.doorThreats,s.now,'panel',smokeHits);}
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
  if(s.antiTurtleBlackout){ctx.save();ctx.fillStyle='rgba(1,2,3,.97)';ctx.fillRect(0,0,W,H);if(s.modularPanel){const reduced=!!(reducedFlash&&globalThis.matchMedia?.('(prefers-reduced-motion: reduce)').matches);if(plateSprites)drawPlateSprites(ctx,plateSprites,s);else{const plate=s.panelMaterial==='v3'?(modularControlPlateV3??=createModularPanel(images['control-plate-cd001.webp'])):(modularControlPlate??=createModularPanel(images['control-plate-cd001.webp'],images['front-cabin.png']));drawModularPanel(ctx,plate,s,reduced);}}else{draw('close.png',bx,by,bw,bh);}ctx.restore();}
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
   const rear=s.director27&&director27Image?director27Image:views.rear,turn=Math.max(0,Math.min(1,s.cameraAngle/180)),ease=turn*turn*(3-2*turn);
   ctx.save();ctx.globalAlpha=ease;ctx.drawImage(rear,0,0,W,H);ctx.restore();
  }
  if(s.staggeredCabin&&s.cameraAngle>=160&&!s.spatialReview&&!s.planarReview)drawStaggeredOverheadSpill(ctx,W,H,s.director27?DIRECTOR27_PRESET.lighting:null);
  if(showPassengers&&s.cameraAngle>=108)passengers=drawPassengers(ctx,s.blinkReview==='authored'||s.roleIdle&&authoredReview?{...s,authoredReview}:s,atlases,W,H,modular?parts:null);
  if(s.urgentInspection&&s.cameraAngle>0){
   // A single dim/reveal cycle, not a rapid strobe. Hallway spill remains visible in the front view.
   const rearWeight=Math.min(1,s.cameraAngle/160),off=1-s.cabinPower;
   const beat=s.inspectionBeat;
   const opacity=beat==='reveal'?.10:beat==='dim'?Math.max(.46,off*.88):off*.89;
   if(opacity>0){ctx.fillStyle='rgba(1,3,4,'+opacity*rearWeight+')';ctx.fillRect(0,0,W,H);}
   if(beat==='reveal'){ctx.fillStyle='rgba(108,18,12,'+(.18*rearWeight)+')';ctx.fillRect(0,0,W,H);}
  }
  if(s.tensionReview)drawInspectionTension(ctx,s,W,H,!!(reducedFlash&&globalThis.matchMedia?.('(prefers-reduced-motion: reduce)').matches));
  if(s.tensionReview)drawTensionWeather(ctx,W,H,s.tension,s.now,!!(reducedFlash&&globalThis.matchMedia?.('(prefers-reduced-motion: reduce)').matches));
  if(s.cameraAngle<8)drawUvHand(ctx,W,H,uvHand,s.uvScan);
  if(!s.tensionReview&&s.inspectionBlink>0){ctx.fillStyle='rgba(0,0,0,'+s.inspectionBlink+')';ctx.fillRect(0,0,W,H);}
  if(s.brownout){ctx.fillStyle=s.brownout==='red'?'rgba(105,7,5,.25)':reducedFlash?'rgba(0,0,0,.23)':'rgba(0,0,0,.75)';ctx.fillRect(0,0,W,H);}
  ctx.restore();
  if(playable&&s.extendedWorld){const vision=bloodVisionAmount(s.doorThreats,s.now,bloodVisionAt);bloodVisionAt=vision.at;drawBloodVision(ctx,canvas,vision,parts);}
 }
 function panelHit(clientX,clientY){const r=canvas.getBoundingClientRect(),px=(clientX-r.left)*W/r.width,py=(clientY-r.top)*H/r.height;const [u,v]=frontMatrix?unframePoint(frontMatrix,px,py):[px,py];if(lastRenderedState?.modularPanel&&plateSprites)return spritePlateHit(u,v,lastRenderedState);if(lastRenderedState?.modularPanel)return modularPanelHit(u,v,lastRenderedState);if(u>=bx-10&&u<=bx+bw+10&&v>=by-10&&v<=by+bh+10)return 'close';const [ox,oy,ow,oh]=reg.openButton??[1475,582,39,44];if(u>=ox&&u<=ox+ow&&v>=oy&&v<=oy+oh)return 'reopen';return null;}
 function closeHit(x,y){return panelHit(x,y)==='close';}
 function mirrorHit(clientX,clientY){const r=canvas.getBoundingClientRect(),px=(clientX-r.left)*W/r.width,py=(clientY-r.top)*H/r.height;const [u,v]=frontMatrix?unframePoint(frontMatrix,px,py):[px,py];const box=reg.mirror?.rect;if(!box)return false;const [x,y,w,h]=box;return u>=x&&u<=x+w&&v>=y&&v<=y+h;}
 function hitPassenger(clientX,clientY){const r=canvas.getBoundingClientRect();const px=(clientX-r.left)*W/r.width,py=(clientY-r.top)*H/r.height;const [u,v]=frontMatrix?unframePoint(frontMatrix,px,py):[px,py];return passengerAt(passengers,u,v,(p,x,y)=>visiblePassengerPixel(atlases[p.atlas],p,x,y));}
 let portraitPassengers=[];
 function drawPortraitCabin(target,s,view){
  const g=target.getContext('2d'),plate=s.director27&&director27Image?director27Image:views.rear;
  g.save();g.beginPath();g.rect(view.x,view.y,view.w,view.h);g.clip();
  g.fillStyle='#0b0e0c';g.fillRect(view.x,view.y,view.w,view.h);
  if(plate){const pw=plate.naturalWidth||plate.width,ph=plate.naturalHeight||plate.height,scale=Math.max(view.w/pw,view.h/ph),w=pw*scale,h=ph*scale;g.drawImage(plate,view.x+(view.w-w)/2,view.y+(view.h-h)/2,w,h);}
  g.translate(view.x,view.y);
  portraitPassengers=drawPassengers(g,{...s,portraitLineup:true,cameraAngle:180,staggeredCabin:false,director27:false,torsoInspection:false,groundedCabin:false,crowdMode:true},atlases,view.w,view.h,parts);
  g.restore();
  return portraitPassengers;
 }
 function hitPortraitPassenger(x,y){return passengerAt(portraitPassengers,x,y,(p,u,v)=>visiblePassengerPixel(atlases[p.atlas],p,u,v));}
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
 function deathImage(role){return atlases[role+'-death']?.image??null;}
 return {deathImage,render,loadDirectorPlate,sampleBlood,sampleGlassBlood,hasDistress,closeHit,panelHit,mirrorHit,hitPassenger,drawPortraitCabin,hitPortraitPassenger,reviewTargets,setReviewPair,blinkMaster:()=>masterFrame(atlases.businessman),nativeRoleMaster:role=>nativeRoleMaster(atlases[role]),setAuthoredReview:(half,closed)=>{authoredReview=half&&closed?buildAuthoredReview(atlases.businessman,half,closed):null;return authoredReview?.changes??null;},loadBusinessmanPilot:async()=>{const result=await buildBusinessmanPilot(atlases.businessman);authoredReview=result.review;return {changes:authoredReview.changes,native:result.native};},registration:reg,inspect:()=>({authoredBlinkReady:!!authoredReview,authoredReactionReady:!!authoredReview?.reaction,authoredReactionError:authoredReview?.reactionError??nativePilotError,framing,yawFallback,yawError,reviewPair:!!reviewPair,reviewYawError,torsoInspection:!!lastRenderedState?.torsoInspection,directorPlateReady:!!director27Image,rearFraming:lastRenderedState?.director27?'director27-wide':lastRenderedState?.staggeredCabin?'registered-wide':lastRenderedState?.torsoInspection?'legacy-crop':'registered',modularPanel:!!lastRenderedState?.modularPanel,panel:panelInfo,doorSparks,panelTargets:lastRenderedState?.modularPanel?{door:panelPoint(135,510),depart:panelPoint(135,663)}:null,spatialReview:lastRenderedState?.spatialReview?(lastRenderedState.spatialMaterialB?spatialMaterialB:spatialRoom)?.inspect():null,drawn:[...drawn],passengers:[...passengers],doorMotion,hazePlanes,mechanical,mirror:mirrorInfo,fixture:fixtureInfo,entrance:entranceInfo,blood:blood.inspect(),bloodDrops:blood.inspectDrops(),bloodStats:blood.stats(),glassBlood:glassBlood.inspect(),glassSeep:glassBlood.inspectSeep(),glassDamage:glassDamage.inspect(),impactDust:impactDust(lastRenderedState??{},reg),roles:Object.keys(atlases)})};
}
