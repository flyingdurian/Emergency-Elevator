import assert from 'node:assert/strict';
import {createKeyholderSession,makeKeyholderEncounter,keyholderBoardAtMs,keyholderCivilianProgress,keyholderPressure,KEYHOLDER_LEVEL_COUNT,KEYHOLDER_STOPS_PER_LEVEL,KEY_PROFILES} from '../src/core/keyholder-route.mjs';

assert.equal(KEYHOLDER_LEVEL_COUNT,8);
assert.equal(KEYHOLDER_STOPS_PER_LEVEL,12);
assert.equal(KEY_PROFILES.length,7);
assert.equal(new Set(KEY_PROFILES.map(k=>k.cuts.join(','))).size,KEY_PROFILES.length,'every blade must have distinct cuts');
let distinct=new Set();
for(let level=1;level<=8;level++)for(let stop=1;stop<=12;stop++){
 const encounter=makeKeyholderEncounter(314159,level,stop);
 assert.deepEqual(encounter,makeKeyholderEncounter(314159,level,stop),'same seed must produce same encounter');
 const ids=new Set(encounter.keys.map(k=>k.id));
 assert.equal(encounter.keys.length,5);
 assert(encounter.sequence.length>=2&&encounter.sequence.length<=4);
 assert.equal(new Set(encounter.sequence).size,encounter.sequence.length);
 for(const id of encounter.sequence)assert(ids.has(id));
 assert(encounter.civilians.length>=2&&encounter.civilians.length<=4);
 assert(encounter.requiredRescues>=1&&encounter.requiredRescues<=encounter.civilians.length);
 assert(encounter.threatArrivalMs>=encounter.civilians.at(-1).boardAtMs+4700,'enough rescue time before breach');
 assert(encounter.panicStartMs<encounter.threatArrivalMs);
 for(const c of encounter.civilians){assert(keyholderBoardAtMs(encounter,c)<=c.boardAtMs,'panic only accelerates existing passenger movement');}
 distinct.add(encounter.sequence.join(','));
}
assert(distinct.size>70,'fresh sequences across campaign, not a memorized shift');

// Wrong physical blade: no progress, audible jamming delay, already completed
// keys remain completed. A look back interrupts control, not the solved keys.
let session=createKeyholderSession({seed:124,level:3,stop:2}),snap=session.snapshot();
assert.equal(session.closeDoor(),false,'cannot close before key authorization');
assert.equal(session.chooseKey(snap.encounter.sequence[0]),false,'cannot choose while facing hallway');
session.look('keys');
const wrong=snap.encounter.keys.find(k=>k.id!==snap.encounter.sequence[0]).id;
assert(session.chooseKey(wrong));
assert.equal(session.insertKey(),false,'wrong key refuses to seat');
snap=session.snapshot();
assert.equal(snap.progress,0);
assert(snap.jamRemainingMs>0);
assert.equal(snap.misses,1);
assert.equal(session.chooseKey(snap.encounter.sequence[0]),false,'jam blocks input');
for(let i=0;i<4;i++)session.tick(160);
for(let i=0;i<snap.encounter.sequence.length;i++){
 const correct=snap.encounter.sequence[i];
 assert(session.chooseKey(correct));
 assert(session.insertKey());
 assert.equal(session.snapshot().insertedKey,correct);
 assert.equal(session.turnKey(.5),false);
 if(i===0){
  session.look('hall');
  assert.equal(session.turnKey(.7),false,'cannot finish turning while looking at hallway');
  assert.equal(session.snapshot().turnAmount,.5,'partial turn must persist');
  session.look('keys');
 }
 assert(session.turnKey(1),'correct key turns');
 snap=session.snapshot();
 assert.equal(snap.progress,i+1);
}
if(snap.encounter.anomaly==='relay-delay'){
 assert.equal(snap.armed,false,'relay cannot instantly authorize departure');
 assert.equal(session.closeDoor(),false,'relay waiting prevents closing');
 for(let i=0;i<5;i++)session.tick(160);
 snap=session.snapshot();
}
assert(snap.armed);
assert.equal(session.closeDoor(),true,'armed interlock can seal with full command');
for(let i=0;i<5;i++)session.tick(160);
snap=session.snapshot();
assert.equal(snap.phase,'clear','sealed door completes floor');
assert.equal(snap.door,1);
assert(session.nextFloor());
assert.equal(session.snapshot().stop,3);
assert.equal(session.snapshot().progress,0,'new floor generates new keys');

// Delay is dangerous even if the key puzzle was completed correctly.
session=createKeyholderSession({seed:6});
while(session.snapshot().phase==='boarding')session.tick(160);
assert.equal(session.snapshot().phase,'failed');
assert.equal(session.closeDoor(),false);

// The rolling game supports 8 levels x 12 stops and retains rescue totals.
session=createKeyholderSession({seed:901});
let cleared=0,boarded=0;
while(cleared<96){
 let s=session.snapshot();
 assert.equal(s.phase,'boarding');
 session.look('keys');
 for(const id of s.encounter.sequence){
  assert(session.chooseKey(id));
  assert(session.insertKey());
  assert(session.turnKey(1.3));
 }
 session.look('hall');
 if(!session.snapshot().armed)for(let i=0;i<5;i++)session.tick(160);
 assert(session.snapshot().armed,'relay must eventually authorize departure');
 const last=s.encounter.civilians.at(-1).boardAtMs;
 while(session.snapshot().now<last+80)session.tick(160);
 s=session.snapshot();assert(s.boardedCount===s.civilianCount,'all civilians can board in time');
 assert(session.closeDoor());
 for(let i=0;i<5;i++)session.tick(160);
 s=session.snapshot();assert.equal(s.phase,'clear','floor '+cleared+' must seal');
 boarded+=s.civilianCount;cleared++;
 assert.equal(s.rescuedTotal,boarded);
 assert(session.nextFloor());
}
assert.equal(session.snapshot().phase,'complete','final floor ends campaign');
assert.equal(session.snapshot().cleared,96);
console.log('Keyholder: 96 generated encounters, 96 playable clears, deterministic key variations, physical lock/jam/look, all rescue quotas and breach risk verified.');


// Panic must actually reach walking civilians, not fire after everyone boarded.
// Visual speed is continuous across the panic threshold; no instant jumps.
let panicWhileBoarding=0;
for(let level=1;level<=8;level++)for(let stop=1;stop<=12;stop++){
 const encounter=makeKeyholderEncounter(314159,level,stop);
 const last=encounter.civilians.at(-1);
 if(encounter.panicStartMs<last.boardAtMs)panicWhileBoarding++;
 for(const civilian of encounter.civilians){
  const p=encounter.panicStartMs;
  const expected=Math.max(0,Math.min(1,(p-civilian.startMs)/(civilian.boardAtMs-civilian.startMs)));
  assert(Math.abs(keyholderCivilianProgress(encounter,civilian,p)-expected)<1e-9,'no jump at the start of panic');
  const before=keyholderCivilianProgress(encounter,civilian,p-30);
  const after=keyholderCivilianProgress(encounter,civilian,p+30);
  assert(after>=before&&after-before<.06,'walk motion continuous across panic');
 }
 const pressured=keyholderPressure(encounter,8);
 assert(pressured.threatArrivalMs<=encounter.threatArrivalMs,'rescue debt increases pressure');
 assert(pressured.threatArrivalMs>=last.boardAtMs+3400,'preserve fair chance to rescue final person');
}
assert(panicWhileBoarding>=35,'panic should affect walking civilians regularly');

// Emergency escape remains available, but repeated abandonment must hurt.
const emergency=createKeyholderSession({seed:441,level:3,stop:2});
emergency.look('keys');
for(const id of emergency.snapshot().encounter.sequence){
 assert(emergency.chooseKey(id));assert(emergency.insertKey());assert(emergency.turnKey(1.3));
}
if(!emergency.snapshot().armed)for(let i=0;i<5;i++)emergency.tick(160);
assert(emergency.snapshot().armed);
assert.equal(emergency.snapshot().boardedCount,0);
assert(emergency.closeDoor());
for(let i=0;i<5;i++)emergency.tick(160);
const escape=emergency.snapshot();
assert.equal(escape.phase,'clear');
assert.equal(escape.emergencyEscapes,1);
assert(escape.rescueDebt>0);
assert(emergency.nextFloor());
const pressuredFloor=emergency.snapshot(),normalFloor=makeKeyholderEncounter(pressuredFloor.seed,pressuredFloor.level,pressuredFloor.stop);
assert(pressuredFloor.encounter.threatArrivalMs<normalFloor.threatArrivalMs);
assert.equal(pressuredFloor.rescueDebt,escape.rescueDebt);
console.log('Keyholder rescue-pressure, panic timing, safe deadlines and continuity passed.');
