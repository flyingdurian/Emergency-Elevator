// Authored weather and fire overlays. Fire does not injure. Rain reflections
// belong on storm, leak, and muddy-water floors.
const rand=i=>{let x=Math.imul(i+1,0x45d9f3b);x=Math.imul(x^(x>>>16),0x45d9f3b);return ((x^(x>>>16))>>>0)/4294967296;};

export function drawStageWeather(ctx,aperture,portalY,format,now,reduced=false){
 if(!format)return;
 const [x,,w,h]=aperture;
 ctx.save();ctx.beginPath();ctx.rect(x,portalY,w,h);ctx.clip();
 if(format==='fire'||format==='fire-1'||format==='fire-2')drawFire(ctx,x,portalY,w,h,now,reduced,format);
 if(format==='rain'||format==='rain-muddy')drawRain(ctx,x,portalY,w,h,now,reduced,format==='rain-muddy');
 if(format==='smoke'||format==='smoke-screen')drawSmokeVeil(ctx,x,portalY,w,h,now,format==='smoke-screen');
 if(format==='exhaust-1'||format==='exhaust-2'||format==='burst-pipe')drawExhaust(ctx,x,portalY,w,h,now,format);
 if(format==='leak-clear'||format==='leak-muddy')drawLeak(ctx,x,portalY,w,h,now,format==='leak-muddy');
 ctx.restore();
}

function drawFire(ctx,x,y,w,h,now,reduced,format){
 ctx.save();ctx.globalCompositeOperation='screen';
 const pulse=.55+.2*Math.sin(now*.007),hot=format==='fire-2'?1.18:.92;
 const glow=ctx.createLinearGradient(x,y+h,x,y);
 glow.addColorStop(0,'rgba(255,92,18,'+(.22*pulse*hot)+')');
 glow.addColorStop(.45,'rgba(255,140,40,'+(.10*pulse*hot)+')');
 glow.addColorStop(1,'rgba(255,180,70,0)');
 ctx.fillStyle=glow;ctx.fillRect(x,y,w,h);
 if(!reduced){
  const count=format==='fire-2'?36:28;
  for(let i=0;i<count;i++){
   const t=(now*.04+i*17)%1000/1000,px=x+w*(.08+rand(i)* .84),py=y+h*(.92-t*.7),a=(1-t)*(.35+rand(i+9)*.4);
   ctx.fillStyle='rgba(255,'+(140+rand(i+3)*80|0)+',60,'+a+')';
   ctx.fillRect(px,py,1.4,2.6);
  }
 }
 ctx.restore();
}

function drawRain(ctx,x,y,w,h,now,reduced,muddy=false){
 ctx.save();
 ctx.strokeStyle=muddy?'rgba(150,132,96,.30)':'rgba(186,210,230,.28)';ctx.lineWidth=1.1;ctx.lineCap='round';
 const count=reduced?18:46;
 for(let i=0;i<count;i++){
  const fall=((now*.18+i*37)%(h+40));
  const px=x+((i*53+now*.03)%w),py=y+fall-20;
  ctx.beginPath();ctx.moveTo(px,py);ctx.lineTo(px-3,py+14);ctx.stroke();
 }
 if(muddy){ctx.fillStyle='rgba(62,48,28,.18)';ctx.fillRect(x,y+h*.72,w,h*.28);}
 ctx.restore();
}

function drawSmokeVeil(ctx,x,y,w,h,now,heavy=false){
 ctx.save();
 const drift=Math.sin(now*.0007)*w*.04;
 const veil=ctx.createRadialGradient(x+w*.5+drift,y+h*.42,h*.08,x+w*.5,y+h*.5,h*.72);
 veil.addColorStop(0,'rgba(18,20,22,'+(heavy?.10:.08)+')');
 veil.addColorStop(.55,'rgba(12,14,16,'+(heavy?.28:.28)+')');
 veil.addColorStop(1,'rgba(8,9,10,'+(heavy?.40:.46)+')');
 ctx.fillStyle=veil;ctx.fillRect(x,y,w,h);
 ctx.restore();
}

function drawExhaust(ctx,x,y,w,h,now,format){
 ctx.save();
 const dark=format==='exhaust-2'||format==='burst-pipe';
  const jets=format==='exhaust-1'?3:4;
 ctx.strokeStyle=dark?'rgba(48,44,40,.55)':'rgba(92,96,98,.42)';ctx.lineWidth=3;
 for(let i=0;i<jets;i++){
  const px=x+w*(.18+i*.22),py=y+h*(.16+(i%2)*.08);
  ctx.beginPath();ctx.moveTo(px,y+h*.06);ctx.lineTo(px,py);ctx.stroke();
  const drift=Math.sin(now*.0013+i)*w*.03;
  const mist=ctx.createRadialGradient(px+drift,py+h*.16,h*.02,px,py+h*.30,h*(dark?.40:.32));
  mist.addColorStop(0,dark?'rgba(36,32,28,.52)':'rgba(210,216,218,.38)');
  mist.addColorStop(.55,dark?'rgba(18,16,14,.30)':'rgba(176,186,190,.18)');
  mist.addColorStop(1,'rgba(10,10,10,0)');
  ctx.fillStyle=mist;ctx.beginPath();ctx.ellipse(px+drift,py+h*.24,w*.18,h*.32,0,0,Math.PI*2);ctx.fill();
 }
 ctx.restore();
}

function drawLeak(ctx,x,y,w,h,now,muddy=false){
 ctx.save();
 ctx.strokeStyle=muddy?'rgba(92,74,46,.42)':'rgba(176,206,220,.34)';ctx.lineWidth=1.4;
 for(let i=0;i<5;i++){
  const px=x+w*(.22+i*.14),fall=((now*.12+i*41)%(h*.7));
  ctx.beginPath();ctx.moveTo(px,y+h*.08);ctx.lineTo(px+1,y+h*.08+fall);ctx.stroke();
 }
 const wet=ctx.createLinearGradient(x,y+h*.70,x,y+h);
 wet.addColorStop(0,'rgba(90,110,120,0)');
 wet.addColorStop(.45,muddy?'rgba(62,48,28,.22)':'rgba(120,150,166,.14)');
 wet.addColorStop(1,muddy?'rgba(48,36,22,.30)':'rgba(96,128,142,.18)');
 ctx.fillStyle=wet;ctx.fillRect(x,y+h*.70,w,h*.30);
 ctx.restore();
}

export function drawRainReflections(){}

export function drawWaterSplashes(ctx,aperture,portalY,runners,project,now){
 if(!runners?.length)return;
 const [x,,w,h]=aperture;
 ctx.save();ctx.beginPath();ctx.rect(x,portalY,w,h);ctx.clip();
 for(const r of runners){
  const p=project(r);if(!p)continue;
  const cx=p.cx??p.x,feet=p.feet??(p.y+p.h),body=p.body??p.h;
  if(!Number.isFinite(cx)||!Number.isFinite(feet))continue;
  const step=((r.motion?.contactIndex??r.motion?.frame??0)%2);
  const kick=step?1:.35;
  for(let i=0;i<7;i++){
   const a=(i/7)*Math.PI-Math.PI,reach=body*(.04+.05*kick)*(0.6+rand(i+Math.floor(now/90))*.8);
   const px=cx+Math.cos(a)*reach,py=feet-Math.abs(Math.sin(a))*reach*1.4-kick*body*.03;
   ctx.fillStyle='rgba(186,214,226,'+(.18+.22*kick)+')';
   ctx.fillRect(px,py,1.6,2.4);
  }
 }
 ctx.restore();
}

export function drawTensionWeather(ctx,W,H,tension,now,reduced=false){
 if(!tension)return;
 if(tension.fog>0){
  const a=tension.fog*(reduced?.18:.34);
  const fog=ctx.createRadialGradient(W*.5,H*.48,H*.12,W*.5,H*.5,H*.7);
  fog.addColorStop(0,'rgba(10,12,14,0)');
  fog.addColorStop(1,'rgba(8,10,12,'+a+')');
  ctx.fillStyle=fog;ctx.fillRect(0,0,W,H);
 }
 if(tension.flicker&&!reduced){
  const dip=Math.sin(now*.031)>.72?.16:Math.sin(now*.019)<-.8?.1:0;
  if(dip){ctx.fillStyle='rgba(0,0,0,'+dip+')';ctx.fillRect(0,0,W,H);}
 }
}
