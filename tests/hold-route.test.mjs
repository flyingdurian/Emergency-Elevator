import assert from 'node:assert/strict';
import {createSession,validateEncounter} from '../src/core/session.mjs';
import {holdOptions,holdEncounter,holdReview} from '../src/core/hold-route.mjs';
const game=()=>createSession({...holdOptions(1,true),stages:1,startFloor:3});
let g=game();g.advanceTo(500);assert.equal(g.snapshot().phase,'encounter');
g.input({type:'close'},4800);g.advanceTo(8400);let s=g.snapshot(true);
assert.equal(s.phase,'sealed');assert.equal(s.displayFloor,3);assert.equal(s.travel,null);assert.equal(s.stats.abandoned,0);
assert(s.heldActors.some(r=>r.waiting));assert(g.drainEvents().some(e=>e.type==='door-impact'));
g.advanceTo(9600);assert(g.snapshot().heldActors.some(r=>r.contact),'hostile contact persists through the scheduled punch sequence');
assert(g.input({type:'reopen'},9600));g.advanceTo(10800);s=g.snapshot();
assert.equal(s.cabin.length,1);assert.equal(s.phase,'encounter');assert.equal(s.stats.abandoned,0);
g.input({type:'close'},10900);g.advanceTo(11250);assert(g.input({type:'depart'}));g.advanceTo(17250);
assert.equal(g.snapshot().result.delivered,1);assert.equal(g.snapshot().result.stars,3);
g=game();g.input({type:'close'},1000);g.advanceTo(1350);assert(g.input({type:'depart'}));g.advanceTo(7350);assert.equal(g.snapshot().result.missed,1);
// Equal arrival: both blocked, no abandonment until departure. Reappearing hostile has a new visible warning.
g=createSession({...holdOptions(1,true),stages:1,startFloor:3,encounterFactory:(seed)=>holdReview(seed,2)});
g.input({type:'close'},5500);g.advanceTo(10500);
assert.equal(g.snapshot().phase,'sealed');assert.equal(g.snapshot().stats.abandoned,0);
assert(g.input({type:'reopen'}));g.advanceTo(12000);s=g.snapshot(true);
assert.equal(s.cabin.length,1);assert.equal(s.runners.length,1);assert(s.runners[0].crossingAt>=13800,'reentry remains delayed at least 2800ms beyond the reopened doorway');
g.input({type:'close'},12600);g.advanceTo(12950);assert.equal(g.snapshot().phase,'sealed');assert(g.input({type:'depart'}));g.advanceTo(18950);assert.equal(g.snapshot().result.delivered,1);
// Early reopening/closing must be continuous and not duplicate actors.
g=game();g.input({type:'close'},4800);g.advanceTo(6000);assert(g.input({type:'reopen'}));g.advanceTo(6250);assert.equal(g.snapshot().doorProgress,.5);assert(g.input({type:'close'}));assert.equal(g.snapshot().doorProgress,.5);g.advanceTo(6425);assert.equal(g.snapshot().phase,'sealed');assert.equal(g.snapshot().doorProgress,0);
let leading=0,tied=0,following=0;
for(let seed=0;seed<1000;seed++)for(let stage=1;stage<=3;stage++){const e=validateEncounter(holdEncounter(seed,stage),350,250,true);const h=e.runners.find(r=>r.nature==='hostile'),c=e.runners.find(r=>r.nature!=='hostile');if(h&&c){if(h.crossingMs<c.crossingMs)leading++;else if(h.crossingMs===c.crossingMs)tied++;else following++;}}
assert(leading&&tied&&following);
console.log('Persistent sealed hold, equal/independent arrivals, retreat, return warning, repeated closure, departure scoring and 3000 generated landings passed.');
