import assert from 'node:assert/strict';
import {depthVisibility,HALL_DEPTH,smokeScreenReveal,localDetail} from '../src/art/hall-depth.mjs';
import {moduleProgress,recolorAttachment,ROLE_PALETTES} from '../src/art/mutation-art.mjs';
for(const style of ['steady','low-light','swinging-light']){
 let last=0,lastDetail=0;
 for(let d=12;d>=0;d-=.01){const v=depthVisibility(d,style);assert(v.alpha>=last-1e-9&&v.detail>=lastDetail-1e-9);last=v.alpha;lastDetail=v.detail;}
 assert.equal(depthVisibility(12,style).stage,'hidden');
 assert(depthVisibility(3.8,style).alpha>.96);
 assert.equal(depthVisibility(0,style).stage,'lit');
 assert.equal(depthVisibility(10,style,1400).detail,1);
}
assert.equal(depthVisibility(5,'steady').stage,'silhouette');
assert.equal(depthVisibility(3.1,'steady').stage,'emerging');
assert.equal(Object.keys(HALL_DEPTH).length,3);
assert.equal(smokeScreenReveal(4000),0);
assert(smokeScreenReveal(1900)>.4&&smokeScreenReveal(1900)<.7);
assert.equal(smokeScreenReveal(0),1);
assert(localDetail(.5,1,true)>localDetail(.5,0,true));
assert.equal(moduleProgress(2,3,.39),0);
assert(moduleProgress(1,3,.39)>0);
assert.equal(moduleProgress(2,3,1),1);
assert.equal(moduleProgress(2,2,.2),.2);
const p=new Uint8ClampedArray([42,44,46,255,145,148,150,120,0,255,0,0]);
const a=recolorAttachment(p.slice(),ROLE_PALETTES.doctor),b=recolorAttachment(p.slice(),ROLE_PALETTES.nurse);
assert.notDeepEqual(a,b);assert.equal(a[3],255);assert.equal(a[7],120);assert.equal(a[11],0);
console.log('Continuous hidden/silhouette/emergence/near visibility, safety clarity, staged modules and per-role colour passed.');
