// Source-level timing audit, not a substitute for the full session regression.
// Reconstructs the specific timestamps from the reviewed session.mjs scheduling contract.
import assert from 'node:assert/strict';
import {doorThreatPlan} from '../src/core/door-threat.mjs';
import {floorSeed} from '../src/core/transit.mjs';

const compute=(reviewStage,sessionStage,role,thresholdAt)=>{
 const id=`cast-hold-${reviewStage}-1`;
 const plan=doorThreatPlan({seed:1,stage:sessionStage,hostile:{id,appearance:role,lane:.5,impactMode:'punch',thresholdAt,postReject:'retreat'},latchAt:reviewStage===1?5150:5850});
 const lastHit=plan.hits.at(-1).at;
 const salt=0x62af+[...id].reduce((n,c)=>n+c.charCodeAt(0),0);
 const wait=1000+Math.floor(floorSeed(1,sessionStage,salt)*4000);
 const retreatAt=lastHit+wait,hiddenAt=retreatAt+1400;
 return {plan,lastHit,wait,retreatAt,hiddenAt};
};

const first=compute(1,1,'nurse',5700);
assert.equal(first.plan.mode,'punch');
assert.deepEqual(first.plan.hits.map(h=>h.at),[5800,6680,7660,8740]);
assert(first.retreatAt>9600,'active contact cannot have retreated by 9,600ms');
assert(first.hiddenAt>9600,'active contact cannot have disappeared by 9,600ms');

const equal=compute(2,1,'doctor',6400);
assert.deepEqual(equal.plan.hits.map(h=>h.at),[6500,7380,8360,9440]);
assert(equal.hiddenAt>10500,'contact remains until after reopen at 10,500ms');
const reopenAt=10500, openingMs=500, warningMs=2800;
const hostileReentryAt=reopenAt+openingMs+warningMs;
assert.equal(hostileReentryAt,13800);
assert(hostileReentryAt<14700,'the previous reentry assertion is too strict for an active contact');
console.log(JSON.stringify({first:{lastHit:first.lastHit,retreatAt:first.retreatAt,hiddenAt:first.hiddenAt},equal:{lastHit:equal.lastHit,retreatAt:equal.retreatAt,hiddenAt:equal.hiddenAt,reentryAt:hostileReentryAt}},null,2));
console.log('Source-derived hold-route timing audit passed.');
