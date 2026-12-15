import assert from 'node:assert/strict';
import {ENTITY_BEHAVIOR,entityApproach,entityContactMotion,entityContactPose} from '../src/core/entity-behavior.mjs';
assert.equal(Object.keys(ENTITY_BEHAVIOR).length,18);
assert.equal(entityApproach({appearance:'nurse'},500),null);
assert.equal(entityContactPose('nurse','ram',{wind:0,strike:1}),null);
const motions=new Set(),contacts=new Set();
for(const [appearance,b] of Object.entries(ENTITY_BEHAVIOR)){
 motions.add(b.motion);contacts.add(b.contact);
 const r={appearance,speed:1.3,crossingMs:5000,visibleFromMs:1600,lane:.5,profile:{cadence:1.5,morph:'sudden-rush',phase:.1}};
 let prev=entityApproach(r,3400);
 assert(prev.distance>0);
 for(let t=1;t<=3400;t++){
  const p=entityApproach(r,3400-t);
  assert(Number.isFinite(p.distance)&&p.distance>=0&&p.distance<=prev.distance+1e-10);
  assert(prev.distance-p.distance<.02);assert(p.frame>=0&&p.frame<8);assert(Math.abs(p.lean)<.2);
  prev=p;
 }
 assert(prev.distance<1e-10);
 const contact=entityContactPose(appearance,b.contact,{wind:0,strike:1});
 assert(contact.scale>=1&&contact.scale<1.2);
 assert(Math.abs(contact.rotation)<.2);
}
assert.equal(motions.size,7);assert.equal(contacts.size,6);
const doll={appearance:'entity-display-doll',speed:1.1,crossingMs:5000,profile:{cadence:1.5}};
assert.deepEqual(entityApproach(doll,3750),entityApproach(doll,3450));
const before=entityContactMotion(750,0,{at:1000},null),after=entityContactMotion(1140,0,null,{at:1000});
assert(before.wind>0&&before.strike===0);assert(after.strike===.5&&after.wind===0);
assert.equal(entityContactMotion(1000,0,null,{at:1000}).strike,1);
assert(entityContactMotion(999,0,{at:1000},null).strike>.99);
assert.deepEqual(entityContactMotion(1500,0,null,{at:1000}),{wind:0,strike:0});
assert.equal(entityContactPose('entity-apparition','stare',{wind:1,strike:1}).scale,1);
console.log('18 standalone profiles, 61,200 motion samples, seven locomotion envelopes, six contact styles and deterministic stops passed.');
