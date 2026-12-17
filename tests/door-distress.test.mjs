import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {readFileSync} from 'node:fs';
import {distressEvent,distressPose} from '../src/core/door-distress.mjs';
import {createSession} from '../src/core/session.mjs';
import {holdReview,holdOptions} from '../src/core/hold-route.mjs';
const make=()=>createSession({...holdOptions(1,true),stages:1,startFloor:3});
for(let i=1;i<20;i++)assert(distressEvent(i).at>distressEvent(i-1).at);
assert.equal(distressPose(180),4);assert.equal(distressPose(680),6);
const g=make();g.input({type:'close'},4800);g.advanceTo(9600);
let events=g.drainEvents();assert(events.some(e=>e.type==='door-knock'));assert(events.some(e=>e.type==='door-plea'));assert(g.snapshot().heldActors.some(r=>r.waiting&&Number.isInteger(r.distressPose)));
g.input({type:'reopen'});g.advanceTo(12000);assert(!g.drainEvents().some(e=>e.type==='door-plea'||e.type==='door-knock'));assert.equal(g.snapshot().cabin.length,1);
const m=JSON.parse(readFileSync(new URL('../public/audio/patient-plea.json',import.meta.url)));
for(const c of m.clips){const b=readFileSync(new URL('../public/audio/'+c.file,import.meta.url));assert.equal(b.length,c.bytes);assert.equal(createHash('sha256').update(b).digest('hex'),c.sha256);}
console.log('Sealed waiting reactions, deterministic knock/plea timing, cancel on reopening, voice asset hashes passed.');

const {doorThreatPlan,impactPose}=await import('../src/core/door-threat.mjs');
const scratch=doorThreatPlan({seed:1,stage:1,hostile:{id:'scratch',thresholdAt:1200,impactMode:'scratch',lane:1},latchAt:1000});
assert.equal(scratch.hits.length,3);assert(scratch.hits.every(h=>h.kind==='scratch'&&h.strength<.3));assert.equal(impactPose('scratch',scratch.hits[0],scratch.hits[0].at+140),3);

import {distressVibration} from '../src/core/door-distress.mjs';
assert.equal(distressVibration(0),0);assert(Math.abs(distressVibration(195))>.5);assert.equal(distressVibration(680),0);assert.equal(distressVibration(6400+195),distressVibration(195));
console.log('Civilian knock vibration is event synchronized and stops outside contact.');

// Each knock has a distinct preparation, contact and recoil, including repeats.
for(const at of [180,1420,1770]){assert.equal(distressPose(at-50),3);assert.equal(distressPose(at),4);assert.equal(distressPose(at+120),5);}
assert.equal(distressPose(680),6);assert.equal(distressPose(4200),2);assert.equal(distressPose(5300),7);

import {CIVILIAN_ROLES} from '../src/core/civilian-roster.mjs';
import {roleDistress,contactEvent,contactPose,contactVibration} from '../src/core/door-distress.mjs';
// The original Patient uses its original, separately authored distress atlas.
// No role timing profile may be based on hidden human/mimic nature.
assert.equal(roleDistress('patient'),null);
const signatures=new Set();
for(const role of CIVILIAN_ROLES.filter(x=>x!=='patient')){
 const profile=roleDistress(role);
 assert(profile,'Missing civilian contact performance: '+role);
 assert(profile.strength>0&&profile.strength<=1.1);
 assert(profile.events.length>=4);
 let last=-1;
 for(let i=0;i<profile.events.length*3;i++){
  const e=contactEvent(i,role);
  assert(e.at>last,'Non-monotonic distress event for '+role);
  assert(['knock','plea'].includes(e.type));
  last=e.at;
 }
 for(const e of profile.events){
  if(e.type==='knock'){
   assert.equal(contactPose(e.at,role),4,'Knock reaction must synchronize: '+role);
   assert(Math.abs(contactVibration(e.at+15,role))>.03,'Missing contact impulse: '+role);
  }else assert.equal(contactPose(e.at+20,role),6,'Plea mouth/body state missing: '+role);
 }
 signatures.add(profile.events.map(x=>x.type+':'+x.at).join(','));
}
assert.equal(signatures.size,CIVILIAN_ROLES.length-1,'Civilian timings should not collapse to one generic performance');
console.log('CD001 full civilian roster contact rhythms remain independent and synchronized to real knock/plea events.');
