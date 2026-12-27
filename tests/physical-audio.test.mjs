import assert from 'node:assert/strict';
import {FOLEY,SAMPLE_RATE,makeFoley,waveBytes} from '../src/audio/foley-bank.mjs';
import {createPhysicalCues,stepMaterial,corridorAcoustics} from '../src/audio/physical-cues.mjs';
for(const name of Object.keys(FOLEY)){
 const a=makeFoley(name,0),b=makeFoley(name,1);assert.equal(a.length,Math.round(FOLEY[name].duration*SAMPLE_RATE));assert.deepEqual(a,makeFoley(name,0));assert.notDeepEqual(a,b);assert(a.every(Number.isFinite));
 assert(Math.max(...a.map(Math.abs))<=.91);assert(Math.max(...a.map(Math.abs))>.3);assert.equal(a[0],0);
 const w=waveBytes(a),v=new DataView(w.buffer);assert.equal(String.fromCharCode(...w.slice(0,4)),'RIFF');assert.equal(v.getUint32(4,true),w.length-8);assert.equal(v.getUint32(24,true),SAMPLE_RATE);assert.equal(v.getUint32(40,true),a.length*2);
}
const actor={id:'a',appearance:'doctor',distance:3,lane:.65,motion:{frame:0}},state={seed:1,stage:1,floor:1,extendedWorld:true,phase:'encounter',doorProgress:1,cameraAngle:0,exterior:{hallId:'patient-ward'},now:0,runners:[actor]};
const tracker=createPhysicalCues();assert.deepEqual(tracker.update(state),[]);
const step={...state,now:200,runners:[{...actor,distance:2.7,motion:{frame:4}}]};
const first=tracker.update(step);assert.equal(first.length,1);assert.equal(first[0].kind,'step');assert(first[0].pan>0);assert.deepEqual(tracker.update(step),[]);
assert.deepEqual(tracker.update({...step,now:400,runners:[{...actor,distance:2.7,motion:{frame:0}}]}),[]); // animation in place
assert.deepEqual(tracker.update({...step,now:1400}),[]); // no burst after paused tab
assert.equal(stepMaterial({...actor,nature:'mimic',clue:'eyes'}),stepMaterial({...actor,nature:'human'}));
assert.equal(stepMaterial({...actor,appearance:'entity-apparition',motion:{entityStyle:'glide'}}),null);
const open=corridorAcoustics(state,actor),closed=corridorAcoustics({...state,doorProgress:0},actor),rear=corridorAcoustics({...state,cameraAngle:180},actor);
assert(open.gain>closed.gain&&open.cutoff>closed.cutoff);assert(rear.pan<0&&rear.gain<open.gain&&rear.cutoff<open.cutoff);
const hatch=createPhysicalCues(),air={...actor,appearance:'entity-crawler',motion:{entry:'environment-hatch',ingressAgeMs:800,frame:0,entityStyle:'crawl'}};
hatch.update({...state,runners:[air],exterior:{entrance:{kind:'hatch',progress:.3}}});
const landing=hatch.update({...state,now:120,runners:[{...air,distance:2.9,motion:{...air.motion,ingressAgeMs:920,frame:4}}]});
assert.equal(landing.length,1);assert.equal(landing[0].kind,'breakout');
console.log('Original PCM Foley WAV format, deterministic variants, grounded motion, no hidden truth cue, occlusion, camera-relative sound and landing passed.');

import {mechanicalMix} from '../src/audio/mechanical-mix.mjs';
const stopped=mechanicalMix({phase:'sealed',doorProgress:0,cabinPower:1}),opened=mechanicalMix({phase:'encounter',doorProgress:1,cabinPower:1}),dark=mechanicalMix({phase:'sealed',doorProgress:0,cabinPower:0});
assert.equal(stopped.motor,0);assert.equal(stopped.shaft,0);assert.equal(dark.ballast,0);assert(dark.ventilation<stopped.ventilation);assert(opened.hallway>stopped.hallway);
const mid=mechanicalMix({phase:'descent',travel:{progress:.5,portals:[{offsetY:0}]}}),end=mechanicalMix({phase:'descent',travel:{progress:1,portals:[{offsetY:0}]}}),pending=mechanicalMix({phase:'descent',departurePending:true,travel:{progress:.5,portals:[]}});
assert(mid.motor>end.motor&&mid.motorHz>end.motorHz&&mid.shaft>end.shaft);assert.equal(pending.shaft,0);assert.equal(pending.motor,0);
console.log('Mechanical airflow, ballast power loss, shaft pass-by and acceleration/braking envelopes checked.');

import {validateVoiceManifest} from '../src/audio/character-voices.mjs';
import {readFileSync} from 'node:fs';
import {createHash} from 'node:crypto';
const vm=validateVoiceManifest(JSON.parse(readFileSync(new URL('../public/audio/character-voices.json',import.meta.url))));
for(const c of [...Object.values(vm.roles).flat(),...Object.values(vm.player)]){const b=readFileSync(new URL('../public/audio/'+c.file,import.meta.url));assert.equal(b.length,c.bytes);assert.equal(createHash('sha256').update(b).digest('hex'),c.sha256);}
assert.throws(()=>validateVoiceManifest({version:1,roles:{patient:[]},player:{}}));assert.throws(()=>validateVoiceManifest({version:1,roles:{},player:{9:{}}}));
const clip={file:'civilian-doctor-plea-0.wav',line:'Please!',source:'test-only',license:'test-only',bytes:42,sha256:'a'.repeat(64)};
assert.equal(validateVoiceManifest({version:1,roles:{doctor:[clip]},player:{}}).roles.doctor[0],clip);
assert.throws(()=>validateVoiceManifest({version:1,roles:{doctor:[{...clip,file:'../x.wav'}]},player:{}}));
const slow=createPhysicalCues();slow.update(state);
for(let i=1;i<=12;i++){const got=slow.update({...state,now:i*16,runners:[{...actor,distance:3-i*.003,motion:{frame:i===12?4:0}}]});if(i<12)assert.equal(got.length,0);else assert.equal(got[0].kind,'step');}
console.log('Role-specific approved voice metadata, no Patient replacement and accumulated sub-frame step travel checked.');

import {hallSurface} from '../src/audio/physical-cues.mjs';
import {AUDITIONS,stereoAudition,stereoWave} from '../src/audio/foley-audition.mjs';
assert(hallSurface('construction-interior').reflection>hallSurface('library').reflection);
for(const name of Object.keys(AUDITIONS)){const a=stereoAudition(name);assert(a.every(Number.isFinite));assert(a.reduce((p,x)=>Math.max(p,Math.abs(x)),0)<=.851);assert(a.some(x=>x!==0));const b=stereoWave(a),v=new DataView(b.buffer);assert.equal(v.getUint16(22,true),2);assert.equal(v.getUint16(32,true),4);}
const paired=createPhysicalCues();const left={...actor,id:'left',lane:-.8},right={...actor,id:'right',lane:.8};paired.update({...state,runners:[left,right]});const both=paired.update({...state,now:200,runners:[left,right].map(r=>({...r,distance:2.7,motion:{frame:4}}))});assert.equal(both.length,2);assert(both.some(c=>c.pan<0)&&both.some(c=>c.pan>0));
console.log('Material-specific surface acoustics, simultaneous actors and bounded stereo audition WAVs checked.');

import {createAudioLifecycle} from '../src/audio/audio-lifecycle.mjs';
const lc=createAudioLifecycle(),baseSound={seed:9,stage:1,phase:'sealed',now:0,departurePending:false};
assert.deepEqual(lc.update(baseSound),[]);
assert.deepEqual(lc.update({...baseSound,phase:'descent',departurePending:true,now:100},[{type:'phase',phase:'descent',at:100}]),[]);
const departing={...baseSound,phase:'descent',now:200};
assert.deepEqual(lc.update(departing,[{type:'departure',at:200},{type:'phase',phase:'descent',at:200}]),['motor-start']);
assert.deepEqual(lc.update(departing,[{type:'departure',at:200}]),[]);
const arrived={...baseSound,stage:2,phase:'opening',now:300};assert.deepEqual(lc.update(arrived,[{type:'arrival',at:300}]),['motor-stop']);
assert.deepEqual(lc.update(arrived,[{type:'arrival',at:300}]),[]);
assert.deepEqual(lc.update({...arrived,now:20000}),[]); // no stale ambience bursts
lc.reset();assert.deepEqual(lc.update(baseSound),[]);
let drips=0;for(let now=100;now<=25000;now+=100)drips+=lc.update({...baseSound,now}).filter(n=>n==='drip').length;assert(drips>=2&&drips<=5);
console.log('Audio lifecycle: one start/stop, delayed sparse ambience, reset and tab-stall handling passed.');

import {validateFoleyManifest,normalizeRecording} from '../src/audio/recorded-foley.mjs';
import {createFoleyBank} from '../src/audio/foley-bank.mjs';
const rm=validateFoleyManifest(JSON.parse(readFileSync(new URL('../public/audio/recorded-foley.json',import.meta.url))));
for(const c of Object.values(rm.samples)){const b=readFileSync(new URL('../public/audio/'+c.file,import.meta.url));assert.equal(b.length,c.bytes);assert.equal(createHash('sha256').update(b).digest('hex'),c.sha256);}
const rec={file:'foley-boot-0.wav',source:'test fixture only',license:'test fixture only',credit:'test fixture only',bytes:100,sha256:'a'.repeat(64)};
assert.equal(validateFoleyManifest({version:1,samples:{'boot:0':rec}}).samples['boot:0'],rec);
assert.throws(()=>validateFoleyManifest({version:1,samples:{'boot:9':rec}}));assert.throws(()=>validateFoleyManifest({version:1,samples:{'boot:0':{...rec,file:'../boot.wav'}}}));assert.throws(()=>validateFoleyManifest({version:1,samples:{'boot:0':{...rec,license:''}}}));
const raw=Float32Array.from({length:1000},(_,i)=>.12+.55*Math.sin(i*.1)),normal=normalizeRecording([raw,raw],.83);assert(normal.every(Number.isFinite));assert(Math.max(...normal.map(Math.abs))<=.831);assert.equal(normal[0],0);assert.equal(normal.at(-1),0);assert.throws(()=>normalizeRecording([new Float32Array(100)],.83));
const testCtx={createBuffer(_ch,len,rate){const pcm=new Float32Array(len);return {length:len,sampleRate:rate,getChannelData:()=>pcm};}},bank=createFoleyBank(testCtx),original=bank.get('boot',0),replacement=testCtx.createBuffer(1,1000,24000);bank.install('boot',0,replacement);assert.equal(bank.get('boot',0),replacement);assert.notEqual(bank.get('boot',1),original);assert.equal(bank.source('boot',0),'recording');assert.equal(bank.source('boot',1),'synthetic');
console.log('Optional recorded Foley provenance, hashes, normalized mono and per-variant fallback checked.');

import {stepContact} from '../src/core/step-contact.mjs';
assert.equal(first[0].weight,stepContact('1:1:1',step.runners[0],1).weight);
assert.deepEqual(stepContact('x',{...actor,nature:'mimic',bloodEffects:true},3),stepContact('x',{...actor,nature:'human'},3));

const boardSound=createPhysicalCues(),bs={...state,enhancedBoarding:true,runners:[],boardingActors:[{...actor,distance:0,enhancedBoarding:true,boardingProgress:0,motion:{frame:0}}]};assert.deepEqual(boardSound.update(bs),[]);const entered=boardSound.update({...bs,now:420,phase:'sealed',doorProgress:0,boardingActors:[{...bs.boardingActors[0],boardingProgress:.35,motion:{frame:4}}]});assert.equal(entered.length,1);assert(entered[0].boarding);assert(entered[0].gain>.8);assert.equal(entered[0].frame,4);assert.deepEqual(boardSound.update({...bs,now:420,boardingActors:[]}),[]);

const tones=new Set(['school','patient-ward','library','maintenance','basement','surgical-ward'].map(hallId=>mechanicalMix({contextualAudio:true,doorProgress:1,exterior:{hallId}}).hallHumHz));assert.equal(tones.size,6);const powerCutMix=mechanicalMix({contextualAudio:true,doorProgress:1,cabinPower:0,exterior:{hallId:'maintenance'}});assert.equal(powerCutMix.ballast,0);assert(powerCutMix.hallHum>0);
