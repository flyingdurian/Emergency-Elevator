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
