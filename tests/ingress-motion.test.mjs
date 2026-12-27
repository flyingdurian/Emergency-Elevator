import assert from 'node:assert/strict';
import {ingressPose,ingressVisibility,INGRESS_ENTRIES} from '../src/art/ingress-motion.mjs';
const base={x:497,w:678,h:665,portalY:210,distance:3,body:140,cx:836,feet:690};
const pose=(entry,age,b=base)=>ingressPose({entry,ingressAgeMs:age},b);
assert.equal(pose('ceiling',200),null);
assert.equal(pose('side-left',200),null);
assert.equal(pose('corridor',200),null);
assert.equal(pose('ceiling-crawl',0).rotation,Math.PI);
assert.equal(pose('ceiling-crawl',1049).phase,'ceiling-cling');
assert.equal(pose('ceiling-crawl',1050).phase,'ceiling-drop');
assert(pose('ceiling-crawl',1400).feet>pose('ceiling-crawl',1050).feet);
assert.equal(pose('ceiling-crawl',1750).feet,base.feet);
assert.equal(pose('ceiling-crawl',1750).rotation,0);
for(const entry of ['peek-left','peek-right']){
 const side=entry==='peek-left'?-1:1,edge=side===-1?base.x:base.x+base.w;
 assert((pose(entry,0).cx-edge)*side>0);
 const head=q=>({x:q.cx+Math.sin(q.rotation)*q.body*.92,y:q.feet-Math.cos(q.rotation)*q.body*.92});
 assert(head(pose(entry,100)).y>head(pose(entry,1000)).y);
 assert(Math.abs(pose(entry,500).rotation)>1);
 assert.equal(pose(entry,2000).phase,'peripheral-peek');
 assert.equal(pose(entry,2600).phase,'peripheral-entry');
 assert.equal(pose(entry,3400).cx,base.cx);
 assert.equal(Math.abs(pose(entry,3400).rotation),0);
 assert.equal(ingressVisibility({entry,ingressAgeMs:300},{}).detail,0);
 assert(ingressVisibility({entry,ingressAgeMs:1600},{}).detail>.4);
 assert.equal(ingressVisibility({entry,ingressAgeMs:3400},{}).detail,1);
}
for(const entry of INGRESS_ENTRIES){
 let prev=pose(entry,0);
 for(let t=1;t<=3400;t++){
  const q=pose(entry,t);assert(Number.isFinite(q.cx)&&Number.isFinite(q.feet)&&Number.isFinite(q.rotation));
  assert(Math.abs(q.cx-prev.cx)<3&&Math.abs(q.feet-prev.feet)<2&&Math.abs(q.rotation-prev.rotation)<.01);prev=q;
 }
 assert.equal(prev.phase,'ground');assert.equal(prev.cx,base.cx);assert(Math.abs(prev.feet-base.feet)<1e-8);
}
console.log('Ingress projection: legacy isolation, ceiling cling/drop, bilateral peripheral peek, continuous motion and settled threshold passed.');

// Verify timing against real session, not just projection math. Closing before
// the deadline leaves the creature visible and progressing until sealed contact.
import {createSession} from '../src/core/session.mjs';
for(const entry of ['peek-left','peek-right']){
 const runner={id:'peek',appearance:'entity-chorus',nature:'hostile',variant:0,speed:1.35,lane:entry==='peek-left'?-.42:.42,entry,visibleFromMs:1600,crossingMs:5000,postReject:'camp',profile:{alreadyHostile:true,morph:'sudden-rush',tellLeadMs:3400}};
 const make=()=>createSession({stages:1,startFloor:10,holdMode:true,extendedWorld:true,encounterFactory:()=>({runners:[runner]})});
 const open=make();open.advanceTo(2099);assert.equal(open.snapshot().runners.length,0);open.advanceTo(2100);assert.equal(open.snapshot().runners[0].motion.ingressAgeMs,0);
 open.advanceTo(5499);assert.equal(open.snapshot().phase,'encounter');open.advanceTo(5500);assert.ok(open.snapshot().lunge);open.advanceTo(5500+1320);assert.equal(open.snapshot().reason,'hostile-breach');
 const sealed=make();sealed.input({type:'close'},4500);sealed.advanceTo(5000);assert.equal(sealed.snapshot().phase,'sealed');assert.equal(sealed.snapshot().runners[0].motion.ingressAgeMs,2900);
 sealed.advanceTo(5500);assert.equal(sealed.snapshot().phase,'sealed');assert.equal(sealed.snapshot().heldActors[0].contact,true);assert.equal(sealed.snapshot().doorProgress,0);
}
console.log('Both peripheral approaches breach only at crossing; closed doors reject after full emergence.');

assert.notEqual(pose('ceiling-crawl',0).cx,pose('ceiling-crawl',750).cx);
assert(pose('ceiling-crawl',1925).recovering);assert(pose('ceiling-crawl',1925).body<base.body);
assert.equal(pose('ceiling-crawl',2200).body,base.body);
console.log('Overhead lateral traversal and connected landing compression/recovery passed.');

import {ENVIRONMENT_ENTRANCES,entranceState,entranceQuad,environmentProjection,environmentClip} from '../src/core/environment-entrance.mjs';
import {entranceTrial} from '../src/core/entrance-trial.mjs';
import {createSession as createEntranceSession} from '../src/core/session.mjs';
for(const [kind,e] of Object.entries(ENVIRONMENT_ENTRANCES)){
 assert.deepEqual(entranceQuad(kind,0),e.closed);assert.deepEqual(entranceQuad(kind,1),e.opened);
 assert.equal(entranceState({kind},200).progress,0);assert.equal(entranceState({kind},1000).progress,1);
 assert(entranceState({kind},600).progress>.4);
 const trial=()=>createEntranceSession({seed:6,stages:1,startFloor:1,holdMode:true,extendedWorld:true,encounterFactory:()=>entranceTrial(kind)});
 const g=trial();g.advanceTo(1499);assert.equal(g.snapshot().runners.length,0);g.advanceTo(1500);
 const r=g.snapshot().runners[0];assert.equal(r.motion.entry,e.entry);assert.equal(r.motion.ingressAgeMs,0);
 const base={cx:340,feet:610,body:300},a=[0,0,678,665],p=environmentProjection(r.motion,base,{x:0,w:678,h:665,portalY:0});
 assert(Number.isFinite(p.cx)&&Number.isFinite(p.feet)&&Number.isFinite(p.body));assert(environmentClip(r.motion,a,0));
 g.advanceTo(3200);assert.equal(environmentClip(g.snapshot().runners[0].motion,a,0),null);
 const deadline=500+entranceTrial(kind).runners[0].crossingMs;g.input({type:'close'},deadline-600);g.advanceTo(deadline+200);assert.equal(g.snapshot().phase,'sealed');assert.equal(g.snapshot().heldActors.filter(x=>x.contact).length,1);
 const missed=trial();missed.advanceTo(deadline);assert.ok(missed.snapshot().lunge);missed.advanceTo(deadline+1320);assert.equal(missed.snapshot().reason,'hostile-breach');
}
console.log('Three photographic entrance registrations, reveal clips, timing and unchanged sealed-door defense passed.');

const s0=environmentProjection({entry:'environment-side',ingressAgeMs:0,remainingMs:3800},{cx:340,feet:400,body:130},{x:0,w:678,h:665,portalY:0});
const s1=environmentProjection({entry:'environment-side',ingressAgeMs:1600,remainingMs:2200},{cx:310,feet:430,body:220},{x:0,w:678,h:665,portalY:0});
assert(s0.body>=332.5);assert(s1.feet>s0.feet);assert(s1.body>=332.5);
console.log('Side doorway actor remains near-scale and advances toward the threshold.');

const sideHuman=entranceTrial('side',{human:true});
assert.equal(sideHuman.runners[0].nature,'human');assert.equal(sideHuman.runners[0].lane,-.96);
assert.throws(()=>entranceTrial('grate',{human:true}),/Only side doors/);
const humanGame=createEntranceSession({seed:6,stages:1,startFloor:1,holdMode:true,extendedWorld:true,encounterFactory:()=>sideHuman});
humanGame.advanceTo(5300);assert(humanGame.snapshot().cabin.some(r=>r.appearance==='retiree'));
const sideEarly=environmentProjection({entry:'environment-side',ingressAgeMs:900,remainingMs:2900},{cx:500,feet:410,body:150},{x:0,w:678,h:665,portalY:0});
const sideLate=environmentProjection({entry:'environment-side',ingressAgeMs:3600,remainingMs:200},{cx:500,feet:600,body:460},{x:0,w:678,h:665,portalY:0});
assert.equal(sideEarly.cx,sideLate.cx);assert(sideLate.body>sideEarly.body&&sideLate.feet>sideEarly.feet);assert(sideLate.cx<678*.25);
assert.equal(ingressVisibility({entry:'environment-side',ingressAgeMs:400},{}).detail,0);
assert.equal(ingressVisibility({entry:'environment-side',ingressAgeMs:1800},{}).detail,1);
console.log('Near-side lane, silhouette for both identities, and civilian boarding passed.');

for(const entry of ['environment-hatch','environment-grate']){
 const sample=t=>environmentProjection({entry,ingressAgeMs:t,remainingMs:3800-t},{cx:340,feet:400,body:100},{x:0,w:678,h:665,portalY:0,heightScale:.58});
 assert(sample(3500).feet>sample(1600).feet);assert(sample(3500).body>sample(1600).body);assert(sample(3500).feet<665);
}
console.log('Hatch landing and grate exit remain grounded and grow toward threshold.');

for(const kind of ['hatch','grate']){const r=entranceTrial(kind).runners[0];assert.equal(r.crossingMs-r.visibleFromMs,2500);assert.equal(r.profile.pace,'ground-charge');}
assert.equal(entranceTrial('side').runners[0].crossingMs-1000,3800);

// The front lip is 630/665; after rising, its foot anchor must clear it.
for(const duration of [2500,3800]){
 const project=age=>environmentProjection({entry:'environment-grate',ingressAgeMs:age,remainingMs:duration-age},{cx:340,feet:400,body:100},{x:0,w:678,h:665,portalY:0,heightScale:.58});
 assert(project(850).feet>630);assert(project(duration).feet>project(850).feet);assert(project(duration).feet<665);
 for(let age=850;age<=duration;age+=25)assert(project(age).feet>630);
}

// Four-limb exit has lateral clearance by ground phase, not only a front foot below lip.
for(const age of [1500,1800,2400,2500]){const p=environmentProjection({entry:'environment-grate',ingressAgeMs:age,remainingMs:2500-age},{cx:340,feet:400,body:100},{x:0,w:678,h:665,portalY:0,heightScale:.58});assert.equal(p.phase,'ground');assert(p.cx-p.body*.30>545);}
