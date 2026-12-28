import assert from 'node:assert/strict';
import {createSession} from '../src/core/session.mjs';
import {crowdOptions,crowdEncounter,CROWD_ROLES,HOSTILE_RECIPES,recipeEncounter} from '../src/core/crowd-route.mjs';
import {scheduledFlicker} from '../src/core/urgent-inspection.mjs';
import {activeModules} from '../src/core/mutation-matrix.mjs';
import {crowdFace,passengerAt,passengerFrames} from '../src/art/cabin-passengers.mjs';
for(let seed=0;seed<100;seed++){
 const plans=Array.from({length:10},(_,i)=>scheduledFlicker(seed,i+1,10));
 assert.equal(plans.filter(Boolean).length,5);assert(plans[9]);
}
assert.equal(new Set(CROWD_ROLES).size,20);assert.equal(new Set(HOSTILE_RECIPES).size,20);
for(let i=1;i<=20;i++)assert(activeModules(recipeEncounter(1,i).runners[0].profile.mutationMask).length);
assert.equal(Array.from({length:10},(_,i)=>crowdEncounter(1,i+1)).flatMap(e=>e.runners).filter(r=>r.nature==='human').length,15);
const fake=Object.fromEntries(CROWD_ROLES.map(role=>[role,{role,cellWidth:144,cellHeight:280,footAnchor:.955,bodyHeightFraction:.885,anchors:Array.from({length:8},()=>({h:248,head:{x:72,y:12,w:40}}))}]));
for(const n of [15,20]){
 const cabin=Array.from({length:n},(_,slot)=>({id:String(slot),slot,appearance:CROWD_ROLES[slot%CROWD_ROLES.length]}));
 const frames=passengerFrames({cabin,crowdMode:true,cameraAngle:180},fake,1672,941);
 assert.equal(frames.length,n);
 for(const p of frames){const f=crowdFace(p.slot,1672,941,n===20);assert.equal(passengerAt(frames,f.x,f.y),p.id);assert(Number.isFinite(p.y));}
}
// Play authored route using actual core timings; early floor closure retains civilian.
const g=createSession(crowdOptions(1));let t=0;
for(let stage=1;stage<=10;stage++){
 const e=crowdEncounter(1,stage),open=t+500;
 if(stage===1){
  g.input({type:'close'},open+4500);g.advanceTo(open+9500);assert(g.input({type:'reopen'}));t=open+10700;g.advanceTo(t);
 }else{
  const end=Math.max(900,...e.runners.filter(r=>r.nature!=='hostile').map(r=>r.crossingMs));t=open+end+80;g.advanceTo(t);
 }
 assert.equal(g.snapshot().stage,stage);assert(g.input({type:'close'},t));t+=350;g.advanceTo(t);assert(g.input({type:'depart'}));
 const plan=scheduledFlicker(1,stage,10);g.input({type:'turn'},t+200);
 if(plan){g.advanceTo(t+plan.start+plan.dim+100);for(const p of g.snapshot().cabin.filter(p=>p.clue))assert(g.input({type:'select',id:p.id}));}
 t+=7000;g.advanceTo(t);
}
assert.equal(g.snapshot().result.delivered,15);assert.equal(g.snapshot().result.stars,3);
// Mimic carried safely through a quiet leg, but dies if not ejected on the next actual opportunity.
const fixture=(seed,stage)=>({runners:stage===1?[{id:'m',nature:'mimic',appearance:'doctor',variant:0,speed:1.2,lane:0,crossingMs:2000,clue:'eyes'}]:[]});
const h=createSession({...crowdOptions(1),encounterFactory:fixture});
h.input({type:'close'},2700);h.advanceTo(3050);h.input({type:'depart'});h.advanceTo(10050);assert.equal(h.snapshot().stage,2);assert.equal(h.snapshot().cabin.length,1);
h.input({type:'close'},10600);h.advanceTo(10950);h.input({type:'depart'});h.advanceTo(17950);
assert.equal(h.snapshot().stage,3);assert.equal(h.snapshot().phase,'opening');
// Scheduled Campaign 2-style inspection intentionally preserves a missed mimic
// until the guaranteed final-floor opportunity, rather than auto-failing on leg 2.
let quietArrival=17950;
for(let stage=3;stage<=10;stage++){
 const sealAt=quietArrival+650;
 assert(h.input({type:'close'},sealAt),'quiet stage close: '+stage);
 h.advanceTo(sealAt+350);
 assert(h.input({type:'depart'}),'quiet stage depart: '+stage);
 quietArrival=sealAt+350+7000;
 h.advanceTo(quietArrival);
 if(stage<10){assert.equal(h.snapshot().stage,stage+1);assert.equal(h.snapshot().phase,'opening');}
}
assert.equal(h.snapshot().phase,'failed');assert.equal(h.snapshot().reason,'uncontained-mimic');
console.log('Ten landings, fifteen deliveries, five independently scheduled reveal legs including final, quiet mimic persistence, twenty recipes and 15/20 face hit tests passed.');
