import assert from 'node:assert/strict';
import {publicMirrorAfterimage} from '../src/art/mirror-afterimage.mjs';
import {watcherPerformance} from '../src/art/passing-sighting.mjs';
import {createPassingFloorTracker} from '../src/core/passing-floor-horror.mjs';
assert.deepEqual(publicMirrorAfterimage({reveals:0,looks:2,now:1234}),{alpha:0,dx:0});
assert.deepEqual(publicMirrorAfterimage({reveals:1,looks:1,now:1234}),{alpha:0,dx:0});
assert.deepEqual(publicMirrorAfterimage({reveals:1,looks:3,now:1234,reducedMotion:true}),{alpha:0,dx:0});
for(let t=0;t<10000;t+=117){const a=publicMirrorAfterimage({reveals:1,looks:2,now:t});assert(a.alpha>0&&a.alpha<.12&&Math.abs(a.dx)<=2.6);}
const dark=watcherPerformance('near-glass',0,800,450),bright=watcherPerformance('near-glass',0,800,450,{lamp:true});
assert(bright.alpha<dark.alpha&&bright.scale<dark.scale,'auxiliary lamp forces an already-visible near-glass creature to recoil');
assert.deepEqual(watcherPerformance('motionless',0,800,450,{lamp:true}),watcherPerformance('motionless',0,800,450),'lamp must not alter other sightings');
const tracker=createPassingFloorTracker(),state={stage:2,phase:'descent',travel:{portals:[{floor:17,offsetY:0,sighting:{id:'watcher',kind:'near-glass',lane:-.3}}]}};
assert.equal(tracker.update(state)[0].kind,'near-glass');assert.equal(tracker.update(state).length,0,'no repeated watcher taps');
console.log('Mirror afterimage respects public evidence and motion preferences; near-glass window effect fires once.');
