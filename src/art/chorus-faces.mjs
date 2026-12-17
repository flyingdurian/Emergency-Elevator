// Per-frame registered face regions in the actual 180x280 Chorus atlas.
// Three independent expression cycles, preserving original hood/body pixels.
export const CHORUS_FACES=Object.freeze([
 [[55,41,18,31],[79,28,22,33],[108,40,19,31]],
 [[54,41,19,31],[79,28,22,34],[108,40,19,31]],
 [[55,41,17,31],[79,28,23,34],[108,41,19,31]],
 [[55,41,18,31],[80,29,22,33],[108,41,19,31]],
 [[54,40,19,32],[79,28,22,33],[108,40,19,31]],
 [[54,40,18,31],[79,28,22,33],[108,40,19,31]],
 [[53,41,19,31],[79,28,22,34],[108,41,19,31]],
 [[54,41,19,31],[80,28,22,33],[109,40,18,31]]
]);
export function chorusExpression(time,face){
 const t=time/1000,phase=[.3,2.1,4.2][face],period=[1.8,2.3,3.1][face];
 const angle=t*2*Math.PI/period+phase;
 return {sway:Math.sin(angle)*.10,mouth:Math.sin(angle*.7+phase)*.13,blink:Math.pow(Math.max(0,Math.cos(angle*1.7+phase)),18)};
}
const clamp=(x,a,b)=>Math.max(a,Math.min(b,x));
export function chorusSample(u,v,e){
 const r=u*u+v*v;if(r>=1)return [u,v];
 const falloff=(1-r)**2;
 const mouth=Math.exp(-Math.pow((v-.46)*5,2)),eyes=Math.exp(-Math.pow((v+.30)*6,2));
 return [clamp(u-e.sway*v*falloff,-1,1),clamp(v-(e.mouth*mouth*(v-.46)+e.blink*.24*eyes*(v+.30))*falloff-e.sway*u*falloff,-1,1)];
}
export function animateChorusFaces(g,frame,x,y,time){
 const boxes=CHORUS_FACES[frame];if(!boxes)return [];
 for(let face=0;face<3;face++){
  const [bx,by,w,h]=boxes[face],im=g.getImageData(x+bx,y+by,w,h),src=new Uint8ClampedArray(im.data),e=chorusExpression(time,face);
  for(let yy=0;yy<h;yy++)for(let xx=0;xx<w;xx++){
   const [u,v]=chorusSample(xx/(w-1)*2-1,yy/(h-1)*2-1,e),sx=(u+1)*(w-1)/2,sy=(v+1)*(h-1)/2;
   const ix=Math.floor(sx),iy=Math.floor(sy),jx=Math.min(w-1,ix+1),jy=Math.min(h-1,iy+1),dx=sx-ix,dy=sy-iy;
   for(let c=0;c<4;c++)im.data[(yy*w+xx)*4+c]=Math.round((src[(iy*w+ix)*4+c]*(1-dx)+src[(iy*w+jx)*4+c]*dx)*(1-dy)+(src[(jy*w+ix)*4+c]*(1-dx)+src[(jy*w+jx)*4+c]*dx)*dy);
  }
  g.putImageData(im,x+bx,y+by);
 }
 return ['chorus-left-expression','chorus-center-expression','chorus-right-expression'];
}
