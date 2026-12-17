import assert from 'node:assert/strict';
import {inspectionReaction} from '../src/core/crowd-reactivity.mjs';
for(const role of ['patient','nurse','janitor','businessman','schoolgirl','doctor']){
 const seen=[];for(let t=0;t<=2500;t+=50){const p=inspectionReaction('subject',role,t);assert(Number.isFinite(p.dx)&&Number.isFinite(p.dy));assert(Math.abs(p.dx)<4&&Math.abs(p.dy)<2);seen.push(p.dx);}
 assert(seen.some(x=>Math.abs(x)>.1),'no physical reaction: '+role);
 assert.deepEqual(inspectionReaction('subject',role,800),inspectionReaction('subject',role,800));
 assert.deepEqual(inspectionReaction('subject',role,800,{reducedMotion:true}),{dx:0,dy:0,lean:0,blink:0});
 assert.deepEqual(inspectionReaction('subject',role,-5),{dx:0,dy:0,lean:0,blink:0});
 assert.notDeepEqual(inspectionReaction('subject',role,1800,{visibleAnomaly:false}),inspectionReaction('subject',role,1800,{visibleAnomaly:true}));
}
console.log('Public-only crowd reaction is bounded, role-specific, deterministic and disabled by reduced-motion.');
