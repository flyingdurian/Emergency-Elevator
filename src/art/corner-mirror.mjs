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
  const view=mirrorState(state),signature=JSON.stringify([view.cabin.map(o=>[o.id,o.slot,o.appearance,o.benign]),Math.round((state.cabinPower??1)*8)]);
  if(signature!==key){
   key=signature;g.clearRect(0,0,scene.width,scene.height);g.drawImage(rear,0,0,scene.width,scene.height);
   count=drawPassengers(g,view,atlases,scene.width,scene.height,parts).length;
   p.clearRect(0,0,pane.width,pane.height);p.save();p.translate(pane.width,0);p.scale(-1,1);
   p.filter='brightness(.76) saturate(.70)';p.drawImage(scene,0,0,pane.width,pane.height);p.restore();
   p.globalCompositeOperation='destination-in';p.drawImage(glass,0,0,pane.width,pane.height);p.globalCompositeOperation='source-over';
  }
  ctx.save();ctx.filter='brightness('+(.28+.72*(state.cabinPower??1))+')';ctx.drawImage(pane,...rect);ctx.drawImage(rim,...rect);ctx.restore();
 },inspect:()=>({visible:true,count,rect:[...rect]})};
}
