// Light presentation is independent of cabin power. All timings are deterministic.
const clamp=(x,min=0,max=1)=>Math.max(min,Math.min(max,x));
const smooth=t=>{t=clamp(t);return t*t*(3-2*t);};
export function hallLight(style,elapsedMs,reduced=false){
 const t=Math.max(0,elapsedMs),phase=2*Math.PI*t/2600;
 if(style==='swinging-light')return {ambient:reduced?.85:.985,center:.5+.34*Math.sin(phase),radius:.2405,power:.92,angle:.13*Math.sin(phase)};
 if(style==='low-light')return {ambient:.38,center:.52,radius:.36,power:.6,angle:0};
 if(style==='flicker'){
  const beat=t%2800,dip=smooth((beat-1600)/160)*(1-smooth((beat-1830)/260));
  const power=1-(reduced?.38:.98)*dip;
  return {ambient:reduced?.85:.985,center:.5,radius:.37,power,angle:0};
 }
 if(style==='blackout')return {ambient:reduced?.72:.97,center:.5,radius:.34,power:0,angle:0};
 if(style==='burnout'){
  const spark=reduced||t<1950?0:smooth((t%3200-1950)/400)*(1-smooth((t%3200-2870)/330));
  const power=1-(reduced?.68:1)*smooth((t-650)/1300);
  return {ambient:reduced?.85:.985,center:.5,radius:.24,power,angle:0,spark};
 }
 return {ambient:0,center:.5,radius:.5,power:1,angle:0};
}
// First registered fixture: the foreground fluorescent housing in the original
// patient ward photograph. No replacement drawing or baked animation frame.
export const HALL_FIXTURES=Object.freeze({
 'patient-ward.webp':Object.freeze({box:[234,82,204,27],patch:[234,54,204,27],pivot:[336,48],size:[678,665]}),
 'school.webp':Object.freeze({box:[230,86,218,29],patch:[230,54,218,29],pivot:[339,56],size:[678,665]})
});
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
 if(light.spark){ctx.filter='none';const cx=sx+sw*.82,cy=sy+sh*.52,glow=ctx.createRadialGradient(cx,cy,0,cx,cy,22);glow.addColorStop(0,'rgba(218,220,202,'+(.48*light.spark)+')');glow.addColorStop(1,'rgba(218,220,202,0)');ctx.fillStyle=glow;ctx.fillRect(cx-22,cy-22,44,44);}
 ctx.restore();
}
// A shared scene light field applied AFTER all hall art, haze and actors.
// No actor-following light, no fixed recognition spotlight during burnout.
const FIELD_W=128,FIELD_H=126;
export function hallLightField(style,elapsedMs,reduced=false,w=FIELD_W,h=FIELD_H){
 const l=hallLight(style,elapsedMs,reduced),field=new Float32Array(w*h);
 field.fill(1-l.ambient);
 if(!l.ambient)return field;
 function pool(cx,cy,rx,ry,power){
  if(power<=0)return;
  const minX=Math.max(0,Math.floor((cx-rx)*w)),maxX=Math.min(w-1,Math.ceil((cx+rx)*w)),minY=Math.max(0,Math.floor((cy-ry)*h)),maxY=Math.min(h-1,Math.ceil((cy+ry)*h));
  for(let y=minY;y<=maxY;y++)for(let x=minX;x<=maxX;x++){
   const d=Math.hypot(((x+.5)/w-cx)/rx,((y+.5)/h-cy)/ry);
   if(d>=1)continue;
   const i=y*w+x,light=power*(1-smooth(d));
   field[i]=1-(1-field[i])*(1-light);
  }
 }
 if(style==='low-light'){pool(l.center,.54,l.radius,.75,l.power);return field;}
 // Once the tube is dead, its illumination is exactly zero.
 pool(l.center,.52,l.radius,.72,l.power);
 if(style==='burnout'&&!reduced){
  const particles=sparkRain(elapsedMs);
  // Light originates at individual falling embers, not the actor's coordinates.
  // Small overlapping pools create brief uneven glimpses across head, torso and legs.
  for(const q of particles)pool(q.x,q.y,.046+.019*q.warm,.068+.018*q.warm,q.alpha*.17);
  if(l.spark)pool(.59,.15,.085,.10,l.spark*.42);
 }
 return field;
}
let maskCanvas;
export function applyHallLight(ctx,aperture,portalY,style,elapsedMs,reduced=false){
 if(!hallLight(style,elapsedMs,reduced).ambient)return;
 const [x,,w,h]=aperture,field=hallLightField(style,elapsedMs,reduced);
 if(!maskCanvas){maskCanvas=document.createElement('canvas');maskCanvas.width=FIELD_W;maskCanvas.height=FIELD_H;}
 const g=maskCanvas.getContext('2d'),im=g.createImageData(FIELD_W,FIELD_H);
 for(let i=0;i<field.length;i++){im.data[4*i]=1;im.data[4*i+1]=3;im.data[4*i+2]=4;im.data[4*i+3]=Math.round(255*(1-field[i]));}
 g.putImageData(im,0,0);
 ctx.save();ctx.filter='none';ctx.imageSmoothingEnabled=true;ctx.imageSmoothingQuality='high';ctx.drawImage(maskCanvas,x,portalY,w,h);ctx.restore();
}

const rand=i=>{let x=Math.imul(i+1,0x45d9f3b);x=Math.imul(x^(x>>>16),0x45d9f3b);return ((x^(x>>>16))>>>0)/4294967296;};
// Analytic particles: deterministic timing, bounded count, no object accumulation.
export function sparkRain(elapsedMs,reduced=false){
 if(reduced||elapsedMs<1950)return [];
 const period=3200,cycle=Math.floor(elapsedMs/period),local=elapsedMs-cycle*period,out=[];
 for(let i=0;i<640;i++){
  const birth=1950+i*1.45,age=(local-birth)/1000,seed=i+cycle*641,life=.25+rand(seed*5+1)*.65;
  if(age<0||age>life)continue;
  const vx=(rand(seed*5+2)-.5)*.47,vy=.04+rand(seed*5+3)*.22;
  const x=.59+vx*age,y=.15+vy*age+.80*age*age;
  if(x<=0||x>=1||y>=.99)continue;
  out.push({x,y,dx:vx*.018,dy:(vy+1.6*age)*.018,alpha:(1-age/life)*(.32+.60*rand(seed*5+4)),warm:rand(seed*5+5)});
 }
 return out;
}
export function drawSparkRain(ctx,aperture,portalY,elapsedMs,reduced=false){
 const particles=sparkRain(elapsedMs,reduced),[x,,w,h]=aperture;
 if(!particles.length)return 0;
 ctx.save();ctx.filter='none';ctx.globalCompositeOperation='screen';ctx.lineCap='round';ctx.lineWidth=1.15;
 for(const q of particles){
  ctx.strokeStyle=q.warm>.45?'rgba(255,196,105,'+q.alpha+')':'rgba(255,237,198,'+q.alpha+')';
  ctx.beginPath();ctx.moveTo(x+w*(q.x-q.dx),portalY+h*(q.y-q.dy));ctx.lineTo(x+w*q.x,portalY+h*q.y);ctx.stroke();
 }
 ctx.restore();return particles.length;
}
