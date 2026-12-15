import assert from 'node:assert/strict';
import {createSession} from '../src/core/session.mjs';
import {trialOptions,trialEncounter} from '../src/core/trial-route.mjs';
import {INSPECTION,inspectionBeat,cabinPower} from '../src/core/urgent-inspection.mjs';
const make=()=>createSession({...trialOptions(1),stages:1,startFloor:3,encounterFactory:seed=>trialEncounter(seed,2)});
function depart(g){
 g.advanceTo(3000);assert.equal(g.snapshot().cabinPower,0);
 g.advanceTo(9100);assert.equal(g.snapshot().cabin.length,2);
 assert(g.snapshot().cabin.every(o=>!o.clue&&!o.mutationMask&&!('nature' in o)));
 assert(g.input({type:'close'}));g.advanceTo(9450);assert(g.input({type:'depart'}));return 9450;
}
let g=make(),t=depart(g);
assert.equal(g.snapshot().arrivalRemainingMs,7000);
assert(g.input({type:'turn'},t+900));g.advanceTo(t+1550);assert.equal(g.snapshot().inspectionBeat,'dim');
assert(g.snapshot().cabin.every(o=>!o.clue));
g.advanceTo(t+2000);let s=g.snapshot();assert.equal(s.inspectionBeat,'reveal');assert.equal(s.cabin.filter(o=>o.clue).length,1);
const mimic=s.cabin.find(o=>o.clue);assert.equal(mimic.mutationMask,2);
assert(g.input({type:'select',id:mimic.id}));assert.equal(g.snapshot().cabin.length,1);assert(g.snapshot().ejection.alpha===1);
assert(!g.input({type:'select',id:mimic.id}));
g.advanceTo(t+2500);assert.equal(g.snapshot().ejection,null);g.advanceTo(t+7000);assert.equal(g.snapshot().result.delivered,1);
g=make();t=depart(g);g.advanceTo(t+7000);assert.equal(g.snapshot().reason,'uncontained-mimic');
g=make();t=depart(g);assert(!g.input({type:'turn'},t+3001));assert(g.snapshot().cabin.every(o=>!o.clue));g.advanceTo(t+7000);assert.equal(g.snapshot().phase,'failed');
g=make();t=depart(g);g.input({type:'turn'},t+3000);g.advanceTo(t+3900);assert.equal(g.snapshot().inspectionBeat,'reveal');g.advanceTo(t+5550);assert.equal(g.snapshot().inspectionBeat,'quiet');assert(g.snapshot().cabin.every(o=>!o.clue));g.advanceTo(t+7000);assert.equal(g.snapshot().phase,'failed');
g=make();t=depart(g);g.input({type:'turn'},t+100);g.advanceTo(t+1100);const human=g.snapshot().cabin.find(o=>!o.clue);g.input({type:'select',id:human.id});assert.equal(g.snapshot().stats.purgedHumans,1);g.input({type:'select',id:g.snapshot().cabin[0].id});g.advanceTo(t+7000);assert.equal(g.snapshot().result.purged,1);
assert.equal(cabinPower(5000,500,undefined),1);assert.equal(inspectionBeat(null,1000),null);
assert.equal(INSPECTION.transitMs,7000);
console.log('Authored trial, independent cabin blackout, identity-neutral reveal, immediate single-click ejection, wrong ejection penalty and missed inspection failure passed.');
