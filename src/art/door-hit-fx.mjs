import {bloodDecalImage} from './blood-decal-tone.mjs';
const rand=n=>{let x=Math.imul(n+19,0x45d9f3b);x=Math.imul(x^(x>>>16),0x45d9f3b);return ((x^(x>>>16))>>>0)/4294967296;};
export function hitShake(kind,strength=1){
 if(kind==='heavier')return 5.2*strength;
 if(kind==='heavy')return 2.6*strength;
 if(kind==='menace')return 1.6*strength;
 if(kind==='light')return .7*strength;
 if(kind==='jar')return 1.3*strength;
 return strength;
}
export function lampFlicker(threats,now,reduced=false){
 let power=1;
 for(const t of threats??[]){
  const hit=t.hit;if(!hit||hit.kind!=='blackout')continue;
  const age=now-hit.at;if(age<0||age>720)continue;
  const beat=age<70?.18:age<130?.92:age<190?.28:age<250?.8:age<340?.12:age<430?.7:age<520?.35:1;
  power=Math.min(power,reduced?Math.max(.55,beat):beat);
 }
 return power;
}
export function drawHitSparks(ctx,reg,threats,now,reduced=false){
 const [x,y,w,h]=reg.aperture,[lw]=reg.doorWidths;
 for(const t of threats??[]){
  const hit=t.hit,age=now-(hit?.at??Infinity),jar=hit?.kind==='jar',spark=hit?.kind==='sparks';
  if(!hit||!(spark||jar)||age<0||age>(spark?560:380))continue;
  const origins=jar?[[x+10,y+h*.38],[x+w-10,y+h*.42],[x+lw,y+h*.5],[x+w+92,y+h*.58],[x+w+124,y+h*.74]]:spark?[[x+w+88,y+h*.56],[x+w+126,y+h*.72],[x+lw,y+h*.2]]:[[x+8,y+10],[x+w-8,y+10]];
  const n=reduced?3:spark?7:8,span=spark?560:380,u=age/span;
  ctx.save();ctx.globalCompositeOperation='screen';ctx.lineCap='round';
  for(let k=0;k<origins.length;k++){
   const [ox,oy]=origins[k],glow=ctx.createRadialGradient(ox,oy,0,ox,oy,reduced?12:spark?48:30);
   glow.addColorStop(0,'rgba(255,252,230,'+((spark?1:.7)*(1-u))+')');glow.addColorStop(.35,'rgba(255,186,70,'+(.7*(1-u))+')');glow.addColorStop(1,'rgba(255,90,20,0)');
   ctx.fillStyle=glow;ctx.fillRect(ox-(spark?56:30),oy-(spark?56:30),spark?112:60,spark?112:60);
   for(let j=0;j<n;j++){
    const sparkT=age/1000,dx=(rand(hit.index*31+k*17+j)-.5)*(spark?210:180),dy=30+rand(hit.index*13+j)*(spark?110:80),px=ox+dx*sparkT,py=oy+dy*sparkT+320*sparkT*sparkT;
    ctx.globalAlpha=(1-u)*(.78+j/n*.22);ctx.strokeStyle=j%2?'#ffe7a8':'#fffef4';ctx.lineWidth=j%2?(spark?2.6:1.8):(spark?4.2:2.6);
    ctx.beginPath();ctx.moveTo(px,py);ctx.lineTo(px-dx*.12,py-(dy+560*sparkT)*.12);ctx.stroke();
   }
  }
  ctx.restore();
 }
}
export function drawShortSmoke(ctx,reg,threats,now,where='door',held=[]){
 const [x,y,w,h]=reg.aperture,seen=new Set();
 const events=[...(threats??[]).map(t=>t.hit).filter(Boolean),...held];
 for(const hit of events){
  const age=now-(hit?.at??Infinity),spark=hit?.kind==='sparks',black=hit?.kind==='blackout',key=hit?.kind+':'+hit?.at;
  if(!hit||!(spark||black)||age<0||age>(black?2200:1700)||seen.has(key))continue;seen.add(key);
  if(spark&&where==='door')continue;
  const span=black?2200:1700,u=age/span,fade=u<.12?u/.12:Math.max(0,1-(u-.12)/.88);
  const spots=where==='panel'?[[x+w+108,y+h*.62],[x+w+138,y+h*.76]]:[[x+22,y+h*.32],[x+w-22,y+h*.38],[x+w*.5,y+h*.2]];
  ctx.save();
  ctx.globalCompositeOperation='screen';
  for(const [ox,oy] of spots){
   const glow=ctx.createRadialGradient(ox,oy,0,ox,oy,where==='panel'?34:42);
   glow.addColorStop(0,'rgba(255,168,72,'+(.55*fade)+')');glow.addColorStop(.45,'rgba(90,170,255,'+(.22*fade)+')');glow.addColorStop(1,'rgba(40,80,140,0)');
   ctx.fillStyle=glow;ctx.fillRect(ox-48,oy-48,96,96);
  }
  ctx.globalCompositeOperation='source-over';
  for(const [ox,oy] of spots)for(let i=0;i<7;i++){
   const drift=(rand(hit.index*9+i)-.5)*28,px=ox+drift+Math.sin(age*.004+i)*10,py=oy-8-u*(56+i*16)-i*5,r=26+i*9+u*34;
   const g=ctx.createRadialGradient(px,py,0,px,py,r);
   g.addColorStop(0,'rgba(214,208,198,'+(.62*fade)+')');g.addColorStop(.45,'rgba(168,162,154,'+(.34*fade)+')');g.addColorStop(1,'rgba(140,136,130,0)');
   ctx.fillStyle=g;ctx.fillRect(px-r,py-r,r*2,r*2);
  }
  ctx.restore();
 }
}
export function bloodVisionAmount(threats,now,heldAt=-1e9){
 let at=heldAt;
 for(const t of threats??[]){
  const hit=t.hit;
  if(hit?.kind==='blood-slather-2'&&(hit.index??0)>=1)at=Math.max(at,hit.at);
 }
 const age=now-at;if(age<0||age>4200)return {amount:0,at,age,fly:0,clear:0};
 const fly=Math.min(1,age/520),clear=age<1400?0:Math.min(1,(age-1400)/2800),amount=clear>=1?0:1;
 return {amount,at,age,fly,clear};
}
export function drawBloodVision(ctx,canvas,vision,parts){
 const amount=typeof vision==='number'?vision:vision?.amount??0,fly=typeof vision==='number'?1:vision?.fly??0,clear=typeof vision==='number'?0:vision?.clear??0,age=typeof vision==='number'?800:vision?.age??0;
 if(amount<=0&&fly<=0)return;
 const w=canvas.width,h=canvas.height;
 if(!drawBloodVision.buf)drawBloodVision.buf=document.createElement('canvas');
 const buf=drawBloodVision.buf;if(buf.width!==w||buf.height!==h){buf.width=w;buf.height=h;}
 buf.getContext('2d').drawImage(canvas,0,0);
 ctx.save();ctx.setTransform(1,0,0,1,0,0);
 if(fly<1){
  const k=fly*fly*(3-2*fly);
  ctx.fillStyle='rgba(78,6,6,'+(.16*k)+')';ctx.fillRect(0,0,w,h);
  const spray=parts?.['blood-streaks']?bloodDecalImage(parts['blood-streaks']):null;
  for(let i=0;i<8;i++){
   const ang=i*.78+.2,dist=(.06+k*.7)*Math.min(w,h)*(.22+(i%4)*.1),px=w*.5+Math.cos(ang)*dist,py=h*.46+Math.sin(ang)*dist*.7,sz=90+k*(220+i*28);
   ctx.save();ctx.translate(px,py);ctx.rotate(ang);ctx.globalAlpha=.35+.6*k;
   if(spray)ctx.drawImage(spray,-sz/2,-sz/2,sz,sz);
   else{ctx.strokeStyle='rgba(92,8,8,.8)';ctx.lineWidth=3+k*7;ctx.beginPath();ctx.moveTo(0,-sz*.2);ctx.lineTo(sz*.08,sz*.35);ctx.stroke();}
   ctx.restore();
  }
 }else{
  ctx.filter='blur('+(12*amount)+'px)';ctx.drawImage(buf,0,0);ctx.filter='none';
  ctx.fillStyle='rgba(72,6,6,'+(.42*amount)+')';ctx.fillRect(0,0,w,h);
  if(clear>0){
   const edge=h*clear,band=Math.min(90,h*.12);
   ctx.drawImage(buf,0,0,w,Math.max(0,edge-band),0,0,w,Math.max(0,edge-band));
   for(let i=0;i<8;i++){
    const y0=Math.max(0,edge-band)+band*i/8,y1=Math.max(0,edge-band)+band*(i+1)/8;
    ctx.globalAlpha=1-i/8;ctx.drawImage(buf,0,y0,w,Math.max(1,y1-y0),0,y0,w,Math.max(1,y1-y0));
   }
  }
 }
 ctx.restore();
}
export function drawScratchMarks(){}
export function drawHitSmoke(ctx,reg,threats,now){
 const [x,y,w,h]=reg.aperture;
 for(const t of threats??[]){
  const hit=t.hit,age=now-(hit?.at??Infinity);if(!hit||hit.kind!=='heavier'||age<0||age>1400)continue;
  const u=age/1400,side=hit.side<0?-1:1,ox=x+w/2+side*w*.18,oy=y+h*.42;
  ctx.save();
  for(let i=0;i<7;i++){
   const px=ox+side*(8+i*7)+Math.sin(age*.004+i)*10,py=oy-u*(40+i*18)-i*6,r=16+i*7+u*22;
   const g=ctx.createRadialGradient(px,py,0,px,py,r);g.addColorStop(0,'rgba(48,44,40,'+(.28*(1-u))+')');g.addColorStop(1,'rgba(48,44,40,0)');
   ctx.fillStyle=g;ctx.fillRect(px-r,py-r,r*2,r*2);
  }
  ctx.restore();
 }
}
export function drawCabinSeep(ctx,reg,seeps,now){
 if(!seeps?.length)return;
 const [x,y,w,h]=reg.aperture;
 ctx.save();ctx.beginPath();ctx.rect(x,y+h-8,w,78);ctx.clip();
 for(const m of seeps){
  const age=now-m.at;if(age<400)continue;
  const t=Math.min(1,(age-400)/1800),heavy=['blood-heavy','blood-slather','blood-slather-2'].includes(m.sourceKind??m.kind),spread=(heavy?28:18)+(heavy?46:22)*t*(m.spread??1);
  ctx.globalAlpha=(heavy?.78:.55)*t;ctx.fillStyle='#5a1010';
  ctx.beginPath();ctx.ellipse(x+w*.5+(m.side<0?-36:36),y+h+6,spread, (heavy?8:5)+ (heavy?9:4)*t,0,0,Math.PI*2);ctx.fill();
  if(heavy){ctx.globalAlpha=.42*t;ctx.beginPath();ctx.ellipse(x+w*.5+(m.side<0?-18:18),y+h+14,spread*.7,6+5*t,0,0,Math.PI*2);ctx.fill();}
 }
 ctx.restore();
}
