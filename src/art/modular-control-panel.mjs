import {applyWallPatina} from './panel-wall-patina.mjs';
// Full-height photographic replacement plate. Independently rendered displays,
// indicators and hit regions use the same registered projective mapping.
// Original numbered plate remains in the immutable forward master.
const W=265,H=762;
// Manual landmarks from the actual 1004x566 front capture and original wall/rail.
// The rail extends approximately (789,397) to (1003,477), converging near
// image (502,290). In registered 1672x941 space the common VP is ~836,480.
export const PANEL_VP=[836,480];
// Narrower, shorter physical control plate registered inside the photographed seam.
const LEFT=1458,RIGHT=1583,TOP=213,BOTTOM=575;
// One continuous extended source photograph. Only the anonymous steel regions
// expand; the approved display/door/down pixels keep their exact registration.
// Only the painted upper and lower hardware is covered, no ceiling/floor/rail.
const PHOTO_TOP=-108,PHOTO_BOTTOM=927,PHOTO_HEIGHT=PHOTO_BOTTOM-PHOTO_TOP;
const DEPTH=(RIGHT-PANEL_VP[0])/(LEFT-PANEL_VP[0]);
const edgeY=y=>PANEL_VP[1]+(y-PANEL_VP[1])*DEPTH;
export const PLATE_QUAD=[[LEFT,TOP],[RIGHT,edgeY(TOP)],[RIGHT,edgeY(BOTTOM)],[LEFT,BOTTOM]];
export const PANEL_HOUSING=Object.freeze({top:PHOTO_TOP,bottom:PHOTO_BOTTOM});
// Director: retain the complete prior outer plate; only move the two original
// photographic control assemblies into its blank LOWER portion.
const BUTTON_DROP=140;
const DOOR=[24,439+BUTTON_DROP,222,143],DOWN=[24,592+BUTTON_DROP,222,143];
export function panelPoint(x,y){const u=x/W,v=y/H,[a,b,c,d]=PLATE_QUAD,k=1-u+u/DEPTH;return [(a[0]*(1-u)+b[0]*u/DEPTH)/k,((a[1]*(1-v)+d[1]*v)*(1-u)+(b[1]*(1-v)+c[1]*v)*u/DEPTH)/k];}
function localPoint(x,y){let u=.5,v=.5;for(let i=0;i<7;i++){const p=panelPoint(u*W,v*H),a=panelPoint((u+.001)*W,v*H),b=panelPoint(u*W,(v+.001)*H),dx=x-p[0],dy=y-p[1],ax=(a[0]-p[0])*1000,ay=(a[1]-p[1])*1000,bx=(b[0]-p[0])*1000,by=(b[1]-p[1])*1000,det=ax*by-ay*bx;if(Math.abs(det)<1e-8)return null;u+=(dx*by-dy*bx)/det;v+=(ax*dy-ay*dx)/det;}return [u*W,v*H];}
const bounds=([x,y,w,h])=>{const p=[panelPoint(x,y),panelPoint(x+w,y),panelPoint(x+w,y+h),panelPoint(x,y+h)];const xx=p.map(q=>q[0]),yy=p.map(q=>q[1]);return [Math.min(...xx),Math.min(...yy),Math.max(...xx)-Math.min(...xx),Math.max(...yy)-Math.min(...yy)];};
export const PANEL=Object.freeze({body:bounds([0,0,W,H]),door:bounds(DOOR),depart:bounds(DOWN),source:'control-plate-cd001.webp',outer:[panelPoint(0,PHOTO_TOP),panelPoint(W,PHOTO_TOP),panelPoint(W,PHOTO_BOTTOM),panelPoint(0,PHOTO_BOTTOM)]});
export function modularPanelHit(x,y){const p=localPoint(x,y);if(!p)return null;for(const [id,[a,b,w,h]] of [['door-toggle',DOOR],['depart',DOWN]])if(p[0]>=a&&p[0]<=a+w&&p[1]>=b&&p[1]<=b+h)return id;return null;}
export function panelPresentation(s){const powered=s.panelPower!==false,phase=s.phase,jam=s.doorFault;return {powered,emergencyLamp:!!s.operator?.lamp,intercomCalls:s.operator?.intercomCalls??0,active:powered&&['opening','reopening','closing','descent','door-fault'].includes(phase),door:!powered?'':jam?'TAP TO RESET':phase==='sealed'?'DOOR OPEN':phase==='opening'||phase==='reopening'?'OPENING':phase==='closing'?'CLOSING':phase==='descent'?'LOCKED':'DOOR CLOSE',down:!powered?'':phase==='descent'?'DESCENDING':'DOWN',downEnabled:powered&&phase==='sealed',repair:jam?.presses??0,required:jam?.required??4,recovery:s.doorRecovery??null};}
export function createModularPanel(source,wall=null){if(!source||source.naturalWidth!==W||source.naturalHeight!==H)throw Error('New full control plate registration mismatch');const c=document.createElement('canvas');c.width=W;c.height=H;const base=document.createElement('canvas');base.width=W;base.height=H;const g=base.getContext('2d');g.filter='saturate(.52) brightness(.81) contrast(.91) blur(.42px)';g.drawImage(source,0,0);g.filter='none';
 // Preserve the actual metal grain but suppress high-contrast scratches/blotches
 // only between the intercom and first button. Feather into untouched margins.
 const clean=document.createElement('canvas');clean.width=W;clean.height=H;const cg=clean.getContext('2d');cg.filter='blur(12px)';cg.drawImage(base,0,0);cg.filter='none';cg.globalCompositeOperation='destination-in';const fade=cg.createLinearGradient(0,207,0,440);fade.addColorStop(0,'rgba(0,0,0,0)');fade.addColorStop(.17,'rgba(0,0,0,.84)');fade.addColorStop(.83,'rgba(0,0,0,.84)');fade.addColorStop(1,'rgba(0,0,0,0)');cg.fillStyle=fade;cg.fillRect(0,0,W,H);cg.globalCompositeOperation='destination-in';const side=cg.createLinearGradient(0,0,W,0);side.addColorStop(0,'rgba(0,0,0,0)');side.addColorStop(.15,'rgba(0,0,0,1)');side.addColorStop(.85,'rgba(0,0,0,1)');side.addColorStop(1,'rgba(0,0,0,0)');cg.fillStyle=side;cg.fillRect(0,0,W,H);g.drawImage(clean,0,0);
 // Local exposure lift on grille and engraved indicator labels, never on displays.
 g.save();g.beginPath();g.rect(35,28,218,126);g.clip();g.globalAlpha=.23;g.filter='saturate(.40) brightness(1.04) contrast(.94)';g.drawImage(source,0,0);g.restore();g.filter='none';g.globalCompositeOperation='source-atop';g.fillStyle='rgba(44,69,62,.16)';g.fillRect(0,0,W,H);const shade=g.createLinearGradient(0,0,0,H);shade.addColorStop(0,'rgba(229,221,188,.095)');shade.addColorStop(.32,'rgba(30,40,35,.025)');shade.addColorStop(1,'rgba(10,20,17,.31)');g.fillStyle=shade;g.fillRect(0,0,W,H);g.globalCompositeOperation='source-over';if(wall)applyWallPatina(g,wall,W,H);g.globalCompositeOperation='destination-in';g.drawImage(source,0,0);// Build a SINGLE photographic panel, not separate overlays or texture bars.
 // Source intercom and original button assemblies are never relocated.
 // Only blank photographed steel fills the two narrow extensions.
 const extended=document.createElement('canvas');extended.width=W;extended.height=PHOTO_HEIGHT;
 const eg=extended.getContext('2d');
 const band=(srcY,srcH,destY,destH)=>eg.drawImage(base,0,srcY,W,srcH,0,destY-PHOTO_TOP,W,destH);
 // The intercom and POWER/ACTIVE source coordinates must remain original.
 // Stretch only featureless metal above and minimally below the controls.
 band(223,83,PHOTO_TOP,-PHOTO_TOP);
 // Keep intercom, LEDs and upper steel exactly as they were.
 band(0,400,0,400);
 // Blank steel occupies the ORIGINAL button positions.
 band(265,110,400,BUTTON_DROP);
 // Move both button photographs, including their bezels, together.
 band(400,362,400+BUTTON_DROP,362);
 // Preserve the photographed lower finishing edge inside the prior plate.
 band(736,26,762+BUTTON_DROP,PHOTO_BOTTOM-(762+BUTTON_DROP));
 c.height=PHOTO_HEIGHT;
 return {source,base,extended,canvas:c,ctx:c.getContext('2d'),wallPatina:!!wall};}
function lamp(g,x,y,color,on){if(!on)return;g.save();g.shadowColor=color;g.shadowBlur=10;g.fillStyle=color;g.beginPath();g.arc(x,y,4.7,0,Math.PI*2);g.fill();g.shadowBlur=0;g.fillStyle='#fff5ce';g.beginPath();g.arc(x-1,y-1,1.6,0,Math.PI*2);g.fill();g.restore();}
function screen(g,box,text,kind,s,enabled,reduced){if(!text)return;const [x,y,w,h]=box,cx=x+w/2,cy=y+h/2,age=s.now-(s.panelPress?.[kind]??-1e9),pulse=Math.max(0,1-age/440);g.save();g.beginPath();g.rect(x+21,y+25,w-42,h-54);g.clip();g.translate(cx,cy);g.scale(.80,.80);g.translate(-cx,-cy);g.globalAlpha=enabled?1:.46;g.fillStyle='#ffbd68';g.strokeStyle='#ffbd68';g.lineWidth=4.6;g.lineCap='round';g.lineJoin='round';g.shadowColor='#f4a037';g.shadowBlur=3;
 if(kind==='door'){if(s.doorFault){g.font='bold 25px sans-serif';g.textAlign='center';g.fillText('!',cx,cy-8);for(let i=0;i<(s.doorFault.required??4);i++){g.globalAlpha=i<s.doorFault.presses?1:.25;g.fillRect(cx-40+i*22,cy+3,13,4);}g.globalAlpha=1;}else{const open=s.phase==='sealed'||s.phase==='opening'||s.phase==='reopening';const d=open?1:-1;for(const side of [-1,1]){const xx=cx+side*15;g.beginPath();g.moveTo(xx-side*d*8,cy-17);g.lineTo(xx+side*d*8,cy-5);g.lineTo(xx-side*d*8,cy+7);g.stroke();}g.fillRect(cx-2,cy-20,4,30);}}
 else{g.beginPath();g.moveTo(cx-18,cy-19);g.lineTo(cx+18,cy-19);g.lineTo(cx,cy+3);g.closePath();g.fill();if(s.phase==='descent'){g.beginPath();g.moveTo(cx-11,cy+4);g.lineTo(cx,cy+12);g.lineTo(cx+11,cy+4);g.stroke();}}
 g.font='bold '+(text.length>10?'21':'25')+'px sans-serif';g.textAlign='center';g.textBaseline='middle';g.fillText(text,cx,cy+25,w-46);
 if(pulse>0||kind==='down'&&s.phase==='descent'){const rhythmic=kind==='down'&&s.phase==='descent';const cycle=rhythmic?(s.now%960)/960:0,energy=rhythmic?(reduced?.20:.34)*(1-cycle):pulse*(reduced?.22:.60);g.shadowBlur=0;g.globalAlpha=energy;g.lineWidth=2.4;if(kind==='door'){const r=10+(1-pulse)*92;g.beginPath();g.ellipse(cx,cy,r,r*.57,0,0,Math.PI*2);g.stroke();}else{const py=y+30+(1-(rhythmic?1-cycle:pulse))*(h-64);g.fillRect(x+26,py,w-52,4);}}g.restore();}
function triangle(ctx,image,p,q,r,X,Y,Z){ctx.save();const cx=(X[0]+Y[0]+Z[0])/3,cy=(X[1]+Y[1]+Z[1])/3;ctx.beginPath();for(const [i,v] of [X,Y,Z].entries()){const x=cx+(v[0]-cx)*1.006,y=cy+(v[1]-cy)*1.006;i?ctx.lineTo(x,y):ctx.moveTo(x,y);}ctx.closePath();ctx.clip();const a=q[0]-p[0],b=q[1]-p[1],c=r[0]-p[0],d=r[1]-p[1],det=a*d-b*c,A=Y[0]-X[0],B=Z[0]-X[0],C=Y[1]-X[1],D=Z[1]-X[1],m=(A*d-B*b)/det,n=(C*d-D*b)/det,o=(B*a-A*c)/det,k=(D*a-C*c)/det;ctx.transform(m,n,o,k,X[0]-m*p[0]-o*p[1],X[1]-n*p[0]-k*p[1]);ctx.drawImage(image,0,0);ctx.restore();}
function warp(ctx,image){const rows=15;for(let j=0;j<6;j++)for(let i=0;i<rows;i++){const a=i*PHOTO_HEIGHT/rows,b=(i+1)*PHOTO_HEIGHT/rows,l=j*W/6,h=(j+1)*W/6,p=[l,a],q=[h,a],r=[l,b],s=[h,b],P=panelPoint(l,a+PHOTO_TOP),Q=panelPoint(h,a+PHOTO_TOP),R=panelPoint(l,b+PHOTO_TOP),S=panelPoint(h,b+PHOTO_TOP);triangle(ctx,image,p,q,r,P,Q,R);triangle(ctx,image,s,r,q,S,R,Q);}}
function contactShadow(ctx){ctx.save();ctx.beginPath();PANEL.outer.forEach(([x,y],i)=>i?ctx.lineTo(x+1,y+2):ctx.moveTo(x+1,y+2));ctx.closePath();ctx.shadowColor='rgba(5,9,7,.85)';ctx.shadowBlur=2;ctx.shadowOffsetX=.5;ctx.shadowOffsetY=1.5;ctx.fillStyle='rgba(8,6,4,.76)';ctx.fill();ctx.shadowColor='transparent';ctx.lineWidth=1.4;ctx.strokeStyle='rgba(7,5,3,.87)';ctx.stroke();ctx.restore();}
function bezelGlow(g,box,intensity){const [x,y,w,h]=box,cx=x+w/2,cy=y+h/2;g.save();g.globalCompositeOperation='source-atop';const light=g.createRadialGradient(cx,cy,16,cx,cy,w*.53);light.addColorStop(0,'rgba(245,170,65,0)');light.addColorStop(.61,'rgba(223,136,38,'+(.17*intensity)+')');light.addColorStop(.88,'rgba(218,143,55,'+(.10*intensity)+')');light.addColorStop(1,'rgba(218,143,55,0)');g.fillStyle=light;g.fillRect(x,y,w,h);g.restore();}
export function drawModularPanel(ctx,plate,s,reduced=false){const g=plate.ctx,p=panelPresentation(s);g.setTransform(1,0,0,1,0,0);g.clearRect(0,0,W,PHOTO_HEIGHT);g.save();g.translate(0,-PHOTO_TOP);g.filter='brightness('+(.54+.46*(s.cabinPower??1))+')';g.drawImage(plate.extended,0,PHOTO_TOP);g.filter='none';if(p.recovery){g.save();g.fillStyle='rgba(230,172,98,'+(Math.max(0,1-p.recovery.age/1800)*.18)+')';g.fillRect(0,0,W,H);g.restore();}if(p.powered){bezelGlow(g,DOOR,s.phase==='descent'?.25:1);bezelGlow(g,DOWN,p.downEnabled||s.phase==='descent'?1:.30);}for(const [x,y] of [[190,68],[190,94]]){g.save();g.fillStyle='rgba(19,22,19,.89)';g.beginPath();g.arc(x,y,6.8,0,Math.PI*2);g.fill();g.restore();}lamp(g,190,68,p.emergencyLamp?'#ffd38d':'#ff4832',p.powered||p.emergencyLamp);lamp(g,190,94,'#92ed50',p.active);screen(g,DOOR,p.door,'door',s,p.powered&&s.phase!=='descent',reduced);screen(g,DOWN,p.down,'down',s,p.downEnabled||s.phase==='descent',reduced);g.restore();contactShadow(ctx);ctx.save();ctx.beginPath();PANEL.outer.forEach(([x,y],i)=>i?ctx.lineTo(x,y):ctx.moveTo(x,y));ctx.closePath();ctx.clip();warp(ctx,plate.canvas);ctx.restore();return {...p,wallPatina:plate.wallPatina};}
// Spark emission at the leading door edges and header, not the control plate.
export function drawDoorFaultSparks(ctx,s,reg,frame,reduced=false){const f=s.doorFault;if(!f||s.now<f.readyAt)return [];const [x,y,w,h]=reg.aperture,[lw]=reg.doorWidths,age=s.now-f.readyAt,repairAge=s.now-f.lastPressAt,cycle=age%430,elapsed=Math.min(cycle,repairAge>=0?repairAge:Infinity);if(elapsed>200)return [];const origin=[[Math.max(x+5,Math.min(x+w-5,frame.left+lw)),y+6],[Math.max(x+5,Math.min(x+w-5,frame.right)),y+6]],n=reduced?3:12;ctx.save();ctx.lineCap='round';for(let k=0;k<origin.length;k++){const [ox,oy]=origin[k];const glow=ctx.createRadialGradient(ox,oy,0,ox,oy,reduced?7:22);glow.addColorStop(0,'rgba(255,221,168,'+(reduced?.18:.48)*(1-elapsed/200)+')');glow.addColorStop(1,'rgba(255,153,49,0)');ctx.globalAlpha=1;ctx.fillStyle=glow;ctx.fillRect(ox-22,oy-22,44,44);for(let j=0;j<n;j++){const t=elapsed/1000,dx=Math.sin(j*2.39+k)*170,dy=55+j*17,px=ox+dx*t,py=oy+dy*t+240*t*t;ctx.globalAlpha=(1-elapsed/205)*(.65+j/n*.35);ctx.strokeStyle=j%3?'#edab56':'#fff3d4';ctx.lineWidth=j%3?1.5:2.4;ctx.beginPath();ctx.moveTo(px,py);ctx.lineTo(px-dx*.065,py-(dy+480*t)*.065);ctx.stroke();}}ctx.restore();return origin.map(([x,y])=>({x,y,count:n}));}
