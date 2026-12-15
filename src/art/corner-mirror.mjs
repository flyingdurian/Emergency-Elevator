import {drawPassengers} from './cabin-passengers.mjs';
// Reflection consumes only public passenger state, never encounter truth or RNG.
export function mirrorState(state){
 return {...state,cameraAngle:180,mirrorView:true,crowdMode:true,inspectionBeat:'quiet',ejection:null,cabin:state.cabin.map(p=>({...p,clue:null,mutationMask:0}))};
}
export function createCornerMirror(rear,rim,glass,rect,atlases,parts){
 const scene=document.createElement('canvas');scene.width=672;scene.height=378;
 const g=scene.getContext('2d'),pane=document.createElement('canvas');pane.width=rim.naturalWidth;pane.height=rim.naturalHeight;
 const p=pane.getContext('2d');let key='',count=0;
 return {draw(ctx,state){
  const view=mirrorState(state),signature=JSON.stringify([view.cabin.map(o=>[o.id,o.slot,o.appearance,o.benign]),Math.round((state.cabinPower??1)*8),Math.floor((state.now??0)/100)]);
  if(signature!==key){
   key=signature;g.clearRect(0,0,scene.width,scene.height);g.drawImage(rear,0,0,scene.width,scene.height);
   count=drawPassengers(g,view,atlases,scene.width,scene.height,parts).length;
   p.clearRect(0,0,pane.width,pane.height);p.save();p.translate(pane.width,0);p.scale(-1,1);
   p.filter='brightness(.76) saturate(.70)';
   // Off-center, slightly downward view; preserve same passenger positions as rear view.
   // A two-dimensional perspective approximation, not a ray-traced room.
   const strips=24;
   for(let i=0;i<strips;i++){
    const u=i/strips,sy=scene.height*(.018+.91*u),sh=scene.height*.91/strips;
    const inset=(1-u)*pane.width*.045,dx=pane.width*.015+inset,dw=pane.width*.97-inset*2;
    p.drawImage(scene,0,sy,scene.width,sh,dx,pane.height*i/strips,dw,pane.height/strips+.7);
   }p.restore();
   p.globalCompositeOperation='destination-in';p.drawImage(glass,0,0,pane.width,pane.height);p.globalCompositeOperation='source-over';
  }
  ctx.save();ctx.filter='brightness('+(.28+.72*(state.cabinPower??1))+')';const [x,y,w,h]=rect;
  // Wall-mounted skew, shared by the frame and reflection.
  ctx.translate(x,y);ctx.transform(1,-.12,.13,1,0,0);
  ctx.drawImage(pane,0,0,w,h);ctx.drawImage(rim,0,0,w,h);ctx.restore();
 },inspect:()=>({visible:true,count,rect:[...rect]})};
}
