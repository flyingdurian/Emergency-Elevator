// Review-only camera diagnostic. Do not use an exact two-corner fit as proof of
// photographic consistency; parallel lines provide independent constraints.
const rad=d=>d*Math.PI/180,deg=r=>r*180/Math.PI;
const cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]];
function landmark(p){if(!Array.isArray(p)||p.length!==2||p.some(v=>!Number.isFinite(v)||v<0||v>1))throw Error('Invalid normalized landmark');return [...p,1];}
export function vanishingPoint(lines){
 if(!Array.isArray(lines)||lines.length!==2||lines.some(l=>!Array.isArray(l)||l.length!==2))throw Error('Expected two line segments');
 const [a,b]=lines.map(l=>cross(landmark(l[0]),landmark(l[1]))),v=cross(a,b);
 if(Math.abs(v[2])<1e-8)throw Error('Parallel image lines: finite vanishing point unavailable');
 return {x:v[0]/v[2],y:v[1]/v[2]};
}
export function floorWorld(point,aspect,fov,pitch,height=1.82){
 const [u,v]=landmark(point),t=Math.tan(rad(fov/2)),p=rad(pitch),c=Math.cos(p),s=Math.sin(p);
 const x=(u-.5)*2*t,y=(v-.5)*2*t/aspect,k=s+y*c;
 if(k<=0)return null;const d=height/k;return {lateral:x*d,depth:(c-y*s)*d};
}
export function fitPhotoPair(reg){
 const rear=reg.rear,right=reg.right,aspect=rear.width/rear.height,sideAspect=right.width/right.height;
 const families=Object.entries(rear.parallelLines??{}).map(([name,lines])=>({name,...vanishingPoint(lines)}));
 const spread=families.length>=2?Math.max(...families.map(v=>v.y))-Math.min(...families.map(v=>v.y)):null;
 function evaluate(fov,pitch){const a=floorWorld(rear.rightCorner,aspect,fov,pitch),b=floorWorld(right.rearCorner,sideAspect,fov,pitch);if(!a||!b)return {error:Infinity,fov,pitch};return {error:Math.hypot(a.lateral-b.depth,a.depth-b.lateral),fov,pitch,rear:a,right:b};}
 let best={error:Infinity};
 // Bounded diagnostic search; deliberately no optimization of passenger coordinates.
 for(let f=70;f<=120;f+=1)for(let p=0;p<=35;p+=1){const q=evaluate(f,p);if(q.error<best.error)best=q;}
 for(const step of [.1,.01]){const {fov,pitch}=best;for(let i=-10;i<=10;i++)for(let j=-10;j<=10;j++){const f=fov+i*step,p=pitch+j*step;if(f<70||f>120||p<0||p>35)continue;const q=evaluate(f,p);if(q.error<best.error)best=q;}}
 const horizon=.5-Math.tan(rad(best.pitch))*aspect/(2*Math.tan(rad(best.fov/2)));
 const vpResidual=families.length?Math.max(...families.map(v=>Math.abs(v.y-horizon))):null;
 const tolerances={corner:.12,horizonSpread:.035,horizonResidual:.035};
 // Reject if independent line evidence is missing or fails; numbers are review
 // thresholds, not a survey or final creative acceptance.
 return {fit:best,horizon,families:families.map(v=>({...v,impliedPitchAt100:deg(Math.atan((.5-v.y)*2*Math.tan(rad(50))/aspect))})),horizonSpread:spread,horizonResidual:vpResidual,tolerances,consistent:families.length>=3&&best.error<=tolerances.corner&&spread<=tolerances.horizonSpread&&vpResidual<=tolerances.horizonResidual};
}
