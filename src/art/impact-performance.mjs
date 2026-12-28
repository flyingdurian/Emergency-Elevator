// Public impact cues only. No hidden passenger truth or geometry changes.
const clamp=(n,a=0,b=1)=>Math.max(a,Math.min(b,n));
export function activeImpact(threats=[],now=0){
 let out=null;
 for(const t of threats){
  const hit=t?.hit,age=now-(hit?.at??Infinity);
  if(!hit||age<0||age>1140)continue;
  const power=clamp(hit.strength??.65,0,1.25)*clamp(age/42)*Math.exp(-age/520)*(.66+.34*Math.abs(Math.cos(age*.053)));
  if(!out||power>out.power)out={age,power,side:hit.side<0?-1:1,kind:hit.kind??'punch',index:hit.index??0};
 }
 return out;
}
export function impactCameraOffset(impact,reduced=false){
 if(!impact||reduced)return {x:0,y:0};
 return {x:Math.sin(impact.age*.119+1.2)*impact.power*31,y:Math.sin(impact.age*.083+.8)*impact.power*19};
}
export function civilianBrace(role,lane,impact){
 if(!impact||!role||role.startsWith('entity-'))return null;
 const id=Array.from(role).reduce((v,c)=>(v*31+c.charCodeAt(0))|0,17);
 return {angle:((lane<0?-1:1)===impact.side?-1:1)*impact.power*(.76+(Math.abs(id)%7)*.066)*.24};
}
export function drawGlassContactFlash(ctx,reg,side,px,py,pw,ph,impact){
 if(!impact||impact.side!==side||impact.power<.035)return;
 const index=side<0?0:1,box=reg.windowBoxes?.[index];
 if(!box)return;
 const ratio=pw/(reg.doorWidths?.[index]||pw);
 const gx=px+box[0]*ratio,gy=py+box[1],gw=box[2]*ratio,gh=box[3],power=impact.power;
 const xc=gx+gw*(.41+.07*((impact.index%3)-1)),yc=gy+gh*.44;
 ctx.save();ctx.beginPath();ctx.rect(gx,gy,gw,gh);ctx.clip();
 const bloom=ctx.createRadialGradient(xc,yc,2,xc,yc,gw*.94);
 bloom.addColorStop(0,'rgba(237,238,218,'+(.96*power)+')');
 bloom.addColorStop(.30,'rgba(205,216,207,'+(.54*power)+')');
 bloom.addColorStop(1,'rgba(255,255,255,0)');
 ctx.globalCompositeOperation='screen';ctx.fillStyle=bloom;ctx.fillRect(gx,gy,gw,gh);
 ctx.strokeStyle='rgba(228,236,223,'+(.74*power)+')';ctx.lineWidth=3.1;
 for(let i=0;i<7;i++){
  const sx=gx+gw*((i*41+impact.index*7)%101)/101+Math.sin(impact.age*.098)*power*18;
  ctx.beginPath();ctx.moveTo(sx,gy+gh*.10);ctx.bezierCurveTo(sx+6,gy+gh*.34,sx-9,gy+gh*.64,sx+2,gy+gh*.89);ctx.stroke();
 }
 ctx.restore();
}
export function drawCabinImpactFallout(ctx,reg,impact,reduced=false){
 if(!impact||impact.power<.025)return;
 const [ax,ay,aw,ah]=reg.aperture,p=impact.power*(reduced?.35:1);
 // Whole cabin shares the ceiling's abrupt exposure shift. The real photo
 // remains the base, and the pulse vanishes in under a second.
 ctx.save();ctx.globalCompositeOperation='screen';
 const lamp=ctx.createRadialGradient(ax+aw*.54,ay-32,7,ax+aw*.54,ay-32,aw*.98);
 lamp.addColorStop(0,'rgba(255,243,210,'+(.95*p)+')');
 lamp.addColorStop(.35,'rgba(227,194,148,'+(.62*p)+')');
 lamp.addColorStop(1,'rgba(147,119,87,0)');
 ctx.fillStyle=lamp;ctx.fillRect(ax-aw*.65,ay-aw*.65,aw*2.3,aw*1.8);
 ctx.restore();
 ctx.save();ctx.beginPath();ctx.rect(ax-30,ay-12,aw+60,ah+22);ctx.clip();
 ctx.globalCompositeOperation='screen';
 const glow=ctx.createLinearGradient(ax,ay-12,ax,ay+ah*.42);
 glow.addColorStop(0,'rgba(255,221,178,'+(p*.92)+')');
 glow.addColorStop(.6,'rgba(197,140,94,'+(p*.36)+')');
 glow.addColorStop(1,'rgba(90,55,33,0)');
 ctx.fillStyle=glow;ctx.fillRect(ax-20,ay-12,aw+40,ah*.50);
 for(let i=0;i<(reduced?7:48);i++){
  const yy=ay+5+((i*37)%42)+impact.age/1000*(120+((i*41)%93));
  if(yy>ay+ah*.75)continue;
  const xx=ax+aw*(((i*67+23)%101)/101)+Math.sin(i*7.1+impact.age*.004)*8;
  ctx.fillStyle='rgba(229,212,183,'+(p*(.18+.18*((i%5)/5)))+')';
  ctx.fillRect(xx,yy,1.2+(i%3)*.55,2.5+(i%4)*1.4);
 }
 ctx.restore();
}
export function drawBoardingGrounding(ctx,projection,progress,brightness=1){
 if(!projection||progress<=0)return;
 const r=clamp(progress),radius=Math.max(15,projection.body*.20);
 ctx.save();
 const g=ctx.createRadialGradient(projection.cx,projection.feet,1,projection.cx,projection.feet,radius);
 g.addColorStop(0,'rgba(14,13,10,'+(clamp(brightness)*(.30+.18*r))+')');
 g.addColorStop(.55,'rgba(19,17,14,'+(.19*r)+')');
 g.addColorStop(1,'rgba(19,17,14,0)');
 ctx.fillStyle=g;ctx.beginPath();ctx.ellipse(projection.cx,projection.feet,radius,Math.max(5,radius*.17),0,0,Math.PI*2);ctx.fill();
 ctx.restore();
}
