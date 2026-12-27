import assert from 'node:assert/strict';
import {casualEncounter,casualOptions,casualWindowOk,casualLevel,CASUAL_LEVEL_COUNT,CASUAL_STAGES,CASUAL_CIVILIAN_GAP,CASUAL_HOSTILE_GAP,CASUAL_CLOSE_MS,CASUAL_LEVELS} from '../src/core/casual-route.mjs';
import {createSession} from '../src/core/session.mjs';

assert.equal(CASUAL_LEVEL_COUNT,10);
assert.equal(CASUAL_STAGES,12);
assert.equal(CASUAL_LEVELS.length,10);
assert.equal(CASUAL_CIVILIAN_GAP,.20);
assert.equal(CASUAL_HOSTILE_GAP,1);
assert.equal(CASUAL_CLOSE_MS,1000);

for(let level=1;level<=CASUAL_LEVEL_COUNT;level++){
 assert.equal(casualLevel(level).landings.length,12);
 const kinds=new Set();
 for(let stage=1;stage<=CASUAL_STAGES;stage++){
  const encounter=casualEncounter(stage,level);
  assert.equal(encounter.runners.some(r=>r.nature==='mimic'),false);
  assert.equal(casualWindowOk(encounter),true,'level '+level+' stage '+stage+' keeps civilians ahead of hostiles');
  assert.ok(encounter.runners.length<=4);
  assert.ok(encounter.runners.filter(r=>r.nature==='hostile').length<=2);
  const humans=encounter.runners.filter(r=>r.nature==='human');
  const hostiles=encounter.runners.filter(r=>r.nature==='hostile');
  if(humans.length&&hostiles.length){
   assert.ok(Math.max(...humans.map(r=>r.crossingMs))<Math.min(...hostiles.map(r=>r.crossingMs)));
  }
  assert.ok(encounter.runners.length>0,'level '+level+' stage '+stage+' has spawns');
  if(humans.length&&!hostiles.length)kinds.add('civilians');
  else if(!humans.length&&hostiles.length)kinds.add('hostiles');
  else kinds.add('mixed');
  if(encounter.entrance){kinds.add(encounter.entrance.kind);if(encounter.entrance.breakout)kinds.add('breakout');assert.equal(encounter.entrance.breakout,true);}
  if(encounter.format==='smoke-screen')kinds.add('fog');
  for(const hostile of hostiles)assert.ok(hostile.impactMode);
 }
 assert.ok(kinds.has('mixed')&&kinds.has('civilians')&&kinds.has('hostiles')&&kinds.has('breakout'),'level '+level+' covers core casual contents');
}

const opts=casualOptions(3,{level:2});
assert.equal(opts.casualMode,true);
assert.equal(opts.campaignMode,'casual');
assert.equal(opts.campaign,true);
assert.equal(opts.campaignLevel,2);
assert.equal(opts.stages,12);
assert.equal(opts.closeMs,1000);
assert.equal(opts.autoDepartMs,1000);
assert.equal(opts.civilianBreachGap,.20);
assert.equal(opts.hostileBreachGap,1);

const session=createSession({...opts,doorFault:null});
session.advanceTo(800);
assert.equal(session.snapshot().phase,'encounter');
session.input({type:'close'},2000);
session.advanceTo(3100);
assert.equal(session.snapshot().phase,'sealed');
session.advanceTo(4200);
assert.equal(session.snapshot().phase,'descent');
assert.equal(session.snapshot().cameraAngle,0);
assert.equal(session.input({type:'turn'},4300),false);

const late=createSession({...casualOptions(4,{level:1}),doorFault:null});
late.advanceTo(800);
late.input({type:'close'},2000);
late.advanceTo(2500);
assert.equal(late.snapshot().phase,'closing');
assert.ok(late.snapshot().doorProgress>.2);
late.advanceTo(3100);
assert.equal(late.snapshot().phase,'sealed');

const bump=createSession({...casualOptions(5,{level:1}),doorFault:null,encounterFactory:()=>({lighting:'steady',runners:[{id:'late-hostile',nature:'hostile',appearance:'nurse',variant:0,speed:1.3,lane:0,crossingMs:2470,visibleFromMs:0,impactMode:'blood-heavy',postReject:'camp',profile:{appearance:'nurse',mutationMask:0,alreadyHostile:true}}]})});
bump.advanceTo(800);
bump.input({type:'close'},2000);
bump.advanceTo(2970);
assert.equal(bump.snapshot().phase,'closing');
assert.ok(bump.drainEvents().some(e=>e.type==='door-bump'));
bump.advanceTo(3600);
assert.equal(bump.snapshot().phase,'sealed');
assert.ok(bump.snapshot().heldActors?.some(r=>r.contact)||bump.drainEvents().some(e=>e.type==='contact'||e.type==='door-impact'));

const civilianGap=createSession({...casualOptions(7,{level:1}),doorFault:null,closeMs:1000,encounterFactory:()=>({lighting:'steady',runners:[{id:'late-civilian',nature:'human',appearance:'nurse',variant:0,speed:1.2,lane:0,crossingMs:2320,visibleFromMs:0,profile:{appearance:'nurse',mutationMask:0}}]})});
civilianGap.advanceTo(800);
civilianGap.input({type:'close'},2000);
civilianGap.advanceTo(2820);
assert.equal(civilianGap.snapshot().cabin.length,0);

const hostileGap=createSession({...casualOptions(8,{level:1}),doorFault:null,encounterFactory:()=>({lighting:'steady',runners:[{id:'mid-hostile',nature:'hostile',appearance:'nurse',variant:0,speed:1.3,lane:0,crossingMs:2430,visibleFromMs:0,impactMode:'punch',postReject:'camp',profile:{appearance:'nurse',mutationMask:0,alreadyHostile:true}}]})});
hostileGap.advanceTo(800);
hostileGap.input({type:'close'},2000);
hostileGap.advanceTo(2930);
assert.equal(hostileGap.snapshot().lunge,null);
assert.equal(hostileGap.snapshot().doorFry,false);
assert.ok(hostileGap.drainEvents().some(e=>e.type==='door-bump')||hostileGap.snapshot().heldActors?.some(r=>r.contact)||hostileGap.snapshot().phase==='closing'||hostileGap.snapshot().phase==='sealed');

const civilianOpen=createSession({...casualOptions(9,{level:1}),doorFault:null,encounterFactory:()=>({lighting:'steady',runners:[{id:'mid-civilian',nature:'human',appearance:'nurse',variant:0,speed:1.2,lane:0,crossingMs:2350,visibleFromMs:0,profile:{appearance:'nurse',mutationMask:0}}]})});
civilianOpen.advanceTo(800);
civilianOpen.input({type:'close'},2000);
civilianOpen.advanceTo(2850);
assert.equal(civilianOpen.snapshot().cabin.some(p=>p.id==='mid-civilian'),false);

const civilianWide=createSession({...casualOptions(10,{level:1}),doorFault:null,encounterFactory:()=>({lighting:'steady',runners:[{id:'wide-civilian',nature:'human',appearance:'nurse',variant:0,speed:1.2,lane:0,crossingMs:2280,visibleFromMs:0,profile:{appearance:'nurse',mutationMask:0}}]})});
civilianWide.advanceTo(800);
civilianWide.input({type:'close'},2000);
civilianWide.advanceTo(2780);
assert.equal(civilianWide.snapshot().cabin.some(p=>p.id==='wide-civilian'),true);

const fry=createSession({...casualOptions(6,{level:1}),doorFault:null,encounterFactory:()=>({lighting:'steady',runners:[{id:'open-hostile',nature:'hostile',appearance:'nurse',variant:0,speed:1.3,lane:0,crossingMs:2200,visibleFromMs:0,profile:{appearance:'nurse',mutationMask:0,alreadyHostile:true}}]})});
fry.advanceTo(800);
fry.advanceTo(2700);
assert.equal(fry.snapshot().lunge?.appearance,'nurse');
assert.equal(fry.snapshot().doorFry,true);

const READABLE=new Set(['steady','fixture-flicker','fixture-swing','red-light','spark-light']);
const DARK=new Set(['low-light','low-burnout','smoke']);
let blackout=0,cascade=0,fog=0;
const seenLights=new Set();
for(let level=1;level<=CASUAL_LEVEL_COUNT;level++){
 for(let stage=1;stage<=CASUAL_STAGES;stage++){
  const encounter=casualEncounter(stage,level);
  assert.equal(DARK.has(encounter.lighting),false,'level '+level+' stage '+stage+' stays off low lighting');
  if(encounter.lighting==='blackout')blackout++;
  else if(encounter.lighting==='cascade'){cascade++;assert.ok(encounter.cascade);}
  else assert.ok(READABLE.has(encounter.lighting),'level '+level+' stage '+stage+' uses readable fixture lighting');
  seenLights.add(encounter.lighting);
  if(encounter.format==='smoke-screen'){fog++;assert.notEqual(encounter.lighting,'smoke');}
 }
}
assert.ok(seenLights.has('steady')&&seenLights.has('fixture-flicker')&&seenLights.has('fixture-swing')&&seenLights.has('red-light')&&seenLights.has('spark-light'));
assert.equal(seenLights.has('flicker')||seenLights.has('swinging-light')||seenLights.has('low-light')||seenLights.has('low-burnout')||seenLights.has('smoke'),false);
assert.ok(blackout>=1&&blackout<=2);
assert.ok(cascade>=1&&cascade<=2);
assert.ok(fog>=10);

const closeBlocks=createSession({...casualOptions(11,{level:1}),doorFault:null,encounterFactory:()=>({lighting:'steady',runners:[{id:'wide-hostile',nature:'hostile',appearance:'nurse',variant:0,speed:1.3,lane:0,crossingMs:2350,visibleFromMs:0,impactMode:'punch',postReject:'camp',profile:{appearance:'nurse',mutationMask:0,alreadyHostile:true}}]})});
closeBlocks.advanceTo(800);
closeBlocks.input({type:'close'},2000);
closeBlocks.advanceTo(2850);
assert.equal(closeBlocks.snapshot().lunge,null);
assert.equal(closeBlocks.snapshot().doorFry,false);

for(let level=1;level<=CASUAL_LEVEL_COUNT;level++){
 for(let stage=1;stage<=CASUAL_STAGES;stage++){
  const live=createSession({...casualOptions(level*20+stage,{level,startStage:stage}),doorFault:null});
  live.advanceTo(800);
  assert.equal(live.snapshot().phase,'encounter','level '+level+' stage '+stage+' starts');
 }
}

console.log('Casual ten-level campaign, civilian window, close blocks hostiles, readable lighting, slow close, and auto-depart passed.');
