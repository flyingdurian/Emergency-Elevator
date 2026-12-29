import assert from 'node:assert/strict';
import {ENTITY_BEHAVIOR,entityApproach,entityContactMotion,entityContactPose} from '../src/core/entity-behavior.mjs';
assert.equal(Object.keys(ENTITY_BEHAVIOR).length,20);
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
 assert(Math.abs(contact.rotation)<=.21+1e-9,'contact must remain grounded for '+appearance);
}
assert.equal(motions.size,7);assert.equal(contacts.size,6);
const doll={appearance:'entity-display-doll',speed:1.1,crossingMs:5000,profile:{cadence:1.5}};
assert.deepEqual(entityApproach(doll,3750),entityApproach(doll,3450));
const before=entityContactMotion(750,0,{at:1000},null),after=entityContactMotion(1140,0,null,{at:1000});
assert(before.wind>0&&before.strike===0);assert(after.strike===.5&&after.wind===0);
assert.equal(entityContactMotion(1000,0,null,{at:1000}).strike,1);
assert(entityContactMotion(999,0,{at:1000},null).strike>.99);
const recovery=entityContactMotion(1500,0,null,{at:1000});
assert.equal(recovery.strike,0);assert.equal(recovery.wind,0);assert(recovery.recoil>.5);
assert.deepEqual(entityContactMotion(2000,0,null,{at:1000}),{wind:0,strike:0});
for(const name of ['entity-heavy','entity-jaw','entity-nurse']){
 const mode=ENTITY_BEHAVIOR[name].contact;
 const hit=entityContactPose(name,mode,{wind:0,strike:1},1);
 const back=entityContactPose(name,mode,{wind:0,strike:0,recoil:1},1);
 assert(back.scale<hit.scale-.02,'hostile must visibly recoil by mode '+name);
 assert(back.rotation<hit.rotation,'hostile rotation separates impact and recovery '+name);
}
assert.equal(entityContactPose('entity-apparition','stare',{wind:1,strike:1}).scale,1);
console.log('20 standalone profiles, 68,000 motion samples, seven locomotion envelopes, six contact styles and deterministic stops passed.');

import {contactRow} from '../src/art/contact-deform.mjs';
for(const mode of ['headbang','ram'])for(const beat of [{strike:1,wind:0},{strike:0,wind:1},{strike:.5,wind:.5}]){let last=-Infinity;for(let i=-100;i<=1500;i++){const t=i/1000,q=contactRow(mode,beat,t);assert(q.y>last&&q.scale>.8&&q.scale<1.3);if(t>=.65)assert.deepEqual(q,{y:t,scale:1});last=q.y;}assert.notEqual(contactRow(mode,beat,0).scale,1);}
console.log('Continuous head/shoulder contact mapping; stable lower body and no inverted rows.');

import {CHORUS_FACES,chorusExpression,chorusSample} from '../src/art/chorus-faces.mjs';
assert.equal(CHORUS_FACES.length,8);
for(let t=0;t<6000;t+=50){
 const e=[0,1,2].map(i=>chorusExpression(t,i));assert.notDeepEqual(e[0],e[1]);assert.notDeepEqual(e[1],e[2]);
 for(const q of e){assert.deepEqual(chorusSample(1,0,q),[1,0]);for(const x of [-.8,-.3,0,.3,.8])for(const y of [-.8,-.3,0,.3,.8])assert(chorusSample(x,y,q).every(v=>Number.isFinite(v)&&Math.abs(v)<=1));}
}
console.log('Three independently timed face expressions, eight registered frames, bounded pixel warps.');
