// Passing-floor watcher animation uses only the already-present photographic
// sprite and public shaft position. No generated figure, secret truth or hitbox.
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
const smooth=t=>{t=clamp(t,0,1);return t*t*(3-2*t);};
export function watcherPerformance(kind,offsetY,viewportWidth,viewportHeight,{lamp=false}={}){
 const passage=clamp((offsetY+2.2)/4.4,0,1),arrival=smooth(1-Math.abs(offsetY)/1.35);
 if(kind==='near-glass')return {scale:lamp?Math.max(.82,1-arrival*.18):1+arrival*.09,driftX:(passage-.5)*viewportWidth*.028,alpha:lamp?1-arrival*.66:1};
 if(kind==='head-tracking')return {scale:1,driftX:Math.sin(passage*Math.PI)*viewportWidth*.046,alpha:.87+arrival*.13};
 return {scale:1,driftX:0,alpha:1};
}
