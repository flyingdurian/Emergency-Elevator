// Procedural drifting optical haze only; no generated geometry or replacement environment art.
// Precompute a small fractal density field once. Render depth-separated translucent sheets.
const smooth=t=>t*t*(3-2*t);
function hash(x,y,seed){let n=Math.imul(x+seed,374761393)+Math.imul(y-seed,668265263);n=Math.imul(n^(n>>>13),1274126177);return ((n^(n>>>16))>>>0)/4294967295;}
function noise(x,y,seed){const ix=Math.floor(x),iy=Math.floor(y),u=smooth(x-ix),v=smooth(y-iy);
 const a=hash(ix,iy,seed)*(1-u)+hash(ix+1,iy,seed)*u,b=hash(ix,iy+1,seed)*(1-u)+hash(ix+1,iy+1,seed)*u;
 return a*(1-v)+b*v;}
export function hazeDensity(x,y,seed=37){
 const n=.60*noise(x*3.5,y*5,seed)+.26*noise(x*8,y*11,seed+19)+.14*noise(x*18,y*21,seed+31);
 const edge=Math.max(0,1-Math.pow(Math.abs(x-.5)*2,3))*Math.max(0,1-Math.pow(Math.abs(y-.5)*2,3));
 return Math.max(0,Math.min(1,(n-.24)*1.65))*edge;
}
export const HAZE_PLANES=Object.freeze([
 {depth:8,cx:.50,cy:.49,w:.68,h:.61,opacity:.25,speed:.11},
 {depth:4.7,cx:.50,cy:.62,w:.89,h:.49,opacity:.22,speed:-.15},
 {depth:2.6,cx:.50,cy:.77,w:1.05,h:.28,opacity:.13,speed:.18}
]);
export function hazeOffset(plane,elapsedMs){const t=Math.max(0,elapsedMs)/1000;return {x:.075*Math.sin(t*plane.speed*2.4+plane.depth),y:.022*Math.sin(t*.27+plane.depth)};}
export function createHallHaze(){
 const w=256,h=160;
 const textures=HAZE_PLANES.map((p,i)=>{
  const c=document.createElement('canvas');c.width=w;c.height=h;
  const g=c.getContext('2d'),data=g.createImageData(w,h);
  for(let y=0;y<h;y++)for(let x=0;x<w;x++){
   const j=(y*w+x)*4,d=hazeDensity(x/(w-1),y/(h-1),37+i*17);
   data.data[j]=105;data.data[j+1]=112;data.data[j+2]=108;data.data[j+3]=Math.round(d*255);
  }
  g.putImageData(data,0,0);return c;
 });
 return {draw(ctx,rect,portalY,index,elapsedMs,style){
  const p=HAZE_PLANES[index],o=hazeOffset(p,elapsedMs),[x,,w,h]=rect;
  const dw=w*p.w,dh=h*p.h,cx=x+w*(p.cx+o.x),cy=portalY+h*(p.cy+o.y);
  ctx.save();ctx.filter='none';ctx.globalAlpha=p.opacity*(style==='low-light'?1.18:1);
  ctx.drawImage(textures[index],cx-dw/2,cy-dh/2,dw,dh);ctx.restore();
 }};
}
