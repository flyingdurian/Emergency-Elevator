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
 orderly:{cuff:[70,87,102],skin:[143,126,114]},security:{cuff:[54,60,63],skin:[145,127,116]},administrator:{cuff:[111,111,103],skin:[150,133,121]},relative:{cuff:[127,104,68],skin:[147,125,114]},technician:{cuff:[82,91,67],skin:[143,124,110]}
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
  return {top:minY,h,neckCut:Math.round(minY+h*.178),head:{x:(hl+hr)/2,y:minY+h*.035,w:Math.max(8,hr-hl+1)},shoulder:{x:sr-(sr-sl)*.18,y:minY+h*.21}};
 });
}
export async function loadMutationArt(root='/art/mutations/'){
 const manifest=await fetch(root+'manifest.json').then(r=>{if(!r.ok)throw Error('Missing mutation manifest');return r.json();});
 const out={};
 await Promise.all(Object.entries(manifest.parts).map(async ([id,m])=>{
  const image=await new Promise((resolve,reject)=>{const im=new Image();im.onload=()=>resolve(im);im.onerror=()=>reject(Error('Missing mutation '+id));im.src=root+m.file;});
  if(image.naturalWidth!==m.width||image.naturalHeight!==m.height)throw Error('Mutation dimensions differ');
  const variants={};
  if(id==='extra-arm')for(const [role,palette] of Object.entries(ROLE_PALETTES)){
   const c=document.createElement('canvas');c.width=m.width;c.height=m.height;const g=c.getContext('2d');g.drawImage(image,0,0);
   const pixels=g.getImageData(0,0,m.width,m.height);recolorAttachment(pixels.data,palette);g.putImageData(pixels,0,0);variants[role]=c;
  }
  out[id]={...m,image,variants};
 }));
 return out;
}
export function neckLift(atlas,frame,mask,progress,parts){return (mask&8)&&parts?.['long-neck']?Math.round(atlas.anchors[frame].h*.15*moduleProgress(8,mask,progress)):0;}
export function drawMutationLayer(ctx,atlas,frame,rect,mask,progress,parts,layer,lift=0){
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
   ctx.save();ctx.translate(x,y);ctx.rotate(.27+.13*(1-t));
   ctx.globalAlpha*=Math.min(1,t*4);ctx.drawImage(image,-w*.17,-h*.10,w,h);ctx.restore();
  }else{
   const w=a.head.w*scaleX*(m.bit===16?.92:1.10),h=w*part.height/part.width;
   const y=rect.y+(a.head.y+(m.bit===16?a.h*.043:0)-lift)*scaleY;
   ctx.save();ctx.globalAlpha*=Math.min(1,t*2.5);ctx.drawImage(part.image,rect.x+a.head.x*scaleX-w*.5,y,w,h);ctx.restore();
  }
  applied.push(m.id);
 }
 return applied;
}
