// Presentation-only glass movement from an actual public civilian knock.
// A role without a director-approved distress sheet does not receive invented
// limb animation: only the shared metal/glass barrier responds.
// Nothing here can inspect nature, mimic clues, mutations or hidden profiles.
const bound=(x,a,b)=>Math.max(a,Math.min(b,x));
export function civilianGlassImpulse(actors=[],side=0){
 let impulse=0;
 for(const actor of actors){
  if(!actor?.waiting||actor.leaving||!Number.isFinite(actor.distressVibration))continue;
  const lane=actor.lane<0?-1:1;
  const share=side===0||side===lane?1:.25;
  impulse+=bound(actor.distressVibration,-2.2,2.2)*share;
 }
 return bound(impulse,-3.6,3.6);
}
export function audibleCivilianContact(event,snapshot){
 return (event?.type==='door-knock'||event?.type==='door-plea')&&
  snapshot?.phase==='sealed'&&
  Array.isArray(snapshot.heldActors)&&
  snapshot.heldActors.some(actor=>actor.id===event.id&&actor.waiting&&!actor.leaving);
}
