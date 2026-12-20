import {publicMirrorAfterimage} from './mirror-afterimage.mjs';
import {drawPassengers} from './cabin-passengers.mjs';
// Only a public scheduled mirror reveal carries anomaly artwork; never use hidden truth.
export function mirrorState(state){
 const glimpse=state.mirrorGlimpse;
 return {...state,cameraAngle:180,mirrorView:true,crowdMode:true,ejection:null,cabin:state.cabin.map(p=>({...p,clue:p.mirrorMutationMask||(glimpse&&p.id===glimpse.id)?'eyes':null,mutationMask:p.mirrorMutationMask??(glimpse&&p.id===glimpse.id?2:0)}))};
}
export function createCornerMirror(rear,rim,glass,rect,atlases,parts){
 const scene=document.createElement('canvas');scene.width=672;scene.height=378;
 const g=scene.getContext('2d'),pane=document.createElement('canvas');pane.width=213;pane.height=198;
 const p=pane.getContext('2d');let key='',count=0,reveals=0,modules=[];
 const opening=new Path2D('M33 90 C37 62 75 42 118 35 C154 28 177 32 187 53 C196 73 190 116 175 143 C156 171 134 181 106 177 C70 172 43 142 33 90 Z');
 return {setRear(image){if(image&&image!==rear){rear=image;key='';}},draw(ctx,state){
  const view=mirrorState(state),signature=JSON.stringify([view.cabin.map(o=>[o.id,o.slot,o.appearance,o.benign,o.mutationMask]),Math.round((state.cabinPower??1)*8),Math.floor((state.now??0)/100),state.mirrorGlimpse?.id??'',Math.round((state.mirrorGlimpse?.alpha??0)*10),state.mutationReviewProgress??1,state.mutationReviewAge??2600,state.mutationReviewFrame??null,state.mutationReviewArtwork??'original',!!state.mutationReviewDim,state.inspectionLooks??0]);
  if(signature!==key){
   key=signature;g.clearRect(0,0,scene.width,scene.height);g.drawImage(rear,0,0,scene.width,scene.height);
   const frames=drawPassengers(g,view,atlases,scene.width,scene.height,parts);count=frames.length;modules=frames.map(f=>({id:f.id,frame:f.frame,modules:f.modules}));reveals=frames.filter(f=>f.mask&&view.cabin.find(o=>o.id===f.id)?.mirrorMutationMask).length;
   p.clearRect(0,0,pane.width,pane.height);p.save();p.clip(opening);p.fillStyle='#161715';p.fillRect(0,0,213,198);
   p.filter='brightness(.64) saturate(.67)';p.translate(213,0);p.scale(-1,1);
   for(let i=0;i<44;i++){
    const u=(i+.5)/44,x=2*u-1,curve=Math.sqrt(Math.max(0,1-x*x)),sy=scene.height*(.035+.08*x*x),sh=scene.height*(.92-.13*x*x);
    p.drawImage(scene,i*scene.width/44,sy,scene.width/44,sh,20+i*173/44,25+(1-curve)*18,173/44+.8,161-(1-curve)*28);
   }p.restore();p.save();p.clip(opening);
   const tint=p.createRadialGradient(107,86,30,107,98,108);tint.addColorStop(0,'rgba(28,25,18,.04)');tint.addColorStop(.65,'rgba(30,26,21,.18)');tint.addColorStop(1,'rgba(9,8,7,.73)');p.fillStyle=tint;p.fillRect(0,0,213,198);p.restore();
   const ghost=publicMirrorAfterimage({reveals,looks:state.inspectionLooks??0,now:state.now??0,reducedMotion:!!globalThis.matchMedia?.('(prefers-reduced-motion: reduce)').matches});
   if(ghost.alpha){p.save();p.clip(opening);p.globalAlpha=ghost.alpha;p.globalCompositeOperation='screen';p.drawImage(pane,ghost.dx,0,213,198);p.restore();}
  }
  ctx.save();const [x,y,w,h]=rect;ctx.filter='brightness('+(.28+.72*(state.cabinPower??1))+')';
  ctx.shadowColor='rgba(0,0,0,.65)';ctx.shadowBlur=9;ctx.shadowOffsetX=4;ctx.shadowOffsetY=7;ctx.drawImage(rim,x,y,w,h);
  ctx.shadowColor='transparent';ctx.drawImage(pane,x,y,w,h);ctx.drawImage(rim,x,y,w,h);
  if(state.mirrorGlimpse?.alpha){ctx.globalCompositeOperation='multiply';ctx.globalAlpha=state.mirrorGlimpse.alpha;ctx.fillStyle='#0a0908';ctx.fillRect(x,y,w,h);}
  ctx.restore();
 },inspect:()=>({visible:true,count,reveals,modules,rect:[...rect],live:true})};
}
