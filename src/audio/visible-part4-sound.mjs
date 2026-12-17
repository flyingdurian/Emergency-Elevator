// Part 4 sounds are conditioned ONLY on already rendered module IDs and
// visible alpha. Hidden mutation masks, profiles, nature and cues are ignored.
// At most one exposed event per call; per actor/type cooldown prevents audio
// bursts from repeated render passes while preserving spatial separation.
const TYPES=Object.freeze([
 {module:'face-clasp',sound:'face-clasp-motion',cooldown:1.25},
 {module:'chest-rib-director',sound:'rib-cavity-motion',cooldown:1.85},
 {module:'chest-rib-breakout',sound:'rib-cavity-motion',cooldown:1.85}
]);
export function createVisiblePart4SoundTracker(){
 let stage=null;const heard=new Map();
 return {reset(){stage=null;heard.clear();},update(s,art,now){
  if(!Number.isFinite(now)||s?.tension?.blink>.15||!s)return [];
  if(s.stage!==stage){stage=s.stage;heard.clear();}
  const rear=s.cameraAngle>=160,front=s.cameraAngle<1&&s.doorProgress>.72;
  const actors=rear?art?.passengers:front?art?.drawn:[];
  if(!actors?.length)return [];
  for(const actor of actors){
   if(actor.visibility?.alpha!=null&&actor.visibility.alpha<.5||actor.alpha!=null&&actor.alpha<.5)continue;
   if(!Array.isArray(actor.modules))continue;
   for(const type of TYPES){if(!actor.modules.includes(type.module))continue;
    const key=String(actor.id)+':'+type.sound,last=heard.get(key)??-Infinity;
    if(now-last<type.cooldown)continue;
    heard.set(key,now);
    const x=actor.face?.x??actor.projection?.x??actor.x??836;
    const pan=rear?Math.max(-.8,Math.min(.8,(x/1672-.5)*1.6)):0;
    return [{sound:type.sound,position:pan,id:actor.id}];
   }
  }
  return [];
 }};
}
