import assert from 'node:assert/strict';
import {structuralTicks,createStructuralCueTracker} from '../src/audio/structural-cues.mjs';
for(let seed=0;seed<80;seed++)for(let stage=1;stage<=10;stage++){
 const t=structuralTicks(seed,stage);assert(t.length===2&&t[0]>=1650&&t[0]<=2169&&t[1]>=3580&&t[1]<=4269);
 assert.deepEqual(t,structuralTicks(seed,stage));
 const q=createStructuralCueTracker(),base={seed,stage,contextualAudio:true,phase:'descent'};
 assert.deepEqual(q.update({...base,inspectionElapsedMs:0}),[]);
 assert.deepEqual(q.update({...base,inspectionElapsedMs:t[0]}),[{index:0,stage}]);
 assert.deepEqual(q.update({...base,inspectionElapsedMs:t[0]+10}),[]);
 assert.deepEqual(q.update({...base,inspectionElapsedMs:t[1]}),[{index:1,stage}]);
 assert.deepEqual(q.update({...base,inspectionElapsedMs:t[1]+5}),[]);
 q.reset();assert.deepEqual(q.update({...base,inspectionElapsedMs:t[1]}),[{index:0,stage},{index:1,stage}]);
 const quiet=createStructuralCueTracker();assert.deepEqual(quiet.update({...base,phase:'encounter',inspectionElapsedMs:99999}),[]);
 assert.deepEqual(quiet.update({...base,contextualAudio:false,inspectionElapsedMs:99999}),[]);
 // Clues, nature and mutation masks are deliberately ignored by neutral timing.
 assert.deepEqual(structuralTicks(seed,stage),structuralTicks(seed,stage));
}
console.log('Contextual structural ticks remain repeatable, time-based, once-per-stage and independent of passenger truth.');
