// Character-native mutations use each walk frame's head/face/sternum landmarks.
// They alter original pixels without introducing transparent-edge sticker sheets.
export const PROCEDURAL_CATALOG_IDS=Object.freeze([
 'cyclops-eye','harlequin-smile','greasepaint-tears','slasher-mask',
 'chest-eye','porcelain-doll-face','mannequin-joints','button-eyes'
]);
const IDS=new Set(PROCEDURAL_CATALOG_IDS);
const clamp=(n,a=0,b=1)=>Math.max(a,Math.min(b,n));
const smooth=(a,b,x)=>{const t=clamp((x-a)/(b-a));return t*t*(3-2*t);};
const gauss=(x,y,cx,cy,sx,sy)=>Math.exp(-((x-cx)**2/(sx*sx)+(y-cy)**2/(sy*sy))*2);
const ellipse=(x,y,cx,cy,rx,ry)=>Math.hypot((x-cx)/rx,(y-cy)/ry);
const lerp=(a,b,t)=>a+(b-a)*t;
const ink=(c,rr,gg,bb,k)=>[lerp(c[0],rr,k),lerp(c[1],gg,k),lerp(c[2],bb,k)];
const painter=(id,u,v,source,pose)=>{
 const lum=source[0]*.30+source[1]*.59+source[2]*.11;
 const warm=clamp((source[0]-source[1]+6)/26)*clamp((source[1]-source[2]+7)/24);
 let c=source;
 if(id==='cyclops-eye'){
  const eye=ellipse(u,v,.50,.41,.36,.245),iris=ellipse(u,v,.50,.41,.19,.228),pupil=ellipse(u,v,.50+.018*Math.sin(pose*Math.PI/4),.41,.083,.135);
  const lid=1-smooth(.83,1.11,eye),open=clamp(.94-.70*gauss(pose%8,0,2,0,1.1,1));
  if(eye<1.2){
   const tissue=1-smooth(1.00,1.20,eye);
   c=ink(c,90,41,45,.42*tissue);
   if(eye<.94*open){const white=1-smooth(.70,.95,eye);c=ink(c,178+lum*.16,167+lum*.14,148+lum*.12,.86*white);}
   if(iris<1){const web=Math.sin(Math.atan2(v-.41,u-.5)*24+iris*11)*9;c=ink(c,65+web,66+web*.8,54+web*.5,.93*(1-smooth(.87,1,iris)));}
   if(pupil<1)c=ink(c,12,11,13,.95*(1-smooth(.8,1,pupil)));
   const glint=gauss(u,v,.455,.345,.035,.032)+gauss(u,v,.55,.46,.014,.018);
   c=ink(c,236,234,220,clamp(glint*.86));
   const lash=Math.abs(eye-.96)<.055?1:0;c=ink(c,34,21,24,lash*.78*lid);
  }
 }else if(id==='harlequin-smile'){
  const eyeL=gauss(u,v,.29,.34,.16,.20),eyeR=gauss(u,v,.71,.34,.16,.20);
  const mouth=gauss(u,v,.5,.75,.36,.095);
  const brows=Math.max(gauss(u,v,.28,.18,.20,.09),gauss(u,v,.72,.18,.20,.09));
  const paint=clamp((eyeL+eyeR)*.72+mouth*.94+brows*.43)*(.45+.55*warm);
  const grit=.80+.20*Math.sin((u*69+v*91)*Math.PI);
  c=ink(c,149,32,43,.83*paint*grit);
  const corners=Math.max(gauss(u,v,.13,.69,.08,.08),gauss(u,v,.87,.69,.08,.08));c=ink(c,73,13,22,corners*.6);
 }else if(id==='greasepaint-tears'){
  const wet=(cx,skew)=>{const dx=Math.abs(u-(cx+.035*Math.sin(v*13+skew)));const length=1-smooth(.67,.98,v);return (1-smooth(.018,.073,dx))*smooth(.29,.39,v)*length;};
  const amount=Math.max(wet(.30,0),wet(.70,1.8));
  c=ink(c,67,21,30,amount*.88);
  const sheen=Math.max(wet(.317,0),wet(.717,1.8));c=ink(c,178,75,76,sheen*.23);
 }else if(id==='slasher-mask'){
  const face=1-smooth(.77,1.07,ellipse(u,v,.5,.50,.52,.62));
  const texture=.88+.12*Math.sin((u*48+v*29)*Math.PI);
  const light=clamp(.65+lum/440);
  c=ink(c,194*light*texture,183*light*texture,167*light*texture,face*.87);
  for(const cx of [.28,.72]){const hole=1-smooth(.87,1.08,ellipse(u,v,cx,.37,.17,.12));c=ink(c,19,20,24,hole*.93*face);}
  const seam=gauss(u,v,.5,.75,.28,.026);c=ink(c,55,48,46,seam*.43*face);
  const nose=gauss(u,v,.5,.56,.09,.14);c=ink(c,128,121,111,nose*.20*face);
 }else if(id==='porcelain-doll-face'){
  const face=1-smooth(.75,1.04,ellipse(u,v,.5,.48,.51,.63));
  const light=.86+lum/750;
  c=ink(c,214*light,204*light,188*light,face*.77);
  const cheek=Math.max(gauss(u,v,.26,.63,.17,.12),gauss(u,v,.74,.63,.17,.12));c=ink(c,190,108,119,cheek*.18*face);
  const crack=Math.abs(u-(.58+.10*Math.sin(v*15)));
  if(v>.10&&v<.50)c=ink(c,93,86,80,(1-smooth(.003,.018,crack))*.73*face);
  const polish=gauss(u,v,.38,.23,.35,.11);c=ink(c,246,239,223,polish*.16*face);
 }else if(id==='button-eyes'){
  const eye=(cx)=>ellipse(u,v,cx,.37,.145,.119);
  const d=Math.min(eye(.30),eye(.70));
  const button=1-smooth(.88,1.06,d);
  c=ink(c,19,20,24,button*.97);
  const rim=1-smooth(.94,1.08,d);c=ink(c,77,70,66,(rim*(d>.80?1:0))*.78);
  for(const cx of [.30,.70])for(const ox of [-.042,.042])for(const oy of [-.035,.035]){
   const dot=gauss(u,v,cx+ox,.37+oy,.012,.014);c=ink(c,159,151,132,dot*.8);
  }
 }else if(id==='chest-eye'){
  const outer=ellipse(u,v,.5,.49,.40,.25),inner=ellipse(u,v,.5,.49,.29,.175),iris=ellipse(u,v,.5,.49,.135,.148);
  const rim=(1-smooth(.96,1.18,outer))*(1-smooth(.0,.65,Math.abs(outer-.83))+.3);
  c=ink(c,90,38,48,clamp(rim*.55));
  if(inner<1){const q=1-smooth(.88,1,inner);c=ink(c,178,148,137,q*.84);}
  if(iris<1){const sh=Math.sin(Math.atan2(v-.49,u-.5)*18)*13;c=ink(c,64+sh,69+sh,58+sh*.6,.87*(1-smooth(.85,1,iris)));}
  const pupil=ellipse(u,v,.5+.018*Math.sin(pose*.7),.49,.067,.09);
  if(pupil<1)c=ink(c,12,13,14,.92);
  c=ink(c,231,221,199,gauss(u,v,.455,.45,.026,.028)*.72);
 }else if(id==='mannequin-joints'){
  const seam=(1-smooth(.006,.028,Math.abs(v-(.38+.035*Math.sin(u*11)))))*smooth(.05,.23,u)*(1-smooth(.81,.96,u));
  const sockets=Math.max(gauss(u,v,.23,.77,.13,.13),gauss(u,v,.77,.77,.13,.13));
  c=ink(c,59,52,52,seam*.66+sockets*.25);
  const highlight=(1-smooth(.02,.09,Math.abs(v-.33)))*smooth(.08,.26,u)*(1-smooth(.76,.94,u));
  c=ink(c,201,196,183,highlight*.18);
 }
 return c;
};

// The canvas transform is inverted before pixel editing, so these features
// follow head tilt and neck motion rather than staying on a screen position.
export function drawProceduralCatalog(ctx,atlas,frame,rect,id,progress=1,pose=0){
 if(!IDS.has(id)||!(progress>0))return false;
 const a=atlas?.anchors?.[frame];
 if(!a?.face||!a?.head||!a?.sternum||!a?.torso)return false;
 const sx=rect.w/atlas.cellWidth,sy=rect.h/atlas.cellHeight;
 const face=a.face,body=id==='chest-eye'||id==='mannequin-joints';
 const fw=Math.max(4,face.w*sx),fh=Math.max(4,face.h*sy);
 const target=body?{
  x:rect.x+(a.sternum.x-(id==='chest-eye'?.42:.57)*a.torso.w)*sx,
  y:rect.y+(id==='chest-eye'?a.sternum.y-a.h*.035:a.neckCut-a.h*.02)*sy,
  w:Math.max(8,a.torso.w*sx*(id==='chest-eye'?.84:1.14)),
  h:Math.max(8,a.h*sy*(id==='chest-eye'?.155:.195))
 }:{x:rect.x+(face.x-face.w*.53)*sx,y:rect.y+(face.y-face.h*.03)*sy,w:fw*1.06,h:fh*1.10};
 const m=ctx.getTransform?.()??{a:1,b:0,c:0,d:1,e:0,f:0};
 const tr=(px,py)=>({x:m.a*px+m.c*py+m.e,y:m.b*px+m.d*py+m.f});
 const corners=[tr(target.x,target.y),tr(target.x+target.w,target.y),tr(target.x,target.y+target.h),tr(target.x+target.w,target.y+target.h)];
 const x=Math.max(0,Math.floor(Math.min(...corners.map(p=>p.x))));
 const y=Math.max(0,Math.floor(Math.min(...corners.map(p=>p.y))));
 const right=Math.min(ctx.canvas.width,Math.ceil(Math.max(...corners.map(p=>p.x))));
 const bottom=Math.min(ctx.canvas.height,Math.ceil(Math.max(...corners.map(p=>p.y))));
 const w=right-x,h=bottom-y,det=m.a*m.d-m.b*m.c;
 if(w<4||h<4||Math.abs(det)<1e-7)return false;
 const pixels=ctx.getImageData(x,y,w,h),d=pixels.data;
 let changed=false;
 for(let yy=0;yy<h;yy++)for(let xx=0;xx<w;xx++){
  const i=(yy*w+xx)*4,alpha=d[i+3];if(alpha<55)continue;
  const px=x+xx+.5-m.e,py=y+yy+.5-m.f;
  const ux=(m.d*px-m.c*py)/det,uy=(-m.b*px+m.a*py)/det;
  const u=(ux-target.x)/target.w,v=(uy-target.y)/target.h;
  const edge=clamp(Math.min(u,v,1-u,1-v)*12);
  if(edge<=0)continue;
  const color=painter(id,u,v,[d[i],d[i+1],d[i+2]],pose);
  const strength=clamp(progress)*edge*(alpha/255);
  for(let c=0;c<3;c++)d[i+c]=Math.round(lerp(d[i+c],color[c],strength));
  changed=true;
 }
 if(changed)ctx.putImageData(pixels,x,y);
 return changed;
}
