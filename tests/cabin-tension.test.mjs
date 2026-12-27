import assert from 'node:assert/strict';
import {createCabinTension} from '../src/core/cabin-tension.mjs';

const meter=createCabinTension();
meter.tick(0,{phase:'encounter',lighting:'steady'});
meter.tick(2000,{phase:'encounter',rescued:true,remainingHumans:0,lighting:'steady'});
const lingered=meter.inspect().level;
assert(lingered>.2);
meter.tick(4000,{phase:'descent',lighting:'steady'});
assert(meter.inspect().level<lingered);
meter.tick(4100,{phase:'encounter',hit:.8,scare:true,lighting:'flicker'});
const spiked=meter.inspect();
assert(spiked.spike);
assert(spiked.breathing);
assert(spiked.bpmBoost>10);
console.log('Cabin tension linger, calm release, and scare spike passed.');
