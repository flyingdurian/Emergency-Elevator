// Render-continuous passenger entry for Keyholder 2.0.
// The exact exterior position and sprite size are preserved at the instant
// the boarding event fires. Passengers then move to the side of the cabin;
// they do not teleport from the central doorway to a fixed HUD position.
const clamp=(n,a=0,b=1)=>Math.max(a,Math.min(b,n));
export const CABIN_ENTRY_MS=1050;
export function keyholderBoardedPose(encounter,civilian,index,now,boardAtMs){
 if(now<boardAtMs)return null;
 const t=clamp((now-boardAtMs)/CABIN_ENTRY_MS);
 const eased=t*t*(3-2*t);
 const left=index%2===0;
 const target=left?210-Math.floor(index/2)*60:750+Math.floor(index/2)*60;
 const start=480+civilian.lane*175;
 return {
  x:start+(target-start)*eased,
  footY:530-15*eased,
  height:291-21*eased,
  walkFrame:t<.9?Math.floor(t*7)%8:0,
  entryProgress:t,
  panicPose:encounter.showcase&&now>=encounter.panicStartMs&&t>=.9,
  inCabin:t>=1
 };
}
