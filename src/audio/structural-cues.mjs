// Deterministic, neutral structural noises during descent. These sounds are
// triggered by time and stage alone — never by passenger nature, clues or masks.
// Tracks at most two pulses per stage, so variable RAF frame rates do not create
// repeated SFX or imply that a hidden mimic is nearby.
export function structuralTicks(seed,stage){
 const n=(Math.imul((seed>>>0)^Math.imul(stage,2654435761),1664525)+1013904223)>>>0;
 return [1650+(n%520),3580+((n>>>12)%690)];
}
export function createStructuralCueTracker(){
 let activeStage=null,emitted=0;
 return {reset(){activeStage=null;emitted=0;},update(s){
  if(!s.contextualAudio||s.phase!=='descent'||!Number.isFinite(s.inspectionElapsedMs))return [];
  if(activeStage!==s.stage){activeStage=s.stage;emitted=0;}
  const times=structuralTicks(s.seed??1,s.stage),out=[];
  while(emitted<times.length&&s.inspectionElapsedMs>=times[emitted])out.push({index:emitted++,stage:s.stage});
  return out;
 }};
}
