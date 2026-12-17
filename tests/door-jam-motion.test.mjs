import assert from 'node:assert/strict';
import {doorJamMotion} from '../src/core/cabin-systems.mjs';
const f={active:true,kind:'half',readyAt:1000,lastPressAt:1150,presses:1,required:4};
for(let t=1000;t<=1800;t+=13){const m=doorJamMotion(f,t);assert(Math.abs(m.left)<=4&&Math.abs(m.right)<=4);assert(m.pulse>=0&&m.pulse<=1);assert.deepEqual(m,doorJamMotion(f,t));assert.deepEqual(doorJamMotion(f,t,true),{left:0,right:0,pulse:0});}
assert.deepEqual(doorJamMotion(f,999),{left:0,right:0,pulse:0});assert.deepEqual(doorJamMotion({...f,active:false},1200),{left:0,right:0,pulse:0});
assert.notDeepEqual(doorJamMotion({...f,kind:'open'},1200),doorJamMotion(f,1200));
console.log('Door-jam leaf resistance bounded, deterministic and reduced-motion safe.');
