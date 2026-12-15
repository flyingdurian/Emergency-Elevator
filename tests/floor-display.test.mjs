import assert from 'node:assert/strict';
import {floorDisplay,overlayText,floorRoll} from '../src/art/floor-display.mjs';
import {createSession} from '../src/core/session.mjs';
import {transitView} from '../src/core/transit.mjs';
const travel=direction=>transitView({seed:100,fromFloor:direction==='up'?3:9,toFloor:direction==='up'?9:3,elapsedMs:3000,durationMs:6000});
for(const dir of ['up','down']){
 const t=travel(dir),d=floorDisplay({displayFloor:t.displayFloor,travel:t});
 assert.equal(d.direction,dir);assert.equal(d.arrow,dir==='up'?'▲':'▼');assert.equal(d.floor,'B06');assert.equal(d.destination,dir==='up'?'B09':'B03');
}
assert.equal(overlayText({displayFloor:0,travel:null}),'G · STOPPED');
const g=createSession({stages:2,startFloor:6,encounterFactory:(seed,stage)=>({runners:[{id:'h'+stage,nature:'human',appearance:'doctor',variant:0,crossingMs:1000,speed:1.2,lane:0}],brownout:false})});
g.advanceTo(1500);g.drainEvents();g.input({type:'close'},1500);g.advanceTo(7850);
assert.deepEqual(g.drainEvents().filter(e=>e.type==='arrival').map(e=>e.floor),[3]);
g.advanceTo(9350);g.input({type:'close'},9350);g.advanceTo(15700);
assert.deepEqual(g.drainEvents().filter(e=>e.type==='arrival').map(e=>e.floor),[0]);
assert.equal(g.snapshot().phase,'extracted');assert.equal(g.snapshot().displayFloor,0);
g.advanceTo(20000);assert.equal(g.drainEvents().filter(e=>e.type==='arrival').length,0);
console.log('Floor direction/destination, ground display and one arrival event per stop passed.');

const seen=new Set();let previous=50;
for(let ms=0;ms<=7000;ms+=10){const travel=transitView({seed:1,fromFloor:50,toFloor:42,elapsedMs:ms,durationMs:7000});const d=floorRoll({travel,displayFloor:travel.displayFloor});seen.add(d.floor);assert(d.floor<=previous&&previous-d.floor<=1);assert(d.progress>=0&&d.progress<=1);previous=d.floor;}
assert.deepEqual([...seen],[50,49,48,47,46,45,44,43,42]);
console.log('All eight intermediate floor transitions are synchronized with physical travel.');
