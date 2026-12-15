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
function quad(ctx,image,source,dest){
 for(const ids of [[0,1,2],[0,2,3]])triangle(ctx,image,ids.map(i=>source[i]),ids.map(i=>dest[i]));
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
 quad(ctx,image,e.closed,leaf);
 ctx.restore();
 return {kind:state.kind,asset,progress:state.progress,leaf,photographic:true,temporaryRecess:true};
}
