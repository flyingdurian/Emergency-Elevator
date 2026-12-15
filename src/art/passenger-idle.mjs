// Presentation-only animation. Stable per-passenger phase; no nature-dependent clues.
export function idlePose(id,now=0){
 let h=2166136261;
 for(const c of String(id)){h=Math.imul(h^c.charCodeAt(0),16777619)>>>0;}
 const phase=(h%1000)/1000*Math.PI*2,period=3200+h%1400,blinkPeriod=3700+(h>>>8)%3500;
 const b=(now+(h%blinkPeriod))%blinkPeriod;
 return {breath:Math.sin(now/period*Math.PI*2+phase),sway:Math.sin(now/5600*Math.PI*2+phase),blink:b<145?Math.sin(Math.PI*b/145):0};
}
// Subtle lids sampled from the character's own face, not a separate generic eye mask.
export function drawBlink(ctx,atlas,frame,rect,amount){
 if(amount<.12)return;
 const a=atlas.anchors[frame],f=a.face;if(!f)return;
 const sx=(frame%atlas.columns)*atlas.cellWidth,sy=Math.floor(frame/atlas.columns)*atlas.cellHeight;
 const kx=rect.w/atlas.cellWidth,ky=rect.h/atlas.cellHeight;
 const x=f.x-f.w*.39,y=f.y+f.h*.22,w=f.w*.78,h=f.h*.20;
 ctx.save();ctx.globalAlpha*=amount*.86;ctx.filter='brightness(.70) saturate(.74) sepia(.07)';
 ctx.drawImage(atlas.image,sx+x,sy+Math.max(0,y-h*.65),w,h*.62,rect.x+x*kx,rect.y+y*ky,w*kx,h*ky);ctx.restore();
}
