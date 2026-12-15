import {bloodDecalImage} from './blood-decal-tone.mjs';
// Pane occlusion is temporary; seal leakage is independent and longer lived.
export const GLASS_BLOOD_MS=5000,SEEP_MS=10000;
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
export function impactOnGlass(reg,projection,hit){
 if(!projection||!hit||!['scratch','punch','ram','headbang'].includes(hit.kind))return null;
 const [x,y]=reg.aperture,[lw]=reg.doorWidths,i=hit.side<0?0:1,[l,t,r,b]=reg.windowBoxes[i];
 const px=projection.cx-x-(i?lw:0),py=projection.feet-y-projection.body*({headbang:.90,punch:.72,ram:.70,scratch:.68}[hit.kind]);
 if(px<l+5||px>r-5||py<t+5||py>b-5)return null;
 return {side:hit.side,x:px,y:py,kind:hit.kind,at:hit.at,strength:hit.strength,index:hit.index};
}
export function glassBloodAppearance(mark,now){
 const age=Math.max(0,now-mark.at);
 return {alpha:age>=GLASS_BLOOD_MS?0:Math.min(1,(GLASS_BLOOD_MS-age)/1100)*(.87+.12*mark.strength),drip:Math.min(150,age*.036)};
}
export function sealLeak(reg,m){
 const [l,t,r,b]=reg.windowBoxes[m.side<0?0:1],near=Math.min(m.x-l,r-m.x,b-m.y);
 if(m.strength<.6||near>85||m.index%2!==0)return null;
 const edge=m.x-l<r-m.x?l:r;
 return {...m,x:edge,y:clamp(m.y,t,b),kind:'seep',at:m.at+350};
}
export function seepAppearance(m,now){const age=now-m.at;return {alpha:age<0||age>=SEEP_MS?0:Math.min(1,age/300,(SEEP_MS-age)/1400)*.84,drip:clamp(age*.022,0,160)};}
const noise=n=>{let x=Math.imul(n+17,0x45d9f3b);x=Math.imul(x^(x>>>16),0x45d9f3b);return ((x^(x>>>16))>>>0)/4294967296;};
export function createGlassBlood(reg){
 let key=null,clock=-1,marks=[],seep=[],seen=new Set();
 function update(s,project){
  // These deposits belong to the moving door leaves, not the hallway.
  if(s.seed!==key||s.now<clock){key=s.seed;marks=[];seep=[];seen.clear();}
  clock=s.now;marks=marks.filter(m=>s.now-m.at<GLASS_BLOOD_MS);seep=seep.filter(m=>s.now-m.at<SEEP_MS);
  if(s.phase!=='sealed'||s.doorProgress>0||s.travel)return;
  for(const threat of s.doorThreats??[]){
   const hit=threat.hit;if(!hit||hit.coupling<.9||hit.at>s.now||s.now-hit.at>=GLASS_BLOOD_MS)continue;
   const actor=(s.heldActors??[]).find(a=>a.id===threat.id&&a.contact&&!a.retreating);
   if(!actor||actor.bloodEffects===false)continue;
   const id=[s.stage,s.floor,threat.id,hit.at,hit.index].join(':');if(seen.has(id))continue;seen.add(id);
   const p=project(actor),m=impactOnGlass(reg,p,hit);
   if(m){marks.push({...m,id});const leak=sealLeak(reg,m);if(leak)seep.push({...leak,id});}
   else if(p&&hit.strength>=.8&&hit.index%2===0){
    const [x,y]=reg.aperture,[lw]=reg.doorWidths,seam=x+lw;
    if(Math.abs(p.cx-seam)<30){const py=clamp(p.feet-y-p.body*(hit.kind==='headbang'?.90:.70),35,reg.aperture[3]-30);
     seep.push({id,side:hit.side,x:hit.side<0?lw-4:4,y:py,kind:'seep',at:hit.at+350,strength:hit.strength,index:hit.index});}
   }
   if(marks.length>18)marks.shift();if(seep.length>12)seep.shift();
  }
 }
 function draw(ctx,side,px,py,pw,ph,parts,now){
  const i=side<0?0:1,[l,t,r,b]=reg.windowBoxes[i],sx=pw/reg.doorWidths[i],sy=ph/reg.aperture[3],part=parts?.['blood-streaks'];
  if(!part)return;
  const im=bloodDecalImage(part);
  ctx.save();ctx.translate(px,py);ctx.scale(sx,sy);ctx.filter='none';
  ctx.save();ctx.beginPath();ctx.roundRect(l+3,t+3,r-l-6,b-t-6,9);ctx.clip();
  for(const m of marks.filter(m=>m.side===side)){
   const a=glassBloodAppearance(m,now);if(a.alpha<=0)continue;
   const size=m.kind==='scratch'?85:135+100*m.strength;
   // Use multiple irregular source splashes at the point of collision, not
   // a full-window colored wash or a relocated off-window strike.
   ctx.globalAlpha=a.alpha;
   const hand=parts?.['blood-handprint'];
   if(m.kind==='scratch'&&hand)ctx.drawImage(bloodDecalImage(hand),m.x-45,m.y-55,90,110);
   else{
    for(let j=0;j<6;j++){
     const ang=noise(m.index*29+j)*Math.PI*2,rad=j?size*(.12+.22*noise(j+73)):0,sz=size*(j?.45:.86);
     ctx.save();ctx.translate(m.x+Math.cos(ang)*rad,m.y+Math.sin(ang)*rad);ctx.rotate(ang);ctx.drawImage(im,-sz/2,-sz/2,sz,sz);ctx.restore();
    }
    ctx.drawImage(im,im.width*.25,im.height*.45,im.width*.14,im.height*.15,m.x-size*.22,m.y-size*.18,size*.44,size*.36);
   }
   for(let j=0;j<4;j++){const v=noise(m.index*13+j+91),xx=m.x+(v-.5)*size*.7,len=a.drip*(.35+.65*v);ctx.globalAlpha=a.alpha*(.58+.35*v);ctx.drawImage(im,im.width*.25,im.height*.45,im.width*.14,im.height*.15,xx-3,m.y+size*.12,5+7*v,10+len);}
  }
  ctx.restore();
  // Leakage remains on the narrow registered gasket, outside the glass clip.
  for(const m of seep.filter(m=>m.side===side)){
   const a=seepAppearance(m,now);if(a.alpha<=0)continue;ctx.save();ctx.beginPath();ctx.rect(m.x-9,t-5,18,b-t+175);ctx.clip();
   ctx.globalAlpha=a.alpha;ctx.drawImage(im,im.width*.25,im.height*.45,im.width*.14,im.height*.15,m.x-5,m.y-4,10,12+a.drip);ctx.restore();
  }
  ctx.restore();
 }
 return {update,draw,inspect:()=>marks.map(m=>({...m,...glassBloodAppearance(m,clock)})),inspectSeep:()=>seep.map(m=>({...m,...seepAppearance(m,clock)}))};
}
