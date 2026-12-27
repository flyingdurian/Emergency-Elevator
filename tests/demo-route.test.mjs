import assert from 'node:assert/strict';
import {demoEncounter,demoOptions,DEMO_CAST,DEMO_CAPACITY} from '../src/core/demo-route.mjs';
import {createSession} from '../src/core/session.mjs';
import {hazeDensity,hazeOffset,HAZE_PLANES} from '../src/art/hall-haze.mjs';
let empty=0,mimics=0,late=0,distances=0;
for(let seed=0;seed<2000;seed++){
 let total=0;
 for(let stage=1;stage<=3;stage++){
  const e=demoEncounter(seed,stage);assert.deepEqual(e,demoEncounter(seed,stage));
  if(!e.runners.length)empty++;
  assert(e.runners.filter(r=>r.nature==='mimic').length<=1);
  for(const r of e.runners){
   assert(DEMO_CAST.includes(r.appearance));assert.equal(r.variant,0);assert.notEqual(r.entry,'ceiling');
   if(r.nature!=='hostile')total++;
   if(r.nature==='hostile')assert(r.profile.mutationMask>0&&r.profile.tellLeadMs>=2400);
   if(r.nature==='mimic'){mimics++;assert.equal(r.clue,'eyes');assert.equal(r.profile.mutationMask,2);}
   if(r.nature==='human'&&r.visibleFromMs>0)late++;
   if(r.nature!=='hostile'&&r.entry==='corridor'&&r.speed*(r.crossingMs-(r.visibleFromMs??0))/1000>=7.2)distances++;
  }
 }
 assert(total<=DEMO_CAPACITY);
}
assert(empty&&mimics&&late&&distances);
const g=createSession(demoOptions(30));
let t=0;
for(let stage=1;stage<=3;stage++){
 const e=demoEncounter(30,stage);
 const last=e.runners.filter(r=>r.nature!=='hostile').at(-1)?.crossingMs??900;
 t+=500+last+100;g.advanceTo(t);assert.equal(g.snapshot().stage,stage);assert(g.input({type:'close'},t));
 t+=350;g.advanceTo(t);
 const mimic=e.runners.find(r=>r.nature==='mimic');
 const arrival=t+g.snapshot().arrivalRemainingMs;
 if(mimic){g.input({type:'turn'},t+100);g.advanceTo(arrival-2500);assert(g.snapshot().cabin.find(o=>o.id===mimic.id).clue);assert(g.input({type:'select',id:mimic.id}));assert(g.input({type:'confirm-purge'}));}
 t=arrival;g.advanceTo(t);
}
assert.equal(g.snapshot().phase,'extracted');assert.equal(g.snapshot().result.delivered,3);assert.equal(g.snapshot().result.stars,3);
for(let y=0;y<=1;y+=.1)for(let x=0;x<=1;x+=.1){const d=hazeDensity(x,y);assert(d>=0&&d<=1);assert.equal(d,hazeDensity(x,y));}
assert.equal(hazeDensity(0,.5),0);assert.equal(hazeDensity(1,.5),0);
assert.notDeepEqual(hazeOffset(HAZE_PLANES[0],0),hazeOffset(HAZE_PLANES[0],4000));
assert(HAZE_PLANES.every((p,i)=>i===0||p.depth<HAZE_PLANES[i-1].depth));
console.log('Randomized asset-supported demo: 6000 encounters, capacity, visible clues, safe extraction, deterministic drifting haze passed.');
const {wakeOpacity}=await import('../src/art/hall-haze.mjs');
const {depthVisibility}=await import('../src/art/hall-depth.mjs');
const v=(d,ms=Infinity)=>depthVisibility(d,'steady',ms,true);
assert.equal(v(9).stage,'hidden');
assert.equal(v(6.3).stage,'silhouette');assert.equal(v(6.3).alpha,1);assert.equal(v(6.3).detail,0);
assert.equal(v(3.6).stage,'emerging');assert.equal(v(2).stage,'lit');
assert.equal(v(9,1400).detail,1);
assert.equal(wakeOpacity(9,v(9)),0);assert(wakeOpacity(5.5,v(5.5))>.5);
assert.equal(wakeOpacity(1.6,v(1.6)),0);
assert.notEqual(hazeDensity(.42,.51,37,0),hazeDensity(.42,.51,37,Math.PI));
console.log('Enhanced silhouette contrast window, evolving smoke and dissipating actor wake passed.');

const {localDetail}=await import('../src/art/hall-depth.mjs');
assert(localDetail(.5,0)>localDetail(.5,.5)&&localDetail(.5,.5)>localDetail(.5,1));
assert(localDetail(.5,1,true)>localDetail(.5,.5,true)&&localDetail(.5,.5,true)>localDetail(.5,0,true));
for(const y of [0,.25,.5,.75,1]){
 assert.equal(localDetail(0,y),0);assert.equal(localDetail(1,y),1);
 let prior=0;for(let d=0;d<=1;d+=.005){const n=localDetail(d,y);assert(n>=prior-1e-9);prior=n;}
}
const bands=new Set();let prior=0;
for(let distance=9;distance>=0;distance-=.025){const s=v(distance);bands.add(s.band);assert(s.detail>=prior-1e-9);prior=s.detail;}
assert.equal(bands.size,6);
assert(v(4.8).detail<.2);assert(v(3.8).detail>.45&&v(3.8).detail<.65);
console.log('Slow six-band emergence, upper/lower detail separation and continuous monotonic blending passed.');
