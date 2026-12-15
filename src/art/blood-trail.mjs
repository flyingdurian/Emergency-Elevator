import {bloodDecalImage} from './blood-decal-tone.mjs';
// Bounded per-landing footprint/decal ledger. Samples actual grounded
// movement, does not follow the sprite or reveal hidden encounter truth.
const BLOODY=new Set(['entity-heavy','entity-red-knife']);
export const bloodEligible=r=>(BLOODY.has(r.appearance)||!!(r.motion?.mutationMask&262144))&&r.bloodEffects!==false&&!r.waiting&&!r.contact&&!r.retreating;
export function createBloodTrail(){
 let landing=null,now=-1,marks=[],steps=new Map();
 function update(key,time,actors,project){
  if(landing!==key||time<now){landing=key;marks=[];steps.clear();}
  now=time;
  for(const r of actors){
   if(!bloodEligible(r))continue;
   const frame=r.motion?.frame??0,step=frame<4?0:1,prior=steps.get(r.id),p=project(r);
   if(p.rotation||p.phase&&p.phase!=='ground')continue;
   if(!prior){steps.set(r.id,{step,time,p});continue;}
   if(step===prior.step||time-prior.time<120||Math.hypot(p.cx-prior.p.cx,p.feet-prior.p.feet)<3)continue;
   steps.set(r.id,{step,time,p});
   const scale=p.body,side=step?1:-1,heavy=r.appearance==='entity-heavy';
   marks.push({id:r.id,x:p.cx+side*scale*.062,y:p.feet,w:scale*(heavy?.115:.078),h:scale*(heavy?.055:.037),side,time,kind:'foot',heavy});
   if(heavy)marks.push({id:r.id,x:p.cx-scale*.17,y:p.feet-scale*.035,w:scale*.042,h:scale*.022,side,time,kind:'drip',heavy});
   if(marks.length>80)marks.splice(0,marks.length-80);
  }
  return marks;
 }
 function draw(ctx,texture){
  if(!texture)return;
  ctx.save();ctx.filter='none';ctx.globalCompositeOperation='source-over';
  for(const m of marks){
   ctx.save();ctx.translate(m.x,m.y);ctx.rotate(m.side*.13);
   ctx.globalAlpha=m.heavy?.98:m.kind==='drip'?.77:.83;
   // Blood texture is constrained to a foreshortened shoe contact or drop.
   // This is a decal mask, not new character/environment artwork.
   ctx.beginPath();ctx.ellipse(0,-m.h*.5,m.w*.5,m.h*.5,0,0,Math.PI*2);ctx.clip();
   const im=bloodDecalImage(texture);const crop=m.heavy?[.25,.45,.14,.15]:[.25,.47,.18,.19];ctx.drawImage(im,im.width*crop[0],im.height*crop[1],im.width*crop[2],im.height*crop[3],-m.w*.5,-m.h,m.w,m.h);ctx.restore();
  }
  ctx.restore();
 }
 return {update,draw,inspect:()=>marks.map(m=>({...m}))};
}
