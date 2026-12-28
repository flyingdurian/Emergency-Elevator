import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {createKeyholderSession,keyholderBoardAtMs,keyholderCivilianProgress} from '../src/core/keyholder-route.mjs';
import {keyholderBoardedPose,CABIN_ENTRY_MS} from '../src/art/keyholder-passenger-placement.mjs';
import {keyholderFoleyPreset,keyholderFoleySamples,playKeyholderFoley,KEYHOLDER_FOLEY_KINDS} from '../src/art/keyholder-foley.mjs';

const session=createKeyholderSession({seed:314159,showcase:true});
const encounter=session.snapshot().encounter;
assert.equal(encounter.requiredRescues,3,'showcase objective includes the last civilian');
session.look('keys');
const [first,final]=encounter.sequence;
assert(session.chooseKey(first));assert(session.insertKey());assert(session.turnKey(1.25));
assert(session.chooseKey(final));assert(session.insertKey());
assert(!session.turnKey(1.5),'final detent may not bypass cabin load contact');
assert.equal(session.snapshot().turnAmount,.82);
assert.equal(session.snapshot().progress,1);
assert(!session.closeDoor(),'cannot seal before actual lock release');
const held=session.drainEvents().filter(e=>e.kind==='load-hold');
assert.equal(held.length,1,'the physical contact should resist once, not spam warnings');
for(let i=0;i<8;i++)assert(!session.turnKey(.6));
assert.equal(session.drainEvents().filter(e=>e.kind==='load-hold').length,0);
let soundEvents=[];
while(session.snapshot().now<10700){
 session.tick(160);
 soundEvents.push(...session.drainEvents());
}
assert.equal(session.snapshot().boardedCount,3);
assert.equal(soundEvents.filter(e=>e.kind==='load-ready').length,1,'cabin contact only clicks once');
assert.equal(soundEvents.filter(e=>e.kind==='panic').length,1,'no duplicated panic voice');
assert.equal(soundEvents.filter(e=>e.kind==='rush').length,0,'no generic extra sprint cue in authored route');
assert.equal(soundEvents.filter(e=>e.kind==='sprint').length,1);
assert(session.turnKey(.18),'final rotation now releases with all civilians inside');
assert(session.snapshot().armed);
session.look('hall');assert(session.closeDoor());
for(let i=0;i<6;i++)session.tick(160);
assert.equal(session.snapshot().phase,'clear');
assert.equal(session.snapshot().quotaMet,true);

// Every passenger enters the cabin exactly where their exterior projection
// finished. The original 2D sprite size and foot contact are preserved.
for(const [index,c] of encounter.civilians.entries()){
 const at=keyholderBoardAtMs(encounter,c);
 const a=keyholderBoardedPose(encounter,c,index,at-1,at);
 const b=keyholderBoardedPose(encounter,c,index,at,at);
 const c1=keyholderBoardedPose(encounter,c,index,at+1,at);
 const end=keyholderBoardedPose(encounter,c,index,at+CABIN_ENTRY_MS,at);
 assert.equal(a,null);
 assert(b&&c1&&end);
 const justOutside=keyholderCivilianProgress(encounter,c,at-1);
 const x=480+c.lane*(45+130*justOutside);
 const height=260*(.30+.82*Math.pow(justOutside,1.45));
 assert(Math.abs(x-b.x)<1,'no sideways teleport at boarding');
 assert(Math.abs(height-b.height)<1,'no sprite scale jump');
 assert(Math.abs(b.footY-530)<1,'feet stay on the floor');
 assert(Math.abs(c1.x-b.x)<1,'smooth first frame after boarding');
 assert(end.inCabin&&end.walkFrame===0,'boarded passenger no longer walks in place');
 assert.equal(end.height,270);
}

// The original 96-floor procedural logic does not inherit the showcase-only
// cabin load gate or the scripted encounter's duplicated timing events.
const original=createKeyholderSession({seed:314159});
const keys=original.snapshot().encounter.sequence;
original.look('keys');
for(const key of keys){assert(original.chooseKey(key));assert(original.insertKey());assert(original.turnKey(1.5));}
assert(original.snapshot().armed,'legacy route remains independently playable');

const dryRunAudio=[];
for(const kind of KEYHOLDER_FOLEY_KINDS){
 const preset=keyholderFoleyPreset(kind);
 assert(preset&&preset.seconds>0&&preset.seconds<=1);
 for(const rate of [22050,48000]){
  const samples=keyholderFoleySamples(kind,rate,1);
  assert(samples.length>100);
  let energy=0,peak=0;
  for(const point of samples){assert(Number.isFinite(point));energy+=point*point;peak=Math.max(peak,Math.abs(point));}
  assert(peak<=1&&energy>1e-7,'audible finite material transient '+kind);
 }
 const one=keyholderFoleySamples(kind,24000,1),two=keyholderFoleySamples(kind,24000,2);
 assert(one.some((v,i)=>v!==two[i]),'material timbre variations '+kind);
 dryRunAudio.push(kind);
}
const audioCalls=[];
const fakeContext={
 sampleRate:24000,currentTime:1,destination:{},
 createBuffer(n,size){const arr=new Float32Array(size);return {getChannelData(){return arr;}};},
 createBufferSource(){return {connect(){return {connect(){return {connect(){return {connect(){}};}};}};},start(v){audioCalls.push(['start',v]);},stop(v){audioCalls.push(['stop',v]);}};},
 createBiquadFilter(){return {type:'',frequency:{value:0},connect(){return {connect(){return {connect(){}};}};}};},
 createGain(){return {gain:{setValueAtTime(){},linearRampToValueAtTime(){},exponentialRampToValueAtTime(){}},connect(){return {connect(){}};}};},
 createStereoPanner(){return {pan:{value:0},connect(){return {connect(){return {connect(){}};}};}};}
};
const shot=playKeyholderFoley(fakeContext,'step',{volume:.5,muffle:true});
assert(shot&&typeof shot.stop==='function','active sound must be stoppable on pause/mute');
shot.stop();
assert(audioCalls.some(call=>call[0]==='start'));
assert.equal(playKeyholderFoley(fakeContext,'nonexistent'),false);
const play=readFileSync(new URL('../src/art/keyholder-play.mjs',import.meta.url),'utf8');
const page=readFileSync(new URL('../keyholder.html',import.meta.url),'utf8');
for(const feature of ['keyholderBoardedPose','playKeyholderFoley','stopShots()', 'load-contact',
 'pointerdown','lookDrag','LOAD CONTACT'])assert(play.includes(feature),feature+' missing from adapter');
assert(page.includes('id="occupants"'));
console.log('Keyholder 2.0 sensory regression: single panic/sprint, load-contact detent, smooth passengers, varied mechanical Foley, original procedural route passed.');
