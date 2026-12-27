import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
const read=path=>readFileSync(new URL('../'+path,import.meta.url),'utf8');
const html=read('keyholder.html');
const player=read('src/art/keyholder-play.mjs');
const title=read('src/art/title-screen.mjs');
const model=read('src/core/keyholder-route.mjs');
const catalogue=read('src/core/mutation-catalog.mjs');
const vite=read('vite.config.mjs');
for(const id of ['hall','rack','sequence','shift-card','lock','insert','close-door','splash','threat','rescues','pressure']){
 assert(html.includes('id="'+id+'"'),'missing gameplay control '+id);
}
for(const part of ['loadCharacterAtlases','loadMutationArt','composeCharacter','look-hall','look-keys','pointerdown','pointermove','patient-plea-0.mp3','requestAnimationFrame','visibilitychange','localStorage','createKeyholderSession']){
 assert(player.includes(part),'missing implementation '+part);
}
assert(title.includes('Campaign 3 · Keyholder'),'must appear in title menu');
assert(title.includes('/keyholder.html?showcase=1'),'Campaign 3 menu must launch Keyholder 2.0 showcase');
assert(vite.includes('keyholder.html'),'Vite must bundle campaign route');
assert(model.includes('KEYHOLDER_STOPS_PER_LEVEL=12'));
assert(model.includes('keyholderPressure'),'subsequent landings must react to rescue shortfall');
assert(model.includes('keyholderCivilianProgress'),'panicked motion must be continuous');
assert(player.includes("if(paused)return"),'pause must block manual key/camera input');
assert(player.includes('carry:{rescued:s.rescuedTotal'),'separate resume payload must exist');
assert(player.includes('rescueDebt:s.rescueDebt'),'rescue pressure persists on Continue');
for(const rejected of ['harlequin-smile','greasepaint-tears','slasher-mask','chest-eye','porcelain-doll-face','mannequin-joints','button-eyes']){
 assert(catalogue.includes('CATALOG_DIRECTOR_REJECTED'),'director rejection gate must exist');
 assert(catalogue.includes(rejected),'rejected variant preserved for studio review');
}
// The original blank-key-rack screenshot came from dom.shiftId, which was
// never defined: our DOM map registers the HTML id 'shift-id'. Prevent all
// similar camelCase-versus-kebab-case errors before browser playtests.
const registeredIds=player.match(/Object\.fromEntries\(\[([^\]]+)\]\.map\(id=>\[id,\$\(id\)\]\)\)/)?.[1];
assert(registeredIds,'expected DOM binding registry');
const known=new Set([...registeredIds.matchAll(/'([^']+)'/g)].map(m=>m[1]));
for(const [,name] of player.matchAll(/\bdom\.([A-Za-z_$][\w$]*)/g)){
 assert(known.has(name),'undefined browser control dom.'+name);
}
assert(player.includes("dom['shift-id'].textContent="),'shift panel must render before rack');
assert(player.includes('dom.rack.append(b)'),'physical key options must be inserted into DOM');
assert(player.includes('dom.sequence.append(item)'),'ordered key reference must be visible');

console.log('Keyholder browser contract: routing, controls, actual sprite compositor, audio, pause, save and director mutation gate present.');
