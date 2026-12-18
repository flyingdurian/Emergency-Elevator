import assert from 'node:assert/strict';
import {occupancyPresentationOffset,turnBlend,mix} from '../src/art/crowd-framing.mjs';
import {director27Face,DIRECTOR27_CAPACITY} from '../src/art/director27-layout.mjs';
import {PANEL,PANEL_VP,modularPanelHit} from '../src/art/modular-control-panel.mjs';
assert.equal(DIRECTOR27_CAPACITY,27);
assert.equal(PANEL_VP[0],836);assert(PANEL.body[2]<135,'panel should be about 25% narrower');assert(PANEL.body[3]<445,'panel should be shorter');
for(const [key,rect] of [['door-toggle',PANEL.door],['depart',PANEL.depart]]){
 const [x,y,w,h]=rect;assert.equal(modularPanelHit(x+w/2,y+h/2),key);
}
assert.equal(turnBlend(93),0);assert.equal(turnBlend(171),1);
for(let a=93;a<=171;a++){assert(turnBlend(a)>=0&&turnBlend(a)<=1);if(a>93)assert(turnBlend(a)>=turnBlend(a-1));}
let last=-Infinity;for(let n=1;n<=27;n++){const v=occupancyPresentationOffset(n,941);assert(v<=.001&&v>=-125);assert(v>=last,'passenger count must never drive a downward snap');last=v;}
assert.equal(occupancyPresentationOffset(27,941),0);assert.equal(occupancyPresentationOffset(26,941),0);
for(let slot=0;slot<27;slot++){const target=director27Face(slot,1672,941);assert.equal(mix(target.x,target.x,turnBlend(180)),target.x);assert.equal(target.y+occupancyPresentationOffset(27,941),target.y);}
console.log('Compact registered panel, button hits, continuous yaw and unchanged full 27-seat author positions passed.');
