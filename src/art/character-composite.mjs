import {drawMutationLayer,neckLift,moduleProgress} from './mutation-art.mjs';
import {characterGrade} from './character-grade.mjs';
import {localDetail} from './hall-depth.mjs';
// Cache small graded actor layers rather than filter scaled sprites on the main canvas every frame.
// Bounded LRU; quantize only presentation, never simulation or encounter timing.
const cache=new Map(),limit=72;
let scratch;
const quantize=(v,n)=>Math.round(Math.max(0,Math.min(1,v))*n)/n;
export function composeCharacter(ctx,atlas,frame,rect,{parts=null,mask=0,progress=1,dim=false,rear=false,visibility=null}={}){
 const detail=visibility?.detail??1,alpha=visibility?.alpha??1;
 if(alpha<.001)return [];
 const cw=atlas.cellWidth,ch=atlas.cellHeight,W=cw*3,H=ch*2;
 const d=quantize(detail,visibility?.enhanced?64:24),p=mask?quantize(progress,24):1;
 const key=[atlas.role,frame,mask,p,d,dim,rear,visibility?.enhanced??false].join(':');
 let entry=cache.get(key);
 if(entry){cache.delete(key);cache.set(key,entry);}
 else{
  scratch??=document.createElement('canvas');
  if(scratch.width!==W||scratch.height!==H){scratch.width=W;scratch.height=H;}
  const g=scratch.getContext('2d');g.clearRect(0,0,W,H);g.globalAlpha=1;g.filter='none';
  const r={x:cw,y:ch*.5,w:cw,h:ch};
  const behind=drawMutationLayer(g,atlas,frame,r,mask,p,parts,'behind');
  const sx=(frame%atlas.columns)*cw,sy=Math.floor(frame/atlas.columns)*ch;
  const lift=neckLift(atlas,frame,mask,p,parts),a=atlas.anchors[frame];
  function body(image){
   if(!lift){g.drawImage(image,sx,sy,cw,ch,r.x,r.y,cw,ch);return;}
   const cut=a.neckCut,n=parts['long-neck'],nh=lift+a.h*.05,nw=Math.min(a.head.w*.63,nh*n.width/n.height);
   // The authored neck is behind both the lifted original head and the untouched collar/body.
   g.drawImage(n.image,r.x+a.head.x-nw/2,r.y+cut-lift-a.h*.022,nw,nh);
   g.drawImage(image,sx,sy+cut,cw,ch-cut,r.x,r.y+cut,cw,ch-cut);
   g.drawImage(image,sx,sy,cw,cut,r.x,r.y-lift,cw,cut);
  }
  body(atlas.image);
  if((mask&4)&&atlas.undead){
   // Crossfade the recoloured original without adding a second silhouette.
   g.save();g.globalAlpha=moduleProgress(4,mask,p);body(atlas.undead);g.restore();
   behind.push('undead-skin');
  }
  if(lift)behind.push('long-neck');
  const front=drawMutationLayer(g,atlas,frame,r,mask,p,parts,'front',lift);
  if(d<1){
   g.save();g.globalCompositeOperation='source-atop';
   if(visibility?.enhanced){
    const gradient=g.createLinearGradient(0,r.y,0,r.y+r.h);
    for(const y of [0,.22,.45,.70,1])gradient.addColorStop(y,'rgba(12,18,19,'+((1-localDetail(d,y))*.97)+')');
    g.fillStyle=gradient;
   }else g.fillStyle='rgba(26,33,33,'+(1-d)*.97+')';
   g.fillRect(0,0,W,H);g.restore();
  }
  const image=document.createElement('canvas');image.width=W;image.height=H;
  const dest=image.getContext('2d');dest.filter=characterGrade({dim,rear});dest.drawImage(scratch,0,0);
  entry={image,modules:[...behind,...front]};cache.set(key,entry);
  if(cache.size>limit)cache.delete(cache.keys().next().value);
 }
 ctx.save();ctx.globalAlpha*=alpha;ctx.filter='none';
 ctx.drawImage(entry.image,rect.x-rect.w,rect.y-rect.h*.5,rect.w*3,rect.h*2);ctx.restore();
 return entry.modules;
}
