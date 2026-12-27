import assert from 'node:assert/strict';
import {drawProceduralCatalog,PROCEDURAL_CATALOG_IDS} from '../src/art/catalog-procedural.mjs';
import {MUTATION_CATALOG,MUTATION_BY_ID,CATALOG_READY,catalogConflicts,pickCatalogLoadout} from '../src/core/mutation-catalog.mjs';

assert.equal(PROCEDURAL_CATALOG_IDS.length,8);
assert.equal(new Set(MUTATION_CATALOG.map(m=>m.id)).size,MUTATION_CATALOG.length);
for(const id of PROCEDURAL_CATALOG_IDS){
 assert.equal(MUTATION_BY_ID[id]?.kind,'procedural',id+' must be rendered natively');
 assert.equal(CATALOG_READY.has(id),id==='cyclops-eye',id+' approval gate');
}
assert(catalogConflicts(['cyclops-eye','button-eyes']));
assert(catalogConflicts(['slasher-mask','forehead-eye']));
assert(catalogConflicts(['porcelain-doll-face','extra-eyes-brow']));
assert(catalogConflicts(['mannequin-joints','neck-snap']));
assert(!catalogConflicts(['harlequin-smile','greasepaint-tears','button-eyes']));
assert(!catalogConflicts(['porcelain-doll-face','mannequin-joints','chest-eye']));
const observed=new Set();
for(let seed=1;seed<300;seed++)for(let stage=1;stage<9;stage++){
 const tags=pickCatalogLoadout(seed,stage,1,.98,4);
 assert(!catalogConflicts(tags),'generated loadout conflict at '+seed+' stage '+stage);
 for(const tag of tags)if(PROCEDURAL_CATALOG_IDS.includes(tag))observed.add(tag);
}
assert.deepEqual([...observed],['cyclops-eye'],'only director-approved experimental variant may spawn');

const W=350,H=450,rect={x:30,y:20,w:200,h:360};
const base={top:12,h:310,neckCut:58,face:{x:80,y:27,w:40,h:52},head:{x:80,y:20,w:65},torso:{x:80,y:105,w:95},sternum:{x:80,y:105}};
const atlas={cellWidth:180,cellHeight:340,anchors:Array.from({length:8},(_,i)=>({...base,face:{...base.face,x:80+i%3}}))};
function ctx(){
 const data=new Uint8ClampedArray(W*H*4);
 for(let y=0;y<H;y++)for(let x=0;x<W;x++){const i=(y*W+x)*4;if(((x-135)/95)**2+((y-185)/160)**2<1){data[i]=168;data[i+1]=128;data[i+2]=111;data[i+3]=255;}}
 return {canvas:{width:W,height:H},getTransform:()=>({a:1,b:0,c:0,d:1,e:0,f:0}),
  getImageData(x,y,w,h){const arr=new Uint8ClampedArray(w*h*4);for(let j=0;j<h;j++)for(let i=0;i<w;i++)arr.set(data.subarray(((y+j)*W+x+i)*4,((y+j)*W+x+i)*4+4),(j*w+i)*4);return {width:w,height:h,data:arr};},
  putImageData(im,x,y){for(let j=0;j<im.height;j++)for(let i=0;i<im.width;i++)data.set(im.data.subarray((j*im.width+i)*4,(j*im.width+i)*4+4),((y+j)*W+x+i)*4);},
  pixels:()=>data};
}
for(const id of PROCEDURAL_CATALOG_IDS)for(let frame=0;frame<8;frame++){
 const c=ctx(),original=c.pixels().slice();
 assert(drawProceduralCatalog(c,atlas,frame,rect,id,1,frame),id+' frame '+frame);
 let changed=0;
 for(let p=0;p<original.length;p+=4){
  assert.equal(original[p+3],c.pixels()[p+3],id+' must not alter sprite transparency');
  if(original[p]!==c.pixels()[p]||original[p+1]!==c.pixels()[p+1]||original[p+2]!==c.pixels()[p+2])changed++;
 }
 assert(changed>5,id+' must change visible character pixels on frame '+frame);
}
console.log('Eight native mutation variants, 8-frame pixel integrity, catalog conflicts, and 2,392 loadouts passed.');
