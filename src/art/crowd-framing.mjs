// View-only sparse-crowd elevation; director 27-seat slot coordinates are
// recovered exactly when the cabin is full. No gameplay/hitbox deadlines.
const clamp=(x,a,b)=>Math.max(a,Math.min(b,x));
const smooth=t=>{t=clamp(t,0,1);return t*t*(3-2*t);};
export function occupancyPresentationOffset(count,height){return !Number.isFinite(count)||count>=25?0:-height*.132*(1-smooth((count-1)/24));}
export function turnBlend(degrees){return smooth((degrees-93)/78);}
export const mix=(a,b,t)=>a+(b-a)*t;
