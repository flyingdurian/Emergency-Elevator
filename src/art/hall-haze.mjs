// Depth-sorted optical smoke with slowly evolving density and a local trailing wake.
// Precompute texture frames: no per-frame pixel loop or geometry substitute.
const smooth=t=>t*t*(3-2*t);
const clamp=t=>Math.max(0,Math.min(1,t));
function hash(x,y,seed){let n=Math.imul(x+seed,374761393)+Math.imul(y-seed,668265263);n=Math.imul(n^(n>>>13),1274126177);return ((n^(n>>>16))>>>0)/4294967295;}
function noise(x,y,seed){const ix=Math.floor(x),iy=Math.floor(y),u=smooth(x-ix),v=smooth(y-iy);
 const a=hash(ix,iy,seed)*(1-u)+hash(ix+1,iy,seed)*u,b=hash(ix,iy+1,seed)*(1-u)+hash(ix+1,iy+1,seed)*u;
 return a*(1-v)+b*v;}
export function hazeDensity(x,y,seed=37,phase=0){
 const bend=.12*Math.sin(y*7+phase)+.06*Math.sin(y*15-phase);
 const n=.58*noise((x+bend)*4,y*4,seed)+.28*noise(x*9+phase*.10,y*8,seed+19)+.14*noise(x*19,y*17+phase*.14,seed+31);
 const edge=Math.max(0,1-Math.pow(Math.abs(x-.5)*2,3))*Math.max(0,1-Math.pow(Math.abs(y-.5)*2,3));
 return clamp((n-.16)*1.9)*edge;
}
export const HAZE_PLANES=Object.freeze([
 {depth:8.8,cx:.50,cy:.48,w:.58,h:.60,opacity:.70,speed:.11},
 {depth:6.0,cx:.50,cy:.57,w:.70,h:.52,opacity:.43,speed:-.15},
 {depth:4.0,cx:.50,cy:.65,w:.88,h:.39,opacity:.30,speed:.18},
 {depth:2.3,cx:.50,cy:.80,w:1.02,h:.22,opacity:.13,speed:-.19}
]);
export function hazeOffset(plane,elapsedMs){const t=Math.max(0,elapsedMs)/1000;return {x:.075*Math.sin(t*plane.speed*2.4+plane.depth),y:.022*Math.sin(t*.27+plane.depth)};}
export function wakeOpacity(distance,visibility){
 // Never telegraph hidden characters; dissipate once they are near or safety clarity is restored.
 return clamp(visibility.alpha)*clamp((distance-1.7)/2.5)*clamp((8.8-distance)/2.0)*(.38+.62*(1-visibility.detail));
}
export function createHallHaze(){
 const w=192,h=128,N=8;
 const textures=HAZE_PLANES.map((p,i)=>Array.from({length:N},(_,f)=>{
  const c=document.createElement('canvas');c.width=w;c.height=h;
  const g=c.getContext('2d'),data=g.createImageData(w,h);
  for(let y=0;y<h;y++)for(let x=0;x<w;x++){
   const j=(y*w+x)*4,d=hazeDensity(x/(w-1),y/(h-1),37+i*17,Math.PI*2*f/N);
   data.data[j]=116;data.data[j+1]=124;data.data[j+2]=119;data.data[j+3]=Math.round(d*255);
  }
  g.putImageData(data,0,0);return c;
 }));
 function cloud(ctx,index,t,x,y,w,h,opacity){
  const f=(Math.max(0,t)/900)%N,i=Math.floor(f),a=f-i;
  ctx.save();ctx.filter='none';
  ctx.globalAlpha=opacity*(1-a);ctx.drawImage(textures[index][i],x,y,w,h);
  ctx.globalAlpha=opacity*a;ctx.drawImage(textures[index][(i+1)%N],x,y,w,h);ctx.restore();
 }
 return {draw(ctx,rect,portalY,index,elapsedMs,style){
  const p=HAZE_PLANES[index],o=hazeOffset(p,elapsedMs),[x,,w,h]=rect;
  const dw=w*p.w,dh=h*p.h,cx=x+w*(p.cx+o.x),cy=portalY+h*(p.cy+o.y);
  cloud(ctx,index,elapsedMs,cx-dw/2,cy-dh/2,dw,dh,p.opacity*(style==='low-light'?1.08:1));
 },wake(ctx,{cx,feet,body},distance,visibility,t,id,front){
  const a=wakeOpacity(distance,visibility);if(a<.01)return;
  const phase=[...id].reduce((s,c)=>s+c.charCodeAt(0),0);
  const drift=Math.sin(t*.0012+phase)*body*.12;
  // A soft lateral plume behind the outline, with a separate low foreground veil crossing the shins.
  if(!front)cloud(ctx,1,t+phase*17,cx-body*.58+drift,feet-body*.99,body*1.16,body*1.04,a*.58);
  else{
   const d=visibility.detail;
   // Broad veil first, then lower ribbons linger as the upper body clears.
   cloud(ctx,2,t+phase*17,cx-body*.64-drift,feet-body*(.78-.24*d),body*1.28,body*(.77-.14*d),a*(.83-.26*d));
   cloud(ctx,3,t+phase*31,cx-body*.84+drift,feet-body*.24,body*1.68,body*.32,a*(.56+.25*d));
  }
 }};
}
