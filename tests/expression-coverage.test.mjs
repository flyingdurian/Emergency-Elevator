import assert from 'node:assert/strict';
import {CIVILIAN_ROLES} from '../src/core/civilian-roster.mjs';
import {assertAuthoredMethod, assertDistinctFrames, expressionCoverage, validateNativeWindowEdit} from '../src/art/expression-coverage.mjs';

const coverage = expressionCoverage();
assert.equal(coverage.campaignAssigned, false);
assert.equal(coverage.pilot.role, 'businessman');
assert.equal(coverage.pilot.states.distress, 'missing');
assert.equal(coverage.pilot.states.half, 'native-rgb');
assert.equal(coverage.pilot.states.concern, 'native-rgb');
assert.ok(coverage.pilot.concernEdits > 0);
assert.equal(coverage.identities.length, CIVILIAN_ROLES.length);
assert.deepEqual(coverage.identities.find(row => row.role === 'businessman').missing, ['distress']);
for(const row of coverage.identities){
  assert.equal(row.complete, false);
  if(row.role !== 'businessman') assert.deepEqual(row.missing, ['master', 'half', 'closed', 'concern', 'distress']);
}
assert.throws(() => assertAuthoredMethod('frame interpolation between open and closed'), /authored coverage/);
assert.throws(() => assertAuthoredMethod('procedural blink overlay'), /authored coverage/);
assert.doesNotThrow(() => assertAuthoredMethod(coverage.pilot.blinkMethod));

const width = 8, height = 8, windows = [{x:1, y:1, w:2, h:2}, {x:5, y:1, w:2, h:2}];
const original = new Uint8ClampedArray(width * height * 4);
for(let i = 0; i < original.length; i += 4) original.set([10, 10, 10, 255], i);
original[(4 * width + 4) * 4 + 3] = 0;
const edited = new Uint8ClampedArray(original);
edited[(1 * width + 1) * 4] = 20;
edited[(1 * width + 5) * 4] = 30;
assert.deepEqual(validateNativeWindowEdit(original, edited, width, height, windows), [1, 1]);
const outside = new Uint8ClampedArray(edited);
outside[(6 * width + 6) * 4] = 40;
assert.throws(() => validateNativeWindowEdit(original, outside, width, height, windows), /outside authored windows/);
const alpha = new Uint8ClampedArray(edited);
alpha[(1 * width + 1) * 4 + 3] = 200;
assert.throws(() => validateNativeWindowEdit(original, alpha, width, height, windows), /Alpha changed/);
const hole = new Uint8ClampedArray(original);
hole[(4 * width + 4) * 4] = 9;
assert.throws(() => validateNativeWindowEdit(original, hole, width, height, windows), /transparent pixel/);
assert.throws(() => assertDistinctFrames(edited, edited), /distinct/);
assert.doesNotThrow(() => assertDistinctFrames(original, edited));

console.log('Expression coverage counts only the businessman native pilot and rejects interpolation and alpha edits.');
