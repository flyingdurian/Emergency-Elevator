import assert from 'node:assert/strict';
import {createSession} from '../src/core/session.mjs';
import {ANTI_TURTLE,holdLeaveUntil,sandwichClearAt,civilianLeavePlan} from '../src/core/anti-turtle.mjs';
import {campaignEncounter} from '../src/core/campaign-route.mjs';
import {validateEncounter as validate} from '../src/core/session.mjs';

const plan=civilianLeavePlan(1,2,'civ',1000);
const held=holdLeaveUntil(plan,8000,2000);
assert(held.leaveAt>=8000+ANTI_TURTLE.sandwichGraceMs);
assert.equal(held.leaveEnd,held.leaveAt+ANTI_TURTLE.leaveSpan);
assert.equal(sandwichClearAt({contacts:[{retreatEnd:5000}],now:1000}),5000);
assert.equal(sandwichClearAt({contacts:[{retreatAt:null,retreatEnd:null}],now:1000}),null);

const runner=(id,nature,crossingMs,lane=0)=>({id,nature,appearance:nature==='hostile'?'entity-shadow':'nurse',variant:0,speed:1.2,lane,crossingMs,visibleFromMs:0,profile:{appearance:nature==='hostile'?'entity-shadow':'nurse',mutationMask:0,alreadyHostile:nature==='hostile',morph:nature==='hostile'?'face-warp':null,tellLeadMs:nature==='hostile'?3200:0}});
const game=createSession({seed:3,stages:1,startFloor:1,holdMode:true,extendedWorld:true,persistentBarrier:true,continuousPresentation:true,antiTurtle:true,characterDistress:true,encounterFactory:()=>({lighting:'steady',runners:[runner('h1','hostile',4200,-.4),runner('civ','human',5600,.2),runner('h2','hostile',12800,.4)]})});
game.advanceTo(500);
assert(game.input({type:'close'},4000));
game.advanceTo(4400);
assert.equal(game.snapshot().phase,'sealed');

let civLeave=null,firstClear=null,secondContact=null;
for(let t=4400;t<=42000;t+=50){
 game.advanceTo(t);
 const snap=game.snapshot();
 const civ=snap.heldActors.find(a=>a.id==='civ');
 const hostiles=snap.heldActors.filter(a=>a.contact||a.disengaging);
 if(firstClear==null&&t>5600&&!hostiles.some(a=>a.id==='h1')&&snap.heldActors.some(a=>a.id==='civ'))firstClear=t;
 if(secondContact==null&&hostiles.some(a=>a.id==='h2'))secondContact=t;
 if(civ?.leaving&&civLeave==null)civLeave=t;
}
assert(civLeave,'sandwiched civilian should still leave if the player never reopens');
assert(firstClear==null||civLeave>=firstClear+ANTI_TURTLE.sandwichGraceMs-120,'civilian should linger after the first creature clears');
assert(secondContact==null||civLeave>secondContact,'civilian should not leave while the sandwich hostile is arriving');

game.advanceTo(42000);
assert(game.snapshot().stats.abandoned>=1||game.snapshot().cabin.some(p=>p.id==='civ')||!game.snapshot().heldActors.some(a=>a.id==='civ'));

let empty=0,multi=0;
for(let level=1;level<=15;level++)for(let stage=1;stage<=12;stage++){
 const encounter=campaignEncounter(1,stage,{level});
 validate(encounter,350,250,true);
 const runners=encounter.runners;
 if(!runners.length)empty++;
 if(runners.filter(r=>String(r.appearance).startsWith('entity-')).length>1)multi++;
}
assert.equal(empty,0);
assert.equal(multi,0);

console.log('Sandwiched civilians hold through the blocking creature and keep a boarding window.');
