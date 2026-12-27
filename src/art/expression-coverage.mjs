import {CIVILIAN_ROLES} from '../core/civilian-roster.mjs';
import {BUSINESSMAN_BLINK} from './authored-blink-review.mjs';
import {BUSINESSMAN_ART} from './businessman-blink-art.mjs';
import {REACTION_EDITS} from './businessman-reaction-art.mjs';

// Coverage ledger for native facial art. A role is authored only when its
// pixels were edited inside declared windows with alpha left untouched.
// Interpolation, overlays and generated stand-ins do not count.

export const EXPRESSION_STATES = Object.freeze(['master', 'half', 'closed', 'concern', 'distress']);

export function assertAuthoredMethod(method){
  if(typeof method !== 'string' || !/authored native/i.test(method)) throw new Error('Interpolation or generated faces are not authored coverage');
  const claim = method.replace(/no\s+overlay\s+or\s+interpolation/ig, '');
  if(/interpolat|overlay|procedural|generated|morph|blend/i.test(claim)) throw new Error('Interpolation or generated faces are not authored coverage');
}

export function validateNativeWindowEdit(original, edited, width, height, windows){
  if(!windows?.length || original.length !== width * height * 4 || edited.length !== original.length) throw new Error('Native frame size mismatch');
  const changes = windows.map(() => 0);
  for(let y = 0; y < height; y++) for(let x = 0; x < width; x++){
    const k = (y * width + x) * 4;
    if(original[k + 3] !== edited[k + 3]) throw new Error('Alpha changed');
    const rgb = original[k] !== edited[k] || original[k + 1] !== edited[k + 1] || original[k + 2] !== edited[k + 2];
    if(!rgb) continue;
    if(original[k + 3] === 0) throw new Error('RGB edit on a transparent pixel');
    const hit = windows.findIndex(r => x >= r.x && x < r.x + r.w && y >= r.y && y < r.y + r.h);
    if(hit < 0) throw new Error('Edit outside authored windows');
    changes[hit]++;
  }
  if(changes.some(n => n === 0)) throw new Error('Each authored window must change');
  return changes;
}

export function assertDistinctFrames(a, b){
  if(a.length !== b.length || a.every((v, i) => v === b[i])) throw new Error('Authored expression frames must be distinct');
}

export function expressionCoverage(){
  assertAuthoredMethod(BUSINESSMAN_ART.method);
  const pilot = {
    role:'businessman',
    campaignAssigned:false,
    frame:BUSINESSMAN_BLINK.frame,
    width:BUSINESSMAN_BLINK.width,
    height:BUSINESSMAN_BLINK.height,
    windows:BUSINESSMAN_BLINK.windows,
    blinkMethod:BUSINESSMAN_ART.method,
    blinkSourceRun:BUSINESSMAN_ART.sourceRun,
    blinkSourceArtifact:BUSINESSMAN_ART.sourceArtifact,
    concernEdits:REACTION_EDITS.length,
    states:{master:'photographic-cell', half:'native-rgb', closed:'native-rgb', concern:'native-rgb', distress:'missing'}
  };
  return {
    campaignAssigned:false,
    requiredStates:EXPRESSION_STATES,
    pilot,
    identities:CIVILIAN_ROLES.map(role => ({
      role,
      complete:false,
      missing:role === 'businessman' ? ['distress'] : [...EXPRESSION_STATES]
    }))
  };
}
