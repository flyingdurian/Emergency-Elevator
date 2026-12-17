import assert from 'node:assert/strict';
import {generateEncounter,validateEncounter,createSession} from '../src/core/session.mjs';
import {approachPresentation} from '../src/core/character-profile.mjs';
const counts=new Set(),styles=new Set(),reveals=new Set();let empty=0,only=0;
for(let seed=0;seed<100;seed++)for(let stage=1;stage<=100;stage++){
 const e=validateEncounter(generateEncounter(seed,stage));const people=e.runners.filter(r=>r.nature!=='hostile'),h=e.runners.find(r=>r.nature==='hostile');
 counts.add(people.length);styles.add(e.lighting);
 if(!e.runners.length)empty++;if(h&&!people.length)only++;
 if(h){reveals.add(h.reveal);assert(h.profile.tellLeadMs>=1450);assert(h.crossingMs-(h.visibleFromMs??0)>=1450);if(people.length)assert(h.crossingMs-people.at(-1).crossingMs>=1800);}
}
assert.deepEqual([...counts].sort(),[0,1,2,3]);assert.equal(styles.size,3);assert.equal(reveals.size,5);assert(empty>0&&only>0);
const g=createSession({stages:1,encounterFactory:()=>({runners:[],brownout:false})});g.advanceTo(60000);assert.equal(g.snapshot().phase,'encounter');g.input({type:'close'},60000);g.advanceTo(66350);assert.equal(g.snapshot().phase,'extracted');
const e={runners:[{id:'x',nature:'hostile',appearance:'nurse',variant:0,lane:0,speed:1.2,crossingMs:4000,visibleFromMs:1500,profile:{morph:'dark-emergence',tellLeadMs:2500}}],lighting:'low-light',brownout:false};
const shadow=createSession({stages:1,encounterFactory:()=>e});shadow.advanceTo(1999);assert.equal(shadow.snapshot().runners.length,0);shadow.advanceTo(2000);assert.equal(shadow.snapshot().runners[0].motion.cue,'dark-emergence');shadow.input({type:'close'},3000);shadow.advanceTo(9350);assert.equal(shadow.snapshot().phase,'extracted');
const r={speed:1.2,profile:{morph:'sudden-rush',tellLeadMs:2500}};const d=t=>approachPresentation(r,t,0).distance;assert(d(100)-d(0)>d(1000)-d(900));assert(d(901)-d(900)<.005);
console.log('Dread encounters: empty, threat-only, 0–3 civilians, shadow onset, fair windows and continuous rush passed.');
const {hallLight}=await import('../src/art/hall-light.mjs');
assert.equal(hallLight('steady',0).ambient,0);
assert(hallLight('low-light',0).ambient>0);
assert(hallLight('swinging-light',650).center>hallLight('swinging-light',1950).center);

const {HALL_FIXTURES}=await import('../src/art/hall-light.mjs');
assert.equal(Object.keys(HALL_FIXTURES).length,2);
assert(hallLight('swinging-light',650).angle>0&&hallLight('swinging-light',1950).angle<0);
assert(hallLight('flicker',1780).power<hallLight('flicker',100).power);
assert(hallLight('flicker',1780,true).power>hallLight('flicker',1780).power);
assert(hallLight('burnout',2500).power<.1);
assert(hallLight('burnout',2800).spark>0);
assert.equal(hallLight('burnout',2800,true).spark,0);
console.log('Registered fixture swing, periodic dips, burnout and reduced-flash parameters passed.');

const {sparkRain}=await import('../src/art/hall-light.mjs');
assert(Math.abs(hallLight('swinging-light',650).radius-.37*.65)<1e-8);
const rain=sparkRain(2500);assert(rain.length>100&&rain.length<=640);assert.deepEqual(rain,sparkRain(2500));assert.equal(sparkRain(2500,true).length,0);assert.equal(sparkRain(1000).length,0);assert(rain.every(q=>q.x>0&&q.x<1&&q.y>0&&q.y<1&&q.alpha>=0&&q.alpha<=1));
console.log('35% narrower illumination and deterministic bounded spark shower passed.');

const {hallLightField}=await import('../src/art/hall-light.mjs');
const at=(style,t,x,y,reduced=false)=>hallLightField(style,t,reduced,100,100)[Math.floor(y*100)*100+Math.floor(x*100)];
assert(at('swinging-light',650,.84,.52)>.8);assert(at('swinging-light',1950,.84,.52)<.025);
assert(at('flicker',100,.5,.52)>.8);assert(at('flicker',1780,.5,.52)<.05);
assert(at('burnout',1950,.59,.52)<.025);assert(at('burnout',2500,.59,.52)>at('burnout',2500,.16,.52));
assert(at('burnout',3100,.2,.52)<.025);assert(at('burnout',2500,.2,.52,true)>.1);
console.log('Scene-wide darkness, swing lane exclusion, real flicker-off, no residual lamp pool, and localized spark light checked.');
