import {repairSpriteMatte} from './sprite-matte.mjs';
import {activeModules} from '../core/mutation-matrix.mjs';
import {MUTATION_BY_ID} from '../core/mutation-catalog.mjs';
import {drawProceduralCatalog} from './catalog-procedural.mjs';
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
export function recolorAttachment(data,palette){
 // Preserve line art and luminance texture; tint the existing cuff and pale skin separately.
 for(let i=0;i<data.length;i+=4){
  if(!data[i+3])continue;
  const l=.2126*data[i]+.7152*data[i+1]+.0722*data[i+2];
  const skin=clamp((l-60)/65,0,1),ink=clamp((l-18)/35,0,1);
  const target=palette.cuff.map((v,k)=>v*(1-skin)+palette.skin[k]*skin);
  const reference=45*(1-skin)+155*skin;
  for(let k=0;k<3;k++)data[i+k]=Math.round(clamp(l+(target[k]-reference)*ink*.8,0,255));
 }
 return data;
}
// Curated fallback palettes from existing role costumes; per-frame pose anchors below.
export const ROLE_PALETTES=Object.freeze({
 doctor:{cuff:[157,151,140],skin:[145,134,122]},
 nurse:{cuff:[63,99,93],skin:[147,128,117]},
 janitor:{cuff:[83,88,78],skin:[138,121,106]},
 patient:{cuff:[142,143,132],skin:[151,131,119]},
 visitor:{cuff:[78,65,57],skin:[142,123,113]},
 orderly:{cuff:[70,87,102],skin:[143,126,114]},security:{cuff:[54,60,63],skin:[145,127,116]},administrator:{cuff:[111,111,103],skin:[150,133,121]},relative:{cuff:[127,104,68],skin:[147,125,114]},technician:{cuff:[82,91,67],skin:[143,124,110]},grandmother:{cuff:[109,101,112],skin:[151,131,119]},courier:{cuff:[111,66,65],skin:[146,127,115]},commuter:{cuff:[64,75,92],skin:[149,130,116]},retiree:{cuff:[106,83,68],skin:[151,132,120]},student:{cuff:[138,114,64],skin:[145,125,111]},teacher:{cuff:[109,117,83],skin:[149,131,117]},businessman:{cuff:[60,62,66],skin:[147,129,116]},mechanic:{cuff:[58,76,94],skin:[143,124,110]},
 "young-woman":{cuff:[100,73,89],skin:[149,131,117]},"young-man":{cuff:[70,96,69],skin:[146,128,114]}
});
export function moduleProgress(bit,mask,progress){
 const t=bit===2&&mask===3?(progress-.40)/.60:bit===16&&(mask&4)?(progress-.28)/.72:progress;
 return clamp(t,0,1);
}
export function atlasAnchors(imageData,width,height,meta){
 const d=imageData;
 return Array.from({length:meta.frames},(_,i)=>{
  const ox=(i%meta.columns)*meta.cellWidth,oy=Math.floor(i/meta.columns)*meta.cellHeight;
  let minY=meta.cellHeight,maxY=0,minX=meta.cellWidth,maxX=0;
  for(let y=0;y<meta.cellHeight;y++)for(let x=0;x<meta.cellWidth;x++)if(d[((oy+y)*width+ox+x)*4+3]>128){minY=Math.min(minY,y);maxY=Math.max(maxY,y);minX=Math.min(minX,x);maxX=Math.max(maxX,x);}
  const h=Math.max(1,maxY-minY+1);
  function rowBounds(f){let l=meta.cellWidth,r=0;const cy=minY+Math.round(h*f);
   for(let y=Math.max(0,cy-2);y<=Math.min(meta.cellHeight-1,cy+2);y++)for(let x=0;x<meta.cellWidth;x++)if(d[((oy+y)*width+ox+x)*4+3]>128){l=Math.min(l,x);r=Math.max(r,x);}
   return l<=r?[l,r]:[minX,maxX];
  }
  const [hl,hr]=rowBounds(.09),[sl,sr]=rowBounds(.22),[al,ar]=rowBounds(.52),[kl,kr]=rowBounds(.74),[fl,fr]=rowBounds(.96),[tl,tr]=rowBounds(.32);
  // Estimate the actual exposed face from the original colored sprite. Hair and dark ink are excluded.
  const xs=[],ys=[];
  for(let y=minY+Math.round(h*.035);y<minY+h*.164;y++)for(let x=hl;x<=hr;x++){
   const j=((oy+y)*width+ox+x)*4,R=d[j],G=d[j+1],B=d[j+2];
   if(d[j+3]>180&&R>G+8&&G>B+4&&R>95){xs.push(x);ys.push(y);}
  }
  xs.sort((a,b)=>a-b);ys.sort((a,b)=>a-b);
  const q=(a,t)=>a[Math.floor((a.length-1)*t)];
  const face=xs.length>20?{x:(q(xs,.05)+q(xs,.95))/2,y:q(ys,.03),w:Math.max(8,q(xs,.95)-q(xs,.05)+1),h:Math.max(10,q(ys,.97)-q(ys,.03)+1)}:{x:(hl+hr)/2,y:minY+h*.057,w:(hr-hl+1)*.75,h:h*.105};
  const eyeY=face.y+face.h*.34,mouthY=face.y+face.h*.72,eyeSpan=face.w*.28;
  const darkEye=(cx)=>{
   let best=null,score=999;
   for(let y=Math.round(eyeY-face.h*.16);y<=Math.round(eyeY+face.h*.16);y++)for(let x=Math.round(cx-eyeSpan);x<=Math.round(cx+eyeSpan);x++){
    if(x<0||y<0||x>=meta.cellWidth||y>=meta.cellHeight)continue;
    const j=((oy+y)*width+ox+x)*4;if(d[j+3]<160)continue;
    const L=(d[j]+d[j+1]+d[j+2])/3;if(L>92||L>=score)continue;
    score=L;best={x,y};
   }
   return best??{x:cx,y:eyeY};
  };
  const eyeL=darkEye(face.x-face.w*.22),eyeR=darkEye(face.x+face.w*.22);
  const mouth={x:face.x,y:mouthY,w:face.w*.62,h:face.h*.28};
  const chin={x:face.x,y:face.y+face.h*1.02};
  const sternum={x:(tl+tr)/2,y:minY+h*.30};
  const handY=minY+h*.52,footY=minY+h*.965;
  return {top:minY,h,neckCut:Math.round(minY+h*.178),face,eyeL,eyeR,mouth,chin,sternum,head:{x:(hl+hr)/2,y:minY+h*.035,w:Math.max(8,hr-hl+1)},shoulder:{x:sr-(sr-sl)*.18,y:minY+h*.21},handL:{x:al+(ar-al)*.08,y:handY},handR:{x:ar-(ar-al)*.08,y:handY},footL:{x:fl+(fr-fl)*.28,y:footY},footR:{x:fr-(fr-fl)*.28,y:footY},knee:{x:(kl+kr)/2,y:minY+h*.74},hip:{x:(tl+tr)/2,y:minY+h*.50},torso:{x:(tl+tr)/2,y:minY+h*.30,w:Math.max(10,tr-tl+1)}};
 });
}
export function opaqueBounds(data,width,height){
 let minX=width,minY=height,maxX=-1,maxY=-1;
 for(let y=0;y<height;y++)for(let x=0;x<width;x++)if(data[(y*width+x)*4+3]>24){if(x<minX)minX=x;if(y<minY)minY=y;if(x>maxX)maxX=x;if(y>maxY)maxY=y;}
 return maxX<0?{x:0,y:0,w:width,h:height}:{x:minX,y:minY,w:maxX-minX+1,h:maxY-minY+1};
}
export const HEAD_CATALOG_SOCKETS=Object.freeze(new Set(['face','eyes','mouth','crown','brow','cheek','tongue']));
const CLIP_CATALOG=new Set(['inverted-clavicle','collar-spines','crooked-spine-nape','noppera-faceless','porcelain-crack-mask','stitch-mask','ofuda-flesh-seal','extra-eyes-brow','pin-cluster-eyes','weeping-ink-tears','slit-mouth-ear','jiangshi-fangs','cheek-parasite-mouth','shaman-blindfold','black-sclera','cracked-lips','forehead-eye','one-white-eye','wet-hair-mask','blood-drip-eyes','hanging-jaw','wide-stare','hollow-stare','unhinged-grin','blood-run-mouth','gaping-mouth']);
const PLACE=Object.freeze({
 'split-jaw':{align:'mouth',w:1.08,h:.70},
 'extra-eyes-brow':{align:'brow',w:1.18,h:.42},
 'stitch-mask':{align:'face',w:1.04,h:.96,crop:{x:.10,y:.02,w:.80,h:.96}},
 'collar-spines':{align:'neck',w:1.28,h:.22,crop:{x:0,y:.16,w:1,h:.84}},
 'inverted-clavicle':{align:'neck',w:1.42,h:.30,crop:{x:.02,y:.18,w:.96,h:.80}},
 'slit-mouth-ear':{align:'mouth',w:1.16,h:.50,crop:{x:.04,y:.22,w:.92,h:.74}},
 'wet-hair-mask':{align:'face',w:1.16,h:1.18},
 'ofuda-flesh-seal':{align:'brow',w:.42,h:.48,crop:{x:.30,y:.10,w:.40,h:.82}},
 'noppera-faceless':{align:'face',w:1.02,h:.98},
 'dislocated-long-neck':{align:'long-neck',w:.70,h:.28},
 'extended-preta-tongue':{align:'tongue',w:.59,h:1.24,crop:{x:.33,y:.32,w:.34,h:.64}},
 'jiangshi-fangs':{align:'mouth',w:.92,h:.32,crop:{x:.16,y:.34,w:.68,h:.48}},
 'shaman-blindfold':{align:'eyes',w:1.16,h:.38,crop:{x:.04,y:.06,w:.92,h:.40}},
 'cheek-parasite-mouth':{align:'cheek',w:.58,h:.22,crop:{x:.38,y:.28,w:.60,h:.48}},
 'weeping-ink-tears':{align:'eyes',w:1.12,h:.42},
 'crooked-spine-nape':{align:'neck',w:.77,h:.20},
 'porcelain-crack-mask':{align:'face',w:1.04,h:.96,crop:{x:.10,y:.02,w:.80,h:.96}},
 'pin-cluster-eyes':{align:'eyes',w:1.12,h:.28},
 'black-sclera':{align:'eyes',w:1.10,h:.28},
 'cracked-lips':{align:'mouth',w:.82,h:.22},
 'forehead-eye':{align:'brow',w:.40,h:.28},
 'one-white-eye':{align:'eyeR',w:.38,h:.22},
 'mouth-tendrils':{align:'mouth',w:1.15,h:.55},
 'blood-drip-eyes':{align:'eyes',w:1.04,h:.42},
 'hanging-jaw':{align:'mouth',w:1.00,h:.68},
 'drool-strand':{align:'tongue',w:.18,h:.22},
 'ear-bleed':{align:'face',w:.22,h:.28},
 'saliva-thread':{align:'tongue',w:.16,h:.24},
 'face-tendrils':{align:'face',w:1.42,h:1.22},
 'wide-stare':{align:'eyes',w:1.12,h:.34},
 'hollow-stare':{align:'eyes',w:1.10,h:.32},
 'unhinged-grin':{align:'mouth',w:1.08,h:.36},
 'blood-run-mouth':{align:'mouth',w:.72,h:.42},
 'gaping-mouth':{align:'mouth',w:1.02,h:.50,crop:{x:.18,y:.10,w:.64,h:.80}},
 'mouth-stretch':{align:'mouth',w:.92,h:.42,crop:{x:.16,y:.08,w:.68,h:.84}}
});
export function catalogDefaultCrop(id){return PLACE[id]?.crop??null;}
function fitAspect(srcW,srcH,maxW,maxH){
 const aspect=srcW/Math.max(1,srcH);
 let w=maxW,h=w/aspect;
 if(h>maxH){h=maxH;w=h*aspect;}
 return {w,h};
}
function catalogLayerName(layer){return layer==='replacement'?'front':layer;}
let CATALOG_PLACEMENT={};
let CATALOG_PLACEMENT_EPOCH=0;
export function setCatalogPlacement(map){CATALOG_PLACEMENT=map&&typeof map==='object'?map:{};CATALOG_PLACEMENT_EPOCH++;}
export function catalogPlacementMap(){return CATALOG_PLACEMENT;}
export function catalogPlacementEpoch(){return CATALOG_PLACEMENT_EPOCH;}
export function catalogAnatomyGroup(socket){
 if(['crown','head','face','brow','eyes','mouth','cheek','tongue'].includes(socket))return 'head';
 if(['neck','long-neck'].includes(socket))return 'neck';
 if(['chest','torso','shoulder','coat'].includes(socket))return 'torso';
 if(['arm','hand','hand-tall'].includes(socket))return 'arms';
 if(['knee','leg','foot','hem'].includes(socket))return 'legs';
 return 'torso';
}
function catalogOverride(id,socket){
 const groups=CATALOG_PLACEMENT.groups??{};
 const table=CATALOG_PLACEMENT.mutations??CATALOG_PLACEMENT;
 const group=groups[catalogAnatomyGroup(socket)]??{};
 const item=table&&typeof table[id]==='object'&&table[id]&&!Array.isArray(table[id])?table[id]:{};
 return {
  x:(group.x??0)+(item.x??0),
  y:(group.y??0)+(item.y??0),
  scale:(Number.isFinite(group.scale)?group.scale:1)*(Number.isFinite(item.scale)?item.scale:1),
  rot:(group.rot??0)+(item.rot??0),
  clip:item.clip??group.clip,
  crop:item.crop??group.crop,
  split:item.split??group.split,
  layer:item.layer??group.layer,
  socket:item.socket??group.socket,
  opacity:item.opacity??group.opacity??1
 };
}
export function catalogPlacement(atlas,frame,rect,id,part,progress=1){
 const a=atlas.anchors?.[frame],m=MUTATION_BY_ID[id];if(!a||!m||!part||m.kind==='neck-rig'||m.kind==='pixel')return null;
 const scaleX=rect.w/atlas.cellWidth,scaleY=rect.h/atlas.cellHeight,body=a.h*scaleY;
 const t=Math.max(0,Math.min(1,progress??1));if(t<=0)return null;
 const grow=.28+.72*Math.min(1,t*1.4);
 const over=catalogOverride(id,m.socket);
 const raw=part.content??{x:0,y:0,w:part.width??part.image?.width??1,h:part.height??part.image?.height??1};
 const base=PLACE[id]??{align:m.socket,w:.62,h:.25};
 const spec=over.socket?{...base,align:over.socket}:base;
 const crop=over.crop??spec.crop;
 const content=crop?{x:raw.x+raw.w*clamp(crop.x??0,0,.98),y:raw.y+raw.h*clamp(crop.y??0,0,.98),w:raw.w*clamp(crop.w??1,.02,1-clamp(crop.x??0,0,.98)),h:raw.h*clamp(crop.h??1,.02,1-clamp(crop.y??0,0,.98))}:raw;
 const faceW=a.face.w*scaleX,faceH=a.face.h*scaleY,torsoW=(a.torso?.w??a.head.w*1.7)*scaleX;
 // Hair-heavy portrait atlases have a head bound 2-3x wider than exposed skin.
 // Neck and collar parts must follow anatomy, not a schoolgirl's hair width.
 const neckW=Math.min(a.head.w,a.face.w*1.7)*scaleX;
 const maxW=(['face','brow','eyes','eyeR','mouth','cheek','tongue'].includes(spec.align)?faceW:spec.align==='chest'?torsoW:['neck','long-neck'].includes(spec.align)?neckW:a.head.w*scaleX)*spec.w*grow;
 const maxH=(spec.align==='face'?faceH:['mouth','eyes','eyeR','brow','cheek','tongue'].includes(spec.align)?faceH:body)*spec.h*grow;
 const {w,h}=fitAspect(content.w,content.h,maxW,maxH);
 const faceX=rect.x+a.face.x*scaleX,eyeY=rect.y+((a.eyeL?.y??a.face.y+a.face.h*.34)+(a.eyeR?.y??a.face.y+a.face.h*.34))*scaleY/2;
 const mouth=a.mouth??{x:a.face.x,y:a.face.y+a.face.h*.72,w:a.face.w*.62,h:a.face.h*.28};
 let x=faceX-w/2,y=rect.y+a.face.y*scaleY;
 if(spec.align==='face'){x=faceX-w/2;y=rect.y+a.face.y*scaleY-h*.04;}
 else if(spec.align==='brow'){x=faceX-w/2;y=rect.y+(a.face.y+a.face.h*.08)*scaleY-h*.35;}
 else if(spec.align==='eyes'){x=faceX-w/2;y=eyeY-h*.45;}
 else if(spec.align==='eyeR'){x=rect.x+(a.eyeR?.x??a.face.x+a.face.w*.22)*scaleX-w/2;y=rect.y+(a.eyeR?.y??eyeY)*scaleY-h*.5;}
 else if(spec.align==='cheek'){x=faceX+faceW*.16;y=rect.y+(a.face.y+a.face.h*.46)*scaleY-h*.4;}
 else if(spec.align==='mouth'){x=rect.x+mouth.x*scaleX-w/2;y=rect.y+mouth.y*scaleY-h*.50;}
 else if(spec.align==='tongue'){x=rect.x+mouth.x*scaleX-w/2;y=rect.y+mouth.y*scaleY;}
 else if(spec.align==='neck'){x=rect.x+a.head.x*scaleX-w/2+(spec.offsetX??0)*faceW;y=rect.y+a.neckCut*scaleY-h*.22+(spec.offsetY??0)*body;}
 else if(spec.align==='chest'){x=rect.x+(a.sternum?.x??a.torso.x)*scaleX-w/2;y=rect.y+(a.sternum?.y??a.torso.y)*scaleY-h*.15;}
 const scale=Number.isFinite(over.scale)?over.scale:1;
 const dw=w*scale,dh=h*scale;
 let dx=x+(w-dw)/2+(over.x??0)*body,dy=y+(h-dh)/2+(over.y??0)*body;
 if(m.anim==='droop')dy+=faceH*.08*t;
 if(m.anim==='grow'){/* height grows in draw */}
 if(m.anim==='drip')dy+=faceH*.08*t;
 return {sx:content.x,sy:content.y,sw:content.w,sh:content.h,dx,dy,dw,dh:m.anim==='grow'?dh*(.45+.55*t):dh,rot:over.rot??0,clip:over.clip??spec.clip??CLIP_CATALOG.has(id),layer:catalogLayerName(over.layer??spec.layer??m.layer),socket:over.socket??m.socket,opacity:over.opacity??1,anim:m.anim??null,split:!!(over.split??m.split)};
}
export async function loadMutationArt(root='/art/mutations/'){
 try{const placed=await fetch(root+'placement.json');if(placed.ok)setCatalogPlacement(await placed.json());}catch{}
 const manifest=await fetch(root+'manifest.json').then(r=>{if(!r.ok)throw Error('Missing mutation manifest');return r.json();});
 const out={};
 await Promise.all(Object.entries(manifest.parts).map(async ([id,m])=>{
  const source=await new Promise((resolve,reject)=>{const im=new Image();im.onload=()=>resolve(im);im.onerror=()=>reject(Error('Missing mutation '+id));im.src=root+m.file;});
  if(source.naturalWidth!==m.width||source.naturalHeight!==m.height)throw Error('Mutation dimensions differ');
  const image=document.createElement('canvas');image.width=m.width;image.height=m.height;const cleaned=image.getContext('2d');cleaned.drawImage(source,0,0);const matte=cleaned.getImageData(0,0,m.width,m.height);if(!m.nativeAlpha)repairSpriteMatte(matte.data,m.width,m.height,{solid:false});
  cleaned.putImageData(matte,0,0);
  const content=opaqueBounds(matte.data,m.width,m.height);
  const variants={};
  if(id==='extra-arm'||id==='open-mouth-depth'||id==='opened-crown')for(const [role,palette] of Object.entries(ROLE_PALETTES)){
   const c=document.createElement('canvas');c.width=m.width;c.height=m.height;const g=c.getContext('2d');g.drawImage(image,0,0);
   const pixels=g.getImageData(0,0,m.width,m.height);if(id==='extra-arm')recolorAttachment(pixels.data,palette);
   else {
    // Tint only the pale surrounding tissue; preserve teeth, dark interior and tongue.
    for(let i=0;i<pixels.data.length;i+=4){const d=pixels.data,L=(d[i]+d[i+1]+d[i+2])/3,neutral=clamp(1-Math.abs(d[i]-d[i+1])/65,0,1),k=clamp((L-85)/100,0,1)*neutral*.72;
     for(let c=0;c<3;c++)d[i+c]=Math.round(clamp(d[i+c]*(1-k)+palette.skin[c]*(L/166)*k,0,255));}
   }g.putImageData(pixels,0,0);variants[role]=c;
  }
  out[id]={...m,image,variants,content};
 }));
 return out;
}
export function neckLift(atlas,frame,mask,progress,parts,tags=[]){
 if(!parts?.['long-neck'])return 0;
 const catalog=tags?.includes('dislocated-long-neck'),nape=tags?.includes('crooked-spine-nape');
 if(!(mask&8)&&!catalog&&!nape)return 0;
 const t=catalog&&!(mask&8)?Math.max(0,Math.min(1,progress??1)):moduleProgress(8,mask,progress);
 const anchor=atlas.anchors[frame],height=anchor.h;
 const lift=Math.round(height*(.04+.18*t));
 // Catalog long neck keeps the full original face within its authored frame.
 // The connector still elongates visibly; no head gets cut off above the canvas.
 return nape?Math.min(Math.round(height*.034),Math.max(0,Math.round(anchor.top-3))):(catalog||mask&8)?Math.min(lift,Math.max(0,Math.round(anchor.top-3))):lift;
}
export function drawMutationLayer(ctx,atlas,frame,rect,mask,progress,parts,layer,lift=0,pose=0,contactPose=null){
 const a=atlas.anchors?.[frame];if(!a||!mask||!parts)return [];
 const scaleX=rect.w/atlas.cellWidth,scaleY=rect.h/atlas.cellHeight,body=a.h*scaleY,applied=[];
 for(const m of activeModules(mask,progress)){
  const part=parts[m.asset];if(m.layer!==layer||!part)continue;
  const t=moduleProgress(m.bit,mask,progress);if(t<=0)continue;
  const grow=.24+.76*Math.min(1,t*1.5);
  if(m.socket==='shoulder-right'){
   const h=body*.34*grow,w=h*part.width/part.height;
   const x=rect.x+a.shoulder.x*scaleX,y=rect.y+a.shoulder.y*scaleY;
   const role=atlas.role.split('-')[0],image=part.variants?.[role]??part.image;
   // Bury the cuff under the existing shoulder and angle it down, as an intentional third limb.
   ctx.save();ctx.translate(x,y);const reach=contactPose===null?0:[0,.4,.85,.55,1,.35,.25,.9][contactPose%8];
   ctx.rotate(.28+.10*reach+Math.sin(pose*Math.PI/4)*.07);
   ctx.globalAlpha*=Math.min(1,t*4);ctx.drawImage(image,-w*.11,-h*.065,w*(1+reach*.085),h*(.88+reach*.10));ctx.restore();
  }else{
   if([2,4096,16384,32768,4194304].includes(m.bit))continue; // Full head replacement is handled by the assembled head pass.
   const f=a.face,eye=m.bit===16||m.bit===128;
   if(m.bit===65536){const w=f.w*scaleX*.94,h=f.h*scaleY*(.34+.46*t+.07*Math.sin(pose*Math.PI/4)*t);ctx.save();ctx.globalAlpha*=Math.min(1,t*2);ctx.drawImage(part.image,rect.x+f.x*scaleX-w/2,rect.y+(f.y+f.h*.31)*scaleY,w,h);ctx.restore();applied.push(m.id);continue;}
   const tentacle=m.bit===1024,mouth=m.bit===2048;
   const w=f.w*scaleX*(tentacle?1.55:mouth?.84:eye?1.01:1.04),h=tentacle?body*.28*(.55+.45*t):mouth?f.h*scaleY*(.12+1.62*t):Math.min(w*part.height/part.width,f.h*scaleY*(eye?.46:.43));
   const y=rect.y+(f.y+f.h*(eye?.20:tentacle?.43:mouth?.48:.66)-lift)*scaleY;
   ctx.save();ctx.globalAlpha*=Math.min(1,t*2.5);
   // Feature artwork has no independent skull or hair outline; align within exposed face.
   if(tentacle){
    const slices=16;
    for(let i=0;i<slices;i++){const u=i/slices,sy=part.height*u;const sway=Math.sin(pose*Math.PI/4+u*3)*w*.09*u*t;ctx.drawImage(part.image,0,sy,part.width,part.height/slices,rect.x+f.x*scaleX-w*.5+sway,y+h*u,w,h/slices+.5);}
   }else{
    const image=mouth?(part.variants?.[atlas.role]??part.image):part.image;
    if(mouth&&(mask&4))ctx.filter='brightness(.84) saturate(.60)';
    ctx.drawImage(image,rect.x+f.x*scaleX-w*.5,y,w,h);
   }ctx.restore();
  }
  applied.push(m.id);
 }
 return applied;
}
let clipLayer;
function drawFaceTendrilBurst(ctx,atlas,frame,rect,pose,t){
 const a=atlas.anchors?.[frame];if(!a)return;
 const scaleX=rect.w/atlas.cellWidth,scaleY=rect.h/atlas.cellHeight;
 const origins=[
  [a.face.x,a.face.y+a.face.h*.12],
  [a.eyeL?.x??a.face.x-a.face.w*.22,a.eyeL?.y??a.face.y+a.face.h*.34],
  [a.eyeR?.x??a.face.x+a.face.w*.22,a.eyeR?.y??a.face.y+a.face.h*.34],
  [a.face.x-a.face.w*.28,a.face.y+a.face.h*.58],
  [a.face.x+a.face.w*.28,a.face.y+a.face.h*.58],
  [a.mouth?.x??a.face.x,a.mouth?.y??a.face.y+a.face.h*.72],
  [a.chin?.x??a.face.x,a.chin?.y??a.face.y+a.face.h*.92]
 ];
 ctx.save();ctx.lineCap='round';ctx.lineJoin='round';
 origins.forEach((origin,n)=>{
  const x=rect.x+origin[0]*scaleX,y=rect.y+origin[1]*scaleY,reach=a.face.h*scaleY*(.42+.55*t);
  for(let k=0;k<3;k++){
   const phase=pose*Math.PI/4+n*.7+k*1.3,side=(k-1)*.55+Math.sin(phase)*.35;
   ctx.strokeStyle='rgba(48,28,24,'+(0.55+0.35*t)+')';
   ctx.lineWidth=Math.max(1.2,a.face.w*scaleX*(.055-.012*k));
   ctx.beginPath();ctx.moveTo(x,y);
   ctx.quadraticCurveTo(x+side*reach*.45+Math.sin(phase)*reach*.18,y+reach*(.38+k*.08),x+side*reach*.9+Math.cos(phase*1.4)*reach*.22,y+reach*(.78+k*.06));
   ctx.stroke();
   ctx.strokeStyle='rgba(92,46,40,'+(0.35+0.3*t)+')';
   ctx.lineWidth=Math.max(.8,a.face.w*scaleX*.022);
   ctx.stroke();
  }
 });
 ctx.restore();
}
export function drawCatalogLayer(ctx,atlas,frame,rect,tags,progress,parts,layer,group=null,silhouette=null,pose=0){
 if(!tags?.length)return [];
 const t=Math.max(0,Math.min(1,progress??1));if(t<=0)return [];
 const applied=[],a=atlas.anchors?.[frame];
 for(const id of tags){
  const meta=MUTATION_BY_ID[id];if(!meta||meta.kind==='neck-rig')continue;
  if(id==='crooked-spine-nape'){if(layer==='front'&&group==='body')applied.push(id);continue;} // Rear-only skin plate; front view is performed by the neck rig.
  if(meta.kind==='procedural'){
   const body=id==='chest-eye'||id==='mannequin-joints';
   if(layer!=='front'||(body?group!=='body':group!=='head'))continue;
   if(drawProceduralCatalog(ctx,atlas,frame,rect,id,t,pose))applied.push(id);
   continue;
  }
  if(meta.kind==='pixel'){
   if(layer!=='front'||group==='body'||!a)continue;
   const scaleX=rect.w/atlas.cellWidth,scaleY=rect.h/atlas.cellHeight,fx=rect.x+a.face.x*scaleX,fy=rect.y+a.face.y*scaleY,fw=a.face.w*scaleX,fh=a.face.h*scaleY;
   ctx.save();ctx.globalAlpha*=Math.min(1,t*2.2);
   if(id==='hollow-cheeks'||id==='sunken-sockets'||id==='bloodshot-eyes'||id==='temple-veins'||id==='cataract-eyes'||id==='torn-smile'||id==='asymmetric-stare'||id==='cheek-scar'||id==='hollow-nose'||id==='cracked-teeth'||id==='lid-bruise'||id==='brow-split'||id==='chin-scar'||id==='nostril-flare'||id==='under-eye-vein'||id==='lip-split'||id==='forehead-bruise'||id==='eye-twitch'){
    const x=Math.max(0,Math.round(fx-fw/2)),y=Math.max(0,Math.round(fy)),w=Math.max(2,Math.round(fw)),h=Math.max(2,Math.round(fh));
    const im=ctx.getImageData(x,y,w,h);
    for(let yy=0;yy<h;yy++)for(let xx=0;xx<w;xx++){
     const u=(xx+.5)/w,v=(yy+.5)/h,i=(yy*w+xx)*4;if(im.data[i+3]<40)continue;
     if(id==='hollow-cheeks'){
      const cheek=Math.hypot((u-.28)/.18,(v-.58)/.20)<1||Math.hypot((u-.72)/.18,(v-.58)/.20)<1;
      if(!cheek)continue;
      im.data[i]=Math.round(im.data[i]*.62);im.data[i+1]=Math.round(im.data[i+1]*.52);im.data[i+2]=Math.round(im.data[i+2]*.50);
     }else if(id==='sunken-sockets'){
      const socket=Math.hypot((u-.32)/.16,(v-.36)/.14)<1||Math.hypot((u-.68)/.16,(v-.36)/.14)<1;
      if(!socket)continue;
      im.data[i]=Math.round(im.data[i]*.42);im.data[i+1]=Math.round(im.data[i+1]*.38);im.data[i+2]=Math.round(im.data[i+2]*.36);
     }else if(id==='bloodshot-eyes'){
      const eye=Math.hypot((u-.32)/.14,(v-.36)/.12)<1||Math.hypot((u-.68)/.14,(v-.36)/.12)<1;
      if(!eye)continue;
      im.data[i]=Math.min(255,Math.round(im.data[i]*1.15+48));im.data[i+1]=Math.round(im.data[i+1]*.55);im.data[i+2]=Math.round(im.data[i+2]*.48);
     }else if(id==='temple-veins'){
      const temple=Math.hypot((u-.18)/.12,(v-.28)/.16)<1||Math.hypot((u-.82)/.12,(v-.28)/.16)<1;
      if(!temple||Math.abs(Math.sin((u+v)*18))<.42)continue;
      im.data[i]=Math.round(im.data[i]*.55+28);im.data[i+1]=Math.round(im.data[i+1]*.38);im.data[i+2]=Math.round(im.data[i+2]*.42);
     }else if(id==='cataract-eyes'){
      const eye=Math.hypot((u-.32)/.14,(v-.36)/.12)<1||Math.hypot((u-.68)/.14,(v-.36)/.12)<1;
      if(!eye)continue;
      im.data[i]=Math.round(im.data[i]*.45+118);im.data[i+1]=Math.round(im.data[i+1]*.48+112);im.data[i+2]=Math.round(im.data[i+2]*.52+108);
     }else if(id==='cheek-scar'){
      const scar=Math.abs((u-.28)-(v-.42)*0.35)<.045&&v>.38&&v<.72;
      if(!scar)continue;
      im.data[i]=Math.round(im.data[i]*.38+42);im.data[i+1]=Math.round(im.data[i+1]*.22);im.data[i+2]=Math.round(im.data[i+2]*.22);
     }else if(id==='hollow-nose'){
      const nose=Math.hypot((u-.50)/.10,(v-.52)/.12)<1;
      if(!nose)continue;
      im.data[i]=Math.round(im.data[i]*.28);im.data[i+1]=Math.round(im.data[i+1]*.24);im.data[i+2]=Math.round(im.data[i+2]*.22);
     }else if(id==='cracked-teeth'){
      const teeth=v>.62&&v<.80&&u>.30&&u<.70;
      if(!teeth)continue;
      im.data[i]=Math.round(im.data[i]*.55+70);im.data[i+1]=Math.round(im.data[i+1]*.48+52);im.data[i+2]=Math.round(im.data[i+2]*.40+36);
     }else if(id==='lid-bruise'){
      const lid=Math.hypot((u-.32)/.16,(v-.30)/.10)<1||Math.hypot((u-.68)/.16,(v-.30)/.10)<1;
      if(!lid)continue;
      im.data[i]=Math.round(im.data[i]*.48+18);im.data[i+1]=Math.round(im.data[i+1]*.32);im.data[i+2]=Math.round(im.data[i+2]*.46+22);
     }else if(id==='brow-split'){
      const split=Math.abs(v-.22)<.035&&u>.28&&u<.72;
      if(!split)continue;
      im.data[i]=Math.round(im.data[i]*.32+28);im.data[i+1]=Math.round(im.data[i+1]*.18);im.data[i+2]=Math.round(im.data[i+2]*.18);
     }else if(id==='chin-scar'){
      const scar=Math.abs(v-.88)<.04&&u>.34&&u<.66;
      if(!scar)continue;
      im.data[i]=Math.round(im.data[i]*.55+70);im.data[i+1]=Math.round(im.data[i+1]*.48+58);im.data[i+2]=Math.round(im.data[i+2]*.46+52);
     }else if(id==='nostril-flare'){
      const nostril=Math.hypot((u-.44)/.06,(v-.56)/.05)<1||Math.hypot((u-.56)/.06,(v-.56)/.05)<1;
      if(!nostril)continue;
      im.data[i]=Math.round(im.data[i]*.30);im.data[i+1]=Math.round(im.data[i+1]*.24);im.data[i+2]=Math.round(im.data[i+2]*.22);
     }else if(id==='under-eye-vein'){
      const vein=(Math.hypot((u-.32)/.14,(v-.46)/.08)<1||Math.hypot((u-.68)/.14,(v-.46)/.08)<1)&&Math.abs(Math.sin((u+v)*22))>.38;
      if(!vein)continue;
      im.data[i]=Math.round(im.data[i]*.50+24);im.data[i+1]=Math.round(im.data[i+1]*.32);im.data[i+2]=Math.round(im.data[i+2]*.36);
     }else if(id==='lip-split'){
      const split=Math.abs(u-.50)<.035&&v>.64&&v<.82;
      if(!split)continue;
      im.data[i]=Math.round(im.data[i]*.34+36);im.data[i+1]=Math.round(im.data[i+1]*.18);im.data[i+2]=Math.round(im.data[i+2]*.18);
     }else if(id==='forehead-bruise'){
      const bruise=Math.hypot((u-.50)/.22,(v-.16)/.12)<1;
      if(!bruise)continue;
      im.data[i]=Math.round(im.data[i]*.52+16);im.data[i+1]=Math.round(im.data[i+1]*.34);im.data[i+2]=Math.round(im.data[i+2]*.48+18);
     }else if(id==='eye-twitch'){
      const twitch=Math.abs(Math.sin(pose*Math.PI/4))>.55;
      const lid=Math.hypot((u-.32)/.15,(v-.30)/.09)<1;
      if(!lid||!twitch)continue;
      im.data[i]=Math.round(im.data[i]*.40);im.data[i+1]=Math.round(im.data[i+1]*.36);im.data[i+2]=Math.round(im.data[i+2]*.34);
     }else if(id==='torn-smile'){
      const tear=v>.62&&v<.86&&(u<.28||u>.72);
      if(!tear)continue;
      im.data[i]=Math.round(im.data[i]*.42+36);im.data[i+1]=Math.round(im.data[i+1]*.28);im.data[i+2]=Math.round(im.data[i+2]*.28);
     }else{
      const left=Math.hypot((u-.32)/.14,(v-.36)/.12)<1,right=Math.hypot((u-.68)/.14,(v-.36)/.12)<1;
      if(!left&&!right)continue;
      if(left){im.data[i]=Math.min(255,im.data[i]+36);im.data[i+1]=Math.min(255,im.data[i+1]+28);im.data[i+2]=Math.min(255,im.data[i+2]+18);}
      else{im.data[i]=Math.round(im.data[i]*.38);im.data[i+1]=Math.round(im.data[i+1]*.34);im.data[i+2]=Math.round(im.data[i+2]*.32);}
     }
    }
    ctx.putImageData(im,x,y);
   }else if(id==='scalp-crack'){
    const scaleX=rect.w/atlas.cellWidth,scaleY=rect.h/atlas.cellHeight,hx=rect.x+(a.head.x-a.head.w*.42)*scaleX,hy=rect.y+Math.max(0,a.top)*scaleY,hw=Math.max(4,Math.round(a.head.w*.84*scaleX)),hh=Math.max(4,Math.round(a.h*.14*scaleY));
    const im=ctx.getImageData(Math.max(0,Math.round(hx)),Math.max(0,Math.round(hy)),hw,hh);
    for(let yy=0;yy<hh;yy++)for(let xx=0;xx<hw;xx++){
     const i=(yy*hw+xx)*4,mid=hw/2+Math.sin(yy*.35)*1.4;
     if(Math.abs(xx-mid)<1.1+t*1.4&&im.data[i+3]>40){im.data[i]=36;im.data[i+1]=10;im.data[i+2]=12;}
    }
    ctx.putImageData(im,Math.max(0,Math.round(hx)),Math.max(0,Math.round(hy)));
   }else if(id==='split-crown'){
    const scaleX=rect.w/atlas.cellWidth,scaleY=rect.h/atlas.cellHeight,hx=rect.x+(a.head.x-a.head.w*.55)*scaleX,hy=rect.y+Math.max(0,a.top-2)*scaleY,hw=Math.max(4,Math.round(a.head.w*1.1*scaleX)),hh=Math.max(4,Math.round(a.h*.18*scaleY));
    const im=ctx.getImageData(Math.max(0,Math.round(hx)),Math.max(0,Math.round(hy)),hw,hh),spread=Math.round(2+8*t);
    const copy=new Uint8ClampedArray(im.data);
    for(let yy=0;yy<hh;yy++)for(let xx=0;xx<hw;xx++){
     const i=(yy*hw+xx)*4,mid=hw/2,side=xx<mid?-1:1,srcX=Math.max(0,Math.min(hw-1,xx-side*spread));
     const s=(yy*hw+srcX)*4;
     if(Math.abs(xx-mid)<1.4+t*2.2){im.data[i]=42;im.data[i+1]=12;im.data[i+2]=14;im.data[i+3]=copy[i+3];}
     else{im.data[i]=copy[s];im.data[i+1]=copy[s+1];im.data[i+2]=copy[s+2];im.data[i+3]=copy[s+3];}
    }
    ctx.putImageData(im,Math.max(0,Math.round(hx)),Math.max(0,Math.round(hy)));
   }else if(id==='neck-vein'){
    const scaleX=rect.w/atlas.cellWidth,scaleY=rect.h/atlas.cellHeight,nx=rect.x+(a.chin?.x??a.face.x)*scaleX,ny=rect.y+((a.chin?.y??a.face.y+a.face.h)+a.h*.05)*scaleY,pulse=.55+.45*Math.sin(pose*Math.PI/4);
    ctx.strokeStyle='rgba(72,18,28,'+(0.35+0.35*t*pulse)+')';
    ctx.lineWidth=Math.max(1.1,a.head.w*scaleX*.035);
    ctx.beginPath();ctx.moveTo(nx-a.head.w*scaleX*.04,ny-a.h*scaleY*.04);ctx.quadraticCurveTo(nx+a.head.w*scaleX*.08,ny,nx-a.head.w*scaleX*.02,ny+a.h*scaleY*.08);ctx.stroke();
   }else if(id==='throat-pulse'){
    const scaleX=rect.w/atlas.cellWidth,scaleY=rect.h/atlas.cellHeight,nx=rect.x+(a.chin?.x??a.face.x)*scaleX,ny=rect.y+((a.chin?.y??a.face.y+a.face.h)+a.h*.06)*scaleY,pulse=.55+.45*Math.sin(pose*Math.PI/4);
    ctx.fillStyle='rgba(78,28,30,'+(0.28+0.22*t*pulse)+')';
    ctx.beginPath();ctx.ellipse(nx,ny,a.head.w*scaleX*.16*(1+pulse*.12),a.h*scaleY*.07*(1+pulse*.18),0,0,Math.PI*2);ctx.fill();
   }
   ctx.restore();applied.push(id);continue;
  }
  if(id==='nose-bleed'||id==='blood-brow'||id==='jaw-drip'||id==='ear-bleed'){
   if(layer!=='front'||group==='body'||!a)continue;
   const scaleX=rect.w/atlas.cellWidth,scaleY=rect.h/atlas.cellHeight;
   const origin=id==='blood-brow'?(a.eyeL??{x:a.face.x,y:a.face.y+a.face.h*.28}):id==='jaw-drip'?{x:(a.mouth?.x??a.face.x)+a.face.w*.28,y:(a.mouth?.y??a.face.y+a.face.h*.72)+a.face.h*.08}:id==='ear-bleed'?{x:a.face.x-a.face.w*.52,y:a.face.y+a.face.h*.42}:{x:a.face.x,y:a.face.y+a.face.h*.52};
   const x=rect.x+origin.x*scaleX,y=rect.y+origin.y*scaleY,len=a.face.h*scaleY*(.14+.38*t)+Math.sin(pose*Math.PI/4)*2;
   ctx.save();ctx.strokeStyle='rgba(112,18,22,'+(0.55+0.35*t)+')';ctx.lineWidth=Math.max(1.1,a.face.w*scaleX*.045);ctx.lineCap='round';ctx.beginPath();ctx.moveTo(x,y);ctx.quadraticCurveTo(x+1.5,y+len*.55,x-1,y+len);ctx.stroke();ctx.fillStyle='rgba(138,24,28,'+(0.7*t)+')';ctx.beginPath();ctx.ellipse(x-1,y+len,Math.max(1,a.face.w*scaleX*.03),Math.max(1.4,a.face.w*scaleX*.046),0,0,Math.PI*2);ctx.fill();ctx.restore();
   applied.push(id);continue;
  }
  if(id==='blood-chin'){
   if(layer!=='front'||group==='body'||!a)continue;
   const scaleX=rect.w/atlas.cellWidth,scaleY=rect.h/atlas.cellHeight,mouth=a.mouth??{x:a.face.x,y:a.face.y+a.face.h*.72};
   const x=rect.x+mouth.x*scaleX,y=rect.y+mouth.y*scaleY,len=a.face.h*scaleY*(.16+.42*t)+Math.sin(pose*Math.PI/4)*2;
   ctx.save();ctx.strokeStyle='rgba(112,18,22,'+(0.55+0.35*t)+')';ctx.lineWidth=Math.max(1.2,a.face.w*scaleX*.05);ctx.lineCap='round';ctx.beginPath();ctx.moveTo(x,y);ctx.quadraticCurveTo(x+2,y+len*.55,x-1,y+len);ctx.stroke();ctx.fillStyle='rgba(138,24,28,'+(0.7*t)+')';ctx.beginPath();ctx.ellipse(x-1,y+len,Math.max(1.1,a.face.w*scaleX*.035),Math.max(1.6,a.face.w*scaleX*.05),0,0,Math.PI*2);ctx.fill();ctx.restore();
   applied.push(id);continue;
  }
  if(id==='saliva-thread'){
   if(layer!=='front'||group==='body'||!a)continue;
   const scaleX=rect.w/atlas.cellWidth,scaleY=rect.h/atlas.cellHeight,mouth=a.mouth??{x:a.face.x,y:a.face.y+a.face.h*.72};
   const x=rect.x+mouth.x*scaleX,y=rect.y+mouth.y*scaleY,len=a.face.h*scaleY*(.12+.30*t)+Math.sin(pose*Math.PI/4)*1.6;
   ctx.save();ctx.strokeStyle='rgba(214,218,210,'+(0.32+0.38*t)+')';ctx.lineWidth=Math.max(.8,a.face.w*scaleX*.028);ctx.beginPath();ctx.moveTo(x,y);ctx.quadraticCurveTo(x+1.4,y+len*.55,x+Math.sin(pose)*1.5,y+len);ctx.stroke();ctx.restore();
   applied.push(id);continue;
  }
  if(id==='drool-strand'){
   if(layer!=='front'||group==='body'||!a)continue;
   const scaleX=rect.w/atlas.cellWidth,scaleY=rect.h/atlas.cellHeight,mouth=a.mouth??{x:a.face.x,y:a.face.y+a.face.h*.72};
   const x=rect.x+mouth.x*scaleX,y=rect.y+mouth.y*scaleY,len=a.face.h*scaleY*(.18+.34*t)+Math.sin(pose*Math.PI/4)*2;
   ctx.save();ctx.strokeStyle='rgba(210,214,206,'+(0.35+0.4*t)+')';ctx.lineWidth=Math.max(1,a.face.w*scaleX*.04);ctx.beginPath();ctx.moveTo(x,y);ctx.quadraticCurveTo(x+2,y+len*.55,x+Math.sin(pose)*2,y+len);ctx.stroke();ctx.restore();
   applied.push(id);continue;
  }
  const part=parts?.[meta.asset??id]??parts?.[id];
  const place=catalogPlacement(atlas,frame,rect,id,part,progress);if(!place||place.layer!==layer)continue;
  const head=HEAD_CATALOG_SOCKETS.has(place.socket);
  if(group==='head'&&!head)continue;
  if(group==='body'&&head)continue;
  ctx.save();ctx.globalAlpha*=Math.min(1,t*2.2)*(place.opacity??1);
  let dx=place.dx,dy=place.dy,dw=place.dw,dh=place.dh;
  if(place.anim==='blink'){const blink=Math.abs(Math.sin(pose*Math.PI/4))>.92?.18:1;dy+=dh*(1-blink)/2;dh*=blink;}
  const drawPart=(g,px,py)=>{
   if(place.anim==='sway'){
    const slices=id==='face-tendrils'?20:12,amp=id==='face-tendrils'?.38:.14;
    for(let i=0;i<slices;i++){const u=i/slices,sy=place.sy+place.sh*u;const sway=Math.sin(pose*Math.PI/4+u*3.8)*dw*amp*u*t;g.drawImage(part.image,place.sx,sy,place.sw,place.sh/slices,px+sway,py+dh*u,dw,dh/slices+.5);}
    if(id==='face-tendrils')drawFaceTendrilBurst(g,atlas,frame,rect,pose,t);
    return;
   }
   if(place.split){
    const half=place.sw/2;
    g.drawImage(part.image,place.sx,place.sy,half,place.sh,px,py,dw/2,dh);
    g.drawImage(part.image,place.sx+half,place.sy,half,place.sh,px+dw/2,py+(place.anim==='drip'?dh*.08:0),dw/2,dh);
    return;
   }
   if(place.rot){g.translate(px+dw/2,py+dh/2);g.rotate(place.rot);g.drawImage(part.image,place.sx,place.sy,place.sw,place.sh,-dw/2,-dh/2,dw,dh);}
   else g.drawImage(part.image,place.sx,place.sy,place.sw,place.sh,px,py,dw,dh);
  };
  if(place.clip&&silhouette){
   clipLayer??=document.createElement('canvas');
   if(clipLayer.width!==silhouette.width||clipLayer.height!==silhouette.height){clipLayer.width=silhouette.width;clipLayer.height=silhouette.height;}
   const lg=clipLayer.getContext('2d');lg.setTransform(1,0,0,1,0,0);lg.clearRect(0,0,clipLayer.width,clipLayer.height);lg.globalAlpha=1;lg.globalCompositeOperation='source-over';
   drawPart(lg,dx,dy);
   lg.globalCompositeOperation='destination-in';lg.drawImage(silhouette,0,0);
   ctx.drawImage(clipLayer,0,0);
  }else{
   if(place.clip)ctx.globalCompositeOperation='source-atop';
   drawPart(ctx,dx,dy);
  }
  ctx.restore();applied.push(id);
 }
 return applied;
}
