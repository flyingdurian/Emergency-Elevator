import {projectCabinPoint} from './cabin-yaw.mjs';
// Stable cabin coordinates; slot identity is persistent, not rerolled on a turn.
export function passengerSlot(slot){
 const col=slot%3,row=Math.floor(slot/3);
 return {x:(col-1)*.65,z:-1.65+row*.31};
}
export function passengerFrames(state,atlases,width,height){
 const out=[];
 for(const o of state.cabin){
  const {x,z}=passengerSlot(o.slot);
  const p=projectCabinPoint(x,z,.98,state.cameraAngle,width,height);
  if(!p)continue;
  const atlas=o.clue&&o.appearance==='nurse'&&atlases['nurse-hostile']?atlases['nurse-hostile']:atlases[o.appearance];
  if(!atlas)continue;
  // Provisional held standing frame; dedicated rear idle and close-up art still required.
  const frame=atlas.role.endsWith('-hostile')?5:3,sh=1.68*p.scale/atlas.bodyHeightFraction,sw=sh*atlas.cellWidth/atlas.cellHeight;
  const x0=p.x-sw/2,y0=p.y-sh*atlas.footAnchor;
  if(x0>=width||x0+sw<=0||y0>=height||y0+sh<=0)continue;
  out.push({id:o.id,slot:o.slot,appearance:o.appearance,atlas,frame,x:x0,y:y0,w:sw,h:sh,depth:p.depth});
 }
 return out.sort((a,b)=>b.depth-a.depth);
}
export function drawPassengers(ctx,state,atlases,width,height){
 const frames=passengerFrames(state,atlases,width,height);
 for(const p of frames){
  const a=p.atlas;
  // Project a soft floor contact shadow from the actual sprite alpha.
  const sx=(p.frame%a.columns)*a.cellWidth,sy=Math.floor(p.frame/a.columns)*a.cellHeight;
  const foot=p.y+p.h*a.footAnchor;
  ctx.save();ctx.globalAlpha=.29;ctx.filter='brightness(0) blur(5px)';
  ctx.drawImage(a.image,sx,sy,a.cellWidth,a.cellHeight,p.x+p.w*.08,foot-p.h*.018,p.w*.84,p.h*.052);
  ctx.restore();
  ctx.save();ctx.filter='brightness(.83) saturate(.84)';
  ctx.drawImage(a.image,(p.frame%a.columns)*a.cellWidth,Math.floor(p.frame/a.columns)*a.cellHeight,a.cellWidth,a.cellHeight,p.x,p.y,p.w,p.h);ctx.restore();
 }
 return frames.map(({atlas,...p})=>({...p,atlas:atlas.role}));
}
export function passengerAt(frames,x,y){
 return [...frames].reverse().find(p=>x>=p.x+p.w*.18&&x<=p.x+p.w*.82&&y>=p.y&&y<=p.y+p.h)?.id??null;
}
