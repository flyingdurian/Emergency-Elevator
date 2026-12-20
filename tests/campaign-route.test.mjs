import assert from 'node:assert/strict';
import {createSession,validateEncounter} from '../src/core/session.mjs';
import {campaign02Options,campaignEncounter,campaignStageId,campaignHall,classicEncounter,CAMPAIGN_STAGES,CAMPAIGN_CAPS,CAMPAIGN_FLOORS,CAMPAIGN_START_FLOOR} from '../src/core/campaign-route.mjs';
import {candidate02Options} from '../src/core/candidate02-review.mjs';
import {activeModules} from '../src/core/mutation-matrix.mjs';

assert.equal(candidate02Options(1).stages,10);
assert.equal(campaign02Options(1).stages,32);
assert.equal(campaign02Options(1).startFloor,50);
assert.equal(CAMPAIGN_START_FLOOR,50);
assert.deepEqual(CAMPAIGN_FLOORS,[50,48,46,44,42,40,38,36,34,32,30,28,26,24,22,20,18,17,16,15,14,13,12,11,10,9,8,7,6,5,3,1]);
assert.equal(createSession(campaign02Options(1)).snapshot().floor,50);
assert.equal(createSession(campaign02Options(1,{startStage:2})).snapshot().floor,48);
assert.equal(createSession(campaign02Options(1,{startStage:11})).snapshot().floor,30);
assert.equal(campaign02Options(1).antiTurtle,false);
assert.equal(campaign02Options(1).campaign,true);
assert.equal(campaign02Options(1).campaignMode,'nightmare');
assert.equal(campaign02Options(1,{mode:'classic'}).campaignMode,'classic');
assert.equal(CAMPAIGN_CAPS.length,32);
assert.equal(CAMPAIGN_STAGES,32);

const ids=new Set();
for(let stage=1;stage<=CAMPAIGN_STAGES;stage++){
 const a=campaignEncounter(1,stage),b=campaignEncounter(99,stage);
 assert.deepEqual(a,b,'stage '+campaignStageId(stage)+' must stay authored');
 const e=validateEncounter(a,350,250,true);
 ids.add(campaignStageId(stage));
 assert.equal(campaignHall(stage).hallId,e.hallId);
 assert.equal(e.authoredHall,true);
 for(const r of e.runners){
  if(r.nature==='hostile'&&r.profile.mutationMask)assert(activeModules(r.profile.mutationMask).length>0);
  if(r.nature==='mimic')assert.equal(r.clue,'eyes');
 }
 const classic=classicEncounter(a);
 assert.equal(classic.runners.some(r=>r.nature==='mimic'),false);
 assert.equal(classic.runners.filter(r=>r.nature==='human').length,a.runners.filter(r=>r.nature!=='hostile').length);
}
assert.equal(ids.size,32);
assert.equal(campaignStageId(1),'1.1');
assert.equal(campaignStageId(5),'2.1');
assert.equal(campaignStageId(32),'8.4');

const lights=new Set(),entries=new Set(),entities=new Set();
let midwalk=0,already=0,mimics=0,cabins=0,clearAir=0;
for(let stage=1;stage<=CAMPAIGN_STAGES;stage++){
 const e=campaignEncounter(1,stage);
 lights.add(e.lighting);
 assert.notEqual(e.lighting,'blackout');
 if(e.entrance)entries.add(e.entrance.kind);
 if(e.cabinFaultMs!=null)cabins++;
 if(e.haze===false)clearAir++;
 for(const r of e.runners){
  if(r.appearance.startsWith('entity-'))entities.add(r.appearance);
  if(r.entry&&r.entry!=='corridor')entries.add(r.entry);
  if(r.nature==='mimic')mimics++;
  if(r.nature==='hostile'&&r.profile.alreadyHostile===false)midwalk++;
  if(r.nature==='hostile'&&r.profile.alreadyHostile)already++;
 }
}
for(const style of ['steady','low-light','swinging-light','flicker','burnout'])assert(lights.has(style),style);
for(const kind of ['side','hatch','grate','environment-side','environment-hatch','environment-grate','peek-left','peek-right','ceiling-crawl'])assert(entries.has(kind),kind);
assert(entities.size>=6);
assert(midwalk>=3);
assert(already>=4);
assert(mimics>=3);
assert(cabins>=2);
assert.equal(clearAir,1);

assert.equal(createSession(campaign02Options(1,{startStage:11})).snapshot().stage,11);
assert.equal(createSession(campaign02Options(1,{startStage:11})).snapshot().exterior.hallId,'isolation-ward');
const classicGame=createSession(campaign02Options(1,{startStage:12,mode:'classic'}));
assert.equal(classicGame.snapshot().campaignMode,'classic');
assert.equal(campaignEncounter(1,12,{mode:'classic'}).runners.some(r=>r.nature==='mimic'),false);
assert.equal(campaignEncounter(1,12).runners.some(r=>r.nature==='mimic'),true);

const game=createSession(campaign02Options(1));
assert.equal(game.snapshot().stages,32);
assert.equal(game.snapshot().stage,1);
assert.equal(game.snapshot().exterior.hallId,'patient-ward');
assert.equal(game.snapshot().exterior.authoredHall,true);
assert.equal(game.snapshot().haze,true);
assert.equal(game.snapshot().campaignStage,1);
assert.equal(game.snapshot().campaignMode,'nightmare');
const opened=game.advanceTo(800);
assert.equal(opened.phase,'encounter');
assert.equal(opened.runners.length,1);
assert.equal(opened.runners[0].appearance,campaignEncounter(1,1).runners[0].appearance);

const dim=createSession(campaign02Options(1,{startStage:2}));
dim.advanceTo(900);
assert.equal(dim.snapshot().exterior.encounterLighting,'low-light');
dim.input({type:'close'},13000);
dim.advanceTo(14000);
assert.equal(dim.snapshot().phase,'sealed');
assert.equal(dim.snapshot().exterior.encounterLighting,'low-light');
assert.equal(dim.snapshot().exterior.hallId,'patient-ward');
dim.input({type:'depart'},14000);
const descending=dim.advanceTo(15000);
assert.equal(descending.phase,'descent');
assert.equal(descending.exterior.encounterLighting,'low-light');
assert.equal(descending.exterior.hallId,'patient-ward');
assert(descending.travel.portals.every(portal=>portal.hallId==='patient-ward'&&portal.authoredHall));

console.log('Authored 8x4 campaign stages, lighting, entrances, mutations, classic conversion, and descent persistence passed.');
