// Small, bounded mechanical motion; no view dependence on hidden threat truth.
export function cabinMotion(s,reduced=false){
 if(reduced||!s.extendedWorld||s.cameraAngle>1)return {x:0,y:0,warp:0};
 const t=s.now/1000,p=s.travel?.progress??0;
 if(s.travel&&!s.departurePending){
  const envelope=Math.sin(Math.PI*Math.max(0,Math.min(1,p)));
  const stop=Math.max(0,(p-.9)/.1);
  return {x:Math.sin(t*37)*.75*envelope,y:Math.sin(t*49)*1.6*envelope+Math.sin(t*78)*2*stop,warp:0};
 }
 if(s.phase==='opening'){
  const k=1-s.doorProgress;
  return {x:Math.sin(t*44)*1.3*k,y:Math.sin(t*63)*3.1*k,warp:2.2*k};
 }
 if(s.phase==='encounter'){
  const k=Math.max(0,1-(s.exterior?.lightElapsedMs??0)/650);
  return {x:0,y:Math.sin(t*54)*.7*k,warp:1.6*k};
 }
 return {x:0,y:0,warp:0};
}
