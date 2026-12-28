import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import vm from 'node:vm';
import {createKeyholderSession,KEYHOLDER_LEVEL_COUNT,KEYHOLDER_STOPS_PER_LEVEL} from '../src/core/keyholder-route.mjs';
import {keyholderShowcaseHostileProgress} from '../src/core/keyholder-showcase.mjs';
import {keyholderDropAccept,keyholderKeyFan,keyholderTurnTorque} from '../src/art/keyholder-physical.mjs';
import {keyholeFloorNumber} from '../src/art/keyhole-plate.mjs';

// Execute the actual playable adapter, including all of its registered
// controls, rather than inspecting a button label. No network or asset load.
class FakeNode {
 constructor(id=''){
  this.id=id;this.children=[];this.listeners={};this.dataset={};
  this.style={setProperty(){}};this.classList={add(){},remove(){},toggle(){}};
 }
 append(...x){this.children.push(...x);}
 replaceChildren(){this.children=[];}
 addEventListener(name,handler){(this.listeners[name]??=[]).push(handler);}
 dispatch(name,event){for(const handler of this.listeners[name]??[])handler(event);}
 setAttribute(){} setPointerCapture(){} remove(){}
 getBoundingClientRect(){return {left:500,top:100,width:100,height:100};}
 getContext(){return {clearRect(){}};}
}
const source=readFileSync(new URL('../src/art/keyholder-play.mjs',import.meta.url),'utf8');
const stripped=source.replace(/^import .*;$/gm,'')+
 '\n;globalThis.__adapter={getSnapshot:()=>snapshot,dom,advanceTime:(ms)=>{for(let t=0;t<ms;t+=160)snapshot=engine.tick(160);updateUi(true);return snapshot;}};running=true;';
const ids=source.match(/Object\.fromEntries\(\[([^\]]+)\]\.map\(id=>\[id,\$\(id\)\]\)\)/)?.[1];
assert(ids,'registered DOM elements must be discoverable');
const nodes=Object.fromEntries([...ids.matchAll(/'([^']+)'/g)].map(m=>[m[1],new FakeNode(m[1])]));
const document={
 getElementById:id=>nodes[id]??new FakeNode(id),
 createElement:tag=>new FakeNode(tag),body:new FakeNode('body'),hidden:false,addEventListener(){}
};
const window=new FakeNode('window');
const context={
 createKeyholderSession,KEYHOLDER_LEVEL_COUNT,KEYHOLDER_STOPS_PER_LEVEL,
 keyholderShowcaseHostileProgress,keyholderDropAccept,keyholderKeyFan,keyholderTurnTorque,
 keyholeFloorNumber,loadKeyholePlate:async()=>null,normalizedKeyholeRect:()=>({}),
 loadCharacterAtlases:async()=>({}),loadMutationArt:async()=>({}),composeCharacter(){},
 keyholderAssetPlan:()=>({}),keyholderAssetURL:file=>'/art/'+file,
 document,window,URLSearchParams,location:{search:'?showcase=1',href:'/'},
 localStorage:{getItem(){return null;},setItem(){},removeItem(){}},
 performance:{now:()=>1234},requestAnimationFrame:()=>0,
 Audio:function(){},Image:function(){},console
};
vm.runInNewContext(stripped,context,{timeout:1500,filename:'keyholder-play.mjs'});
const app=context.__adapter;
const before=app.getSnapshot();
assert.equal(before.showcase,true);
assert.equal(app.dom.rack.children.length,5);
assert.equal(app.dom.sequence.children.length,2);
app.dom['look-keys'].onclick();
assert.equal(app.getSnapshot().view,'keys');
const first=before.encounter.sequence[0];
const index=before.encounter.keys.findIndex(k=>k.id===first);
const button=app.dom.rack.children[index];
const event=(x,y)=>({button:0,pointerId:1,clientX:x,clientY:y,preventDefault(){}});
button.dispatch('pointerdown',event(100,150));
window.dispatch('pointermove',event(550,150));
window.dispatch('pointerup',event(550,150));
assert.equal(app.getSnapshot().insertedKey,first,'dragging correct key onto the cylinder seats it');
app.dom.lock.dispatch('pointerdown',event(500,150));
app.dom.lock.dispatch('pointermove',event(750,150));
assert.equal(app.getSnapshot().progress,1,'deliberate clockwise drag actually rotates tumbler');
window.dispatch('keydown',{key:'q',repeat:false,preventDefault(){}});
assert.equal(app.getSnapshot().view,'hall','Q returns to the hallway without discarding first key');
window.dispatch('keydown',{key:'q',repeat:false,preventDefault(){}});
assert.equal(app.getSnapshot().view,'keys','Q turns back to mechanism');
assert.equal(app.getSnapshot().progress,1,'completed key stays completed');
const second=before.encounter.sequence[1];
const idx=before.encounter.keys.findIndex(k=>k.id===second);
app.dom.rack.children[idx].dispatch('pointerdown',event(100,150));
window.dispatch('pointermove',event(550,150));
window.dispatch('pointerup',event(550,150));
assert.equal(app.getSnapshot().insertedKey,second);
app.dom.lock.dispatch('pointerdown',event(500,150));
app.dom.lock.dispatch('pointermove',event(750,150));
assert.equal(app.getSnapshot().progress,1,'final tumbler must physically resist before survivors arrive');
assert.equal(app.getSnapshot().turnAmount,.82);
assert.equal(app.getSnapshot().armed,false);
window.dispatch('keydown',{key:'q',repeat:false,preventDefault(){}});
assert.equal(app.getSnapshot().view,'hall');
app.dom['close-door'].onclick();
assert.equal(app.getSnapshot().phase,'boarding','interlock cannot be bypassed by early sealing');
// Drag the view on desktop to turn back; this must not accidentally operate a key.
app.dom.viewport.dispatch('pointerdown',{...event(100,150),pointerType:'mouse',
 target:{closest:()=>null}});
window.dispatch('pointerup',event(210,150));
assert.equal(app.getSnapshot().view,'keys','dragging the empty cabin turns the camera');
app.advanceTime(10720);
assert.equal(app.getSnapshot().boardedCount,3,'the actual sensor only engages when everyone has boarded');
app.dom.lock.dispatch('pointerdown',event(500,150));
app.dom.lock.dispatch('pointermove',event(580,150));
assert.equal(app.getSnapshot().progress,2);
assert.equal(app.getSnapshot().armed,true);
window.dispatch('keydown',{key:'q',repeat:false,preventDefault(){}});
assert.equal(app.getSnapshot().view,'hall');
app.dom['close-door'].onclick();
assert.equal(app.getSnapshot().phase,'closing','only armed player can seal');
console.log('Keyholder 2.0 adapter: start UI, Q head turn, drag-seat both keys, rotary detent, mouse-turn, load-contact release and manual seal passed.');
