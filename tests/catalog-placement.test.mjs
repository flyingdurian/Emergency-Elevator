import assert from 'node:assert/strict';
import {MUTATION_CATALOG} from '../src/core/mutation-catalog.mjs';
import {catalogPlacement,opaqueBounds,HEAD_CATALOG_SOCKETS,setCatalogPlacement,catalogAnatomyGroup} from '../src/art/mutation-art.mjs';
import {hostileHallVisibility,redrawHostileAfterLight,smokeHall} from '../src/art/hostile-readout.mjs';
import {catalogNeckRig} from '../src/core/mutation-catalog.mjs';

const atlas={
 cellWidth:112,cellHeight:280,
 anchors:[{
  top:12,h:248,neckCut:56,
  face:{x:56,y:26,w:28,h:26},
  eyeL:{x:50,y:35},eyeR:{x:62,y:35},
  mouth:{x:56,y:45,w:16,h:7},
  head:{x:56,y:20,w:40},
  shoulder:{x:70,y:64},
  handL:{x:30,y:141},handR:{x:84,y:141},
  footL:{x:44,y:251},footR:{x:70,y:251},
  knee:{x:56,y:196},hip:{x:56,y:136},
  torso:{x:56,y:86,w:54},sternum:{x:56,y:86}
 }]
};
const rect={x:0,y:0,w:112,h:280};
const part=id=>({width:200,height:200,content:{x:4,y:4,w:192,h:192},id});

for(const m of MUTATION_CATALOG){
 if(m.kind==='pixel'||m.kind==='procedural'||m.kind==='neck-rig'||m.id==='drool-strand'||m.id==='saliva-thread'||m.id==='ear-bleed'||m.id==='nose-bleed'||m.id==='blood-brow'||m.id==='jaw-drip'||m.id==='blood-chin')continue;
 const place=catalogPlacement(atlas,0,rect,m.id,part(m.id),1);
 assert.ok(place,m.id);
 assert.ok(place.dw>2&&place.dh>2,m.id+' size');
}

const jaw=catalogPlacement(atlas,0,rect,'split-jaw',{width:341,height:420,content:{x:2,y:2,w:337,h:416}},1);
assert.ok(jaw.dy>30&&jaw.dy<80,'split jaw sits on the mouth');
assert.ok(HEAD_CATALOG_SOCKETS.has('mouth'));

const chest=catalogPlacement(atlas,0,rect,'inverted-clavicle',{width:420,height:388,content:{x:1,y:1,w:418,h:386}},1);
assert.ok(chest.dy>30&&chest.dy<90,'inverted clavicle sits on the collar');

const data=new Uint8ClampedArray(8*8*4);
data[(3*8+2)*4+3]=255;data[(5*8+6)*4+3]=200;
assert.deepEqual(opaqueBounds(data,8,8),{x:2,y:3,w:5,h:3});

assert.equal(smokeHall('smoke',null),true);
assert.equal(redrawHostileAfterLight('blackout',null,{hostile:true,mutationTags:['split-jaw']}),false);
const dark=hostileHallVisibility({alpha:.4,detail:.3},{hostile:true},{lighting:'low-light'});
assert.equal(dark.alpha,.4);
assert.equal(catalogAnatomyGroup('mouth'),'head');
assert.equal(catalogAnatomyGroup('chest'),'torso');
setCatalogPlacement({groups:{head:{x:.04,y:-.02,scale:1.1,rot:.05}},mutations:{'split-jaw':{x:.01,scale:1.2}}});
const tuned=catalogPlacement(atlas,0,rect,'split-jaw',{width:341,height:420,content:{x:2,y:2,w:337,h:416}},1);
assert.ok(tuned.dw>jaw.dw);
assert.ok(Math.abs(tuned.rot-.05)<1e-9);
const cropped={width:300,height:260,content:{x:0,y:0,w:300,h:260}};
setCatalogPlacement({mutations:{'split-jaw':{crop:{x:.23,y:.12,w:.61,h:.59},split:true,socket:'eyes'}}});
const corrected=catalogPlacement(atlas,0,rect,'split-jaw',cropped,1);
assert(corrected.sw<300&&corrected.sh<260,'Studio crop must reach game renderer');
assert.equal(corrected.split,true,'Studio split must reach game renderer');
assert.equal(corrected.socket,'eyes','Studio socket must reach game renderer');
const normalNeck=catalogPlacement(atlas,0,rect,'collar-spines',cropped,1);
const hairHead={...atlas,anchors:[{...atlas.anchors[0],head:{...atlas.anchors[0].head,w:85},face:{...atlas.anchors[0].face,w:26}}]};
const hairNeck=catalogPlacement(hairHead,0,rect,'collar-spines',cropped,1);
assert(hairNeck.dw<=normalNeck.dw*1.2,'hair width must not enlarge actual neck anatomy');
setCatalogPlacement({});
assert.equal(catalogNeckRig(null),null);
assert.equal(catalogNeckRig(['neck-snap']),'snap');

console.log('Catalog face-box placement and lighting gates passed.');
