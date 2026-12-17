// Audible discovery is based only on the currently visible clue. Track each
// exposed actor once per landing; a repeated turn isn't a new discovery.
export function createDiscoveryTracker(){let stage=null,seen=new Set();return {reset(){stage=null;seen.clear();},update(s){if(stage!==s.stage){stage=s.stage;seen.clear();}if(s.phase!=='descent'||s.cameraAngle<160||s.tensionReview&&(s.tension?.blink??0)>=.15)return [];const fresh=(s.cabin??[]).filter(o=>o.clue&&!seen.has(o.id)).map(o=>o.id);for(const id of fresh)seen.add(id);return fresh;}};}
export function disposalPan(layout,id){const index=(layout??[]).indexOf(id);if(index<0||layout.length<2)return 0;if(layout.length<=6)return Math.max(-.8,Math.min(.8,(index-(layout.length-1)/2)*Math.min(.34,1.6/(layout.length-1))));return ([2,1,3,0,4][index%5]-2)*.26;}

// Discovery variants depend exclusively on already exposed visual modules.
// Do not use profile, nature, or any pre-reveal signal.
export function discoveryStyle(cabin,ids){const visible=(cabin??[]).filter(p=>p.clue&&ids.includes(p.id));return visible.some(p=>p.mutationMask&(1048576|2097152|4194304|1024|2048))?'organic':visible.some(p=>p.mutationMask&(128|256|65536))?'sharp':'original';}
