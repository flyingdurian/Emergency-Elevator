import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import vm from 'node:vm';

// Execute the real render function from the browser adapter against a small,
// deterministic DOM model. This catches runtime failures that string-only
// contract tests missed (e.g. dom.shiftId versus dom['shift-id']).
const source=readFileSync(new URL('../src/art/keyholder-play.mjs',import.meta.url),'utf8');
const start=source.indexOf('function drawShift(){');
const end=source.indexOf('function logMessage(',start);
assert(start>=0&&end>start,'drawShift() must exist in the playable module');
const fragment=source.slice(start,end);
const element=()=>({children:[],replaceChildren(){this.children=[];},append(node){this.children.push(node);}});
const dom={
 'shift-id':{textContent:''},sequence:element(),rack:element()
};
const keys=[
 {id:'K3',cuts:[3,2,0,1],metal:'steel'},
 {id:'K1',cuts:[0,1,3,2],metal:'steel'},
 {id:'K5',cuts:[0,3,1,2],metal:'steel'},
 {id:'K2',cuts:[2,0,1,3],metal:'brass'},
 {id:'K6',cuts:[2,1,3,0],metal:'brass'}
];
const snapshot={level:1,stop:1,progress:0,phase:'boarding',
 insertedKey:null,encounter:{sequence:['K1','K3'],keys}};
const env={dom,snapshot,selected:null,paused:false,
 document:{createElement:tag=>({tagName:tag,className:'',innerHTML:'',title:'',disabled:false,dataset:{},
  style:{setProperty(){}},listeners:{},setAttribute(){},
  addEventListener(name,fn){this.listeners[name]=fn;}})},
 keyShape:(profile,name='')=>'<svg>'+profile.cuts.join('-')+name+'</svg>',
 keyholderKeyFan:(index,count)=>({degrees:(index-(count-1)/2)*14,x:index*21,y:0,z:index}),
 engine:{chooseKey:()=>true},sound:{tone:()=>{}},updateUi:()=>{}};
vm.runInNewContext(fragment+'; drawShift();',env);
assert.equal(dom['shift-id'].textContent,'SHIFT 01 / 01');
assert.equal(dom.sequence.children.length,2,'the shift card must show both ordered cuts');
assert.equal(dom.rack.children.length,5,'all five physical rack keys must appear');
for(const item of dom.sequence.children)assert(item.innerHTML.includes('<svg>'));
for(const button of dom.rack.children)assert(button.innerHTML.includes('<svg>'));
assert(dom.rack.children.every(b=>!b.disabled),'rack enabled when player faces keys');
assert(dom.rack.children.every(b=>typeof b.listeners.pointerdown==='function'),'all physical keys must accept pointer dragging');
console.log('Keyholder runtime DOM regression: shift header, two target cuts and five selectable keys rendered.');
