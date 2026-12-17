import {repairSpriteMatte} from './sprite-matte.mjs';
import {activeModules} from '../core/mutation-matrix.mjs';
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
  const [hl,hr]=rowBounds(.09),[sl,sr]=rowBounds(.22);
  // Estimate the actual exposed face from the original colored sprite. Hair and dark ink are excluded.
  const xs=[],ys=[];
  for(let y=minY+Math.round(h*.035);y<minY+h*.164;y++)for(let x=hl;x<=hr;x++){
   const j=((oy+y)*width+ox+x)*4,R=d[j],G=d[j+1],B=d[j+2];
   if(d[j+3]>180&&R>G+8&&G>B+4&&R>95){xs.push(x);ys.push(y);}
  }
  xs.sort((a,b)=>a-b);ys.sort((a,b)=>a-b);
  const q=(a,t)=>a[Math.floor((a.length-1)*t)];
  const face=xs.length>20?{x:(q(xs,.05)+q(xs,.95))/2,y:q(ys,.03),w:Math.max(8,q(xs,.95)-q(xs,.05)+1),h:Math.max(10,q(ys,.97)-q(ys,.03)+1)}:{x:(hl+hr)/2,y:minY+h*.057,w:(hr-hl+1)*.75,h:h*.105};
  return {top:minY,h,neckCut:Math.round(minY+h*.178),face,head:{x:(hl+hr)/2,y:minY+h*.035,w:Math.max(8,hr-hl+1)},shoulder:{x:sr-(sr-sl)*.18,y:minY+h*.21}};
 });
}
export async function loadMutationArt(root='/art/mutations/'){
 const manifest=await fetch(root+'manifest.json').then(r=>{if(!r.ok)throw Error('Missing mutation manifest');return r.json();});
 const out={};
 await Promise.all(Object.entries(manifest.parts).map(async ([id,m])=>{
  const source=await new Promise((resolve,reject)=>{const im=new Image();im.onload=()=>resolve(im);im.onerror=()=>reject(Error('Missing mutation '+id));im.src=root+m.file;});
  if(source.naturalWidth!==m.width||source.naturalHeight!==m.height)throw Error('Mutation dimensions differ');
  const image=document.createElement('canvas');image.width=m.width;image.height=m.height;const cleaned=image.getContext('2d');cleaned.drawImage(source,0,0);const matte=cleaned.getImageData(0,0,m.width,m.height);if(!m.nativeAlpha)repairSpriteMatte(matte.data,m.width,m.height,{solid:false});cleaned.putImageData(matte,0,0);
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
  out[id]={...m,image,variants};
 }));
 return out;
}
export function neckLift(atlas,frame,mask,progress,parts){return (mask&8)&&parts?.['long-neck']?Math.round(atlas.anchors[frame].h*.15*moduleProgress(8,mask,progress)):0;}
export function drawMutationLayer(ctx,atlas,frame,rect,mask,progress,parts,layer,lift=0,pose=0,contactPose=null){
 const a=atlas.anchors?.[frame];if(!a||!mask||!parts)return [];
 const scaleX=rect.w/atlas.cellWidth,scaleY=rect.h/atlas.cellHeight,body=a.h*scaleY,applied=[];
 for(const m of activeModules(mask,progress)){
  const part=parts[m.asset];if(m.layer!==layer||!part)continue;
  const t=moduleProgress(m.bit,mask,progress);if(t<=0)continue;
  const grow=.24+.76*Math.min(1,t*1.5);
  if(m.socket==='shoulder-right'){
   const h=body*.46*grow,w=h*part.width/part.height;
   const x=rect.x+a.shoulder.x*scaleX,y=rect.y+a.shoulder.y*scaleY;
   const role=atlas.role.split('-')[0],image=part.variants?.[role]??part.image;
   // Bury the cuff under the existing shoulder and angle it down, as an intentional third limb.
   ctx.save();ctx.translate(x,y);const reach=contactPose===null?0:[0,.4,.85,.55,1,.35,.25,.9][contactPose%8];
   ctx.rotate(.27+.13*(1-t)+Math.sin(pose*Math.PI/4)*.22+reach*.95);
   ctx.globalAlpha*=Math.min(1,t*4);ctx.drawImage(image,-w*.17,-h*.10,w*(1+reach*.12),h*(1+reach*.14));ctx.restore();
  }else{
   if([2,4096,16384,32768,4194304].includes(m.bit))continue; // Full head replacement is handled by the assembled head pass.
   const f=a.face,eye=m.bit===16||m.bit===128;
   if(m.bit===65536){const w=f.w*scaleX*.94,h=f.h*scaleY*(.34+.46*t+.07*Math.sin(pose*Math.PI/4)*t);ctx.save();ctx.globalAlpha*=Math.min(1,t*2);ctx.drawImage(part.image,rect.x+f.x*scaleX-w/2,rect.y+(f.y+f.h*.31)*scaleY,w,h);ctx.restore();applied.push(m.id);continue;}
   const tentacle=m.bit===1024,mouth=m.bit===2048;
   const w=f.w*scaleX*(tentacle?1.55:mouth?.84:eye?1.01:1.04),h=tentacle?body*.28*(.55+.45*t):mouth?f.h*scaleY*(.10+.94*t):Math.min(w*part.height/part.width,f.h*scaleY*(eye?.46:.43));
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
