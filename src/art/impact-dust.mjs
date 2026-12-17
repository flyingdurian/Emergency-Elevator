// Small, local dust from the frame at actual forceful impacts. No persistent particles.
const rand=n=>{let x=Math.imul(n+13,0x45d9f3b);x=Math.imul(x^(x>>>16),0x45d9f3b);return ((x^(x>>>16))>>>0)/4294967296;};
export function impactDust(s,reg){
 if(!s.extendedWorld)return [];
 const [x,y,w,h]=reg.aperture,out=[];
 for(const q of s.doorThreats??[]){
  const hit=q.hit,age=s.now-(hit?.at??Infinity);if(!hit||hit.strength<.6||hit.coupling<.5||age<0||age>720)continue;
  const t=age/720,side=hit.side<0?-1:1,edge=x+w/2+side*w*.47;
  for(let i=0;i<20;i++){const n=hit.index*37+i,spread=rand(n*3+1);out.push({x:edge-side*(8+spread*68*t),y:y+12+rand(n*3+2)*h*.13+85*t*t,r:1+rand(n*3+3)*3+t*2,alpha:(1-t)*.24*hit.strength*hit.coupling});}
 }
 return out;
}
export function drawImpactDust(ctx,particles,reduced=false){ctx.save();ctx.filter='none';for(const p of particles){const r=p.r*(reduced?.65:1),g=ctx.createRadialGradient(p.x,p.y,0,p.x,p.y,r);g.addColorStop(0,'rgba(174,166,146,'+p.alpha+')');g.addColorStop(1,'rgba(174,166,146,0)');ctx.fillStyle=g;ctx.fillRect(p.x-r,p.y-r,r*2,r*2);}ctx.restore();}
