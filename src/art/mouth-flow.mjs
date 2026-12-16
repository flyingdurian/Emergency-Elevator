// Review-only material channel. Time is elapsed since the visible tell, not
// the walking frame; accumulated clothing wetness does not reset every stride.
const clamp=v=>Math.max(0,Math.min(1,v));
export function mouthFlow(age,progress=1,pose=0){
 const p=clamp(progress),t=Math.max(0,age),wet=clamp(t/2100),pulse=.78+.22*Math.sin(pose*Math.PI/4);
 return {strength:p,neck:clamp(t/320)*p,chest:clamp((t-220)/1150)*p,shoulder:clamp((t-550)/1550)*p,lower:clamp((t-800)/2300)*p,wet,pulse};
}
export function drawMouthFlow(g,im,a,r,age,p,pose){
 const flow=mouthFlow(age,p,pose),f=a.face,x=r.x+f.x,y=r.y+f.y+f.h*.81,h=a.h;
 const streak=(dx,dy,w,len,alpha,crop=.25)=>{
  if(len<=.5||alpha<=.01)return;
  g.globalAlpha=Math.min(.91,alpha);
  g.drawImage(im,im.width*crop,im.height*.45,im.width*.14,im.height*.15,x+dx-w*.5,y+dy,w,len);
 };
 g.save();g.globalCompositeOperation='source-atop';
 // Source stays at lower lip; accumulated transfer spreads onto the collar
 // and upper garment, with independent downward paths rather than a single decal.
 streak(0,0,f.w*.48,f.h*.62*flow.neck,.94*p*flow.pulse);
 streak(-f.w*.14,f.h*.26,f.w*.46,h*.24*flow.chest,.84*flow.chest,.27);
 streak(f.w*.18,f.h*.39,f.w*.37,h*.31*flow.chest,.77*flow.chest,.31);
 streak(-f.w*.70,h*.085,f.w*.72,h*.22*flow.shoulder,.66*flow.shoulder,.22);
 streak(f.w*.68,h*.10,f.w*.61,h*.26*flow.shoulder,.68*flow.shoulder,.29);
 streak(-f.w*.24,h*.25,f.w*.40,h*.25*flow.lower,.76*flow.lower,.26);
 streak(f.w*.30,h*.29,f.w*.31,h*.28*flow.lower,.65*flow.lower,.30);
 // A narrow fresh stream moves over the more persistent soaked fabric.
 streak(Math.sin(pose*Math.PI/4)*f.w*.07,0,f.w*.18,h*(.12+.19*flow.wet)*flow.neck,.88*flow.neck*flow.pulse,.30);
 g.restore();return flow;
}
