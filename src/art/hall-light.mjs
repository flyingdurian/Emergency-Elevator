// Smooth lighting only: physical hanging fixture art is a separate asset.
export function hallLight(style,elapsedMs){
 const phase=2*Math.PI*Math.max(0,elapsedMs)/2600;
 if(style==='swinging-light')return {ambient:.61,center:.5+.34*Math.sin(phase),radius:.37};
 if(style==='low-light')return {ambient:.38,center:.52,radius:.36};
 return {ambient:0,center:.5,radius:.5};
}
export function applyHallLight(ctx,aperture,portalY,style,elapsedMs){
 const l=hallLight(style,elapsedMs);if(!l.ambient)return;
 const [x,,w,h]=aperture,cx=x+w*l.center,cy=portalY+h*.54;
 const grad=ctx.createRadialGradient(cx,cy,w*.07,cx,cy,w*l.radius);
 grad.addColorStop(0,'rgba(3,7,10,.06)');
 grad.addColorStop(.55,'rgba(3,7,10,.20)');
 grad.addColorStop(1,'rgba(3,7,10,'+l.ambient+')');
 ctx.save();ctx.filter='none';ctx.fillStyle=grad;ctx.fillRect(x,portalY,w,h);ctx.restore();
}
