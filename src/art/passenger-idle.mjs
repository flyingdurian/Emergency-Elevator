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

// CD001 facial registration pilot: businessman source atlas, held frame 3 only.
// Manual landmark estimates from inspected businessman-walk.webp; no universal
// mask, no campaign change, and no assumption that the proposed lids are approved.
export const REGISTERED_EYES={businessman:{frame:3,cellWidth:144,cellHeight:280,eyes:[{x:67,y:40,w:8,h:5},{x:79,y:40,w:8,h:5}]}};
export function drawRegisteredBlink(ctx,atlas,frame,rect,amount){
 const p=REGISTERED_EYES[atlas.role];if(!p||frame!==p.frame||atlas.cellWidth!==p.cellWidth||atlas.cellHeight!==p.cellHeight)return false;
 const t=Math.max(0,Math.min(1,amount));if(t<.02)return true;
 const sx=frame%atlas.columns*atlas.cellWidth,sy=Math.floor(frame/atlas.columns)*atlas.cellHeight,kx=rect.w/atlas.cellWidth,ky=rect.h/atlas.cellHeight;
 for(const e of p.eyes){const x=rect.x+e.x*kx,y=rect.y+e.y*ky,w=e.w*kx,h=e.h*ky;
  ctx.save();ctx.beginPath();ctx.ellipse(x,y,w*.53,h*.53,0,0,Math.PI*2);ctx.clip();
  // Local cheek pixels, not forehead/eyebrow pixels; grade matches the rear sprite.
  // Sweep an opaque eyelid down the eye instead of crossfading two sets of eyes.
  // Both edges converge continuously; the prior sweep jumped from a
  // partly exposed iris to full coverage at .98. Keep all pixels outside the eye mask.
  const seam=y+h*.12,upper=y-h*.54+(seam-y+h*.54)*t,lower=y+h*.54+(seam-y-h*.54)*t;
  ctx.beginPath();ctx.rect(x-w,y-h,w*2,Math.max(0,upper-y+h));ctx.rect(x-w,lower,w*2,Math.max(0,y+h-lower));ctx.clip();
  ctx.filter='brightness(.70) saturate(.74) sepia(.07)';
  ctx.drawImage(atlas.image,sx+e.x-e.w/2,sy+e.y+3,e.w,2,x-w/2,y-h/2,w,h);ctx.restore();
  ctx.save();ctx.beginPath();ctx.ellipse(x,y,w*.53,h*.53,0,0,Math.PI*2);ctx.clip();ctx.strokeStyle='#39332e';ctx.lineWidth=Math.max(.55,ky*.65);ctx.beginPath();const lineY=upper;ctx.moveTo(x-w*.42,lineY);ctx.quadraticCurveTo(x,lineY+h*.20,x+w*.42,lineY);ctx.stroke();ctx.restore();
 }
 return true;
}

// Director-only slow audition: open, close, hold, reopen; independent from player blink.
export function reviewBlinkAmount(ms){const t=Math.max(0,Number(ms)||0)%1600;return t<200?0:t<650?(t-200)/450:t<850?1:t<1300?1-(t-850)/450:0;}

// Role-specific breathing and posture tempo, independent of concealed truth.
// Keep amplitudes small enough not to affect the established selection layout.
const idleStyles=Object.freeze({patient:[.82,.75,1.1],nurse:[1.08,.8,.92],doctor:[.87,.65,1.05],janitor:[.95,1.15,1],businessman:[1.22,1.05,.85],salaryman:[1.08,.75,.9],visitor:[1.13,1.1,.94],security:[.76,.55,1.15],orderly:[.91,.82,1.04],administrator:[1.06,.72,.92],relative:[1.19,1.18,.88],technician:[.96,.74,1.02],grandmother:[.72,.48,1.23],courier:[1.27,1.08,.84],commuter:[1.12,.91,.96],retiree:[.78,.64,1.19],student:[1.18,1.22,.86],teacher:[.9,.69,1.05],mechanic:[.88,.85,1.08],'young-woman':[1.16,1.03,.91],'young-man':[1.13,1.1,.90],schoolgirl:[1.19,.93,.88],'athletic-man':[.84,.71,1.07],'athletic-woman':[.88,.76,1.02],'russian-schoolgirl':[1.14,.97,.93],'delivery-man':[1.23,1.02,.87],'japanese-schoolboy':[1.17,1.11,.89]});
export function roleIdlePose(id,role,now=0){const [tempo,sway,blink]=idleStyles[role]??[1,1,1],base=idlePose(id,now*tempo),eyes=idlePose(id,now/blink);return {breath:base.breath,sway:base.sway*sway,blink:eyes.blink};}
