import assert from 'node:assert/strict';
import {portraitCabinFace,portraitCabinFits,PORTRAIT_CABIN_SCALE} from '../src/art/portrait-cabin.mjs';

assert(portraitCabinFits(780,1448));
const slots=Array.from({length:27},(_,slot)=>portraitCabinFace(slot,780,1448));
assert.equal(new Set(slots.map(face=>face.x.toFixed(2)+','+face.y.toFixed(2))).size,27);
assert(slots.every(face=>face.scale>=0.36&&face.scale<=0.50));
assert(PORTRAIT_CABIN_SCALE>=0.44);
const front=slots.filter(face=>face.row===0);
const rear=slots.filter(face=>face.row===4);
assert(front[0].y>rear[0].y);
assert(front[0].scale>=rear[0].scale);
assert(new Set(front.map(face=>face.x.toFixed(1))).size===front.length);
console.log('Portrait staggered cabin, larger passengers, and 27-slot fit passed.');
