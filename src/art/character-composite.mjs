import {drawChestFlow,claspFrame} from './mutation-material-motion.mjs';
import {drawMouthFlow} from './mouth-flow.mjs';
import {drawCavityMaterial,drawAuthoredChest,drawRibBreakout} from './cavity-material.mjs';
import {HEAVY_BLADE} from './heavy-blade.mjs';
import {bloodDecalImage} from './blood-decal-tone.mjs';
import {reconstructContour} from './contour.mjs';
import {polishSpriteEdge} from './sprite-matte.mjs';
import {drawContactDeform} from './contact-deform.mjs';
import {animateChorusFaces} from './chorus-faces.mjs';
import {drawPeekScare} from './peek-scare.mjs';
import {drawMutationLayer,drawCatalogLayer,neckLift,moduleProgress,catalogPlacementEpoch} from './mutation-art.mjs';
import {catalogNeckRig} from '../core/mutation-catalog.mjs';
import {characterGrade} from './character-grade.mjs';
import {localDetail} from './hall-depth.mjs';
// Cache small graded actor layers rather than filter scaled sprites on the main canvas every frame.
// Bounded LRU; quantize only presentation, never simulation or encounter timing.
const cache=new Map(),limit=72;
let scratch;
const quantize=(v,n)=>Math.round(Math.max(0,Math.min(1,v))*n)/n;
export function composeCharacter(ctx,atlas,frame,rect,{parts=null,blood=true,mask=0,tags=null,progress=1,dim=false,rear=false,visibility=null,pose=0,contactPose=null,contact=null,chorusTime=0,materialAge=2600,chestArtwork='director',onComposite=null,peekScare=false}={}){
 const detail=visibility?.detail??1,alpha=visibility?.alpha??1;
 if(alpha<.001)return [];
 const cw=atlas.cellWidth,ch=atlas.cellHeight,W=cw*3,H=ch*2;
 const tagKey=(tags??[]).join(',');
 const d=quantize(detail,visibility?.enhanced?64:24),p=(mask||tagKey)?quantize(progress,24):1,overhead=quantize(visibility?.overhead??0,20);
 const flowAge=Math.min(3400,Math.max(0,Math.floor(materialAge/200)*200));
 const fluidNeck=chorusTime>0&&((mask&8)||tagKey.includes('dislocated-long-neck')||tagKey.includes('crooked-spine-nape'))&&!globalThis.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
 const key=[atlas.role,atlas.reviewVariant??'',frame,mask,tagKey,p,d,dim,rear,overhead,mask&1048576?chestArtwork:'',mask&(2097152|1048576)?flowAge:0,visibility?.enhanced??false,visibility?.legsFirst??false,(mask&(1|32|64|512|1024|2048|65536|1048576|2097152|4194304)||tagKey)?pose:0,mask&1?contactPose:null,atlas.role==='entity-chorus'?Math.floor(chorusTime/50):0,fluidNeck?Math.floor(chorusTime/34):0,atlas.role==='entity-heavy'&&blood&&!!parts?.['blood-streaks'],peekScare?1:0,tagKey?catalogPlacementEpoch():0].join(':');
 let entry=cache.get(key);
 if(entry){cache.delete(key);cache.set(key,entry);}
 else{
  scratch??=document.createElement('canvas');
  if(scratch.width!==W||scratch.height!==H){scratch.width=W;scratch.height=H;}
  const g=scratch.getContext('2d');g.clearRect(0,0,W,H);g.globalAlpha=1;g.filter='none';g.imageSmoothingEnabled=true;g.imageSmoothingQuality='high';
  const r={x:cw,y:ch*.5,w:cw,h:ch};
  const behind=drawMutationLayer(g,atlas,frame,r,mask,p,parts,'behind',0,pose,contactPose);
  behind.push(...drawCatalogLayer(g,atlas,frame,r,tags,p,parts,'behind',null,null,pose));
  let silhouette=null;
  const sx=(frame%atlas.columns)*cw,sy=Math.floor(frame/atlas.columns)*ch;
  const a=atlas.anchors[frame],cut=a.neckCut,px=r.x+a.head.x,py=r.y+cut;
  const lift=neckLift(atlas,frame,mask,p,parts,tags);
  const rig=catalogNeckRig(tags);
  const bent=!!(mask&32)||rig==='snap'||rig==='nape',droop=!!(mask&64),headAsset=mask&4096?'waist-hair-front':mask&16384?'back-head':mask&2?'face-hair':null, hair=!!headAsset&&!!parts?.[headAsset];
  const wave=Math.sin(pose*Math.PI/4),sign=atlas.role.length%2?1:-1;
  // Stretched-neck mutation is an unstable dislocation, not a tidy upright extension.
  // Counterphase head sway + uneven jaw roll travel on the authored approved neck
  // connector, while limiting vertical rise so the head remains in frame.
  const loll=rig==='stretch',legacyLong=!!(mask&8)&&!loll;
  // Paint every game frame between the approved eight authored source poses.
  // Slider-driven Studio still evaluates all eight discrete poses for inspection.
  const phase=(loll||legacyLong||rig==='nape')&&chorusTime>0&&!globalThis.matchMedia?.('(prefers-reduced-motion: reduce)').matches?chorusTime*Math.PI/520:pose*Math.PI/4;
  const dx=loll?sign*a.h*(.045+.105*Math.sin(phase+.4))*p:legacyLong?sign*a.h*(.032+.082*Math.sin(phase+.5))*p:droop?sign*a.h*(.24+.035*wave)*p:bent?sign*a.h*(rig==='snap'?.07:rig==='nape'?.034+.018*Math.sin(phase):.004)*p:lift?sign*a.h*.035*wave*p:0;
  const dy=loll?-lift+a.h*.022*Math.sin(phase*1.5+.8)*p:droop?a.h*(.12+.025*wave)*p:-lift;
  const rot=loll?sign*(.26+.42*Math.sin(phase-.45)+.14*Math.sin(phase*2+.8))*p:legacyLong?sign*(.13+.24*Math.sin(phase-.55))*p:rig==='nape'?sign*(.24+.22*Math.sin(phase+.5))*p:(bent?sign*((rig==='snap'?1.12:.93)+.18*wave):droop?sign*(1.55+.28*wave):lift?sign*.08*wave:0)*p;
  function connector(){
   if((!droop&&!lift)||p<.03)return;
   const n=parts?.[rig==='stretch'?'dislocated-long-neck':'long-neck']??parts?.['long-neck'];if(!n)return;
   const steps=22,nw=rig==='stretch'?Math.min(a.head.w*.58,a.face.w*1.16):a.head.w*(lift?.62:.58);
   // The approved stretched-neck source includes a broad, standalone jaw cup
   // and shoulder skirt. Crop those from the moving connector so they never
   // appear as a floating white bib on small-faced, wide-haired characters.
   const sourceTop=rig==='stretch'?n.height*.18:0,sourceHeight=n.height*(rig==='stretch'?.63:1);
   const curve=t=>({x:px+dx*t+Math.sin(Math.PI*t)*a.h*(loll?.045:legacyLong?.05:lift?.07:.05)*Math.sin(phase+.7)*p,y:py+dy*t-a.h*(loll?.018:lift?.06:.095)*p*Math.sin(Math.PI*t)});
   for(let i=0;i<steps;i++){
    const u=curve(i/steps),v=curve((i+1)/steps),len=Math.hypot(v.x-u.x,v.y-u.y),taper=1-.18*(i/steps);
    g.save();g.translate(u.x,u.y);g.rotate(Math.atan2(v.y-u.y,v.x-u.x)-Math.PI/2);
    g.drawImage(n.image,0,sourceTop+sourceHeight*i/steps,n.width,sourceHeight/steps,nw*-.5*taper,-1,nw*taper,len+3);g.restore();
   }
  }
  function body(image){
   if(!lift&&!bent&&!droop&&!hair){
    if(mask&32768){
     const closed=p<.22,open=Math.max(0,Math.min(1,(p-.22)/.58)),hairH=Math.max(7,Math.round(a.face.y-a.top)),cutCrown=Math.round(a.top+hairH*.82),spread=Math.round(a.head.w*(.02+.14*open)),lift=Math.round(open*3);
     g.drawImage(image,sx,sy+cutCrown,cw,ch-cutCrown,r.x,r.y+cutCrown,cw,ch-cutCrown);
     if(closed){
      g.drawImage(image,sx,sy,cw,cutCrown,r.x,r.y,cw,cutCrown);
      if(p>.10){
       g.save();g.strokeStyle='rgba(42,10,12,'+Math.min(.9,(p-.10)*4)+')';g.lineWidth=Math.max(1,a.head.w*.035);
       g.beginPath();g.moveTo(px,r.y+a.top+1);g.lineTo(px,r.y+cutCrown);g.stroke();g.restore();
      }
     }else{
      const half=Math.round(cw/2);
      g.save();g.fillStyle='rgba(36,10,12,'+(.45+.40*open)+')';
      g.beginPath();g.ellipse(px,r.y+a.top+hairH*.42,a.head.w*(.14+.20*open),hairH*(.38+.18*open),0,0,Math.PI*2);g.fill();g.restore();
      g.save();
      g.drawImage(image,sx,sy,half,cutCrown,r.x-spread,r.y-lift,half,cutCrown);
      g.drawImage(image,sx+half,sy,cw-half,cutCrown,r.x+half+spread,r.y-lift,cw-half,cutCrown);
      g.restore();
     }
    }else g.drawImage(image,sx,sy,cw,ch,r.x,r.y,cw,ch);
    return;
   }
   connector();
   g.drawImage(image,sx,sy+cut,cw,ch-cut,r.x,r.y+cut,cw,ch-cut);
   g.save();g.translate(px+dx,py+dy);g.rotate(rot);g.translate(-px,-py);
   if(hair)g.globalAlpha*=1-Math.min(1,p*2.5);
   g.drawImage(image,sx,sy,cw,cut,r.x,r.y,cw,cut);g.restore();
  }
  body(atlas.image);
  if(atlas.reactionRig)behind.push('articulated-reaction');
  if(atlas.role==='entity-heavy'&&blood&&parts?.['blood-streaks']){
   // Blade-only registered stain, sampled from the existing blood texture.
   const [bx,by,bw,bh]=HEAVY_BLADE[frame%8],part=parts['blood-streaks'];
   g.save();g.globalCompositeOperation='source-atop';g.globalAlpha=.77;const stain=bloodDecalImage(part);g.drawImage(stain,part.width*.25,part.height*.45,part.width*.14,part.height*.15,r.x+bx,r.y+by,bw,bh);g.restore();behind.push('axe-blood');
  }
  if(atlas.role==='entity-chorus')behind.push(...animateChorusFaces(g,frame,r.x,r.y,Math.floor(chorusTime/50)*50));
  if((mask&4)&&atlas.undead){
   g.save();g.globalAlpha=moduleProgress(4,mask,p);body(atlas.undead);g.restore();behind.push('undead-skin');
  }
  if(lift)behind.push('long-neck');if(bent)behind.push('tilted-head');if(droop)behind.push('drooping-neck');
  g.save();g.translate(px+dx,py+dy);g.rotate(rot);g.translate(-px,-py);
  if(hair){
   const part=parts[headAsset],w=a.head.w*(mask&16384?1.03:1.42),h=mask&16384?cut-a.top+4:Math.max(w*part.height/part.width,a.h*(mask&4096?.49:.31));
   g.save();g.globalAlpha=Math.min(1,p*2.5);g.drawImage(part.image,px-w/2,r.y+a.top-2+(mask&16384?3:0),w,h);g.restore();
   behind.push(mask&4096?'waist-hair-front':mask&16384?'back-head':'veiled-eyes');
  }
  if((mask&32768)&&parts?.['opened-crown']&&p>.40){
   const part=parts['opened-crown'],img=part.variants?.[atlas.role]??part.image,open=Math.max(0,Math.min(1,(p-.40)/.45));
   const srcX=img.width*.08,srcY=img.height*.02,srcW=img.width*.84,srcH=img.height*.78;
   const w=a.head.w*(.70+.16*open),h=w*(srcH/srcW)*(.78+.12*open);
   const x=px-w/2,y=r.y+a.top-h*.18;
   g.save();g.beginPath();g.ellipse(px,r.y+a.top+a.h*.045,w*.48,h*.52,0,0,Math.PI*2);g.clip();
   g.globalAlpha=Math.min(1,.20+open*1.15);
   g.drawImage(img,srcX,srcY,srcW,srcH,x,y,w,h);g.restore();
   if(p>.72&&parts?.['blood-streaks']){
    const drip=parts['blood-streaks'],flow=Math.min(1,(p-.72)/.28),len=a.face.h*(.16+.36*flow);
    g.save();g.globalAlpha=.55+.35*flow;g.drawImage(bloodDecalImage(drip),drip.width*.28,drip.height*.34,drip.width*.16,drip.height*.52,px-a.head.w*.07,r.y+a.face.y-2,a.head.w*.14,len);g.restore();
   }
   behind.push('opened-crown');
  }
  const front=drawMutationLayer(g,atlas,frame,r,mask,p,parts,'front',0,pose);front.push(...drawCatalogLayer(g,atlas,frame,r,tags,p,parts,'front','head',null,pose));if(peekScare){drawPeekScare(g,atlas,frame,r,parts);front.push('peek-scare');}g.restore();
  if(tags?.length){silhouette??=document.createElement('canvas');if(silhouette.width!==W||silhouette.height!==H){silhouette.width=W;silhouette.height=H;}const sg=silhouette.getContext('2d');sg.clearRect(0,0,W,H);sg.drawImage(scratch,0,0);}
  front.push(...drawCatalogLayer(g,atlas,frame,r,tags,p,parts,'front','body',silhouette,pose));
  if((mask&4194304)&&p>0&&parts?.['chest-rib-breakout']){
   const part=parts['chest-rib-breakout'],growth=.42+.58*Math.sqrt(p),w=a.head.w*1.23*growth,h=Math.max(a.face.h*1.35,w*part.height/part.width),x=r.x+a.head.x-w/2,y=r.y+a.face.y+a.face.h*.46-h/2;
   g.save();g.globalAlpha=Math.min(1,p*2.5);g.drawImage(claspFrame(part,pose),x,y,w,h);g.restore();behind.push('face-clasp');
  }
  if(mask&512){
   // Warp original face pixels only, preserving the real hair and surrounding silhouette.
   const f=a.face,x=Math.round(r.x+f.x-f.w/2),y=Math.round(r.y+f.y),w=Math.max(2,Math.round(f.w)),h=Math.max(2,Math.round(f.h));
   const im=g.getImageData(x,y,w,h),original=new Uint8ClampedArray(im.data);
   for(let yy=0;yy<h;yy++)for(let xx=0;xx<w;xx++){
    const u=(xx+.5)/w*2-1,v=(yy+.5)/h*2-1,rad=Math.hypot(u,v);
    if(rad>=1)continue;
    const ang=Math.atan2(v,u)+p*(5.2+.5*wave)*(1-rad)**1.6;
    const X=Math.max(0,Math.min(w-1,Math.round((Math.cos(ang)*rad+1)*w/2-.5))),Y=Math.max(0,Math.min(h-1,Math.round((Math.sin(ang)*rad+1)*h/2-.5)));
    for(let k=0;k<3;k++)im.data[(yy*w+xx)*4+k]=original[(Y*w+X)*4+k];
   }
   g.putImageData(im,x,y);behind.push('face-twist');
  }
  if((mask&131072)&&parts?.['blood-streaks']){
   const part=parts['blood-streaks'];g.save();g.globalCompositeOperation='source-atop';g.globalAlpha=.86*p;
   g.drawImage(part.image,r.x+a.head.x-a.head.w*.65,r.y+a.top+a.h*.20,a.head.w*1.5,a.h*.32);g.restore();behind.push('blood-stain');
  }
  if((mask&2097152)&&parts?.['blood-streaks']&&p>0){
   drawMouthFlow(g,bloodDecalImage(parts['blood-streaks']),a,r,flowAge,p,pose);behind.push('blood-mouth');
  }
  if(mask){const pixels=g.getImageData(0,0,W,H);reconstructContour(pixels.data,W,H,{solid:!/^entity-(apparition|plague|shadow|shadow-bare|tongue)$/.test(atlas.role)});polishSpriteEdge(pixels.data,W,H,false);g.putImageData(pixels,0,0);}
  // Perform the actual alpha cut AFTER contour recovery; the environment
  // remains visible through the opening, including during later sprite grading.
  const ribAsset=chestArtwork==='director'?'chest-rib-director':chestArtwork==='ribs'?'chest-rib-breakout':null;
  const ribApplied=!!ribAsset&&!!(mask&1048576)&&drawRibBreakout(g,atlas,frame,r,p,parts?.[ribAsset]);
  const useAuthored=chestArtwork==='authored'&&!!(mask&1048576)&&!!parts?.['chest-cavity-authored'];
  const authoredApplied=useAuthored&&drawAuthoredChest(g,atlas,frame,r,p,parts['chest-cavity-authored']);
  behind.push(...drawCavityMaterial(g,atlas,frame,r,(ribApplied||authoredApplied)?mask&~1048576:mask,p,pose));if(ribApplied){behind.push('chest-cavity',ribAsset);if(ribAsset==='chest-rib-director'&&drawChestFlow(g,a,r,p,flowAge,pose,parts?.['blood-streaks']))behind.push('chest-flow');}else if(authoredApplied)behind.push('chest-cavity','chest-cavity-authored');
  if(d<1){
   g.save();g.globalCompositeOperation='source-atop';
   if(visibility?.enhanced){
    const gradient=g.createLinearGradient(0,r.y,0,r.y+r.h);
    for(const y of [0,.22,.45,.70,1])gradient.addColorStop(y,'rgba(12,18,19,'+((1-localDetail(d,y,!!visibility?.legsFirst))*.97)+')');
    g.fillStyle=gradient;
   }else g.fillStyle='rgba(26,33,33,'+(1-d)*.97+')';
   g.fillRect(0,0,W,H);g.restore();
  }
  const image=document.createElement('canvas');image.width=W;image.height=H;
  const dest=image.getContext('2d');dest.filter=characterGrade({dim,rear});dest.drawImage(scratch,0,0);
  if(overhead>0){
   // Diffuse fixture highlight on the registered head/shoulders.
   // Source-atop preserves the original outline and alpha hit shape.
   const anchor=atlas.anchors[frame],top=r.y+Math.max(0,anchor.top-10),bottom=Math.min(H,r.y+anchor.top+anchor.h*1.08);
   const glow=dest.createLinearGradient(0,top,0,Math.max(top+2,bottom));
   glow.addColorStop(0,'rgba(255,227,184,'+(overhead*.75)+')');
   glow.addColorStop(.46,'rgba(248,207,151,'+overhead+')');
   glow.addColorStop(1,'rgba(225,175,116,0)');
   dest.save();dest.filter='none';dest.globalCompositeOperation='source-atop';dest.fillStyle=glow;
   dest.fillRect(r.x,top,r.w,Math.max(2,bottom-top));dest.restore();
  }
  entry={image,modules:[...behind,...front]};cache.set(key,entry);
  if(cache.size>limit)cache.delete(cache.keys().next().value);
 }
 ctx.save();ctx.globalAlpha*=alpha;ctx.filter=visibility?.light!=null?'brightness('+visibility.light+') saturate('+(visibility.saturation??1)+')':'none';ctx.imageSmoothingEnabled=true;ctx.imageSmoothingQuality='high';
 // Authored reaction frames already have intentional limb articulation. Keep
 // their source anatomy intact; use pixel shear only for non-authored rigs.
 const authoredReaction=(atlas.nativeAlpha||atlas.poseSource==='authored')&&(/-(impact|scratch)$/.test(atlas.role));
 if(authoredReaction||!drawContactDeform(ctx,entry.image,rect,atlas,frame,contact))ctx.drawImage(entry.image,rect.x-rect.w,rect.y-rect.h*.5,rect.w*3,rect.h*2);ctx.restore();
 if(onComposite)onComposite(entry.image);
 return entry.modules;
}
