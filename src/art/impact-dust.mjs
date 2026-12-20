// Small, local dust from the frame at actual forceful impacts. No persistent particles.
const rand=n=>{let x=Math.imul(n+13,0x45d9f3b);x=Math.imul(x^(x>>>16),0x45d9f3b);return ((x^(x>>>16))>>>0)/4294967296;};
export function impactDust(s,reg){
 if(!s.extendedWorld)return [];
 const [x,y,w,h]=reg.aperture,out=[];
 for(const q of s.doorThreats??[]){
  const hit=q.hit,age=s.now-(hit?.at??Infinity);if(!hit||(hit.kind!=='dust'&&hit.kind!=='heavy'&&hit.kind!=='heavier'&&hit.kind!=='glass'&&hit.strength<.6)||hit.coupling<.5||age<0||age>(hit.kind==='heavier'?1400:980))continue;
  const span=hit.kind==='heavier'?1400:980,t=age/span,side=hit.side<0?-1:1,edge=hit.kind==='dust'?x+w/2:x+w/2+side*w*.47,top=hit.kind==='dust'?y+8:hit.kind==='glass'?y+h*.28:y+12,count=hit.kind==='heavier'?52:hit.kind==='dust'?34:hit.kind==='glass'?28:hit.kind==='heavy'?26:20;
  for(let i=0;i<count;i++){const n=hit.index*37+i,spread=rand(n*3+1);out.push({x:edge-side*(8+spread*(hit.kind==='heavier'?110:hit.kind==='glass'?46:78)*t),y:top+rand(n*3+2)*h*(hit.kind==='dust'?.62:hit.kind==='glass'?.34:hit.kind==='heavier'?.28:.16)+(hit.kind==='dust'?56:hit.kind==='glass'?70:hit.kind==='heavier'?120:95)*t*t,r:1.2+rand(n*3+3)*(hit.kind==='heavier'?5.2:hit.kind==='glass'?2.2:3.4)+t*(hit.kind==='glass'?1.2:2.4),alpha:(1-t)*(hit.kind==='dust'?.42:hit.kind==='glass'?.5:hit.kind==='heavier'?.4:.28)*hit.strength*hit.coupling,glass:hit.kind==='glass'});}
 }
 return out;
}
export function drawImpactDust(ctx,particles,reduced=false){ctx.save();ctx.filter='none';for(const p of particles){const r=p.r*(reduced?.65:1),g=ctx.createRadialGradient(p.x,p.y,0,p.x,p.y,r);g.addColorStop(0,(p.glass?'rgba(226,236,240,':'rgba(174,166,146,')+p.alpha+')');g.addColorStop(1,p.glass?'rgba(226,236,240,0)':'rgba(174,166,146,0)');ctx.fillStyle=g;ctx.fillRect(p.x-r,p.y-r,r*2,r*2);}ctx.restore();}
