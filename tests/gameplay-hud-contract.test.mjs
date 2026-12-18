import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {PANEL,modularPanelHit,PANEL_HOUSING} from '../src/art/modular-control-panel.mjs';
import {scheduledFlicker} from '../src/core/urgent-inspection.mjs';
const frontend=readFileSync(new URL('../src/art/front-lab.mjs',import.meta.url),'utf8');
const page=readFileSync(new URL('../index.html',import.meta.url),'utf8');
const game=readFileSync(new URL('../src/core/session.mjs',import.meta.url),'utf8');
assert.equal(PANEL_HOUSING.bottom,927);
for(const [key,rect] of [['door-toggle',PANEL.door],['depart',PANEL.depart]]){const [x,y,w,h]=rect;assert.equal(modularPanelHit(x+w/2,y+h/2),key);}
assert(PANEL.door[1]>470&&PANEL.depart[1]>550,'approved buttons have moved into lower portion of plate');
assert(frontend.includes("armedPassenger===id&&now-armedAt<=4500"),'second tap confirms same candidate');
assert(frontend.includes("stage.id='game-stage'"),'buttons mounted into gameplay viewport');
assert(frontend.includes("Math.abs(dx)>52"),'horizontal gesture turns');
assert(frontend.includes("inspectionRemainingMs/1000").valueOf());
assert(page.includes('@media (orientation:portrait)'), 'portrait viewport HUD must stack');
assert(page.includes('help-modal')&&frontend.includes('clipboard-help'),'in-game field guide present');
assert(game.includes("(!scheduled||stage===stages)"),'early scheduled flicker is not an automatic loss');
for(const seed of [1,8,42,165,2119])assert(scheduledFlicker(seed,10,10),'final stage guarantees inspection light');
console.log('Gameplay HUD, two-tap confirmation, button map, portrait layout and final-stage second chance contract passed.');
