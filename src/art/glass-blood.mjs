import {bloodDecalImage} from './blood-decal-tone.mjs';
// Temporary registered pane deposits; never spawn from an off-window hit.
export const GLASS_BLOOD_MS=6500;
export function impactOnGlass(reg,projection,hit){
 if(!projection||!hit||!['scratch','punch','ram','headbang'].includes(hit.kind))return null;
 const [x,y]=reg.aperture,[lw]=reg.doorWidths,i=hit.side<0?0:1,[l,t,r,b]=reg.windowBoxes[i];
 const px=projection.cx-x-(i?lw:0),py=projection.feet-y-projection.body*({headbang:.90,punch:.72,ram:.70,scratch:.68}[hit.kind]);
 if(px<l+8||px>r-8||py<t+8||py>b-8)return null;
 return {side:hit.side,x:px,y:py,kind:hit.kind,at:hit.at,strength:hit.strength,index:hit.index};
}
export function glassBloodAppearance(mark,now){
 const age=Math.max(0,now-mark.at),life=Math.min(1,age/GLASS_BLOOD_MS);
 return {alpha:age>=GLASS_BLOOD_MS?0:.86*(1-Math.pow(life,1.45)),drip:Math.min(92,age*.014)};
}
export function createGlassBlood(reg){
 let key=null,clock=-1,marks=[],seen=new Set();
 function update(s,project){
  const k=[s.seed,s.stage,s.floor].join(':');
  if(k!==key||s.now<clock){key=k;marks=[];seen.clear();}
  clock=s.now;marks=marks.filter(m=>s.now-m.at<GLASS_BLOOD_MS);
  if(s.phase!=='sealed'||s.doorProgress>0||s.travel)return;
  for(const threat of s.doorThreats??[]){
   const hit=threat.hit;if(!hit||hit.coupling<.9||hit.at>s.now||s.now-hit.at>=GLASS_BLOOD_MS)continue;
   const actor=(s.heldActors??[]).find(a=>a.id===threat.id&&a.contact&&!a.retreating);
   if(!actor||actor.bloodEffects===false)continue;
   const id=threat.id+':'+hit.at+':'+hit.index;if(seen.has(id))continue;seen.add(id);
   const m=impactOnGlass(reg,project(actor),hit);if(!m)continue;
   marks.push({...m,id});if(marks.length>18)marks.shift();
  }
 }
 function draw(ctx,side,px,py,pw,ph,parts,now){
  const i=side<0?0:1,[l,t,r,b]=reg.windowBoxes[i],sx=pw/reg.doorWidths[i],sy=ph/reg.aperture[3];
  ctx.save();ctx.translate(px,py);ctx.scale(sx,sy);ctx.beginPath();ctx.roundRect(l+3,t+3,r-l-6,b-t-6,9);ctx.clip();
  for(const m of marks.filter(m=>m.side===side)){
   const a=glassBloodAppearance(m,now),part=parts?.[m.kind==='scratch'?'blood-handprint':'blood-streaks'];
   if(!part||a.alpha<=0)continue;
   const size=m.kind==='scratch'?72:m.kind==='headbang'?112:90;
   ctx.globalAlpha=a.alpha;ctx.filter='none';
   ctx.drawImage(bloodDecalImage(part),m.x-size/2,m.y-size*.42+a.drip*.30,size,size*.84+a.drip*.35);
   const drip=parts?.['blood-streaks'];if(drip){ctx.globalAlpha=a.alpha*.65;ctx.drawImage(bloodDecalImage(drip),drip.width*.25,drip.height*.47,drip.width*.18,drip.height*.19,m.x-5,m.y+size*.13,12,18+a.drip);}
  }
  ctx.restore();
 }
 return {update,draw,inspect:()=>marks.map(m=>({...m,...glassBloodAppearance(m,clock)}))};
}
