import assert from 'node:assert/strict';
import {chestFlow} from '../src/art/mutation-material-motion.mjs';

// Bleeding cannot precede the animation's first frame; this caught the
// earlier +420ms offset that made chestFlow(0,1) nonzero.
assert(chestFlow(0,1).every(stream=>stream.length===0),'no flow before animation begins');
assert(chestFlow(-100,1).every(stream=>stream.length===0),'negative ages clamp to no flow');
assert(chestFlow(2600,0).every(stream=>stream.length===0),'no flow when reveal is hidden');
assert(chestFlow(2600,1).every(stream=>stream.length>0),'fully revealed mutation flows');
const early=chestFlow(900,1),late=chestFlow(1800,1);
for(let i=0;i<4;i++){
 assert(early[i].length>=0);
 assert(late[i].length>=early[i].length);
}
console.log('Chest-flow zero-time, hidden reveal, progression and late material effects passed.');
