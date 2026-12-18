// Dread follows the real photographic passing-floor sighting, not a generated
// hidden encounter or a random player-truth tell. Once per visible floor per stage.
export function createPassingFloorTracker(){
 let stage=null;const seen=new Set();
 return {reset(){stage=null;seen.clear();},update(state){
  if(!state||state.phase!=='descent'||!state.travel?.portals)return [];
  if(stage!==state.stage){stage=state.stage;seen.clear();}
  const out=[];
  for(const p of state.travel.portals){
   if(!p.sighting||Math.abs(p.offsetY??Infinity)>.48)continue;
   const key=state.stage+':'+p.floor+':'+p.sighting.id;
   if(seen.has(key))continue;
   seen.add(key);
   out.push({floor:p.floor,kind:p.sighting.kind,pan:(p.sighting.lane??0)<0?-.67:.67});
  }
  return out;
 }};
}
export function createCabinMurmurTracker(){
 let stage=null,heard=false;
 return {reset(){stage=null;heard=false;},update(s){
  if(!s||s.phase!=='descent'||!s.cabin?.length)return null;
  if(stage!==s.stage){stage=s.stage;heard=false;}
  if(heard||s.cameraAngle<145||!Number.isFinite(s.inspectionStartedAt)||s.now-s.inspectionStartedAt<450)return null;
  heard=true;
  // Actor selection is independent of truth/clues/health. Only visible public
  // roster and stage participate, including stages with all civilians.
  const index=(Math.imul(s.stage,17)+(s.seed>>>0))%s.cabin.length,p=s.cabin[index];
  return {id:p.id,role:p.appearance,pan:(p.slot%5-2)*.23};
 }};
}
