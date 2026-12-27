import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {auditPortrait, portraitPointer, resolvePortrait} from '../src/art/portrait-plate.mjs';
import {DIRECTOR27_PRESET} from '../src/art/director27-layout.mjs';

const preset = JSON.parse(readFileSync(new URL('../src/dev/presets/ee-portrait-plate.json', import.meta.url)));
const registration = JSON.parse(readFileSync(new URL('../public/art/front-registration.json', import.meta.url)));
const panelSource = readFileSync(new URL('../src/art/modular-control-panel.mjs', import.meta.url), 'utf8');

assert.equal(preset.productionDefault, false);
assert.equal(preset.fit, 'contain-top');
assert.deepEqual(registration.mirror.rect, [preset.landscapeMirror.x, preset.landscapeMirror.y, preset.landscapeMirror.w, preset.landscapeMirror.h]);
assert.equal(DIRECTOR27_PRESET.slots.length, 27);
assert.match(panelSource, /const PHOTO_TOP=-108,PHOTO_BOTTOM=927/);
assert.match(panelSource, /const BUTTON_DROP=140/);
assert.match(panelSource, /const DOOR=\[24,439\+BUTTON_DROP,222,143\],DOWN=\[24,592\+BUTTON_DROP,222,143\]/);

const layout = resolvePortrait(preset);
const audit = auditPortrait(layout);
assert.equal(audit.ok, true, audit.issues.join('; '));
assert.equal(layout.plate.scaleX, layout.plate.scaleY);
assert.ok(Math.abs(layout.plate.w / layout.plate.h - 1672 / 941) < 1e-9);
assert.equal(audit.faces.length, 27);
assert.ok(audit.faces.every(face => face.insidePlate && !face.onMirror && !face.onPanel));

const door = audit.buttons['door-toggle'];
const hit = portraitPointer(layout, door.x + door.w / 2, door.y + door.h / 2);
assert.equal(hit.surface, 'panel');
assert.equal(hit.control, 'door-toggle');
const oldDoorY = (439 + 71.5 - (-108)) / layout.widgets.panel.source.height * layout.widgets.panel.h + layout.widgets.panel.y;
const vacated = portraitPointer(layout, door.x + door.w / 2, oldDoorY);
assert.equal(vacated.surface, 'panel');
assert.equal(vacated.control, null);

const landscape = portraitPointer(layout, layout.plate.x + 400 * layout.plate.scaleX, layout.plate.y + 220 * layout.plate.scaleY);
assert.equal(landscape.surface, 'plate');
assert.ok(Math.abs(landscape.landscape[0] - 400) < 1e-6);
assert.ok(Math.abs(landscape.landscape[1] - 220) < 1e-6);
const mirror = portraitPointer(layout, layout.widgets.mirror.x + 4, layout.widgets.mirror.y + 4);
assert.equal(mirror.surface, 'mirror');

assert.throws(() => resolvePortrait({...preset, fit:'stretch'}), /contain-top/);
assert.throws(() => resolvePortrait({...preset, fit:'crop'}), /contain-top/);
assert.throws(() => resolvePortrait({...preset, productionDefault:true}), /production default/);
const crowded = structuredClone(preset);
crowded.widgets.panel.anchorX = crowded.widgets.mirror.anchorX;
crowded.widgets.panel.anchorY = crowded.widgets.mirror.anchorY;
assert.equal(auditPortrait(resolvePortrait(crowded)).ok, false);

const phone = auditPortrait(resolvePortrait(preset, {width:360, height:640}));
assert.equal(phone.ok, true, phone.issues.join('; '));
const cramped = auditPortrait(resolvePortrait(preset, {width:300, height:533}));
assert.equal(cramped.ok, false);
assert.ok(cramped.issues.some(issue => /finger minimum/.test(issue)));

console.log('Portrait plate keeps the 27-person cabin unstretched and maps mirror, panel and button hits below it.');
