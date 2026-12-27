import {bloodDecalImage} from './blood-decal-tone.mjs';
// Peek-only jump-scare face. Applied while the glass peek shows the face, then removed.
export function drawPeekScare(ctx,atlas,frame,rect,parts=null){
 const a=atlas.anchors?.[frame];if(!a)return;
 const f=a.face,scaleX=rect.w/atlas.cellWidth,scaleY=rect.h/atlas.cellHeight;
 const eyeY=rect.y+(f.y+f.h*.36)*scaleY,eyeW=Math.max(2.2,f.w*scaleX*.13),eyeH=Math.max(1.8,f.h*scaleY*.16);
 ctx.save();
 for(const side of [-1,1]){
  const ex=rect.x+(f.x+side*f.w*.22)*scaleX;
  ctx.fillStyle='#f3efe6';
  ctx.beginPath();ctx.ellipse(ex,eyeY,eyeW,eyeH,0,0,Math.PI*2);ctx.fill();
  ctx.fillStyle='#cfc6b8';
  ctx.beginPath();ctx.ellipse(ex,eyeY,eyeW*.28,eyeH*.34,0,0,Math.PI*2);ctx.fill();
  ctx.fillStyle='rgba(92,10,12,.55)';
  ctx.beginPath();ctx.ellipse(ex,eyeY+eyeH*.42,eyeW*.72,eyeH*.28,0,0,Math.PI*2);ctx.fill();
 }
 const bloodEyes=parts?.['blood-eyes']?.image;
 if(bloodEyes){
  const w=f.w*scaleX*.96,h=f.h*scaleY*.78;
  ctx.globalAlpha=.94;
  ctx.drawImage(bloodEyes,rect.x+f.x*scaleX-w/2,rect.y+(f.y+f.h*.28)*scaleY,w,h);
 }else{
  for(const side of [-1,1]){
   const ex=rect.x+(f.x+side*f.w*.22)*scaleX;
   ctx.strokeStyle='rgba(78,8,10,.92)';ctx.lineWidth=Math.max(1.1,eyeW*.26);ctx.lineCap='round';
   ctx.beginPath();ctx.moveTo(ex,eyeY+eyeH*.4);ctx.bezierCurveTo(ex+side*eyeW*.22,eyeY+eyeH*1.4,ex-side*eyeW*.08,eyeY+eyeH*2.3,ex+side*eyeW*.12,eyeY+eyeH*3.2);ctx.stroke();
  }
 }
 const streaks=parts?.['blood-streaks'];
 if(streaks?.image){
  const stain=bloodDecalImage(streaks);
  ctx.globalAlpha=.72;
  ctx.drawImage(stain,stain.width*.18,stain.height*.08,stain.width*.28,stain.height*.55,rect.x+(f.x-f.w*.42)*scaleX,rect.y+(f.y+f.h*.52)*scaleY,f.w*scaleX*.34,f.h*scaleY*.62);
  ctx.drawImage(stain,stain.width*.52,stain.height*.12,stain.width*.26,stain.height*.50,rect.x+(f.x+f.w*.10)*scaleX,rect.y+(f.y+f.h*.54)*scaleY,f.w*scaleX*.32,f.h*scaleY*.58);
 }
 ctx.restore();
}
