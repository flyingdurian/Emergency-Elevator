// Image-space atmospheric depth, registered to the vanishing area of each photographic hall.
// Same continuous visibility curve for all identities: no threat-specific giveaway.
import {cascadeEntityLight} from '../core/cascade-blackout.mjs';
const clamp=v=>Math.max(0,Math.min(1,v));
const ease=v=>{v=clamp(v);return v*v*(3-2*v);};
export const HALL_DEPTH=Object.freeze({
 'patient-ward.webp':{x:.50,y:.48,scale:1},
 'surgical-ward.webp':{x:.50,y:.48,scale:1.07},
 'maintenance.webp':{x:.50,y:.47,scale:.93}
});
export function depthVisibility(distance,style='steady',remainingMs=Infinity,enhanced=false,cascadeElapsed=0){
 const d=Math.max(0,distance),scale=style==='low-light'||style==='smoke'||style==='storm'||style==='cascade'? .84:style==='swinging-light'?.92:1;
 const outline=enhanced?ease((8.5*scale-d)/(2.0*scale)):ease((7.2*scale-d)/(3.0*scale));
 const detail=enhanced?ease((5.9*scale-d)/(4.0*scale)):ease((4.6*scale-d)/(2.5*scale));
 // Do not let the atmosphere consume the final reaction window, including faster approaches.
 const safety=ease((2100-remainingMs)/700);
 let clarity=Math.max(detail,safety),alpha=Math.max(outline,safety);
 if(style==='cascade'){
  const zone=cascadeEntityLight(d,cascadeElapsed);
  if(!zone.lit){clarity=Math.min(clarity,.18);alpha=Math.max(alpha,.55);}
 }
 return {alpha,detail:clarity,enhanced,band:clarity<.12?'outline':clarity<.34?'first-detail':clarity<.57?'partial-detail':clarity<.80?'mostly-emerged':clarity<.98?'last-wisps':'clear',stage:alpha<.035?'hidden':clarity<.32?'silhouette':clarity<.90?'emerging':'lit'};
}
// Default halls reveal the head first. Smoke-screen floors reverse that:
// legs, then torso, then head, over the last few seconds of approach.
export function localDetail(detail,height,legsFirst=false){
 const d=clamp(detail),y=clamp(height);
 return clamp(d+.85*d*(1-d)*(legsFirst?2*y-1:1-2*y));
}
export function smokeScreenReveal(remainingMs,windowMs=3800){
 const remain=Math.max(0,remainingMs);
 return ease((windowMs-remain)/windowMs);
}
export function applyFarShadow(ctx,aperture,portalY,asset,style,beam=null){
 const [x,,w,h]=aperture,p=HALL_DEPTH[asset]??HALL_DEPTH['patient-ward.webp'];
 ctx.save();ctx.filter='none';
 // Soft elliptical extinction in the existing photograph, not a painted wall or opaque screen.
 // A handheld beam eats this darkness inside the cone so the hall photo can read.
 if(beam?.on&&beam.battery>0)ctx.globalAlpha=['smoke','blackout'].includes(style)?.62:.48;
 ctx.translate(x+w*p.x,portalY+h*p.y);ctx.scale(w*.30*p.scale,h*.40*p.scale);
 const g=ctx.createRadialGradient(0,0,.03,0,0,1);
 g.addColorStop(0,'rgba(4,7,8,.87)');g.addColorStop(.28,'rgba(5,8,9,.76)');
 g.addColorStop(.56,'rgba(8,11,12,.43)');g.addColorStop(1,'rgba(9,12,13,0)');
 ctx.fillStyle=g;ctx.fillRect(-1,-1,2,2);ctx.restore();
}
