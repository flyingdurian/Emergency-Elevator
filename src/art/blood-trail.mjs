import {bloodDecalImage} from './blood-decal-tone.mjs';
import {heavyBladeTip} from './heavy-blade.mjs';
// Separate ground-contact footprints and airborne liquid. No sprite ghosts.
const BLOODY=new Set(['entity-heavy','entity-red-knife']);
export const bloodEligible=r=>(BLOODY.has(r.appearance)||!!(r.motion?.mutationMask&262144))&&r.bloodEffects!==false&&!r.waiting&&!r.contact&&!r.retreating;
function rand(key){let h=2166136261;for(const c of String(key)){h^=c.charCodeAt(0);h=Math.imul(h,16777619);}h^=h>>>16;h=Math.imul(h,0x7feb352d);h^=h>>>15;h=Math.imul(h,0x846ca68b);return ((h^(h>>>16))>>>0)/4294967296;}
export function printHeading(dx,dy){return Math.atan2(-dx,dy)||0;}
// Rotate in the floor plane before foreshortening, rather than rotating an upright flattened stamp on the screen.
export function floorPrintHeading(dx,dy,squash){return printHeading(dx,dy/Math.max(.1,squash));}
export function shoePath(ctx,side){
 // Local +Y points toward toe; distinct toe, instep and separate heel.
 const s=side<0?-1:1;ctx.beginPath();
 ctx.moveTo(-.31*s,-.06);ctx.bezierCurveTo(-.50*s,.08,-.56*s,.34,-.35*s,.45);
 ctx.bezierCurveTo(-.12*s,.55,.34*s,.52,.45*s,.31);
 ctx.bezierCurveTo(.47*s,.13,.24*s,.00,.22*s,-.10);ctx.closePath();
 ctx.moveTo(-.28*s,-.23);ctx.quadraticCurveTo(-.34*s,-.48,-.13*s,-.50);
 ctx.quadraticCurveTo(.27*s,-.53,.31*s,-.34);ctx.lineTo(.25*s,-.20);ctx.closePath();
}
const shoeCache=new WeakMap();
function shoeStamp(im,side,variant){
 let bank=shoeCache.get(im);if(!bank){bank=new Map();shoeCache.set(im,bank);}const key=side+':'+variant;if(bank.has(key))return bank.get(key);
 const c=document.createElement('canvas');c.width=96;c.height=144;const g=c.getContext('2d');g.translate(48,72);g.scale(96,144);
 g.save();shoePath(g,side);g.clip();g.fillStyle='rgba(73,12,15,.90)';g.fillRect(-.5,-.5,1,1);
 const crops=[[.25,.45,.14,.15],[.23,.44,.17,.18],[.26,.47,.15,.14],[.24,.46,.16,.16]],a=crops[variant];
 g.drawImage(im,im.width*a[0],im.height*a[1],im.width*a[2],im.height*a[3],-.5,-.5,1,1);
 g.globalCompositeOperation='destination-out';g.lineWidth=.026;g.strokeStyle='rgba(0,0,0,.66)';
 // Broken chevrons and uneven pressure replace the uniform parallel bars.
 for(let j=0;j<4;j++){const y=.035+j*.11;for(const sign of [-1,1]){if((j+variant+sign)%5===0)continue;g.beginPath();g.moveTo(sign*.43,y-.035);g.lineTo(sign*.11,y+.025);g.lineTo(sign*.04,y+.012);g.stroke();}}
 for(let j=0;j<2;j++){g.beginPath();g.moveTo(-.34,-.29-j*.10);g.lineTo(.05,-.30-j*.10);g.lineTo(.32,-.26-j*.10);g.stroke();}
 // Each sole loses a different irregular patch and small flecks of transfer.
 for(let j=0;j<38;j++){const x=rand(variant+':x:'+j)-.5,y=rand(variant+':y:'+j)-.5,r=.008+.020*rand(variant+':r:'+j);g.beginPath();g.ellipse(x,y,r,r*.63,0,0,Math.PI*2);g.fillStyle='rgba(0,0,0,.65)';g.fill();}
 // Partial heel or toe contact for some transfers, not identical complete soles.
 if(variant===1||variant===3){const y=variant===1?-.50:.50;const fade=g.createLinearGradient(0,y,0,y+(variant===1?.35:-.35));fade.addColorStop(0,'rgba(0,0,0,.86)');fade.addColorStop(1,'rgba(0,0,0,0)');g.fillStyle=fade;g.fillRect(-.5,-.5,1,1);}
 g.restore();bank.set(key,c);return c;
}
export function createBloodTrail(){
 let landing=null,now=-1,marks=[],drops=[],steps=new Map(),emitters=new Map(),counts={steps:0,skipped:0,emitted:0,landed:0};
 function add(mark){marks.push(mark);if(marks.length>80)marks.shift();}
 function update(key,time,actors,project){
  if(landing!==key||time<now){landing=key;marks=[];drops=[];steps.clear();emitters.clear();counts={steps:0,skipped:0,emitted:0,landed:0};}
  now=time;
  // Drops are detached from the blade once released; they travel down to
  // the ground location at release, even if the carrier has walked onward.
  drops=drops.filter(d=>{
   if(time<d.at+d.duration)return true;
   add({id:d.id,x:d.x,y:d.floor,w:d.size*2.5,h:d.size*1.2,kind:'drip',side:1,time:d.at+d.duration,alpha:d.alpha,variant:d.variant,heading:0});
   counts.landed++;return false;
  });
  for(const r of actors){
   if(!bloodEligible(r)&&!(r.appearance==='entity-heavy'&&r.bloodEffects!==false&&r.contact&&!r.retreating))continue;
   const frame=r.motion?.frame??0,step=frame<4?0:1,prior=steps.get(r.id),p=project(r);
   if(p.rotation||p.phase&&p.phase!=='ground')continue;
   const scale=p.body,heavy=r.appearance==='entity-heavy',prefix=key+':'+r.id;
   if(heavy){
    let e=emitters.get(r.id);if(!e){e={next:time+260+rand(prefix+':start')*280,index:0};emitters.set(r.id,e);}
    if(time>=e.next){
     const n=e.index++,tip=heavyBladeTip(p,frame),v=rand(prefix+':drop:'+n),size=scale*(.009+.008*v);
     drops.push({id:r.id,x:tip.x,y:tip.y,floor:p.feet,at:time,duration:280+180*v,size,alpha:.82+.17*v,variant:n%4});
     counts.emitted++;e.next=time+350+rand(prefix+':interval:'+n)*800;
    }
   }
   if(!bloodEligible(r))continue;
   if(!prior){steps.set(r.id,{step,time,p,index:0});continue;}
   const dx=p.cx-prior.p.cx,dy=p.feet-prior.p.feet;
   if(step===prior.step||time-prior.time<120||Math.hypot(dx,dy)<3)continue;
   const index=prior.index+1;steps.set(r.id,{step,time,p,index});counts.steps++;
   // Transfer is intermittent and decays/varies; no every-step tracking dots.
   if(rand(prefix+':wet:'+index)>(heavy?.61:.40)){counts.skipped++;continue;}
   const side=step?1:-1,v=rand(prefix+':print:'+index),squash=.44+.10*v,heading=floorPrintHeading(dx,dy,squash);
   const d=Math.hypot(dx,dy/squash),nx=(dy/squash)/d,ny=-dx/d,offset=scale*.043*side;
   add({id:r.id,x:p.cx+nx*offset,y:p.feet+ny*offset*squash,w:scale*(heavy?.074:.056)*(.85+.27*v),h:scale*(heavy?.145:.114)*(.85+.20*v),squash,side,time,kind:'foot',heading,alpha:.67+.29*v,variant:Math.floor(v*4)});
  }
  return marks;
 }
 function draw(ctx,texture){
  if(!texture)return;const im=bloodDecalImage(texture);
  ctx.save();ctx.filter='none';ctx.globalCompositeOperation='source-over';
  for(const m of marks){
   ctx.save();ctx.translate(m.x,m.y);if(m.kind==='foot')ctx.scale(1,m.squash);ctx.rotate(m.heading);ctx.scale(m.w,m.h);ctx.globalAlpha=m.alpha;
   if(m.kind==='foot'){
    ctx.globalCompositeOperation='multiply';ctx.drawImage(shoeStamp(im,m.side,m.variant),-.5,-.5,1,1);
    // Small chromatic component keeps the transfer legible without looking luminous.
    ctx.globalCompositeOperation='source-over';ctx.globalAlpha=m.alpha*.22;ctx.drawImage(shoeStamp(im,m.side,m.variant),-.5,-.5,1,1);
   }else{
    ctx.drawImage(im,im.width*.25,im.height*.45,im.width*.14,im.height*.15,-.5,-.5,1,1);
   }
   ctx.restore();
  }
  ctx.restore();
 }
 function activeDrops(){return drops.map(d=>{const t=Math.min(1,Math.max(0,(now-d.at)/d.duration));return {...d,drawY:d.y+(d.floor-d.y)*t*t,stretch:1+t*1.8};});}
 function drawDrops(ctx,texture){if(!texture)return;const im=bloodDecalImage(texture);ctx.save();ctx.filter='none';
  for(const d of activeDrops()){ctx.globalAlpha=d.alpha;ctx.drawImage(im,im.width*.25,im.height*.45,im.width*.14,im.height*.15,d.x-d.size*.5,d.drawY-d.size*d.stretch,d.size,d.size*d.stretch);}ctx.restore();}
 return {update,draw,drawDrops,inspect:()=>marks.map(m=>({...m})),inspectDrops:activeDrops,stats:()=>({...counts})};
}
