import assert from 'node:assert/strict';
import {createSession,validateEncounter} from '../src/core/session.mjs';
import {ENTITIES,NEW_RECIPES,supernaturalOptions,supernaturalEncounter} from '../src/core/supernatural-route.mjs';
import {activeModules} from '../src/core/mutation-matrix.mjs';
import {floorAppearance} from '../src/core/transit.mjs';
import {cabinMotion} from '../src/art/cabin-motion.mjs';
import {runnerProjection} from '../src/art/character-atlas.mjs';
const route=Array.from({length:10},(_,i)=>validateEncounter(supernaturalEncounter(1,i+1),350,250,true));
assert.equal(route.flatMap(e=>e.runners).filter(r=>r.nature==='human').length,15);
assert.equal(new Set(route.flatMap(e=>e.runners).filter(r=>r.appearance.startsWith('entity-')).map(r=>r.appearance)).size,4);
for(const e of route)for(const r of e.runners){if(r.appearance.startsWith('entity-')){assert.equal(r.nature,'hostile');assert.equal(r.profile.mutationMask,0);assert(r.crossingMs-r.visibleFromMs>=3400);}}
for(const m of NEW_RECIPES)assert(activeModules(m).length>0);
assert.equal(new Set(Array.from({length:6},(_,i)=>floorAppearance(1,i+1,true).hallId)).size,6);
const rect=[497,210,678,665],p=role=>runnerProjection({appearance:role,distance:1,lane:0},rect);
assert(p('entity-crawler').body<p('nurse').body);assert(p('entity-tall').body>p('nurse').body);
for(let now=0;now<7000;now+=17){
 const s={extendedWorld:true,cameraAngle:0,now,phase:'descent',travel:{progress:now/7000}};
 const m=cabinMotion(s);assert(Math.abs(m.x)<2&&Math.abs(m.y)<4);assert.deepEqual(cabinMotion(s,true),{x:0,y:0,warp:0});
}
const g=createSession(supernaturalOptions(1));assert(g.snapshot().extendedWorld);let t=0;
for(let stage=1;stage<=10;stage++){
 const e=route[stage-1],open=t+500;
 if(stage===1){
  g.input({type:'close'},open+4500);g.advanceTo(open+9500);assert(g.input({type:'reopen'}));t=open+10700;g.advanceTo(t);
 }else{
  const end=Math.max(900,...e.runners.filter(r=>r.nature!=='hostile').map(r=>r.crossingMs));t=open+end+80;g.advanceTo(t);
 }
 assert(g.input({type:'close'},t));t+=350;g.advanceTo(t);assert(g.input({type:'depart'}));g.input({type:'turn'},t+200);
 for(let dt=1700;dt<5800;dt+=100){g.advanceTo(t+dt);for(const p of g.snapshot().cabin.filter(p=>p.clue))assert(g.input({type:'select',id:p.id}));}
 t+=7000;g.advanceTo(t);
}
assert.equal(g.snapshot().result.delivered,15);
console.log('Supernatural body types, authored warnings, six distinct halls, motion bounds and fifteen-delivery route passed.');
import {mirrorState} from '../src/art/corner-mirror.mjs';
const preview={cameraAngle:0,cabin:[{id:'x',appearance:'nurse',mutationMask:2048,clue:'eyes'}],ejection:{id:'y'}};
const mirror=mirrorState(preview);assert.equal(mirror.cameraAngle,180);assert.equal(mirror.cabin[0].mutationMask,0);assert.equal(mirror.cabin[0].clue,null);assert.equal(mirror.ejection,null);assert.equal(preview.cabin[0].mutationMask,2048);
assert.equal(Object.keys(ENTITIES).length,20);assert.throws(()=>activeModules(8192));assert.throws(()=>activeModules(4096|32));assert(activeModules(32768|2048).length===2);
assert.equal(route[1].runners.find(r=>r.benign==='blood-stain').nature,'human');
console.log('Neutral mirror privacy, retired slit bit, incompatible hair/neck exclusions, eighteen entity types and benign blood stain passed.');

import {ENTITY_ROUTES} from '../src/core/supernatural-route.mjs';
assert.equal(new Set(ENTITY_ROUTES.flatMap(Object.values)).size,20);
for(const seed of [1,2,3,4,5,6]){
 const g=createSession(supernaturalOptions(seed));let t=0;
 for(let stage=1;stage<=10;stage++){
  const e=validateEncounter(supernaturalEncounter(seed,stage),350,250,true),open=t+500;
  if(stage===1){g.input({type:'close'},open+Math.min(4500,e.runners.find(r=>r.nature==='hostile').crossingMs-500));g.advanceTo(open+9500);assert(g.input({type:'reopen'}));t=open+10700;g.advanceTo(t);}
  else{t=open+Math.max(900,...e.runners.filter(r=>r.nature!=='hostile').map(r=>r.crossingMs))+80;g.advanceTo(t);}
  assert(g.input({type:'close'},t));t+=350;g.advanceTo(t);assert(g.input({type:'depart'}));g.input({type:'turn'},t+200);
  for(let dt=1700;dt<5800;dt+=100){g.advanceTo(t+dt);for(const p of g.snapshot().cabin.filter(p=>p.clue))assert(g.input({type:'select',id:p.id}));}
  t+=7000;g.advanceTo(t);
 }
 assert.equal(g.snapshot().result.delivered,15);
}
console.log('Six authored routes include every standalone creature, with 15/15 safe rescue achievable.');

import {idlePose} from '../src/art/passenger-idle.mjs';
import {passengerFrames} from '../src/art/cabin-passengers.mjs';
assert.notDeepEqual(idlePose('a',2000),idlePose('b',2000));
assert.deepEqual(idlePose('a',2000),idlePose('a',2000));
let blinks=0;for(let t=0;t<12000;t+=20){const p=idlePose('a',t);assert(Math.abs(p.breath)<=1&&p.blink>=0&&p.blink<=1);if(p.blink>.5)blinks++;}
assert(blinks>0&&blinks<30);
const atlas={role:'nurse',cellWidth:144,cellHeight:280,bodyHeightFraction:.885,footAnchor:.955,anchors:Array.from({length:8},()=>({h:248,head:{x:72,y:12,w:40}}))};
for(const n of [1,5,15,20]){
 const state={cameraAngle:180,crowdMode:true,extendedWorld:true,cabin:Array.from({length:n},(_,slot)=>({id:String(slot),slot,appearance:'nurse'}))};
 const direct=passengerFrames(state,{nurse:atlas},672,378),reflected=passengerFrames(mirrorState(state),{nurse:atlas},672,378);
 assert.equal(direct.length,n);assert.deepEqual(direct.map(p=>[p.id,p.x,p.y]),reflected.map(p=>[p.id,p.x,p.y]));
}
console.log('Independent idle timing, all occupants and shared mirror/rear layout verified.');

import {approachPresentation} from '../src/core/character-profile.mjs';
const ingressKinds=new Set();
for(let seed=1;seed<=6;seed++)for(let stage=1;stage<=10;stage++){
 for(const r of supernaturalEncounter(seed,stage).runners){
  if(!['ceiling-crawl','peek-left','peek-right'].includes(r.entry))continue;
  ingressKinds.add(r.entry);
  const project=age=>{const motion=approachPresentation(r,r.crossingMs-r.visibleFromMs-age,r.visibleFromMs+age);return runnerProjection({...r,distance:motion.distance,lane:motion.lane,motion},rect);};
  assert.equal(project(0).phase,r.entry==='ceiling-crawl'?'ceiling-cling':'peripheral-peek');
  assert.equal(project(r.entry==='ceiling-crawl'?1800:3400).phase,'ground');
  assert.equal(Math.abs(project(r.crossingMs-r.visibleFromMs).rotation),0);
  assert(r.crossingMs-r.visibleFromMs>=3400);
 }
}
assert.equal(ingressKinds.size,3);
console.log('All three new ingress paths are wired into authored routes and settle before the crossing deadline.');

import {ENTITY_BEHAVIOR} from '../src/core/entity-behavior.mjs';
assert.deepEqual(Object.keys(ENTITY_BEHAVIOR).sort(),Object.keys(ENTITIES).sort());
for(let seed=1;seed<=6;seed++)for(let stage=1;stage<=10;stage++)for(const r of supernaturalEncounter(seed,stage).runners){
 if(!r.appearance.startsWith('entity-'))continue;
 assert.equal(r.impactMode,ENTITY_BEHAVIOR[r.appearance].contact);
 const motion=approachPresentation(r,r.crossingMs-r.visibleFromMs,r.visibleFromMs);
 assert.equal(motion.entityStyle,ENTITY_BEHAVIOR[r.appearance].motion);
 assert.equal(approachPresentation(r,0,r.crossingMs).distance,0);
}
console.log('All standalone routes use role-specific root motion and contact choices.');

assert.equal(mirrorState({...preview,cabin:[{...preview.cabin[0],mirrorMutationMask:2048}]}).cabin[0].mutationMask,2048);

import {APPROACH_LANES} from '../src/core/supernatural-route.mjs';
const seen=new Set();for(let seed=1;seed<=6;seed++)for(let stage=1;stage<=10;stage++){const e=supernaturalEncounter(seed,stage);assert.equal(new Set(e.runners.map(r=>r.lane)).size,e.runners.length-e.runners.filter(r=>r.followId).length);for(const r of e.runners){assert(APPROACH_LANES.includes(r.lane));seen.add(r.lane);}}
assert.equal(seen.size,4);
console.log('Four occupied lanes verified.');

for(const seed of [2,5]){
 const e=supernaturalEncounter(seed,10),f=e.runners.find(r=>r.followId),l=e.runners.find(r=>r.id===f.followId);
 assert.equal(f.lane,l.lane);
 const g=createSession({seed,stages:1,startFloor:10,holdMode:true,extendedWorld:true,encounterFactory:()=>e});
 for(let t=500;t<500+l.crossingMs;t+=25){g.advanceTo(t);const a=g.snapshot().runners,lead=a.find(r=>r.id===l.id),tail=a.find(r=>r.id===f.id);assert(tail.distance>lead.distance);assert.equal(tail.motion.frame,lead.motion.frame);assert.equal(tail.lane,lead.lane);assert(!('followId' in tail));}
 g.advanceTo(500+l.crossingMs);assert(!g.snapshot().runners.some(r=>r.id===l.id));assert(Math.abs(g.snapshot().runners.find(r=>r.id===f.id).distance-(f.followStyle==='tight'?.28:.65))<1e-8);
 g.input({type:'close'},500+l.crossingMs+80);g.advanceTo(500+f.crossingMs);assert.equal(g.snapshot().phase,'sealed');assert(g.snapshot().heldActors.some(r=>r.id===f.id&&r.contact));
}
console.log('Two authored hidden-follower encounters preserve positive depth, shared cadence, privacy, rescue and latch.');

// Tight concealment remains fair even if the player waits to identify the follower.
const tight=supernaturalEncounter(5,10),tail=tight.runners.find(r=>r.followId),lead=tight.runners.find(r=>r.id===tail.followId);
assert.equal(tail.followStyle,'tight');assert.equal(tail.crossingMs-lead.crossingMs,2250);
const openPair=()=>createSession({seed:5,stages:1,startFloor:10,holdMode:true,extendedWorld:true,encounterFactory:()=>tight});
let pair=openPair();pair.advanceTo(500+lead.crossingMs-1000);
const l=pair.snapshot().runners.find(r=>r.id===lead.id),f=pair.snapshot().runners.find(r=>r.id===tail.id);
assert(Math.abs(runnerProjection(l,rect).cx-runnerProjection(f,rect).cx)<1e-8);
pair.advanceTo(500+lead.crossingMs);pair.input({type:'close'},500+lead.crossingMs+1500);pair.advanceTo(500+tail.crossingMs);assert.equal(pair.snapshot().phase,'sealed');assert(pair.snapshot().heldActors.some(r=>r.id===tail.id));
pair=openPair();pair.advanceTo(500+tail.crossingMs);assert.ok(pair.snapshot().lunge);pair.advanceTo(500+tail.crossingMs+1320);assert.equal(pair.snapshot().reason,'hostile-breach');
assert.throws(()=>validateEncounter({...tight,runners:tight.runners.map(r=>r.id===tail.id?{...r,crossingMs:lead.crossingMs+500}:r)},350,250,true),/Unfair concealed follower/);
const benign=supernaturalEncounter(5,2),safe=createSession({seed:5,stages:1,startFloor:10,holdMode:true,extendedWorld:true,encounterFactory:()=>benign});safe.advanceTo(10000);assert.equal(safe.snapshot().cabin.length,2);assert.equal(safe.snapshot().phase,'encounter');
for(const stage of [1,6]){const e=supernaturalEncounter(5,stage),r=e.runners.find(r=>r.nature==='hostile'),s=createSession({seed:5,stages:1,startFloor:10,holdMode:true,extendedWorld:true,encounterFactory:()=>e});assert.equal(r.profile.pace,'ground-charge');const start=500+r.visibleFromMs,end=500+r.crossingMs;s.advanceTo(start);assert(s.snapshot().runners.some(a=>a.id===r.id));s.input({type:'close'},end-500);s.advanceTo(end);assert.equal(s.snapshot().phase,'sealed');}
console.log('Tight and harmless followers, late safe recognition, impossible-window rejection and two ground charges passed.');

for(let seed=1;seed<=6;seed++){
 const e=supernaturalEncounter(seed,5,{schoolgirl:true}),r=e.runners.find(a=>a.appearance==='schoolgirl');
 assert(r);assert.equal(r.nature,'human');assert.equal(r.profile.mutationMask,0);assert.equal(r.clue,null);
 const g=createSession({seed,stages:1,startFloor:5,extendedWorld:true,holdMode:true,encounterFactory:()=>e});
 g.advanceTo(8300);assert(g.snapshot().cabin.some(a=>a.appearance==='schoolgirl'));assert.equal(g.snapshot().phase,'encounter');
 assert(!supernaturalEncounter(seed,5).runners.some(a=>a.appearance==='schoolgirl'));
}
console.log('Schoolgirl boards as an actual human, never a hostile or mimic in the installed trial routes.');

const dualRoute=supernaturalEncounter(6,7),dualHostiles=dualRoute.runners.filter(r=>r.nature==='hostile');
assert.equal(dualHostiles.length,2);assert.equal(new Set(dualRoute.runners.map(r=>r.lane)).size,3);assert(dualHostiles[0].lane<0&&dualHostiles[1].lane>0);
assert.throws(()=>validateEncounter(dualRoute,350,250,false),/Invalid encounter composition/);
const dgame=createSession({seed:6,stages:1,startFloor:7,holdMode:true,extendedWorld:true,encounterFactory:()=>dualRoute});
dgame.advanceTo(8200);assert.equal(dgame.snapshot().cabin.length,1);dgame.input({type:'close'},8300);dgame.advanceTo(11800);assert.equal(dgame.snapshot().doorThreats.length,2);assert.equal(dgame.snapshot().phase,'sealed');
console.log('Authored dual-threat landing permits full civilian rescue and independent contact.');

const walker=runnerProjection({appearance:'entity-backturned',distance:1,lane:0},rect),human=runnerProjection({appearance:'schoolgirl',distance:1,lane:0},rect);
assert(Math.abs(walker.body/human.body-1.428)<1e-9);assert.equal(walker.feet,human.feet);
console.log('20 percent larger Walker retains common floor anchor.');

import {ADDITIONAL_CIVILIANS} from '../src/core/civilian-roster.mjs';
for(let i=0;i<4;i++){
 const stage=[2,4,6,9][i],e=supernaturalEncounter(6,stage,{additionalCivilians:ADDITIONAL_CIVILIANS}),r=e.runners.find(r=>r.appearance===ADDITIONAL_CIVILIANS[i]);
 assert(r&&r.nature==='human'&&r.profile.mutationMask===0);
 assert.equal(e.runners.length,supernaturalEncounter(6,stage).runners.length);
}
console.log('Four additional installed survivors use existing human opportunity slots, preserving encounter counts.');

const six=ADDITIONAL_CIVILIANS;for(const [stage,role] of [[1,six[4]],[7,six[5]]]){
 const e=supernaturalEncounter(6,stage,{additionalCivilians:six});assert(e.runners.some(r=>r.nature==='human'&&r.appearance===role));
}
const trail=supernaturalEncounter(1,10,{additionalCivilians:six}).runners.find(r=>r.nature==='hostile');
assert.equal(trail.profile.mutationMask,262144);assert(activeModules(262144).some(m=>m.id==='blood-trail'));
