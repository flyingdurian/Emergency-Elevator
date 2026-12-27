// Light presentation is independent of cabin power. All timings are deterministic.
import {cascadeStage,CASCADE_DEFAULT} from '../core/cascade-blackout.mjs';
const clamp=(x,min=0,max=1)=>Math.max(min,Math.min(max,x));
const smooth=t=>{t=clamp(t);return t*t*(3-2*t);};
export function hallLight(style,elapsedMs,reduced=false,config=CASCADE_DEFAULT){
 const t=Math.max(0,elapsedMs),phase=2*Math.PI*t/2600;
 if(style==='swinging-light')return {ambient:reduced?.72:.78,center:.5+.42*Math.sin(phase),radius:.40,power:.92,angle:.13*Math.sin(phase)};
 if(style==='fixture-swing')return {ambient:.22,center:.5+.42*Math.sin(phase),radius:.46,power:.92,angle:.13*Math.sin(phase)};
 if(style==='low-light')return {ambient:.76,center:.5,radius:.46,power:.2,angle:0};
 if(style==='low-burnout'){
  const spark=reduced||t<1950?0:smooth((t%3200-1950)/400)*(1-smooth((t%3200-2870)/330));
  const died=smooth((t-650)/1300),restrike=!reduced&&t>2400&&(t%4200)<420?.42:0;
  const power=Math.max(restrike,1-(reduced?.55:1)*died,died>.85?.05:0);
  return {ambient:reduced?.78:.88,center:.5,radius:.42,power,angle:0,spark};
 }
 if(style==='flicker'){
  const beat=t%2800,dip=smooth((beat-1600)/160)*(1-smooth((beat-1830)/260));
  const power=1-(reduced?.38:.98)*dip;
  return {ambient:reduced?.85:.985,center:.5,radius:.37,power,angle:0};
 }
 if(style==='fixture-flicker'){
  const beat=t%2800,dip=smooth((beat-1600)/160)*(1-smooth((beat-1830)/260));
  const power=1-(reduced?.22:.62)*dip;
  return {ambient:.20,center:.5,radius:.46,power,angle:0};
 }
 if(style==='red-light'){
  const beat=t%3200,dip=smooth((beat-2000)/200)*(1-smooth((beat-2400)/300));
  const power=.90-(reduced?.18:.32)*dip;
  return {ambient:.24,center:.5,radius:.50,power,angle:0,red:true};
 }
 if(style==='spark-light'){
  const spark=reduced?0:smooth((t%2400-380)/160)*(1-smooth((t%2400-1180)/260));
  return {ambient:.18,center:.5,radius:.48,power:.90,angle:0,spark};
 }
 if(style==='blackout')return {ambient:reduced?.72:.97,center:.5,radius:.34,power:0,angle:0};
 if(style==='smoke')return {ambient:.82,center:.5,radius:.42,power:.16,angle:0};
 if(style==='fire')return {ambient:.12,center:.5,radius:.62,power:.94,angle:0};
 if(style==='storm')return {ambient:.26,center:.5,radius:.58,power:.7,angle:0};
  if(style==='cascade'){
  const stage=cascadeStage(t,config);
  if(stage>=5)return {ambient:.02,center:.5,radius:.16,power:0,angle:0,cascadeStage:5,bleed:.05};
  if(stage===4)return {ambient:.02,center:.5,radius:.28,power:1,angle:0,cascadeStage:4};
  if(stage===3)return {ambient:.02,center:.5,radius:.4,power:1,angle:0,cascadeStage:3};
  if(stage===2)return {ambient:.02,center:.5,radius:.52,power:1,angle:0,cascadeStage:2};
  return {ambient:.02,center:.5,radius:.7,power:1,angle:0,cascadeStage:1};
 }
 if(style==='burnout'){
  const spark=reduced||t<1950?0:smooth((t%3200-1950)/400)*(1-smooth((t%3200-2870)/330));
  const died=smooth((t-650)/1300),restrike=!reduced&&t>2400&&(t%4200)<420?.58:0;
  const power=Math.max(restrike,1-(reduced?.68:1)*died,died>.85?.04:0);
  return {ambient:reduced?.78:.92,center:.5,radius:.4,power,angle:0,spark};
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
export function hallLightField(style,elapsedMs,reduced=false,w=FIELD_W,h=FIELD_H,flood=null,beam=null,aperture=null,portalY=0,config=CASCADE_DEFAULT){
 const l=hallLight(style,elapsedMs,reduced,config),field=new Float32Array(w*h);
 field.fill(1-l.ambient);
 function punch(cx,cy,rx,ry,power){
  if(power<=0)return;
  const minX=Math.max(0,Math.floor((cx-rx)*w)),maxX=Math.min(w-1,Math.ceil((cx+rx)*w)),minY=Math.max(0,Math.floor((cy-ry)*h)),maxY=Math.min(h-1,Math.ceil((cy+ry)*h));
  for(let y=minY;y<=maxY;y++)for(let x=minX;x<=maxX;x++){
   const d=Math.hypot(((x+.5)/w-cx)/rx,((y+.5)/h-cy)/ry);
   if(d>=1)continue;
   const i=y*w+x,light=power*(1-smooth(d));
   field[i]=1-(1-field[i])*(1-light);
  }
 }
 const applyEmergencyLights=()=>{
  if(!(flood?.on&&flood.battery>0))return;
  const power=.72+.28*Math.max(0,Math.min(1,flood.brightness??flood.battery));
  const left=Math.max(0,Math.min(1,flood.left??1)),right=Math.max(0,Math.min(1,flood.right??1));
  // Lights sit behind the doors: left pane, right pane, then the doorway.
  for(let y=0;y<h;y++)for(let x=0;x<w;x++){
   const px=(x+.5)/w,py=(y+.5)/h;
   const depth=smooth((py-.24)/.18);
   const side=1-smooth((Math.abs(px-.5)-.46)/.10);
   const pane=px<.5?left:right;
   const light=power*depth*Math.max(.62,side)*pane;
   if(light<=0)continue;
   const i=y*w+x;field[i]=1-(1-field[i])*(1-light);
  }
 };
 if(beam?.on&&beam.battery>0){
  const ax=beam.aim?.x??.5,ay=beam.aim?.y??.52,ox=beam.origin?.x??.50,oy=beam.origin?.y??1.02;
  const beamPower=Number(beam.power??beam.battery),beamFlicker=Number(beam.flicker??1);
  const power=(.92+.08*Math.min(1,Number.isFinite(beamPower)?beamPower:1))*(Number.isFinite(beamFlicker)?beamFlicker:1),fog=!!beam.fog,now=beam.now??0;
  const [ax0,,aw,ah]=aperture??[0,0,1,1];
  const vx=ax-ox,vy=ay-oy,span=Math.max(.08,Math.hypot(vx,vy));
  for(let y=0;y<h;y++)for(let x=0;x<w;x++){
   const px=(x+.5)/w,py=(y+.5)/h,wx=px-ox,wy=py-oy;
   const t=clamp((wx*vx+wy*vy)/(span*span),0,2.4),cx=ox+vx*t,cy=oy+vy*t;
   const dist=Math.hypot(px-cx,py-cy),width=.085+.15*Math.min(1.4,t);
   if(dist>width*1.25)continue;
   let shade=0;
   if(aperture&&beam.occluders?.length){
    const sx=ax0+px*aw,sy=portalY+py*ah,oxp=ax0+ox*aw,oyp=portalY+oy*ah;
    for(const o of beam.occluders){
     const body=o.body??o.h,cxp=o.cx??o.x,feet=o.feet??o.y;
     if(!Number.isFinite(cxp)||!Number.isFinite(feet)||!Number.isFinite(body))continue;
     const left=cxp-body*.16,right=cxp+body*.16,top=feet-body*.92,bottom=feet+4;
     if(sx>=left&&sx<=right&&sy>=top&&sy<=bottom)continue;
     const hit=rayHitsBox(oxp,oyp,sx,sy,left,top,right,bottom);
     if(hit&&hit<0.98){shade=Math.max(shade,.55+.30*(1-hit));}
    }
   }
   const radial=Math.exp(-2.6*(dist/width)*(dist/width));
   const core=Math.exp(-6.4*(dist/width)*(dist/width));
   const reach=fog?.90+.10*Math.min(1,t):1;
   const drift=fog?.88+.12*Math.sin(now*.0021+px*11+py*7):1;
   const decay=1-Math.min(1.8,t)*.03;
   const light=Math.min(1,power*(radial*.48+core*.72)*reach*drift*decay*(1-shade)*1.15);
   const i=y*w+x;field[i]=1-(1-field[i])*(1-light);
  }
 }
 if(!l.ambient&&!(flood?.on&&flood.battery>0)&&!(beam?.on&&beam.battery>0))return field;
 if(!l.ambient){applyEmergencyLights();return field;}
 const pool=punch;
 if(style==='cascade'){
  const stage=l.cascadeStage??1;
  if(stage<=1){field.fill(1);applyEmergencyLights();return field;}
  if(stage>=5||l.power===0){field.fill(l.bleed??.05);applyEmergencyLights();return field;}
  // Light #4 is furthest back. Light #1 is the fixture nearest the elevator.
  // Stage 2 kills #4, stage 3 kills #3, stage 4 kills #2. Each live fixture
  // lights its ceiling tube, the walls beside it, the floor under it, and a
  // person standing in that depth.
  field.fill(.04);
  const fixtures=[
   {zone:4,pools:[[.50,.43,.16,.08],[.50,.51,.15,.07],[.28,.44,.10,.08],[.72,.44,.10,.08]]},
   {zone:3,pools:[[.50,.32,.28,.10],[.50,.58,.28,.11],[.22,.36,.11,.12],[.78,.36,.11,.12]]},
   {zone:2,pools:[[.50,.18,.36,.10],[.50,.74,.34,.11],[.50,.66,.22,.12],[.16,.58,.11,.14],[.84,.58,.11,.14]]},
   {zone:1,pools:[[.50,.09,.52,.16],[.50,.84,.50,.16],[.50,.66,.34,.22],[.12,.62,.14,.22],[.88,.62,.14,.22]]}
  ];
  const live=zone=>stage===2?zone<=3:stage===3?zone<=2:zone===1;
  for(const fixture of fixtures){
   if(!live(fixture.zone))continue;
   for(const [cx,cy,rx,ry] of fixture.pools)punch(cx,cy,rx,ry,.98);
  }
  applyEmergencyLights();
  return field;
 }
 if(style==='low-light'||style==='smoke'||style==='storm'){pool(l.center,.54,l.radius,.75,l.power);applyEmergencyLights();return field;}
 if(style==='fire'){pool(l.center,.58,l.radius,.8,l.power);applyEmergencyLights();return field;}
 if(style==='low-burnout'){pool(l.center,.52,l.radius,.7,l.power);applyEmergencyLights();return field;}
 if(style==='red-light'||style==='fixture-flicker'||style==='fixture-swing'){pool(l.center,.52,l.radius,.74,l.power);applyEmergencyLights();return field;}
 // Once the tube is dead, its illumination is exactly zero.
 pool(l.center,.52,l.radius,.72,l.power);
 if((style==='burnout'||style==='spark-light')&&!reduced){
  const particles=sparkRain(elapsedMs,false,style==='spark-light'?380:1950);
  // Light originates at individual falling embers, not the actor's coordinates.
  // Small overlapping pools create brief uneven glimpses across head, torso and legs.
  for(const q of particles)pool(q.x,q.y,.046+.019*q.warm,.068+.018*q.warm,q.alpha*(style==='spark-light'?.28:.17));
  if(l.spark)pool(.59,.15,.085,.10,l.spark*.42);
 }
 applyEmergencyLights();
 return field;
}
let maskCanvas;
export function applyHallLight(ctx,aperture,portalY,style,elapsedMs,reduced=false,flood=null,beam=null,config=CASCADE_DEFAULT){
 if(!hallLight(style,elapsedMs,reduced,config).ambient&&style!=='cascade'&&!(flood?.on&&flood.battery>0)&&!(beam?.on&&beam.battery>0))return;
 const [x,,w,h]=aperture,field=hallLightField(style,elapsedMs,reduced,FIELD_W,FIELD_H,flood,beam,aperture,portalY,config);
 if(!maskCanvas){maskCanvas=document.createElement('canvas');maskCanvas.width=FIELD_W;maskCanvas.height=FIELD_H;}
 const g=maskCanvas.getContext('2d'),im=g.createImageData(FIELD_W,FIELD_H);
 for(let i=0;i<field.length;i++){im.data[4*i]=1;im.data[4*i+1]=3;im.data[4*i+2]=4;im.data[4*i+3]=Math.round(255*(1-field[i]));}
 g.putImageData(im,0,0);
 ctx.save();ctx.filter='none';ctx.imageSmoothingEnabled=true;ctx.imageSmoothingQuality='high';ctx.drawImage(maskCanvas,x,portalY,w,h);ctx.restore();
}

function rayHitsBox(x1,y1,x2,y2,left,top,right,bottom){
 const dx=x2-x1,dy=y2-y1;
 let t0=0,t1=1;
 const clip=(p,q)=>{
  if(Math.abs(p)<1e-6)return q>=0;
  const r=q/p;
  if(p<0){if(r>t1)return false;if(r>t0)t0=r;}
  else{if(r<t0)return false;if(r<t1)t1=r;}
  return true;
 };
 if(!clip(-dx,x1-left)||!clip(dx,right-x1)||!clip(-dy,y1-top)||!clip(dy,bottom-y1))return 0;
 return t0>0.02?t0:0;
}
const rand=i=>{let x=Math.imul(i+1,0x45d9f3b);x=Math.imul(x^(x>>>16),0x45d9f3b);return ((x^(x>>>16))>>>0)/4294967296;};
// Analytic particles: deterministic timing, bounded count, no object accumulation.
export function sparkRain(elapsedMs,reduced=false,startMs=1950){
 if(reduced||elapsedMs<startMs)return [];
 const period=3200,cycle=Math.floor(elapsedMs/period),local=elapsedMs-cycle*period,out=[];
 for(let i=0;i<640;i++){
  const birth=startMs+i*1.45,age=(local-birth)/1000,seed=i+cycle*641,life=.25+rand(seed*5+1)*.65;
  if(age<0||age>life)continue;
  const vx=(rand(seed*5+2)-.5)*.47,vy=.04+rand(seed*5+3)*.22;
  const x=.22+rand(seed*5+6)*.56+vx*age,y=.15+vy*age+.80*age*age;
  if(x<=0||x>=1||y>=.99)continue;
  out.push({x,y,dx:vx*.018,dy:(vy+1.6*age)*.018,alpha:(1-age/life)*(.32+.60*rand(seed*5+4)),warm:rand(seed*5+5)});
 }
 return out;
}
export function drawSparkRain(ctx,aperture,portalY,elapsedMs,reduced=false,startMs=1950){
 const particles=sparkRain(elapsedMs,reduced,startMs),[x,,w,h]=aperture;
 if(!particles.length)return 0;
 ctx.save();ctx.filter='none';ctx.globalCompositeOperation='screen';ctx.lineCap='round';ctx.lineWidth=1.15;
 for(const q of particles){
  ctx.strokeStyle=q.warm>.45?'rgba(255,196,105,'+q.alpha+')':'rgba(255,237,198,'+q.alpha+')';
  ctx.beginPath();ctx.moveTo(x+w*(q.x-q.dx),portalY+h*(q.y-q.dy));ctx.lineTo(x+w*q.x,portalY+h*q.y);ctx.stroke();
 }
 ctx.restore();return particles.length;
}
