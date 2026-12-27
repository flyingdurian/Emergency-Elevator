import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {loadKeyholePlate,validateKeyholePlate,keyholeFloorNumber,normalizedKeyholeRect,KEYHOLE_PLATE_MANIFEST} from '../src/art/keyhole-plate.mjs';

const manifest={
 id:'keyholder-master-v1',w:1672,h:941,
 front:'keyholder/front-shell.png',side:'keyholder/right-wall.webp',
 doors:['keyholder/door-left.png','keyholder/door-right.png'],
 aperture:[470,239,708,613],floor_display:[619,133,414,73]
};
const plate=validateKeyholePlate(manifest);
assert.equal(plate.front,'/art/keyholder/front-shell.png');
assert.equal(plate.side,'/art/keyholder/right-wall.webp');
assert.equal(plate.left,'/art/keyholder/door-left.png');
assert.equal(plate.right,'/art/keyholder/door-right.png');
assert.deepEqual(normalizedKeyholeRect(manifest.aperture,1672,941),
 {x:470/1672,y:239/941,w:708/1672,h:613/941});
assert.equal(keyholeFloorNumber(1,1),96,'first landing displays top floor');
assert.equal(keyholeFloorNumber(1,12),85);
assert.equal(keyholeFloorNumber(2,1),84);
assert.equal(keyholeFloorNumber(8,12),1,'last landing shows floor 1');
assert.throws(()=>validateKeyholePlate({...manifest,front:'keyholder/../../oops.png'}));
assert.throws(()=>validateKeyholePlate({...manifest,floor_display:[619,240,414,73]}));
assert.throws(()=>validateKeyholePlate({...manifest,aperture:[470,239,1708,613]}));
const missing=await loadKeyholePlate(async()=>({ok:false}));
assert.equal(missing,null,'missing optional pack must NOT block existing game');
const requested=[];
const available=await loadKeyholePlate(async url=>{
 assert.equal(url,KEYHOLE_PLATE_MANIFEST);
 return {ok:true,json:async()=>manifest};
},async url=>{requested.push(url);return true});
assert.equal(available.id,manifest.id);
assert.deepEqual(requested.sort(),[plate.front,plate.side,plate.left,plate.right].sort());
const fallback=await loadKeyholePlate(async()=>({ok:true,json:async()=>manifest}),async url=>{
 if(url===plate.side)throw Error('Incomplete pack');
 return true;
});
assert.equal(fallback,null,'partial pack should gracefully retain old cabin');
const html=readFileSync(new URL('../keyholder.html',import.meta.url),'utf8');
const js=readFileSync(new URL('../src/art/keyholder-play.mjs',import.meta.url),'utf8');
for(const marker of ['cab-floor-display','--indicator-x','--indicator-w','keyhole-master']){
 assert(html.includes(marker),'missing dynamic cabin overlay: '+marker);
}
assert(js.includes('keyholeFloorNumber(s.level,s.stop'),'floor display must derive from current simulation');
assert(js.includes('loadKeyholePlate(fetch,loadImage)'),'custom art must validate before applying');
assert(!html.includes('transform:rotate(-1deg)'),'paper clipboard has not been replaced');
assert(!html.includes('id="intercom"'),'intercom must not be added');
console.log('Keyhole photo registration: four independent layers, safe missing-art fallback, dynamic 96-to-1 floor display, no clipboard/intercom passed.');
