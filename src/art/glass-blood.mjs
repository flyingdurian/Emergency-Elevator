import {bloodDecalImage} from './blood-decal-tone.mjs';
// Pane occlusion is temporary; seal leakage is independent and longer lived.
export const GLASS_BLOOD_MS=6000,SEEP_MS=13000;
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
export function impactOnGlass(reg,projection,hit){
 if(!projection||!hit||!['punch','ram','headbang','blood','blood-smear','blood-heavy','blood-slather','blood-slather-2'].includes(hit.kind))return null;
 const [x,y]=reg.aperture,[lw]=reg.doorWidths,i=hit.side<0?0:1,[l,t,r,b]=reg.windowBoxes[i];
 const px=projection.cx-x-(i?lw:0),py=projection.feet-y-projection.body*({headbang:.90,punch:.72,ram:.70,blood:.7,'blood-smear':.68,'blood-heavy':.72,'blood-slather':.7,'blood-slather-2':.7}[hit.kind]??.7);
 if(px<l+5||px>r-5||py<t+5||py>b-5)return null;
 return {side:hit.side,x:px,y:py,kind:hit.kind,at:hit.at,strength:hit.strength,index:hit.index};
}
export function glassBloodAppearance(mark,now){
 const age=Math.max(0,now-mark.at),quiet=Math.max(0,now-(mark.lastAt??mark.at));
 return {alpha:quiet>=GLASS_BLOOD_MS?0:Math.min(1,(GLASS_BLOOD_MS-quiet)/1500)*(.87+.12*mark.strength),drip:Math.min(190,age*.036),spread:1+Math.min(.62,((mark.hits??1)-1)*.19)+Math.min(.10,age*.000025)};
}
export function sealLeak(reg,m){
 const [l,t,r,b]=reg.windowBoxes[m.side<0?0:1],near=Math.min(m.x-l,r-m.x,b-m.y);
 if(m.strength<.5||near>95)return null;
 if(!['blood-smear','blood-heavy','blood-slather','blood-slather-2'].includes(m.kind)&&m.index%2!==0)return null;
 const edge=m.x-l<r-m.x?l:r;
 return {...m,x:edge,y:clamp(m.y,t,b),kind:'seep',at:m.at+350};
}
export function seepAppearance(m,now){const age=now-m.at,quiet=Math.max(0,now-(m.lastAt??m.at));return {alpha:age<0||quiet>=SEEP_MS?0:Math.min(1,age/450,(SEEP_MS-quiet)/2400)*.88,drip:clamp(age*.028,0,230),spread:1+Math.min(.8,((m.hits??1)-1)*.23)};}
const noise=n=>{let x=Math.imul(n+17,0x45d9f3b);x=Math.imul(x^(x>>>16),0x45d9f3b);return ((x^(x>>>16))>>>0)/4294967296;};
export function createGlassBlood(reg){
 let key=null,clock=-1,marks=[],seep=[],seen=new Set();
 // Local clusters retain first contact time for flow and latest contact for clearing.
 function accumulate(bank,m,radius){const q=bank.find(v=>v.side===m.side&&Math.hypot(v.x-m.x,v.y-m.y)<radius);if(q){q.hits=Math.min(6,(q.hits??1)+1);q.lastAt=Math.max(q.lastAt??q.at,m.at);q.strength=Math.max(q.strength,m.strength);return;}bank.push({...m,hits:1,lastAt:m.at});}
 function update(s,project){
  // These deposits belong to the moving door leaves, not the hallway.
  if(s.seed!==key||s.now<clock){key=s.seed;marks=[];seep=[];seen.clear();}
  clock=s.now;marks=marks.filter(m=>s.now-(m.lastAt??m.at)<GLASS_BLOOD_MS);seep=seep.filter(m=>s.now-(m.lastAt??m.at)<SEEP_MS);
  if(s.phase!=='sealed'||s.doorProgress>0||s.travel)return;
  for(const threat of s.doorThreats??[]){
   const hit=threat.hit;if(!hit||hit.coupling<.9||hit.at>s.now||s.now-hit.at>=GLASS_BLOOD_MS)continue;
   const actor=(s.heldActors??[]).find(a=>a.id===threat.id&&a.contact&&!a.retreating);
   if(!actor||actor.bloodEffects===false)continue;
   const id=[s.stage,s.floor,threat.id,hit.at,hit.index].join(':');if(seen.has(id))continue;seen.add(id);
   const p=project(actor);let m=impactOnGlass(reg,p,hit);
   if(!m&&p&&String(hit.kind).startsWith('blood')){const i=hit.side<0?0:1,[l,t,r,b]=reg.windowBoxes[i];m={side:hit.side,x:(l+r)/2,y:(t+b)/2,kind:hit.kind,at:hit.at,strength:hit.strength,index:hit.index};}
   if(m){for(const v of [...marks,...seep])if(v.side===m.side)v.lastAt=Math.max(v.lastAt??v.at,hit.at);accumulate(marks,{...m,id},65);const leak=sealLeak(reg,m);if(leak)accumulate(seep,{...leak,id,sourceKind:m.kind},50);}
   else if(p&&hit.strength>=.8&&hit.index%2===0){
    const [x,y]=reg.aperture,[lw]=reg.doorWidths,seam=x+lw;
    if(Math.abs(p.cx-seam)<30){const py=clamp(p.feet-y-p.body*(hit.kind==='headbang'?.90:.70),35,reg.aperture[3]-30);
     for(const v of seep)if(v.side===hit.side)v.lastAt=Math.max(v.lastAt??v.at,hit.at);accumulate(seep,{id,side:hit.side,x:hit.side<0?lw-4:4,y:py,kind:'seep',at:hit.at+350,strength:hit.strength,index:hit.index},50);}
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
   const slather=m.kind==='blood-slather'||m.kind==='blood-slather-2';
   const size=(slather?Math.max(r-l,b-t)*.92:m.kind==='blood-heavy'?210:m.kind==='blood-smear'?150:120+90*m.strength+((m.index??0)%3)*28)*a.spread;
   // Use multiple irregular source splashes at the point of collision, not
   // a full-window colored wash or a relocated off-window strike.
   ctx.globalAlpha=a.alpha;
   {
    if(slather){ctx.globalAlpha=a.alpha*.55;ctx.fillStyle='rgba(78,8,8,.55)';ctx.fillRect(l+4,t+4,r-l-8,b-t-8);}
    for(let j=0;j<(slather?14:m.kind==='blood-heavy'?10:6)+(m.index??0)%3;j++){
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
   ctx.globalAlpha=a.alpha;ctx.drawImage(im,im.width*.25,im.height*.45,im.width*.14,im.height*.15,m.x-5*a.spread,m.y-4,10*a.spread,12+a.drip);ctx.restore();
   // Collect a small uneven pool only when gravity reaches the sill, not on every hit.
   if(m.y<=b&&m.y+a.drip>=b-8){const pool=Math.min(1,(m.y+a.drip-b+8)/45),edge=m.x<l+20?l:m.x>r-20?r:m.x;ctx.save();ctx.beginPath();ctx.rect(l-8,b-9,r-l+16,24);ctx.clip();ctx.globalAlpha=a.alpha*pool*.85;ctx.drawImage(im,im.width*.25,im.height*.45,im.width*.14,im.height*.15,edge-18*a.spread,b-5,36*a.spread,9+5*pool);ctx.restore();}
  }
  ctx.restore();
 }
 return {update,draw,inspect:()=>marks.map(m=>({...m,...glassBloodAppearance(m,clock)})),inspectSeep:()=>seep.map(m=>({...m,...seepAppearance(m,clock)}))};
}
