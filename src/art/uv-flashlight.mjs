// Volumetric hallway lamp. One smooth cone, fog noise, and a lens-locked hand.
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
const noise=(x,y,t)=>{
 const n=Math.sin(x*12.9898+y*78.233+t*0.017)*43758.5453;
 return n-Math.floor(n);
};

export const HAND_LENS=Object.freeze({x:.694,y:.256});
export const HAND_GRIP=Object.freeze({x:.40,y:.70});

export function hallAimFromCanvas(canvasX,canvasY,aperture,portalY=aperture?.[1]??0){
 const [x,y,w,h]=aperture??[497,210,678,665];
 const top=Number.isFinite(portalY)?portalY:y;
 return {x:clamp((canvasX-x)/Math.max(1,w),.08,.92),y:clamp((canvasY-top)/Math.max(1,h),.12,.88)};
}

export function flashlightHandPose(W,H,hand,uv){
 if(!hand||!uv?.armed||!hand.naturalWidth||!hand.naturalHeight)return null;
 const portrait=H>W,scale=Math.min(W,H)/720;
 const hh=hand.naturalHeight*scale*(portrait?.34:.28),hw=hand.naturalWidth*scale*(portrait?.34:.28);
 if(!Number.isFinite(hw)||!Number.isFinite(hh)||hw<2||hh<2)return null;
 const sway=Math.sin((uv.now??0)*.004)*(uv.on?1.2:.5);
 const x=W*.50+sway,y=portrait?H-hh*.02:H+hh*.02;
 const barrel=Math.atan2((HAND_LENS.y-HAND_GRIP.y)*hh,(HAND_LENS.x-HAND_GRIP.x)*hw);
 const rest=-Math.PI/2-barrel;
 const aimX=W*clamp(uv.aim?.x??.5,.08,.92),aimY=H*clamp(uv.aim?.y??.42,.12,.78);
 const want=Math.atan2(aimY-(y-hh+HAND_LENS.y*hh),aimX-(x-hw/2+HAND_LENS.x*hw));
 const lean=clamp((want-(-Math.PI/2))*.22,-.16,.16);
 const tilt=rest+lean;
 const localX=-hw*.50+HAND_LENS.x*hw,localY=-hh+HAND_LENS.y*hh;
 const lensX=x+localX*Math.cos(tilt)-localY*Math.sin(tilt);
 const lensY=y+localX*Math.sin(tilt)+localY*Math.cos(tilt);
 if(!Number.isFinite(lensX)||!Number.isFinite(lensY)||!Number.isFinite(tilt))return null;
 return {x,y,hw,hh,tilt,lensX,lensY};
}

export function hallOriginFromLens(lens,aperture,portalY=aperture?.[1]??0){
 if(!lens||!aperture)return null;
 const [x,,w,h]=aperture;
 const ox=(lens.lensX-x)/Math.max(1,w),oy=(lens.lensY-portalY)/Math.max(1,h);
 if(!Number.isFinite(ox)||!Number.isFinite(oy))return null;
 return {x:clamp(ox,-.05,1.05),y:clamp(oy,.72,1.18)};
}

export function flashlightCone(aperture,portalY,uv){
 const [x,,w,h]=aperture;
 const ox=clamp(uv?.origin?.x??.50,-.05,1.05),oy=clamp(uv?.origin?.y??1.02,.72,1.18);
 const origin={x:x+w*ox,y:portalY+h*oy};
 const aim={x:x+w*clamp(uv?.aim?.x??.5,.08,.92),y:portalY+h*clamp(uv?.aim?.y??.42,.12,.82)};
 const dx=aim.x-origin.x,dy=aim.y-origin.y,len=Math.max(24,Math.hypot(dx,dy));
 const nx=dx/len,ny=dy/len,px=-ny,py=nx;
 const raw=Number(uv?.power??uv?.battery??1);
 const decay=clamp(Number.isFinite(raw)?raw:1,0,1);
 const near=Math.min(w,h)*.022,far=Math.min(w,h)*(.22+.05*decay);
 const reach=Math.max(len*1.15,h*1.05);
 return {origin,aim,nx,ny,px,py,len,near,far,decay,reach};
}

function segmentHitsBox(x1,y1,x2,y2,left,top,right,bottom){
 const dx=x2-x1,dy=y2-y1;
 let t0=0,t1=1;
 const clip=(p,q)=>{
  if(Math.abs(p)<1e-6)return q>=0;
  const r=q/p;
  if(p<0){if(r>t1)return false;if(r>t0)t0=r;}
  else{if(r<t0)return false;if(r<t1)t1=r;}
  return true;
 };
 if(!clip(-dx,x1-left)||!clip(dx,right-x1)||!clip(-dy,y1-top)||!clip(dy,bottom-y1))return null;
 if(t0<=0.02)return null;
 return {x:x1+dx*t0,y:y1+dy*t0,t:t0};
}

function occluderBox(o){
 const cx=o.cx??o.x,feet=o.feet??o.y,body=o.body??o.h;
 if(!Number.isFinite(cx)||!Number.isFinite(feet)||!Number.isFinite(body))return null;
 return {cx,feet,body,left:cx-body*.16,right:cx+body*.16,top:feet-body*.92,bottom:feet+4};
}

function blockedBehind(cone,px,py,occluders){
 if(!occluders?.length)return 0;
 const ox=cone.origin.x,oy=cone.origin.y;
 const span=Math.hypot(px-ox,py-oy)||1;
 let shade=0;
 for(const o of occluders){
  const box=occluderBox(o);if(!box)continue;
  const inside=px>=box.left&&px<=box.right&&py>=box.top&&py<=box.bottom;
  if(inside)continue;
  const hit=segmentHitsBox(ox,oy,px,py,box.left,box.top,box.right,box.bottom);
  if(!hit)continue;
  const along=Math.hypot(hit.x-ox,hit.y-oy)/span;
  if(along<.98)shade=Math.max(shade,.42+.40*(1-along));
 }
 return shade;
}

function conePath(ctx,cone,scale=1){
 const tipX=cone.origin.x+cone.nx*cone.reach,tipY=cone.origin.y+cone.ny*cone.reach;
 const near=cone.near*scale,far=cone.far*scale;
 ctx.beginPath();
 ctx.moveTo(cone.origin.x+cone.px*near,cone.origin.y+cone.py*near);
 ctx.lineTo(tipX+cone.px*far,tipY+cone.py*far);
 ctx.quadraticCurveTo(tipX+cone.nx*far*.18,tipY+cone.ny*far*.18,tipX-cone.px*far,tipY-cone.py*far);
 ctx.lineTo(cone.origin.x-cone.px*near,cone.origin.y-cone.py*near);
 ctx.closePath();
}

let fogCanvas=null;
function fogMask(cone,now,fog){
 const w=96,h=96;
 if(!fogCanvas){fogCanvas=document.createElement('canvas');fogCanvas.width=w;fogCanvas.height=h;}
 const g=fogCanvas.getContext('2d'),im=g.createImageData(w,h);
 for(let y=0;y<h;y++)for(let x=0;x<w;x++){
  const u=x/(w-1),v=y/(h-1);
  const n=.55*noise(u*3.1,v*2.4,now*.35)+.30*noise(u*7.2+1.7,v*5.1,now*.8)+.15*noise(u*13,v*11,now*1.4);
  const drift=fog?.72+.28*n:.88+.12*n;
  const i=(y*w+x)*4,a=Math.round(255*drift);
  im.data[i]=255;im.data[i+1]=236;im.data[i+2]=196;im.data[i+3]=a;
 }
 g.putImageData(im,0,0);
 return fogCanvas;
}

export function drawUvCone(ctx,aperture,portalY,uv,occluders=[]){
 if(!uv?.on)return;
 const [x,,w,h]=aperture,cone=flashlightCone(aperture,portalY,uv);
 const power=(.78+.22*cone.decay)*(uv.flicker??1),fog=!!uv.fog,now=uv.now??0;
 const tipX=cone.origin.x+cone.nx*cone.reach,tipY=cone.origin.y+cone.ny*cone.reach;
 ctx.save();
 ctx.beginPath();ctx.rect(x,portalY,w,h);ctx.clip();
 ctx.globalCompositeOperation='lighter';
 conePath(ctx,cone,1.7);ctx.save();ctx.clip();
 const spill=ctx.createLinearGradient(cone.origin.x,cone.origin.y,tipX,tipY);
 spill.addColorStop(0,'rgba(255,214,150,'+(.08*power)+')');
 spill.addColorStop(.4,'rgba(255,206,140,'+((fog?.08:.04)*power)+')');
 spill.addColorStop(1,'rgba(180,160,120,0)');
 ctx.fillStyle=spill;ctx.fillRect(x,portalY,w,h);
 ctx.restore();
 conePath(ctx,cone,1.05);ctx.save();ctx.clip();
 const shaft=ctx.createLinearGradient(cone.origin.x,cone.origin.y,tipX,tipY);
 shaft.addColorStop(0,'rgba(255,244,214,'+(.16*power)+')');
 shaft.addColorStop(.18,'rgba(255,228,176,'+((fog?.14:.08)*power)+')');
 shaft.addColorStop(.55,'rgba(236,214,168,'+((fog?.07:.03)*power)+')');
 shaft.addColorStop(1,'rgba(170,160,130,0)');
 ctx.fillStyle=shaft;ctx.fillRect(x,portalY,w,h);
 const core=ctx.createLinearGradient(cone.origin.x,cone.origin.y,tipX,tipY);
 core.addColorStop(0,'rgba(255,250,230,'+(.42*power)+')');
 core.addColorStop(.28,'rgba(255,236,190,'+(.22*power)+')');
 core.addColorStop(1,'rgba(255,220,160,0)');
 ctx.strokeStyle=core;ctx.lineWidth=Math.max(8,cone.near*1.6);ctx.lineCap='round';
 ctx.beginPath();ctx.moveTo(cone.origin.x,cone.origin.y);ctx.lineTo(tipX,tipY);ctx.stroke();
 ctx.globalAlpha=.55;ctx.drawImage(fogMask(cone,now,fog),x,portalY,w,h);ctx.globalAlpha=1;
 ctx.restore();
 const motes=fog?46:28;
 for(let i=0;i<motes;i++){
  const depth=noise(i,2.1,now*.15);
  const t=.08+depth*1.35;
  const along=t*cone.reach,spread=(noise(i,4.4,now*.001)-.5)*2*(cone.near+(cone.far-cone.near)*Math.min(1,t));
  const cx=cone.origin.x+cone.nx*along+cone.px*spread;
  const cy=cone.origin.y+cone.ny*along+cone.py*spread+Math.sin(now*.0024+i)* (1.2+depth*2.4);
  if(cx<x||cx>x+w||cy<portalY||cy>portalY+h)continue;
  if(blockedBehind(cone,cx,cy,occluders)>.35)continue;
  const size=(fog?1.4:1.1)+depth*(fog?5.6:3.4);
  const a=power*(.10+.28*noise(i,8.2,now))*(1-t*.28)*(fog?.9:.55);
  const mote=ctx.createRadialGradient(cx,cy,0,cx,cy,size);
  mote.addColorStop(0,'rgba(255,240,210,'+a+')');
  mote.addColorStop(.45,'rgba(255,226,180,'+(a*.35)+')');
  mote.addColorStop(1,'rgba(255,220,170,0)');
  ctx.fillStyle=mote;ctx.beginPath();ctx.arc(cx,cy,size,0,Math.PI*2);ctx.fill();
 }
 ctx.restore();
 ctx.save();
 ctx.beginPath();ctx.rect(x,portalY,w,h);ctx.clip();
 ctx.globalCompositeOperation='multiply';
 for(const o of occluders){
  const box=occluderBox(o);if(!box)continue;
  const hit=segmentHitsBox(cone.origin.x,cone.origin.y,box.cx,box.feet-box.body*.2,box.left,box.top,box.right,box.bottom);
  if(!hit)continue;
  const awayX=box.cx-cone.origin.x,awayY=box.feet-cone.origin.y,span=Math.hypot(awayX,awayY)||1;
  const sx=box.cx+awayX/span*box.body*.95,sy=box.feet+Math.max(10,awayY/span*box.body*.42);
  const shade=ctx.createLinearGradient(box.cx,box.feet,sx,sy);
  shade.addColorStop(0,'rgba(18,16,14,.34)');
  shade.addColorStop(1,'rgba(18,16,14,0)');
  ctx.fillStyle=shade;
  ctx.beginPath();
  ctx.moveTo(box.cx-box.body*.10,box.feet-2);
  ctx.lineTo(sx-box.body*.20,sy);
  ctx.lineTo(sx+box.body*.20,sy);
  ctx.lineTo(box.cx+box.body*.10,box.feet-2);
  ctx.closePath();ctx.fill();
 }
 ctx.restore();
}

export function drawDirectionalShadows(ctx,aperture,portalY,uv,occluders=[]){
 if(!uv?.on||!occluders?.length)return;
 const cone=flashlightCone(aperture,portalY,uv);
 const [x,,w,h]=aperture;
 ctx.save();
 ctx.beginPath();ctx.rect(x,portalY,w,h);ctx.clip();
 ctx.globalCompositeOperation='multiply';
 for(const o of occluders){
  const box=occluderBox(o);if(!box)continue;
  const awayX=box.cx-cone.origin.x,awayY=(box.feet-box.body*.2)-cone.origin.y,span=Math.hypot(awayX,awayY)||1;
  const reach=box.body*(1.4+.8*Math.min(1.6,span/Math.max(1,cone.len)));
  const sx=box.cx+awayX/span*reach,sy=box.feet+Math.max(8,awayY/span*reach*.35);
  const shade=ctx.createLinearGradient(box.cx,box.feet-box.body*.08,sx,sy);
  shade.addColorStop(0,'rgba(10,10,10,.40)');
  shade.addColorStop(1,'rgba(10,10,10,0)');
  ctx.fillStyle=shade;
  ctx.beginPath();
  ctx.moveTo(box.cx-box.body*.12,box.feet);
  ctx.lineTo(sx-box.body*.24,sy);
  ctx.lineTo(sx+box.body*.24,sy);
  ctx.lineTo(box.cx+box.body*.12,box.feet);
  ctx.closePath();ctx.fill();
 }
 ctx.restore();
}

export function drawLitEntityResponse(ctx,projection,uv,aperture,portalY){
 if(!uv?.on||!projection)return;
 const cone=flashlightCone(aperture,portalY,uv);
 const cx=projection.cx,cy=projection.feet-projection.body*.48;
 const vx=cx-cone.origin.x,vy=cy-cone.origin.y;
 const span=Math.max(1,cone.len),t=clamp((vx*cone.nx+vy*cone.ny)/span,0,1.4);
 const dist=Math.hypot(cx-(cone.origin.x+cone.nx*t*span),cy-(cone.origin.y+cone.ny*t*span));
 const width=cone.near+(cone.far-cone.near)*Math.min(1,t);
 if(!Number.isFinite(dist)||!Number.isFinite(width)||width<=0||dist>width*1.15)return;
 const power=Number(uv.power??uv.battery??1);
 const lit=clamp(1-dist/(width*1.15))*(Number.isFinite(power)?power:1);
 if(!Number.isFinite(lit)||lit<.08)return;
 const side=Math.sign((cx-cone.origin.x)*cone.px+(cy-cone.origin.y)*cone.py)||1;
 ctx.save();
 ctx.globalCompositeOperation='screen';
 const rim=ctx.createLinearGradient(cx-side*projection.body*.22,cy,cx+side*projection.body*.18,cy);
 rim.addColorStop(0,'rgba(255,226,170,'+(.16*lit)+')');
 rim.addColorStop(.55,'rgba(255,214,150,'+(.05*lit)+')');
 rim.addColorStop(1,'rgba(255,200,140,0)');
 ctx.fillStyle=rim;
 ctx.beginPath();
 ctx.ellipse(cx,projection.feet-projection.body*.48,projection.body*.20,projection.body*.46,0,0,Math.PI*2);
 ctx.fill();
 ctx.restore();
}

export function drawUvHand(ctx,W,H,hand,uv){
 const pose=flashlightHandPose(W,H,hand,uv);
 if(!pose)return;
 ctx.save();
 ctx.translate(pose.x,pose.y);
 ctx.rotate(pose.tilt);
 ctx.globalAlpha=uv.on?.98:.84;
 ctx.drawImage(hand,-pose.hw*.50,-pose.hh,pose.hw,pose.hh);
 ctx.restore();
}
