import {bloodDecalImage} from './blood-decal-tone.mjs';
const noise=n=>{let x=Math.imul(n+23,0x45d9f3b);x=Math.imul(x^(x>>>16),0x45d9f3b);return ((x^(x>>>16))>>>0)/4294967296;};
const hash=s=>{let h=2166136261;for(const c of String(s)){h^=c.charCodeAt(0);h=Math.imul(h,16777619);}return h>>>0;};
function crackLine(ctx,seed,len){
 ctx.beginPath();ctx.moveTo(0,0);
 let x=0,y=0,ang=(noise(seed)-.5)*.5;
 const steps=5+Math.floor(noise(seed+3)*3);
 for(let s=1;s<=steps;s++){
  ang+=(noise(seed+s*11)-.5)*.55;
  const step=len/steps*(.75+noise(seed+s*5)*.5);
  x+=Math.cos(ang)*step;y+=Math.sin(ang)*step;ctx.lineTo(x,y);
 }
 ctx.stroke();
 return {x,y,ang};
}
export function createGlassDamage(reg){
 let key=null,stage=null,clock=-1,marks=[],seen=new Set();
 function update(s){
  if(s.seed!==key||s.stage!==stage||s.now<clock){key=s.seed;stage=s.stage;marks=[];seen.clear();}
  clock=s.now;
  if(s.phase!=='sealed'||s.doorProgress>0||s.travel)return;
  for(const threat of s.doorThreats??[]){
   const hit=threat.hit;if(!hit||!['glass','scratch'].includes(hit.kind)||hit.coupling<.5||hit.at>s.now)continue;
   const id=[s.stage,s.floor,threat.id,hit.at,hit.index,hit.kind].join(':');if(seen.has(id))continue;seen.add(id);
   const actor=(s.heldActors??[]).find(a=>a.id===threat.id),role=actor?.appearance??threat.id;
   const side=hit.side<0?0:1,[l,t,r,b]=reg.windowBoxes[side],seed=hash(role+':'+hit.kind+':'+hit.index);
   marks.push({id,side:hit.side,kind:hit.kind,role,seed,x:l+22+noise(seed)*Math.max(24,r-l-44),y:t+28+noise(seed+9)*Math.max(28,b-t-70),at:hit.at,index:hit.index});
  }
 }
 function draw(ctx,side,px,py,pw,ph,parts,bloodMarks,now){
  const i=side<0?0:1,[l,t,r,b]=reg.windowBoxes[i],sx=pw/reg.doorWidths[i],sy=ph/reg.aperture[3];
  const bloody=(bloodMarks??[]).some(m=>m.side===side),hand=parts?.['blood-handprint']?bloodDecalImage(parts['blood-handprint']):null;
  ctx.save();ctx.translate(px,py);ctx.scale(sx,sy);ctx.filter='none';
  ctx.beginPath();ctx.roundRect(l+3,t+3,r-l-6,b-t-6,9);ctx.clip();
  for(const m of marks.filter(m=>m.side===side)){
   ctx.save();ctx.translate(m.x,m.y);
   if(m.kind==='scratch'){
    const prints=1+(m.seed%2);
    for(let k=0;k<prints;k++){
     const ox=(noise(m.seed+k*19)-.5)*70,oy=(noise(m.seed+k*23)-.5)*90,rot=(noise(m.seed+k*7)-.5)*.7,sc=.82+noise(m.seed+k)*.28;
     ctx.save();ctx.translate(ox,oy);ctx.rotate(rot);ctx.globalAlpha=.9;
     if(hand)ctx.drawImage(hand,-48*sc,-58*sc,96*sc,116*sc);
     else{ctx.fillStyle='rgba(92,12,12,.78)';ctx.beginPath();ctx.ellipse(0,8,22*sc,28*sc,0,0,Math.PI*2);ctx.fill();}
     ctx.restore();
    }
   }else{
    const primary=2+(m.seed%2);ctx.lineCap='butt';ctx.lineJoin='miter';
    ctx.fillStyle=bloody?'rgba(48,10,10,.55)':'rgba(18,22,24,.42)';ctx.beginPath();ctx.ellipse(0,0,3.1,2.4,noise(m.seed)*1.2,0,Math.PI*2);ctx.fill();
    ctx.fillStyle=bloody?'rgba(170,48,36,.35)':'rgba(255,255,255,.55)';ctx.beginPath();ctx.ellipse(-.6,-.5,1.4,1.1,0,0,Math.PI*2);ctx.fill();
    for(let ring=0;ring<2;ring++){
     const rad=8+ring*7+noise(m.seed+ring*4)*4,start=noise(m.seed+ring*8)*Math.PI*2,sweep=.9+noise(m.seed+ring*6)*1.1;
     ctx.strokeStyle=bloody?'rgba(70,16,14,.55)':'rgba(28,34,36,.55)';ctx.lineWidth=1.05;
     ctx.beginPath();ctx.arc(0,0,rad,start,start+sweep);ctx.stroke();
     ctx.strokeStyle=bloody?'rgba(168,42,32,.28)':'rgba(236,244,248,.42)';ctx.lineWidth=.45;
     ctx.beginPath();ctx.arc(.4,-.3,rad,start,start+sweep);ctx.stroke();
    }
    for(let k=0;k<primary;k++){
     const heading=noise(m.seed+k*17)*Math.PI*2+(k?1.7+noise(m.seed+k)*.6:0),len=78+noise(m.seed+k*9)*92;
     ctx.save();ctx.rotate(heading);
     ctx.strokeStyle=bloody?'rgba(42,8,8,.86)':'rgba(22,28,30,.82)';ctx.lineWidth=1.35+noise(m.seed+k)*.4;
     const tip=crackLine(ctx,m.seed+k*31,len);
     ctx.save();ctx.translate(.55,-.4);ctx.strokeStyle=bloody?'rgba(176,52,40,.32)':'rgba(244,250,252,.7)';ctx.lineWidth=.5;
     crackLine(ctx,m.seed+k*31,len);ctx.restore();
     const forks=1+(noise(m.seed+k*13)>.45?1:0);
     for(let f=0;f<forks;f++){
      const along=.28+noise(m.seed+k*21+f)*.5;
      ctx.save();ctx.translate(tip.x*along,tip.y*along);ctx.rotate((noise(m.seed+k*27+f)>.5?1:-1)*(.55+noise(m.seed+k*19+f)*.45));
      ctx.strokeStyle=bloody?'rgba(42,8,8,.7)':'rgba(22,28,30,.68)';ctx.lineWidth=.85;
      crackLine(ctx,m.seed+k*41+f*7,28+noise(m.seed+k+f)*36);
      ctx.translate(.4,-.3);ctx.strokeStyle=bloody?'rgba(176,52,40,.24)':'rgba(244,250,252,.48)';ctx.lineWidth=.4;
      crackLine(ctx,m.seed+k*41+f*7,28+noise(m.seed+k+f)*36);ctx.restore();
     }
     ctx.restore();
    }
   }
   ctx.restore();
  }
  ctx.restore();
 }
 return {update,draw,inspect:()=>marks.map(m=>({...m}))};
}
