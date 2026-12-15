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
