import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {createKeyholderSession,makeKeyholderEncounter,keyholderCivilianProgress,keyholderBoardAtMs} from '../src/core/keyholder-route.mjs';
import {KEYHOLDER_SHOWCASE_BEATS,keyholderShowcaseHostileProgress,keyholderShowcaseStage} from '../src/core/keyholder-showcase.mjs';
import {keyholderKeyFan,keyholderDropAccept,keyholderTurnTorque} from '../src/art/keyholder-physical.mjs';

const e=createKeyholderSession({seed:314159,showcase:true});
let s=e.snapshot();
assert.equal(s.showcase,true);assert.equal(s.encounter.showcase,true);
assert.equal(s.encounter.sequence.length,2);assert.equal(s.encounter.keys.length,5);
assert.equal(s.encounter.civilians.length,3);assert.equal(s.encounter.requiredRescues,3);
assert.equal(s.encounter.threatArrivalMs,14000);
assert(KEYHOLDER_SHOWCASE_BEATS.length>=6);
assert(KEYHOLDER_SHOWCASE_BEATS.every((v,i,a)=>i===0||v.at>a[i-1].at));
assert.equal(keyholderShowcaseStage(s.encounter,0),'quiet');
assert.equal(keyholderShowcaseStage(s.encounter,8300),'panic');
assert.equal(keyholderShowcaseStage(s.encounter,14100),'last-chance');
assert(keyholderShowcaseHostileProgress(s.encounter,9000)<keyholderShowcaseHostileProgress(s.encounter,14000));
assert.equal(keyholderShowcaseHostileProgress(s.encounter,s.encounter.threatArrivalMs),1);
const late=s.encounter.civilians[2];
const p0=keyholderCivilianProgress(s.encounter,late,6900);
const p1=keyholderCivilianProgress(s.encounter,late,7540);
assert(Math.abs(p0-p1)<.002,'late civilian must hesitate without teleports');
assert.equal(keyholderCivilianProgress(s.encounter,late,keyholderBoardAtMs(s.encounter,late)),1);
assert(keyholderBoardAtMs(s.encounter,late)>s.encounter.panicStartMs,
 'civilian must still be outside when screaming begins');

const fan=Array.from({length:5},(_,i)=>keyholderKeyFan(i,5));
assert(fan[0].degrees<0&&fan[4].degrees>0,'keys need a visible overlapping fan');
const lock={left:160,top:60,width:80,height:80};
assert(keyholderDropAccept({x:200,y:100},lock,{x:25,y:30}),'correctly placed key');
assert(!keyholderDropAccept({x:400,y:100},lock,{x:25,y:30}),'wrong landing must miss');
assert(!keyholderDropAccept({x:200,y:100},lock,{x:198,y:99}),'tap cannot bypass insertion');
assert(keyholderTurnTorque(43,2,.3)>0,'clockwise turn advances');
assert.equal(keyholderTurnTorque(-70,0,.3),0,'reverse drag does not arm');
assert.equal(keyholderTurnTorque(0,70,.3),0,'vertical motion does not arm');
assert(keyholderTurnTorque(43,0,.61)<keyholderTurnTorque(43,0,.36),
 'mechanical detent resists dragging');

// Authorised two-key rescue after the second civilian arrives.
e.look('keys');
for(const [index,id] of s.encounter.sequence.entries()){
 assert(e.chooseKey(id));assert(e.insertKey());
 const turned=e.turnKey(1.2);
 if(index===0)assert(turned);
 else{
  assert.equal(turned,false,'last tumbler waits for the actual passenger load');
  assert.equal(e.snapshot().turnAmount,.82);
 }
}
e.look('hall');
while(e.snapshot().now<11000)e.tick(160);
s=e.snapshot();assert.equal(s.boardedCount,3);
e.look('keys');
assert(e.turnKey(.2),'final lock releases when the third civilian boards');
s=e.snapshot();assert.equal(s.armed,true);
e.look('hall');
assert(e.closeDoor());
for(let i=0;i<5;i++)e.tick(160);
s=e.snapshot();assert.equal(s.phase,'clear');assert.equal(s.quotaMet,true);
assert.equal(s.rescuedTotal,3);
assert(e.nextFloor());assert.equal(e.snapshot().phase,'complete','showcase is one encounter, not automatic 96-floor expansion');

// An unattended open door causes a real breach and exposes deterministic sound beats.
const doomed=createKeyholderSession({seed:314159,showcase:true});
doomed.look('keys');doomed.drainEvents();
const heard=new Set();
while(doomed.snapshot().phase==='boarding'){
 doomed.tick(160);
 for(const event of doomed.drainEvents())heard.add(event.kind);
}
assert.equal(doomed.snapshot().phase,'failed');
assert.equal(doomed.snapshot().view,'keys','failure may happen while facing the key cabinet');
assert(doomed.look('hall'),'death staging must force a hallway view');
assert.equal(doomed.snapshot().view,'hall');
assert.equal(doomed.look('keys'),false,'failed player cannot hide the breach again');
for(const beat of KEYHOLDER_SHOWCASE_BEATS)assert(heard.has(beat.kind),'missing beat '+beat.kind);
assert(heard.has('breach'));
const normal=createKeyholderSession({seed:314159}).snapshot();
assert.equal(normal.showcase,false,'original procedural campaign must remain distinct');
assert.equal(normal.encounter.showcase,undefined);
assert.equal(makeKeyholderEncounter(314159,1,1).civilians.length,normal.civilianCount);

const html=readFileSync(new URL('../keyholder.html',import.meta.url),'utf8');
const play=readFileSync(new URL('../src/art/keyholder-play.mjs',import.meta.url),'utf8');
for(const marker of ['id="occupants"','#rack .key','rotateY(88deg)','#viewport.breached','keyhole-master']){
 assert(html.includes(marker),'missing presentation element '+marker);
}
for(const marker of ['beginKeyDrag','keyholderDropAccept','keyholderTurnTorque',
 'keyholderShowcaseHostileProgress','drawBoarded','pendingOutcome','sound.recorded']){
 assert(play.includes(marker),'missing gameplay adapter '+marker);
}
assert(play.includes("params.get('showcase')==='1'"));
console.log('Keyholder 2.0 authored encounter: 2 physical keys, 3 escalating civilians, full hostile/sound beats, real seal/breach, camera and input gates passed.');
