import {ENVIRONMENT_ENTRANCES,entranceQuad} from '../core/environment-entrance.mjs';
// A two-triangle texture mapping of original photographic pixels. No generated
// flat-color door/grate graphics. The temporary recess is sampled from the
// same photograph; a matching open clean plate remains the final art target.
function triangle(ctx,image,source,dest){
 const [a,b,c]=source,[u,v,w]=dest;
 const sx=b[0]-a[0],sy=b[1]-a[1],tx=c[0]-a[0],ty=c[1]-a[1],det=sx*ty-sy*tx;
 const area=(v[0]-u[0])*(w[1]-u[1])-(v[1]-u[1])*(w[0]-u[0]);
 if(Math.abs(det)<1e-6||Math.abs(area)<.01)return;
 const dx=v[0]-u[0],dy=v[1]-u[1],ex=w[0]-u[0],ey=w[1]-u[1];
 const A=(dx*ty-ex*sy)/det,C=(ex*sx-dx*tx)/det,B=(dy*ty-ey*sy)/det,D=(ey*sx-dy*tx)/det;
 ctx.save();ctx.beginPath();ctx.moveTo(...u);ctx.lineTo(...v);ctx.lineTo(...w);ctx.closePath();ctx.clip();
 ctx.transform(A,B,C,D,u[0]-A*a[0]-C*a[1],u[1]-B*a[0]-D*a[1]);ctx.drawImage(image,0,0);ctx.restore();
}
// Projective subdivision prevents a conspicuous diagonal kink in straight
// grate bars when a trapezoidal photograph becomes a raised panel.
export function quadPoint(p,u,v){
 const [a,b,c,d]=p,dx1=b[0]-c[0],dx2=d[0]-c[0],dx3=a[0]-b[0]+c[0]-d[0],dy1=b[1]-c[1],dy2=d[1]-c[1],dy3=a[1]-b[1]+c[1]-d[1],det=dx1*dy2-dx2*dy1;
 const bilinear=()=>[0,1].map(k=>(1-u)*(1-v)*a[k]+u*(1-v)*b[k]+u*v*c[k]+(1-u)*v*d[k]);
 if(Math.abs(det)<1e-5)return bilinear();
 const g=(dx3*dy2-dx2*dy3)/det,h=(dx1*dy3-dx3*dy1)/det,den=1+g*u+h*v;
 if(Math.abs(den)<.05||g<-.99||h<-.99||g+h<-.99)return bilinear();
 return [0,1].map(k=>(a[k]+(b[k]*(1+g)-a[k])*u+(d[k]*(1+h)-a[k])*v)/den);
}
function quad(ctx,image,source,dest,subdivisions=1){
 for(let y=0;y<subdivisions;y++)for(let x=0;x<subdivisions;x++){
  const uv=[[x,y],[x+1,y],[x+1,y+1],[x,y+1]].map(([u,v])=>[u/subdivisions,v/subdivisions]);
  const a=uv.map(([u,v])=>quadPoint(source,u,v)),b=uv.map(([u,v])=>quadPoint(dest,u,v));
  for(const ids of [[0,1,2],[0,2,3]])triangle(ctx,image,ids.map(i=>a[i]),ids.map(i=>b[i]));
 }
}
export function drawEnvironmentEntrance(ctx,image,asset,aperture,portalY,state,grade='none'){
 const e=ENVIRONMENT_ENTRANCES[state?.kind];if(!e||e.asset!==asset||state.progress<=0)return null;
 const [x,,w,h]=aperture,[iw,ih]=e.size,[rx,ry,rw,rh]=e.recess,leaf=entranceQuad(state.kind,state.progress);
 ctx.save();ctx.translate(x,portalY);ctx.scale(w/iw,h/ih);
 // Registered recess underneath the moving surface, using an actual dark
 // doorway/ceiling texture from this exact plate.
 ctx.filter=(grade==='none'?'':grade+' ')+'brightness(.48) saturate(.72)';
 quad(ctx,image,[[rx,ry],[rx+rw,ry],[rx+rw,ry+rh],[rx,ry+rh]],e.closed);
 ctx.filter=grade;
 quad(ctx,image,e.closed,leaf,state.kind==='grate'?4:2);
 ctx.restore();
 return {kind:state.kind,asset,progress:state.progress,leaf,photographic:true,temporaryRecess:true};
}
