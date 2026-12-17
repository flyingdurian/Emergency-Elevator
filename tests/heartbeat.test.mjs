import assert from 'node:assert/strict';
import {heartbeatProfile,createHeartbeat} from '../src/audio/heartbeat.mjs';
const base={phase:'descent',seed:1,stage:1,now:0,arrivalRemainingMs:7000};
assert(heartbeatProfile({...base,arrivalRemainingMs:0}).bpm>heartbeatProfile(base).bpm);
assert(heartbeatProfile({...base,arrivalRemainingMs:0}).intensity>heartbeatProfile(base).intensity);
assert.equal(heartbeatProfile({...base,phase:'sealed'}).intensity,0);
assert.equal(heartbeatProfile({...base,departurePending:true}).active,false);
const a=createHeartbeat(),b=createHeartbeat(),beats=[];
for(let now=0;now<=7000;now+=20){
 const s={...base,now,arrivalRemainingMs:7000-now};
 const x=a.update({...s,cabin:[{nature:'human'}]}),y=b.update({...s,cabin:[{nature:'mimic',clue:'eyes'}]});
 assert.deepEqual(x,y);beats.push(...x);
}
assert(beats.length>6);assert(beats.at(-1).at-beats.at(-2).at<beats[1].at-beats[0].at);
assert.deepEqual(a.update({...base,now:20000}),[]);
a.reset();assert.deepEqual(a.update(base),[]);
assert.deepEqual(a.update({...base,now:100,stage:2}),[]);
assert.deepEqual(a.update({...base,now:200,phase:'sealed'}),[]);
console.log('Heartbeat cadence, intensity, reset, stall and identity neutrality passed.');
