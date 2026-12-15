import assert from 'node:assert/strict';
import {projectCabinPoint} from '../src/art/cabin-yaw.mjs';
import {passengerSlot,passengerFrames,passengerAt} from '../src/art/cabin-passengers.mjs';
import {createSession} from '../src/core/session.mjs';
const p=projectCabinPoint(0,-1.65,0,180,1672,941);assert(Math.abs(p.x-836)<.001);assert.equal(projectCabinPoint(0,-1.65,0,0,1672,941),null);
assert.notDeepEqual(passengerSlot(0),passengerSlot(1));
const runner=(id,nature,crossingMs,appearance)=>({id,nature,appearance,variant:0,speed:1.2,lane:0,crossingMs,clue:nature==='mimic'?'neck':null});
const make=()=>createSession({stages:1,confirmPurge:true,encounterFactory:()=>({runners:[runner('h','human',1000,'doctor'),runner('m','mimic',2000,'nurse')],brownout:true})});
function rear(g){g.advanceTo(2500);g.input({type:'close'},2500);g.advanceTo(2850);g.input({type:'turn'},2900);g.advanceTo(3450);assert.equal(g.snapshot().cameraAngle,180);g.advanceTo(4650);assert.equal(g.snapshot().cabin.find(o=>o.id==='m').clue,'neck');}
const g=make();rear(g);assert(g.input({type:'select',id:'m'},4650));assert(g.input({type:'confirm-purge'},4651));g.advanceTo(8850);assert.equal(g.snapshot().phase,'extracted');assert.equal(g.snapshot().result.delivered,1);assert.equal(g.snapshot().stats.purgedMimics,1);
const unconfirmed=make();rear(unconfirmed);unconfirmed.input({type:'select',id:'m'},4650);unconfirmed.advanceTo(8850);assert.equal(unconfirmed.snapshot().reason,'contaminated-extraction');
const frames=passengerFrames({cameraAngle:180,cabin:[{id:'h',slot:0,appearance:'doctor'}]}, {doctor:{role:'doctor',bodyHeightFraction:.885,cellWidth:112,cellHeight:280,footAnchor:.955}},1672,941);assert.equal(frames.length,1);assert.equal(passengerAt(frames,frames[0].x+frames[0].w/2,frames[0].y+frames[0].h/2),'h');
console.log('Camera projection, persistent cabin slots, passenger hit detection and explicit purge confirmation passed.');
import {readFileSync} from 'node:fs';
import {createHash} from 'node:crypto';
const root=new URL('../public/art/interior/',import.meta.url),manifest=JSON.parse(readFileSync(new URL('manifest.json',root)));
for(const v of Object.values(manifest.views)){const b=readFileSync(new URL(v.file,root));assert.equal(b.length,v.bytes);assert.equal(createHash('sha256').update(b).digest('hex'),v.sha256);}
import {despillRgba} from '../src/art/character-atlas.mjs';
const pixels=new Uint8ClampedArray([35,156,32,195,82,120,110,255,200,190,180,255]);
despillRgba(pixels);assert.equal(pixels[3],0);assert.deepEqual([...pixels.slice(4,8)],[82,120,110,255]);assert.deepEqual([...pixels.slice(8)],[200,190,180,255]);
