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
 open.advanceTo(5499);assert.equal(open.snapshot().phase,'encounter');open.advanceTo(5500);assert.equal(open.snapshot().reason,'hostile-breach');
 const sealed=make();sealed.input({type:'close'},4500);sealed.advanceTo(5000);assert.equal(sealed.snapshot().phase,'sealed');assert.equal(sealed.snapshot().runners[0].motion.ingressAgeMs,2900);
 sealed.advanceTo(5500);assert.equal(sealed.snapshot().phase,'sealed');assert.equal(sealed.snapshot().heldActors[0].contact,true);assert.equal(sealed.snapshot().doorProgress,0);
}
console.log('Both peripheral approaches breach only at crossing; closed doors reject after full emergence.');

assert.notEqual(pose('ceiling-crawl',0).cx,pose('ceiling-crawl',750).cx);
assert(pose('ceiling-crawl',1925).recovering);assert(pose('ceiling-crawl',1925).body<base.body);
assert.equal(pose('ceiling-crawl',2200).body,base.body);
console.log('Overhead lateral traversal and connected landing compression/recovery passed.');
