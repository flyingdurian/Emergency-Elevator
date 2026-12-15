import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {voiceWords,voiceDistorted} from '../src/audio/floor-voice.mjs';
const pack=JSON.parse(readFileSync(new URL('../public/audio/floor-voice.json',import.meta.url)));
assert.deepEqual(voiceWords(0),['ground']);
assert.deepEqual(voiceWords(6),['basement','6']);
assert.deepEqual(voiceWords(100),['basement','1','0','0']);
assert.throws(()=>voiceWords(-1));
for(let floor=0;floor<=100;floor++)for(const key of voiceWords(floor))assert.ok(pack.segments[key]);
let count=0;for(let seed=0;seed<1000;seed++){let b=voiceDistorted(seed,6,2);assert.equal(b,voiceDistorted(seed,6,2));count+=Number(b);}
assert.ok(count>100&&count<260);
assert.ok(readFileSync(new URL('../public/audio/floor-voice.mp3',import.meta.url)).length>10000);
console.log('Offline voice bank, floor coverage, seeded distortion and asset presence passed.');

let early=0,late=0;for(let seed=0;seed<1000;seed++){early+=Number(voiceDistorted(seed,50,1,10,0));late+=Number(voiceDistorted(seed,5,10,10,.8));}
assert(late>early*2);console.log('Progression-sensitive intercom interference checked.');
