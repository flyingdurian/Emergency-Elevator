import {bloodDecalImage} from './blood-decal-tone.mjs';
import {heavyBladeTip} from './heavy-blade.mjs';
import {stepContact,residueTransfer} from '../core/step-contact.mjs';
import {MUTATION_BITS} from '../core/mutation-matrix.mjs';
// Separate ground-contact footprints and airborne liquid. No sprite ghosts.
const BLOODY=new Set(['entity-heavy','entity-red-knife']);
export const bloodEligible=r=>(!!(r.motion?.mutationMask&MUTATION_BITS.bloodTrail)||(BLOODY.has(r.appearance)&&(r.bloodTrail??r.bloodEffects)!==false))&&!r.waiting&&!r.contact&&!r.retreating;
export const mouthBleeding=r=>!!(r.motion?.mutationMask&MUTATION_BITS.bloodMouth)&&(r.motion?.cueProgress??0)>.35&&!r.waiting&&!r.retreating;
// Additional shallow optical extinction for deposits within the distant smoke volume.
// Close prints are unchanged; existing depth-sorted haze still composites above them.
export function footprintFogTransmission(depth){const u=Math.max(0,Math.min(1,(depth-2.3)/4.7));return 1-.30*u*u*(3-2*u);}
export const wetAxe=r=>r.appearance==='entity-heavy'&&r.bloodEffects!==false&&!r.retreating;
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
// Unique wet-transfer fields per step, not repeating tread artwork. The shoe outline
// supplies the contact envelope; patchy pressure and wetness determine the visible deposit.
const shoeCache=new WeakMap();
function shoeStamp(im,side,variant,heel,toe){
 let bank=shoeCache.get(im);if(!bank){bank=new Map();shoeCache.set(im,bank);}const key=side+':'+variant;if(bank.has(key))return bank.get(key);
 const c=document.createElement('canvas');c.width=96;c.height=144;const g=c.getContext('2d');g.translate(48,72);g.scale(96,144);
 g.save();shoePath(g,side);g.clip();
 g.fillStyle='rgba(102,15,18,.92)';g.fillRect(-.5,-.5,1,1);
 const u=rand(key+':u'),v=rand(key+':v');g.globalAlpha=.65;g.drawImage(im,im.width*(.23+.055*u),im.height*(.43+.055*v),im.width*.15,im.height*.16,-.5,-.5,1,1);g.globalAlpha=1;
 g.globalCompositeOperation='destination-out';
 // Several large soft incomplete-contact regions and many tiny dry gaps.
 for(let j=0;j<12;j++){const x=rand(key+':x:'+j)-.5,y=rand(key+':y:'+j)-.5,r=.035+.18*rand(key+':r:'+j);const fade=g.createRadialGradient(x,y,0,x,y,r);fade.addColorStop(0,'rgba(0,0,0,.88)');fade.addColorStop(.62,'rgba(0,0,0,.55)');fade.addColorStop(1,'rgba(0,0,0,0)');g.fillStyle=fade;g.fillRect(x-r,y-r,r*2,r*2);}
 for(let j=0;j<80;j++){const x=rand(key+':fx:'+j)-.5,y=rand(key+':fy:'+j)-.5,r=.005+.014*rand(key+':fr:'+j);g.beginPath();g.ellipse(x,y,r,r*.6,0,0,Math.PI*2);g.fillStyle='rgba(0,0,0,.53)';g.fill();}
 const pressure=g.createLinearGradient(0,-.5,0,.5);pressure.addColorStop(0,'rgba(0,0,0,'+(1-heel)+')');pressure.addColorStop(.32,'rgba(0,0,0,'+(1-heel)+')');pressure.addColorStop(.68,'rgba(0,0,0,'+(1-toe)+')');pressure.addColorStop(1,'rgba(0,0,0,'+(1-toe)+')');g.fillStyle=pressure;g.fillRect(-.5,-.5,1,1);
 g.restore();
 // Tiny wet flecks near the perimeter, distinct for each contact.
 for(let j=0;j<5;j++){const x=(rand(key+':sx:'+j)-.5)*.9,y=(rand(key+':sy:'+j)-.5)*.9,r=.008+.016*rand(key+':sr:'+j);g.fillStyle='rgba(95,13,16,.66)';g.beginPath();g.ellipse(x,y,r,r*.65,0,0,Math.PI*2);g.fill();}
 bank.set(key,c);if(bank.size>128)bank.delete(bank.keys().next().value);return c;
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
   add({id:d.id,x:d.x,y:d.floor,w:d.size*2.5,h:d.size*1.2,kind:'drip',source:d.source??'axe',depth:d.depth,side:1,time:d.at+d.duration,alpha:d.alpha,variant:d.variant,heading:0});
   counts.landed++;return false;
  });
  for(const r of actors){
   if(!bloodEligible(r)&&!wetAxe(r)&&!mouthBleeding(r))continue;
   const frame=r.motion?.frame??0,step=frame<4?0:1,prior=steps.get(r.id),p=project(r);
   if(p.rotation||p.phase&&p.phase!=='ground')continue;
   const scale=p.body,heavy=r.appearance==='entity-heavy',prefix=key+':'+r.id;
   if(wetAxe(r)){
    let e=emitters.get(r.id);if(!e){e={next:time+260+rand(prefix+':start')*280,index:0};emitters.set(r.id,e);}
    if(time>=e.next){
     const n=e.index++,tip=heavyBladeTip(p,frame),v=rand(prefix+':drop:'+n),size=scale*(.012+.010*v);
     drops.push({id:r.id,x:tip.x,y:tip.y,floor:p.feet,depth:Math.max(0,r.distance??0),at:time,duration:280+180*v,size,alpha:.82+.17*v,variant:n%4});
     counts.emitted++;e.next=time+350+rand(prefix+':interval:'+n)*800;
    }
   }
   if(mouthBleeding(r)){
    const age=r.motion?.cueAgeMs??2600,k=r.id+':mouth';let e=emitters.get(k);if(!e){e={next:time+120,index:0};emitters.set(k,e);}
    if(time>=e.next){const n=e.index++,v=rand(prefix+':mouth:'+n),side=n%2?1:-1;
     // Once saturated, runoff detaches lower on the garment. Ground location is fixed at release.
     const runoff=age>1400&&n%3!==0,sourceY=p.feet-scale*(runoff?.39:.75),sourceX=p.cx+side*scale*(runoff?.09:.028);
     drops.push({id:r.id,source:'mouth',x:sourceX,y:sourceY,floor:p.feet,depth:Math.max(0,r.distance??0),at:time,duration:380+220*v,size:scale*(.006+.006*v),alpha:.77+.19*v,variant:n%4});
     counts.emitted++;e.next=time+150+v*200;
    }
   }
   if(!bloodEligible(r))continue;
   if(!prior){steps.set(r.id,{step,time,p,index:0,load:1});continue;}
   const dx=p.cx-prior.p.cx,dy=p.feet-prior.p.feet;
   if(step===prior.step||time-prior.time<120||Math.hypot(dx,dy)<3)continue;
   const index=prior.index+1,contact=stepContact(key,r,r.motion?.contactIndex??index);counts.steps++;
   const transfer=residueTransfer('blood',prior.load,contact);steps.set(r.id,{step,time,p,index,load:prior.load});
   // Transfer is intermittent and decays/varies; no every-step tracking dots.
   if(rand(prefix+':wet:'+index)>(heavy?.61:.40)*(.72+.45*contact.weight)){counts.skipped++;continue;}
   steps.get(r.id).load=transfer.remaining;
   const side=step?1:-1,v=rand(prefix+':print:'+index),squash=.44+.10*v,heading=floorPrintHeading(dx,dy,squash);
   const d=Math.hypot(dx,dy/squash),nx=(dy/squash)/d,ny=-dx/d,offset=scale*.043*side;
   add({id:r.id,x:p.cx+nx*offset,y:p.feet+ny*offset*squash,w:scale*(heavy?.074:.056)*(.85+.27*v),h:scale*(heavy?.145:.114)*(.85+.20*v),squash,side,time,kind:'foot',depth:Math.max(0,r.distance??0),heading,alpha:.34+.60*Math.sqrt(transfer.density),weight:contact.weight,heel:contact.heel,toe:contact.toe,transfer:transfer.density,variant:contact.variant});
  }
  return marks;
 }
 function draw(ctx,texture,selection=marks){
  if(!texture)return;const im=bloodDecalImage(texture);
  ctx.save();ctx.filter='none';ctx.globalCompositeOperation='source-over';
  for(const m of selection){
   ctx.save();ctx.translate(m.x,m.y);if(m.kind==='foot')ctx.scale(1,m.squash);ctx.rotate(m.heading);ctx.scale(m.w,m.h);const optical=m.kind==='foot'?footprintFogTransmission(m.depth??0):1;ctx.globalAlpha=m.alpha*optical;
   if(m.kind==='foot'){
    ctx.globalCompositeOperation='multiply';ctx.drawImage(shoeStamp(im,m.side,m.variant,m.heel,m.toe),-.5,-.5,1,1);
    // Small chromatic component keeps the transfer legible without looking luminous.
    ctx.globalCompositeOperation='source-over';ctx.globalAlpha=m.alpha*.72*optical;ctx.drawImage(shoeStamp(im,m.side,m.variant,m.heel,m.toe),-.5,-.5,1,1);
   }else{
    ctx.drawImage(im,im.width*.25,im.height*.45,im.width*.14,im.height*.15,-.5,-.5,1,1);
   }
   ctx.restore();
  }
  ctx.restore();
 }
 function activeDrops(){return drops.map(d=>{const t=Math.min(1,Math.max(0,(now-d.at)/d.duration));return {...d,drawY:d.y+(d.floor-d.y)*t*t,stretch:1+t*1.8};});}
 function drawDrops(ctx,texture,selection=activeDrops()){if(!texture)return;const im=bloodDecalImage(texture);ctx.save();ctx.filter='none';
  for(const d of selection){ctx.globalAlpha=d.alpha;const h=d.size*d.stretch;ctx.fillStyle='#731416';ctx.beginPath();ctx.ellipse(d.x,d.drawY-h*.38,d.size*.25,h*.42,0,0,Math.PI*2);ctx.fill();ctx.drawImage(im,im.width*.25,im.height*.45,im.width*.14,im.height*.15,d.x-d.size*.5,d.drawY-h,d.size,h);}ctx.restore();}
 return {update,draw,drawDrops,inspect:()=>marks.map(m=>({...m})),inspectDrops:activeDrops,stats:()=>({...counts})};
}
