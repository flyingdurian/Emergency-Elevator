// Light presentation is independent of cabin power. All timings are deterministic.
const clamp=(x,min=0,max=1)=>Math.max(min,Math.min(max,x));
const smooth=t=>{t=clamp(t);return t*t*(3-2*t);};
export function hallLight(style,elapsedMs,reduced=false){
 const t=Math.max(0,elapsedMs),phase=2*Math.PI*t/2600;
 if(style==='swinging-light')return {ambient:.61,center:.5+.34*Math.sin(phase),radius:.37,power:.92,angle:.13*Math.sin(phase)};
 if(style==='low-light')return {ambient:.38,center:.52,radius:.36,power:.6,angle:0};
 if(style==='flicker'){
  const beat=t%2800,dip=smooth((beat-1600)/160)*(1-smooth((beat-1830)/260));
  const power=1-(reduced?.38:.84)*dip;
  return {ambient:.16+(1-power)*.76,center:.5,radius:.37,power,angle:0};
 }
 if(style==='burnout'){
  const spark=reduced?0:Math.max(0,1-Math.abs((t%3200)-2800)/100)*.18;
  const power=1-(reduced?.68:.95)*smooth((t-650)/1300);
  return {ambient:Math.min(.95,.15+(1-power)*.82),center:.5,radius:.29,power,angle:0,spark};
 }
 return {ambient:0,center:.5,radius:.5,power:1,angle:0};
}
// First registered fixture: the foreground fluorescent housing in the original
// patient ward photograph. No replacement drawing or baked animation frame.
export const HALL_FIXTURES=Object.freeze({'patient-ward.webp':Object.freeze({box:[234,82,204,27],patch:[234,54,204,27],pivot:[336,48],size:[678,665]})});
const layers=new WeakMap();
export function fixtureLayers(image,asset){
 const f=HALL_FIXTURES[asset];if(!f)return null;
 if(layers.has(image))return layers.get(image);
 const [W,H]=f.size,[x,y,w,h]=f.box;
 if(image.naturalWidth!==W||image.naturalHeight!==H)return null;
 const base=document.createElement('canvas');base.width=W;base.height=H;const g=base.getContext('2d');g.drawImage(image,0,0);
 // Clone nearby dark ceiling material to cover the baked housing. Feather the
 // clone edges so its outline does not look like an opaque rectangle.
 const patch=document.createElement('canvas');patch.width=w;patch.height=h;const pg=patch.getContext('2d');pg.drawImage(image,...f.patch,0,0,w,h);
 pg.globalCompositeOperation='destination-in';const mask=pg.createLinearGradient(0,0,0,h);mask.addColorStop(0,'transparent');mask.addColorStop(.15,'black');mask.addColorStop(.85,'black');mask.addColorStop(1,'transparent');pg.fillStyle=mask;pg.fillRect(0,0,w,h);g.drawImage(patch,x,y);
 const lamp=document.createElement('canvas');lamp.width=w;lamp.height=h;const lg=lamp.getContext('2d');lg.beginPath();lg.moveTo(1,4);lg.lineTo(w-5,3);lg.lineTo(w-2,14);lg.lineTo(w-9,22);lg.lineTo(5,22);lg.closePath();lg.clip();lg.drawImage(image,x,y,w,h,0,0,w,h);
 const result={base,lamp,registration:f};layers.set(image,result);return result;
}
export function drawHallFixture(ctx,layers,aperture,portalY,light,grade){
 if(!layers)return;
 const {lamp,registration:f}=layers,[x,,w,h]=aperture,[sx,sy,sw,sh]=f.box,[px,py]=f.pivot;
 ctx.save();ctx.translate(x,portalY);ctx.scale(w/f.size[0],h/f.size[1]);ctx.translate(px,py);ctx.rotate(light.angle);ctx.translate(-px,-py);
 ctx.filter=(grade==='none'?'':grade+' ')+'brightness('+(.16+.84*light.power)+')';ctx.drawImage(lamp,sx,sy,sw,sh);
 if(light.spark){ctx.filter='none';const cx=sx+sw*.82,cy=sy+sh*.52,glow=ctx.createRadialGradient(cx,cy,0,cx,cy,22);glow.addColorStop(0,'rgba(218,220,202,'+light.spark+')');glow.addColorStop(1,'rgba(218,220,202,0)');ctx.fillStyle=glow;ctx.fillRect(cx-22,cy-22,44,44);}
 ctx.restore();
}
export function applyHallLight(ctx,aperture,portalY,style,elapsedMs,reduced=false){
 const l=hallLight(style,elapsedMs,reduced);if(!l.ambient)return;
 const [x,,w,h]=aperture,cx=x+w*l.center,cy=portalY+h*.54;
 const grad=ctx.createRadialGradient(cx,cy,w*.07,cx,cy,w*l.radius);
 const loss=1-l.power;
 grad.addColorStop(0,'rgba(3,7,10,'+Math.max(.06,loss*.72)+')');
 grad.addColorStop(.55,'rgba(3,7,10,'+Math.max(.20,loss*.79)+')');
 grad.addColorStop(1,'rgba(3,7,10,'+l.ambient+')');
 ctx.save();ctx.filter='none';ctx.fillStyle=grad;ctx.fillRect(x,portalY,w,h);ctx.restore();
}
