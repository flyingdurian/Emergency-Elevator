import assert from 'node:assert/strict';
import {createSession} from '../src/core/session.mjs';
import {passengerAt} from '../src/art/cabin-passengers.mjs';
const r=(id,nature,crossingMs,lane=0)=>({id,nature,appearance:'nurse',variant:0,speed:1,lane,crossingMs,postReject:'camp',impactMode:'punch'});
const make=(runners,persistentBarrier=true)=>createSession({seed:1,stages:1,startFloor:1,holdMode:true,extendedWorld:true,persistentBarrier,encounterFactory:()=>({runners,lighting:'steady'})});
const at=(g,id)=>[...g.snapshot(true).runners,...g.snapshot(true).heldActors].find(a=>a.id===id);
// Reproduce actual old queue reset (not merely assert new behavior).
let old=make([r('h','hostile',5000),r('c','human',6500,.5)],false);old.input({type:'close'},1000);old.advanceTo(5100);const before=at(old,'h');old.input({type:'reopen'});assert(at(old,'h').distance>before.distance);
let g=make([r('h','hostile',5000),r('c','human',6500,.5)]);g.input({type:'close'},1000);g.advanceTo(5100);const d=at(g,'h').distance;g.input({type:'reopen'});assert.equal(at(g,'h').distance,d);g.advanceTo(5300);g.input({type:'close'});g.advanceTo(5440);assert.equal(g.snapshot().phase,'sealed');assert.equal(at(g,'h').crossingAt,5500);g.advanceTo(5700);assert.equal(at(g,'h').distance,0);g.input({type:'reopen'});g.advanceTo(6199);assert.equal(at(g,'h').distance,0);g.advanceTo(6200);assert.equal(g.snapshot().reason,'hostile-breach');
g=make([r('c','human',2000)]);g.input({type:'close'},1000);g.advanceTo(3000);assert.equal(at(g,'c').distance,0);for(let i=0;i<3;i++){const t=g.snapshot().now;g.input({type:'reopen'});g.advanceTo(t+200);assert.equal(at(g,'c').distance,0);g.input({type:'close'});g.advanceTo(t+350);assert.equal(g.snapshot().phase,'sealed');assert.equal(g.snapshot().cabin.length,0);}const t=g.snapshot().now;g.input({type:'reopen'});g.advanceTo(t+500);assert.equal(g.snapshot().cabin.length,1);assert.equal(g.drainEvents().filter(e=>e.type==='boarded').length,1);
g=make([r('h','hostile',2000),r('c','human',3000,.5)]);g.input({type:'close'},1000);g.advanceTo(4000);assert(g.snapshot().heldActors.some(a=>a.contact));g.input({type:'reopen'});g.advanceTo(4500);assert.equal(g.snapshot().reason,'hostile-breach');assert.equal(g.snapshot().cabin.length,0);
const frames=[{id:'back'},{id:'front'}];assert.equal(passengerAt(frames,1,2,()=>true),'front');assert.equal(passengerAt(frames,1,2,p=>p.id==='back'),'back');assert.equal(passengerAt(frames,1,2,()=>false),null);
console.log('CD001 old queue-reset reproduction, opt-in persistent barrier, interrupted reopening, single civilian board, immediate contact breach and visible pixel ordering passed.');

import {BOARDING_MS,DISENGAGE_MS,contactApproach,disengagePose,boardingProjection} from '../src/core/continuous-presentation.mjs';
import {runnerProjection} from '../src/art/character-atlas.mjs';
const continuous=runners=>createSession({seed:1,stages:1,startFloor:1,holdMode:true,extendedWorld:true,persistentBarrier:true,continuousPresentation:true,encounterFactory:()=>({runners,lighting:'steady'})});
const rect=[497,210,678,665];
let c=continuous([r('c','human',2000)]);c.advanceTo(2499);const beforeBoard=at(c,'c');c.advanceTo(2500);let s=c.snapshot();assert.equal(s.cabin.length,1);assert.equal(s.boardingActors.length,1);assert(s.cabin[0].boarding);const first=s.boardingActors[0];assert(Math.abs(first.lane-beforeBoard.lane)<.001);assert.equal(first.boardingProgress,0);const start=runnerProjection(first,rect);c.advanceTo(2500+BOARDING_MS-1);const end=runnerProjection(c.snapshot().boardingActors[0],rect);assert(end.cx>start.cx+rect[2]);assert(end.body>start.body);c.advanceTo(2500+BOARDING_MS);assert.equal(c.snapshot().boardingActors.length,0);assert(!c.snapshot().cabin[0].boarding);assert.equal(c.drainEvents().filter(e=>e.type==='boarded').length,1);
c=continuous([{...r('h','hostile',2000),postReject:'retreat'}]);c.input({type:'close'},1000);c.advanceTo(4900);const initial=at(c,'h');assert(initial.disengaging);assert.equal(initial.distance,0);for(let i=1;i<DISENGAGE_MS;i+=50){c.advanceTo(4900+i);const q=at(c,'h');assert(q.disengaging);assert.equal(q.distance,0);assert(q.lane>=initial.lane);}c.advanceTo(4900+DISENGAGE_MS);assert(!at(c,'h'));c.input({type:'reopen'});c.advanceTo(4900+DISENGAGE_MS+500);assert.equal(c.snapshot().phase,'encounter');assert(!at(c,'h'));
console.log('CD001 continuous lane target, one-time boarding with front passage, lateral disengagement and no arbitrary reappearance passed.');

import {retreatReview} from '../src/core/cd001-review.mjs';
// Retain the exact failure observed by the director as a baseline comparison.
const previous=make(retreatReview().runners);previous.input({type:'close'},1000);previous.advanceTo(6100);assert(at(previous,'cd001-review-hostile').retreating);previous.advanceTo(6700);assert(at(previous,'cd001-review-hostile').distance>3);
let trial=continuous(retreatReview().runners);trial.input({type:'close'},1000);trial.advanceTo(6100);const departing=at(trial,'cd001-review-hostile');assert(departing.disengaging);trial.advanceTo(6600);const prior=at(trial,'cd001-review-hostile');assert(prior.lane>departing.lane);assert(trial.input({type:'depart'}));const leaving=trial.snapshot().blockedRunners.find(x=>x.id===prior.id);assert(leaving?.disengaging);assert.equal(leaving.lane,prior.lane);assert.equal(leaving.distance,prior.distance);trial.drainEvents();trial.advanceTo(8500);assert(!trial.snapshot().blockedRunners.some(x=>x.id===prior.id));assert(!trial.drainEvents().some(x=>x.type==='door-impact'&&x.id===prior.id));
trial=continuous(retreatReview().runners);trial.input({type:'close'},1000);trial.advanceTo(8400);assert(!at(trial,'cd001-review-hostile'));trial.input({type:'reopen'});trial.advanceTo(8900);assert.equal(trial.snapshot().cabin.length,1);assert.equal(trial.snapshot().cabin[0].appearance,'patient');assert(!at(trial,'cd001-review-hostile'));assert.equal(trial.drainEvents().filter(x=>x.type==='boarded').length,1);
console.log('CD001 director retreat reproduction, departure during disengagement without resurrection or renewed attacks, and waiting patient recovery passed.');

import {groundedInspectionReview} from '../src/core/cd001-review.mjs';
import {supernaturalOptions} from '../src/core/supernatural-route.mjs';
const inspection=createSession({...supernaturalOptions(1),stages:2,startFloor:2,groundedCabin:true,persistentBarrier:true,continuousPresentation:true,encounterFactory:groundedInspectionReview});
inspection.advanceTo(5500);assert.equal(inspection.snapshot().cabin.length,3);assert(inspection.input({type:'close'}));inspection.advanceTo(5850);assert(inspection.input({type:'depart'}));inspection.advanceTo(13350);assert.equal(inspection.snapshot().phase,'encounter');inspection.advanceTo(18500);assert.equal(inspection.snapshot().cabin.length,6);assert(inspection.input({type:'close'}));inspection.advanceTo(18850);assert(inspection.input({type:'depart'}));assert(inspection.input({type:'turn'}));inspection.advanceTo(20150);assert.equal(inspection.snapshot().cameraAngle,180);assert(inspection.snapshot().cabin.some(o=>o.id==='cd001-inspection-2-1'&&o.clue==='eyes'));assert(inspection.input({type:'select',id:'cd001-inspection-2-1'}));assert.equal(inspection.snapshot().cabin.length,5);inspection.advanceTo(27000);assert.equal(inspection.snapshot().phase,'extracted');console.log('CD001 two-floor grounded live inspection fixture and persistent eye reveal checked.');

 // Mechanical fault: actual aperture, latch, single use and frame-independent pulse.
 const fault=()=>createSession({seed:1,stages:1,startFloor:1,holdMode:true,extendedWorld:true,persistentBarrier:true,continuousPresentation:true,doorMalfunction:true,encounterFactory:()=>({runners:[],lighting:'steady',doorMalfunction:true})});
 const a=fault(),b=fault();
 for(const game of [a,b])assert(game.input({type:'close'},1000));
 a.advanceTo(1175);assert.equal(a.snapshot().doorProgress,.5);assert(a.snapshot().doorMalfunction);
 a.advanceTo(2074);assert.equal(a.snapshot().doorProgress,.5);assert(a.snapshot().doorMalfunction);
 a.advanceTo(2075);assert(!a.snapshot().doorMalfunction);
 a.advanceTo(2249);assert.equal(a.snapshot().phase,'closing');
 a.advanceTo(2250);assert.equal(a.snapshot().phase,'sealed');
 for(let t=1010;t<=2250;t+=10)b.advanceTo(t);
 assert.equal(a.snapshot().pulseBpm,b.snapshot().pulseBpm);
 assert(a.input({type:'reopen'}));a.advanceTo(2750);assert(a.input({type:'close'}));a.advanceTo(3100);assert.equal(a.snapshot().phase,'sealed');assert(!a.snapshot().doorMalfunction);
 console.log('CD001 mechanical stall aperture, recovery, single-use latch and pulse sampling checked.');

 // Slow-burn final descent: latest permitted turn, neutral observation, full reveal and ejection.
 const slow=()=>createSession({...supernaturalOptions(1),stages:2,startFloor:2,groundedCabin:true,persistentBarrier:true,continuousPresentation:true,slowBurnInspection:true,encounterFactory:(seed,stage)=>groundedInspectionReview(seed,stage,'brief')});
 const ready=()=>{const g=slow();g.advanceTo(5500);assert(g.input({type:'close'}));g.advanceTo(5850);assert(g.input({type:'depart'}));g.advanceTo(18500);assert.equal(g.snapshot().cabin.length,6);assert(g.input({type:'close'}));g.advanceTo(18850);assert(g.input({type:'depart'}));return g;};
 const late=ready();assert.equal(late.input({type:'turn'},21001),false);
 const burn=ready();assert(burn.input({type:'turn'},21000));burn.advanceTo(22250);assert.equal(burn.snapshot().cameraAngle,180);assert(burn.snapshot().cabin.every(o=>!o.clue));burn.advanceTo(22850);assert.equal(burn.snapshot().inspectionBeat,'dim');burn.advanceTo(23200);assert.equal(burn.snapshot().inspectionBeat,'reveal');assert.equal(burn.snapshot().inspectionRemainingMs,2000);assert(burn.snapshot().cabin.some(o=>o.id==='cd001-inspection-2-1'&&o.clue==='eyes'));burn.advanceTo(25199);assert(burn.input({type:'select',id:'cd001-inspection-2-1'}));burn.advanceTo(27000);assert.equal(burn.snapshot().phase,'extracted');assert.equal(burn.snapshot().cabin.length,5);
 console.log('CD001 slow-burn latest turn, neutral observation, full reveal budget and successful ejection checked.');

const interrupted=ready();assert(interrupted.input({type:'turn'},21000));assert.equal(interrupted.input({type:'turn'},21500),false);interrupted.advanceTo(23200);assert.equal(interrupted.snapshot().cameraAngle,180);assert.equal(interrupted.input({type:'turn'}),false);assert(interrupted.input({type:'select',id:'cd001-inspection-2-1'}));interrupted.advanceTo(27000);assert.equal(interrupted.snapshot().phase,'extracted');

const integrated=createSession({...supernaturalOptions(1),stages:2,startFloor:2,groundedCabin:true,persistentBarrier:true,continuousPresentation:true,doorMalfunction:true,slowBurnInspection:true,encounterFactory:(seed,stage)=>({...groundedInspectionReview(seed,stage,'brief'),doorMalfunction:stage===1})});
integrated.advanceTo(5500);assert.equal(integrated.snapshot().cabin.length,3);assert(integrated.input({type:'close'}));integrated.advanceTo(5800);assert(integrated.snapshot().doorMalfunction);assert.equal(integrated.snapshot().doorProgress,.5);integrated.advanceTo(6750);assert.equal(integrated.snapshot().phase,'sealed');assert(integrated.input({type:'depart'}));integrated.advanceTo(19400);assert.equal(integrated.snapshot().cabin.length,6);assert(integrated.input({type:'close'}));integrated.advanceTo(19750);assert(integrated.input({type:'depart'}));assert(integrated.input({type:'turn'}));integrated.advanceTo(21950);assert.equal(integrated.snapshot().inspectionBeat,'reveal');assert(integrated.input({type:'select',id:'cd001-inspection-2-1'}));integrated.advanceTo(28000);assert.equal(integrated.snapshot().phase,'extracted');assert.equal(integrated.snapshot().cabin.length,5);
console.log('CD001 integrated two-floor mechanical fault and delayed mimic extraction checked.');
