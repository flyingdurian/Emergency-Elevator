import assert from 'node:assert/strict';
import {stepContact,residueTransfer} from '../src/core/step-contact.mjs';
const actor={id:'test',appearance:'doctor',motion:{gait:'walk'}},steps=Array.from({length:80},(_,i)=>stepContact('1:1:1',actor,i));
assert.deepEqual(steps,Array.from({length:80},(_,i)=>stepContact('1:1:1',actor,i)));
assert(steps.some(c=>c.weight<.3)&&steps.some(c=>c.weight>.8));
assert(steps.some(c=>c.heel>c.toe*3)&&steps.some(c=>c.toe>c.heel*3));
assert(steps.every(c=>c.soundGain>=.85&&c.soundGain<=1.11));
for(const material of ['blood','water','mud']){let load=1;for(const c of steps){const t=residueTransfer(material,load,c);assert(t.remaining<=load&&t.density>=0&&t.density<=1);load=t.remaining;}assert(load<.4);}
assert(residueTransfer('water',.1,steps[0],.8).density>residueTransfer('water',.1,steps[0]).density);
console.log('Deterministic pressure, heel/toe loading, bounded acoustic weight and reusable residue depletion passed.');
