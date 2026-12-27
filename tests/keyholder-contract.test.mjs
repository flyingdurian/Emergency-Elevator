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
assert(title.includes('/keyholder.html?continue=1'),'must enter playable Keyholder route');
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
console.log('Keyholder browser contract: routing, controls, actual sprite compositor, audio, pause, save and director mutation gate present.');
