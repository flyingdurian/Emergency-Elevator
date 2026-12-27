import {director27Face, DIRECTOR27_CAPACITY} from './director27-layout.mjs';

// Dev-only portrait composition. The registered 16:9 cabin is contained at the
// top of a tall stage and is never stretched or cropped. Mirror and panel are
// separate uniformly scaled widgets the director can move in the preset.
// Candidate 02 does not read this module.

const PANEL_W = 265, PANEL_H = 1035, PHOTO_TOP = -108, BUTTON_DROP = 140;
const DOOR = [24, 439 + BUTTON_DROP, 222, 143];
const DOWN = [24, 592 + BUTTON_DROP, 222, 143];
const extended = ([x, y, w, h]) => [x, y - PHOTO_TOP, w, h];

export const PORTRAIT_PANEL_BUTTONS = Object.freeze({
  'door-toggle': Object.freeze(extended(DOOR)),
  depart: Object.freeze(extended(DOWN))
});

function rectsOverlap(a, b){
  return a.x < b.x + b.w && a.x + a.w > b.x && a.y < b.y + b.h && a.y + a.h > b.y;
}
function insideStage(r, view){
  return r.x >= -1e-6 && r.y >= -1e-6 && r.x + r.w <= view.width + 1e-6 && r.y + r.h <= view.height + 1e-6;
}
function containsPoint(r, x, y){
  return x >= r.x && x < r.x + r.w && y >= r.y && y < r.y + r.h;
}

export function resolvePortrait(preset, css){
  if(!preset || preset.schema !== 'ee.dev.portrait-plate.v1') throw new Error('Unknown portrait plate schema');
  if(preset.productionDefault !== false) throw new Error('Portrait plate cannot become the production default in this module');
  if(preset.status !== 'dev-only-not-production') throw new Error('Portrait plate must stay dev-only');
  if(preset.fit !== 'contain-top') throw new Error('Portrait plate fit must be contain-top');
  const view = css ?? preset.referenceCss;
  if(!(view?.width > 0) || !(view?.height > 0)) throw new Error('Portrait viewport is invalid');
  const src = preset.sourcePlate;
  if(src?.width !== 1672 || src?.height !== 941) throw new Error('Portrait mapping must use the registered 1672×941 plate');
  const mirror = preset.landscapeMirror;
  if(mirror?.x !== 1215 || mirror?.y !== 49 || mirror?.w !== 213 || mirror?.h !== 198) throw new Error('Landscape mirror registration is locked');
  const plateW = view.width, plateH = plateW / (src.width / src.height);
  if(plateH > view.height + 1e-6) throw new Error('Contain-top plate does not fit this viewport');
  const scale = plateW / src.width;
  const plate = {x:0, y:0, w:plateW, h:plateH, scaleX:scale, scaleY:scale, source:{width:src.width, height:src.height}};
  const widgets = {};
  for(const id of ['mirror', 'panel']){
    const spec = preset.widgets?.[id];
    const nativeW = spec?.source?.width, nativeH = spec?.source?.height;
    if(!(spec?.scale > 0) || !(nativeW > 0) || !(nativeH > 0)) throw new Error('Invalid portrait widget ' + id);
    if(id === 'panel' && (nativeW !== PANEL_W || nativeH !== PANEL_H)) throw new Error('Panel widget must use the extended photographic plate');
    if(id === 'mirror' && (nativeW !== 213 || nativeH !== 198)) throw new Error('Mirror widget must use the photographic housing aspect');
    const h = spec.scale * view.height, w = h * (nativeW / nativeH);
    widgets[id] = {id, x:spec.anchorX * view.width, y:spec.anchorY * view.height, w, h, source:{width:nativeW, height:nativeH}};
  }
  return {id:preset.id, fit:'contain-top', productionDefault:false, view:{width:view.width, height:view.height}, plate, widgets, minFingerCss:preset.minFingerCss};
}

export function portraitButtons(layout){
  const panel = layout.widgets.panel, out = {};
  for(const [name, box] of Object.entries(PORTRAIT_PANEL_BUTTONS)){
    const [x, y, w, h] = box;
    out[name] = {
      x:panel.x + x / panel.source.width * panel.w,
      y:panel.y + y / panel.source.height * panel.h,
      w:w / panel.source.width * panel.w,
      h:h / panel.source.height * panel.h
    };
  }
  return out;
}

export function portraitFaceTargets(layout){
  const {plate} = layout, faces = [];
  for(let slot = 0; slot < DIRECTOR27_CAPACITY; slot++){
    const f = director27Face(slot, plate.source.width, plate.source.height);
    const x = plate.x + f.x * plate.scaleX, y = plate.y + f.y * plate.scaleY;
    faces.push({slot, x, y, insidePlate:containsPoint(plate, x, y), onMirror:containsPoint(layout.widgets.mirror, x, y), onPanel:containsPoint(layout.widgets.panel, x, y)});
  }
  return faces;
}

export function portraitPointer(layout, x, y){
  const panel = layout.widgets.panel, mirror = layout.widgets.mirror;
  if(containsPoint(panel, x, y)){
    const local = [(x - panel.x) / panel.w * panel.source.width, (y - panel.y) / panel.h * panel.source.height];
    let control = null;
    for(const [name, box] of Object.entries(PORTRAIT_PANEL_BUTTONS)){
      const [bx, by, bw, bh] = box;
      if(local[0] >= bx && local[0] <= bx + bw && local[1] >= by && local[1] <= by + bh) control = name;
    }
    return {surface:'panel', local, control};
  }
  if(containsPoint(mirror, x, y)) return {surface:'mirror', local:[(x - mirror.x) / mirror.w, (y - mirror.y) / mirror.h]};
  const {plate} = layout;
  if(containsPoint(plate, x, y)) return {surface:'plate', landscape:[(x - plate.x) / plate.scaleX, (y - plate.y) / plate.scaleY]};
  return null;
}

export function auditPortrait(layout){
  const issues = [];
  if(Math.abs(layout.plate.scaleX - layout.plate.scaleY) > 1e-9) issues.push('Plate scale is not uniform');
  if(!insideStage(layout.plate, layout.view)) issues.push('Plate leaves the stage');
  for(const widget of Object.values(layout.widgets)){
    if(!insideStage(widget, layout.view)) issues.push(widget.id + ' leaves the stage');
    if(rectsOverlap(widget, layout.plate)) issues.push(widget.id + ' covers the unstretched cabin plate');
    if(Math.min(widget.w, widget.h) < layout.minFingerCss) issues.push(widget.id + ' is under the finger minimum');
  }
  if(rectsOverlap(layout.widgets.mirror, layout.widgets.panel)) issues.push('Mirror and panel overlap');
  const buttons = portraitButtons(layout);
  for(const [name, rect] of Object.entries(buttons)){
    if(Math.min(rect.w, rect.h) < layout.minFingerCss) issues.push(name + ' is under the finger minimum');
  }
  const faces = portraitFaceTargets(layout);
  if(faces.length !== 27) issues.push('Director 27 face count changed');
  for(const face of faces){
    if(!face.insidePlate) issues.push('Slot ' + face.slot + ' leaves the cabin plate');
    if(face.onMirror || face.onPanel) issues.push('Slot ' + face.slot + ' is covered by a relocated control');
  }
  return {ok:issues.length === 0, issues, faces, buttons};
}
