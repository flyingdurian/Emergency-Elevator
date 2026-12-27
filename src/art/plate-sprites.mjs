// Painted plate and button sprites. The housing is a picture.
// Only the lamp dots and the two button faces change.
const HOUSING={sx:250,sy:52,sw:364,sh:1048};
const SHEET={sx:24,sy:284,sw:1232,sh:128,count:7};
const SOCKETS={door:{u:.148,v:.589,w:.706,h:.155},down:{u:.146,v:.774,w:.709,h:.168},intercom:{u:.12,v:.02,w:.76,h:.26}};
function loadImage(src){return new Promise((resolve,reject)=>{const im=new Image();im.onload=()=>resolve(im);im.onerror=()=>reject(Error(src));im.src=src;});}
function keyBlack(image,sx,sy,sw,sh){
 const c=document.createElement('canvas');c.width=sw;c.height=sh;const g=c.getContext('2d');
 g.drawImage(image,sx,sy,sw,sh,0,0,sw,sh);const d=g.getImageData(0,0,sw,sh);
 for(let i=0;i<d.data.length;i+=4)if(d.data[i]+d.data[i+1]+d.data[i+2]<36)d.data[i+3]=0;
 g.putImageData(d,0,0);return c;
}
export async function loadPlateSprites(root='/art/'){
 const [housing,buttons]=await Promise.all([loadImage(root+'panel/elevator-plate-housing.jpg'),loadImage(root+'panel/elevator-button-states.jpg')]);
 return {housing:keyBlack(housing,HOUSING.sx,HOUSING.sy,HOUSING.sw,HOUSING.sh),buttons:keyBlack(buttons,SHEET.sx,SHEET.sy,SHEET.sw,SHEET.sh),frame:null,key:''};
}
export function doorFace(s){const age=s.now-(s.panelPress?.door??-1e9);if(age>=0&&age<420)return 1;if(s.phase==='opening'||s.phase==='reopening'||s.phase==='closing')return 2;if(s.phase==='sealed'||s.phase==='encounter')return 3;return 0;}
export function downFace(s){const age=s.now-(s.panelPress?.down??-1e9);if(s.phase==='descent')return 6;if(age>=0&&age<420)return 5;return 4;}
export const BUTTON_SHEET=SHEET;
function compose(sprites,s){
 const key=[s.phase,s.panelPower!==false,!!s.operator?.lamp,doorFace(s),downFace(s),!!s.casualMode,Math.floor((s.now??0)/120),Math.round((s.tension?.level??0)*4),s.doorThreatCue??''].join(':');
 if(sprites.key===key&&sprites.frame)return sprites.frame;
 const w=HOUSING.sw,h=HOUSING.sh,c=document.createElement('canvas');c.width=w;c.height=h;const g=c.getContext('2d');
 g.drawImage(sprites.housing,0,0);
 const cell=SHEET.sw/SHEET.count;
 const blit=(index,socket)=>{const x=socket.u*w,y=socket.v*h,dw=socket.w*w,dh=socket.h*h;g.drawImage(sprites.buttons,index*cell,0,cell,SHEET.sh,x,y,dw,dh);};
 blit(doorFace(s),SOCKETS.door);
 if(s.casualMode){g.fillStyle='#2a261f';g.fillRect(SOCKETS.down.u*w,SOCKETS.down.v*h,SOCKETS.down.w*w,SOCKETS.down.h*h);}
 else blit(downFace(s),SOCKETS.down);
 const powered=s.panelPower!==false,active=powered&&['opening','reopening','closing','descent','door-fault'].includes(s.phase);
 const tension=s.tension?.level??0,threatened=s.doorThreatCue==='present';
 const dot=(u,v,color,on)=>{g.save();g.globalAlpha=on?1:.28;g.fillStyle=on?color:'#1a100e';g.beginPath();g.arc(u*w,v*h,7,0,Math.PI*2);g.fill();if(on){g.globalAlpha=.5;g.fillStyle='#fff6d8';g.beginPath();g.arc(u*w-1.5,v*h-1.5,2.2,0,Math.PI*2);g.fill();}g.restore();};
 dot(.66,.081,s.operator?.lamp?'#ffd38d':'#ff3b2e',powered||!!s.operator?.lamp);
 dot(.66,.118,threatened?'#ff5a32':'#e0a050',threatened||tension>.4);
 dot(.66,.160,'#7dff62',active);
 sprites.key=key;sprites.frame=c;return c;
}
// Director-placed corners. Do not move these unless a new set is supplied.
export const PLATE_CORNERS=[[1305,265],[1435,230],[1435,690],[1307,639]];
function at(u,v){
 const [a,b,c,d]=PLATE_CORNERS;
 const top=[a[0]*(1-u)+b[0]*u,a[1]*(1-u)+b[1]*u];
 const bot=[d[0]*(1-u)+c[0]*u,d[1]*(1-u)+c[1]*u];
 return [top[0]*(1-v)+bot[0]*v,top[1]*(1-v)+bot[1]*v];
}
function triangle(ctx,image,p,q,r,X,Y,Z){
 ctx.save();const cx=(X[0]+Y[0]+Z[0])/3,cy=(X[1]+Y[1]+Z[1])/3;
 ctx.beginPath();for(const [i,v] of [X,Y,Z].entries()){const x=cx+(v[0]-cx)*1.004,y=cy+(v[1]-cy)*1.004;i?ctx.lineTo(x,y):ctx.moveTo(x,y);}ctx.closePath();ctx.clip();
 const a=q[0]-p[0],b=q[1]-p[1],c=r[0]-p[0],d=r[1]-p[1],det=a*d-b*c,A=Y[0]-X[0],B=Z[0]-X[0],C=Y[1]-X[1],D=Z[1]-X[1],m=(A*d-B*b)/det,n=(C*d-D*b)/det,o=(B*a-A*c)/det,k=(D*a-C*c)/det;
 ctx.transform(m,n,o,k,X[0]-m*p[0]-o*p[1],X[1]-n*p[0]-k*p[1]);ctx.drawImage(image,0,0);ctx.restore();
}
function warp(ctx,image){
 const sw=image.width,sh=image.height,cols=6,rows=14;
 for(let j=0;j<rows;j++)for(let i=0;i<cols;i++){
  const u0=i/cols,u1=(i+1)/cols,v0=j/rows,v1=(j+1)/rows;
  const p=[u0*sw,v0*sh],q=[u1*sw,v0*sh],r=[u0*sw,v1*sh],s=[u1*sw,v1*sh];
  triangle(ctx,image,p,q,r,at(u0,v0),at(u1,v0),at(u0,v1));
  triangle(ctx,image,s,r,q,at(u1,v1),at(u0,v1),at(u1,v0));
 }
}
export function drawPlateSprites(ctx,sprites,s){
 const frame=compose(sprites,s);
 ctx.save();ctx.beginPath();PLATE_CORNERS.forEach(([x,y],i)=>i?ctx.lineTo(x,y):ctx.moveTo(x,y));ctx.closePath();ctx.clip();ctx.filter='saturate(.55) brightness(.74) hue-rotate(16deg)';warp(ctx,frame);ctx.filter='none';ctx.restore();
}
function uvOf(x,y){
 let u=.5,v=.5;
 for(let i=0;i<8;i++){
  const p=at(u,v),a=at(u+.002,v),b=at(u,v+.002),dx=x-p[0],dy=y-p[1];
  const ax=(a[0]-p[0])/.002,ay=(a[1]-p[1])/.002,bx=(b[0]-p[0])/.002,by=(b[1]-p[1])/.002,det=ax*by-ay*bx;
  if(Math.abs(det)<1e-6)return null;
  u+=(dx*by-dy*bx)/det;v+=(ax*dy-ay*dx)/det;
 }
 return u>=-0.02&&u<=1.02&&v>=-0.02&&v<=1.02?[Math.min(1,Math.max(0,u)),Math.min(1,Math.max(0,v))]:null;
}
export function spritePlateHit(x,y,s=null){
 const uv=uvOf(x,y);if(!uv)return null;const [u,v]=uv;
 const inside=(r)=>u>=r.u&&u<=r.u+r.w&&v>=r.v&&v<=r.v+r.h;
 if(inside(SOCKETS.intercom))return 'intercom';
 if(inside(SOCKETS.door))return 'door-toggle';
 if(!s?.casualMode&&inside(SOCKETS.down))return 'depart';
 return null;
}
export const PLATE_SOCKETS=SOCKETS;
