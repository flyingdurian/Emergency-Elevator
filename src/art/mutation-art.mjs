import {activeModules} from '../core/mutation-matrix.mjs';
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
  const [hl,hr]=rowBounds(.09),[sl,sr]=rowBounds(.26);
  return {top:minY,h,head:{x:(hl+hr)/2,y:minY+h*.035,w:Math.max(8,hr-hl+1)},shoulder:{x:sr-2,y:minY+h*.24}};
 });
}
export async function loadMutationArt(root='/art/mutations/'){
 const manifest=await fetch(root+'manifest.json').then(r=>{if(!r.ok)throw Error('Missing mutation manifest');return r.json();});
 const out={};
 await Promise.all(Object.entries(manifest.parts).map(async ([id,m])=>{
  const image=await new Promise((resolve,reject)=>{const im=new Image();im.onload=()=>resolve(im);im.onerror=()=>reject(Error('Missing mutation '+id));im.src=root+m.file;});
  if(image.naturalWidth!==m.width||image.naturalHeight!==m.height)throw Error('Mutation dimensions differ');
  out[id]={...m,image};
 }));
 return out;
}
export function drawMutationLayer(ctx,atlas,frame,rect,mask,progress,parts,layer){
 const a=atlas.anchors?.[frame];if(!a||!mask||!parts)return [];
 const scaleX=rect.w/atlas.cellWidth,scaleY=rect.h/atlas.cellHeight,body=a.h*scaleY,applied=[];
 for(const m of activeModules(mask,progress)){
  const part=parts[m.asset];if(m.layer!==layer||!part)continue;
  const grow=.30+.70*Math.min(1,progress*1.8);
  if(m.socket==='shoulder-right'){
   const h=body*.49*grow,w=h*part.width/part.height;
   const x=rect.x+a.shoulder.x*scaleX-w*.12,y=rect.y+a.shoulder.y*scaleY-h*.08;
   ctx.drawImage(part.image,x,y,w,h);
  }else{
   const w=a.head.w*scaleX*1.20,h=w*part.height/part.width;
   ctx.save();ctx.globalAlpha=Math.min(1,progress*2.5);ctx.drawImage(part.image,rect.x+a.head.x*scaleX-w*.5,rect.y+a.head.y*scaleY,w,h);ctx.restore();
  }
  applied.push(m.id);
 }
 return applied;
}
