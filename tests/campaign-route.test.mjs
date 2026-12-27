import assert from 'node:assert/strict';
import {createSession,validateEncounter} from '../src/core/session.mjs';
import {campaign02Options,campaignEncounter,campaignStageId,campaignHall,classicEncounter,campaignLevel,CAMPAIGN_STAGES,CAMPAIGN_FLOORS,CAMPAIGN_START_FLOOR,CAMPAIGN_LEVEL_COUNT,CAMPAIGN_LEVELS} from '../src/core/campaign-route.mjs';
import {candidate02Options} from '../src/core/candidate02-review.mjs';
import {activeModules} from '../src/core/mutation-matrix.mjs';
import {safeStageCapacity} from '../src/core/variable-cabin-capacity.mjs';

assert.equal(candidate02Options(1).stages,10);
assert.equal(CAMPAIGN_LEVEL_COUNT,15);
assert.equal(CAMPAIGN_LEVELS.length,15);
assert.equal(campaign02Options(1).stages,12);
assert.equal(campaign02Options(1).startFloor,50);
assert.equal(CAMPAIGN_START_FLOOR,50);
assert.deepEqual([...CAMPAIGN_FLOORS],[50,46,42,38,34,30,26,22,18,14,8,1]);
assert.equal(createSession(campaign02Options(1)).snapshot().floor,50);
assert.equal(createSession(campaign02Options(1,{startStage:2})).snapshot().floor,46);
assert.equal(createSession(campaign02Options(1,{level:2})).snapshot().campaignLevel,2);
assert.equal(campaign02Options(1).antiTurtle,true);
assert.equal(campaign02Options(1).campaign,true);
assert.equal(campaign02Options(1).skipTransit,true);
assert.equal(campaign02Options(1).inspectMs,5000);
assert.equal(campaign02Options(1).campaignMode,'nightmare');
assert.equal(campaignLevel(1).pace,'release');
assert.equal(campaignLevel(2).pace,'pressure');
assert.equal(campaign02Options(1).campaignLevelName,campaignLevel(1).name);
assert(campaignEncounter(1,1,{level:2}).runners[0].crossingMs<campaignEncounter(1,1,{level:1}).runners[0].crossingMs);
assert.equal(campaign02Options(1,{mode:'classic'}).campaignMode,'classic');
assert.equal(CAMPAIGN_STAGES,12);
assert.equal(safeStageCapacity(27,10,27,2),27);

const ids=new Set();
const lights=new Set(),entries=new Set(),entities=new Set(),formats=new Set();
let midwalk=0,already=0,fogMutate=0,mimics=0,cabins=0,humans=0;
for(let level=1;level<=CAMPAIGN_LEVEL_COUNT;level++){
 const plan=campaignLevel(level);
 assert.equal(plan.landings.length,12);
 assert.equal(plan.floors.length,12);
 assert(plan.rescue>=8);
 for(let stage=1;stage<=CAMPAIGN_STAGES;stage++){
  const a=campaignEncounter(1,stage,{level}),b=campaignEncounter(99,stage,{level});
  assert.deepEqual(a,b,campaignStageId(stage,level)+' must stay authored');
  const e=validateEncounter(a,350,250,true);
  ids.add(campaignStageId(stage,level));
  assert.equal(campaignHall(stage,level).hallId,e.hallId);
  assert.equal(e.authoredHall,true);
  lights.add(e.lighting);
  if(e.format)formats.add(e.format);
  if(plan.floors[stage-1]===8||plan.floors[stage-1]===1)assert.equal(e.lighting,'blackout');
  if(e.entrance)entries.add(e.entrance.kind);
  if(e.cabinFaultMs!=null)cabins++;
  for(const r of e.runners){
   if(r.nature==='hostile'&&r.profile.mutationMask)assert(activeModules(r.profile.mutationMask).length>0);
   if(r.nature==='hostile'&&String(r.appearance).startsWith('entity-'))assert.equal((r.profile.mutationTags??[]).length,0);
   if(r.nature==='mimic')assert.equal(r.clue,'eyes');
   if(r.appearance.startsWith('entity-'))entities.add(r.appearance);
   if(r.entry&&r.entry!=='corridor')entries.add(r.entry);
   if(r.nature==='mimic')mimics++;
   if(r.nature==='human')humans++;
   if(r.nature==='hostile'&&r.profile.alreadyHostile===false)midwalk++;
   if(r.nature==='hostile'&&r.profile.alreadyHostile)already++;
   if(r.nature==='hostile'&&r.profile.fogMutate)fogMutate++;
  }
  const classic=classicEncounter(a);
  assert.equal(classic.runners.some(r=>r.nature==='mimic'),false);
 }
}
assert.equal(ids.size,180);
assert.equal(campaignStageId(1,1),'c1.L1.1');
for(const style of ['steady','low-light','swinging-light','flicker','burnout','blackout','smoke','fire','storm','low-burnout'])assert(lights.has(style),style);
for(const format of ['exhaust-1','exhaust-2','smoke-screen','fire-1','fire-2','leak-clear','leak-muddy','rain-muddy','burst-pipe'])assert(formats.has(format),format);
for(const kind of ['side','grate','hatch','environment-side','environment-grate','environment-hatch','peek-right','peek-left','ceiling-crawl'])assert(entries.has(kind),kind);
assert(entities.size>=5);
assert(midwalk>=8);
assert(already>=8);
assert(fogMutate>=6);
assert(mimics>=12);
assert(cabins>=1);
assert(humans>=100);

const classicTurn=createSession({...campaign02Options(1,{mode:'classic'}),doorFault:null});
classicTurn.advanceTo(800);
classicTurn.input({type:'close'},9000);
classicTurn.advanceTo(9400);
assert.equal(classicTurn.snapshot().phase,'sealed');
classicTurn.input({type:'depart'},9400);
classicTurn.advanceTo(9800);
assert.equal(classicTurn.snapshot().phase,'descent');
assert.equal(classicTurn.input({type:'turn'},9800),false);
assert.equal(classicTurn.snapshot().cameraAngle,0);
assert(classicTurn.snapshot().inspectionRemainingMs>=5000);
assert(classicTurn.snapshot().departurePending);
assert(classicTurn.snapshot().arrivalRemainingMs>5000);
classicTurn.advanceTo(12800);
assert.equal(classicTurn.snapshot().departurePending,false);
assert(classicTurn.snapshot().inspectionRemainingMs<=5000);

const inspect=createSession({...campaign02Options(1),doorFault:null});
inspect.advanceTo(800);
inspect.input({type:'close'},9000);
inspect.advanceTo(9400);
inspect.input({type:'depart'},9400);
inspect.advanceTo(12800);
assert.equal(inspect.input({type:'turn'},12800),true);
const turned=inspect.advanceTo(13000);
assert(turned.inspectionRemainingMs>4000&&turned.inspectionRemainingMs<=5000);

const game=createSession(campaign02Options(1));
assert.equal(game.snapshot().stages,12);
assert.equal(game.snapshot().stage,1);
assert.equal(game.snapshot().exterior.hallId,'patient-ward');
assert.equal(game.snapshot().campaignLevel,1);
assert.equal(game.snapshot().rescueQuota,campaignLevel(1).rescue);
const opened=game.advanceTo(800);
assert.equal(opened.phase,'encounter');
assert.equal(opened.runners.length,1);

const dim=createSession(campaign02Options(1,{startStage:2}));
dim.advanceTo(900);
assert.equal(dim.snapshot().exterior.encounterLighting,'low-light');
dim.input({type:'close'},13000);
dim.advanceTo(14000);
assert.equal(dim.snapshot().phase,'sealed');
dim.input({type:'depart'},14000);
const descending=dim.advanceTo(16000);
assert.equal(descending.phase,'descent');
assert.equal(descending.exterior.hallId,'school');

const fresh=createSession({...campaign02Options(1,{level:2}),doorFault:null});
fresh.advanceTo(800);
assert.equal(fresh.snapshot().cabin.length,0);
assert.equal(fresh.snapshot().campaignLevel,2);

console.log('Campaign 1 fifteen levels, authored floors, inspection pacing, classic conversion, and cabin overflow passed.');
