import assert from 'node:assert/strict';
import {readFileSync,existsSync} from 'node:fs';
import {keyholderAssetPlan,keyholderAssetURL,KEYHOLDER_HALL_IDS} from '../src/art/keyholder-assets.mjs';

const root=new URL('../public/art/',import.meta.url);
const json=file=>JSON.parse(readFileSync(new URL(file,root),'utf8'));
const current=json('front-registration.json'),expansion=json('hall-expansion.json');
const plan=keyholderAssetPlan(current,expansion);
assert.equal(KEYHOLDER_HALL_IDS.length,5);
assert.equal(Object.keys(plan.floors).length,60,'12 stops × five authored hall types');
assert(plan.files.length>=5,'varied registered hallucination plates');
for(const file of [...plan.files,...plan.cabin]){
 const path=new URL(file,root);
 assert(existsSync(path),'missing registered asset: /art/'+file);
 assert.equal(keyholderAssetURL(file),'/art/'+file);
 const bytes=readFileSync(path);
 assert(bytes.length>250,'empty photographic asset: '+file);
 if(file.endsWith('.webp'))assert.deepEqual([...bytes.subarray(0,4)],[82,73,70,70],'not a RIFF webp: '+file);
}
assert(plan.cabin.includes('front-cabin.png')&&plan.cabin.includes('door-left.png')&&plan.cabin.includes('door-right.png')&&plan.cabin.includes('interior/right.webp'));
assert(Math.abs(plan.aperture.w-678/1672)<1e-7);
assert(Math.abs(plan.aperture.h-665/941)<1e-7);
// Confirm exact director-approved registration selection, including aliases.
assert.equal(plan.floors['1:maintenance'],'maintenance.webp');
assert.equal(plan.floors['1:isolation-wing'],'patient-ward.webp');
assert.equal(plan.floors['1:utility'],'maintenance.webp');
assert.equal(plan.floors['7:maintenance'],'service-hall.webp');
assert.equal(plan.floors['7:patient-ward'],'observation-ward.webp');
assert.equal(plan.floors['7:surgical-ward'],'isolation-ward.webp');
const legacy=json('manifest.json');
assert(legacy.assets.hallways.maintenance.path.startsWith('/art/halls/'),'legacy manifest contract no longer maps installed files');
assert(!plan.files.some(p=>p.includes('/')),'selected halls must be root /art/ files');
assert.throws(()=>keyholderAssetURL('../missing.webp'));
const player=readFileSync(new URL('../src/art/keyholder-play.mjs',import.meta.url),'utf8');
assert(player.includes('keyholderAssetPlan(front,expansion)'),'Keyholder must consult the active art registration');
assert(!player.includes("loadImage('/art/halls/"),'never load non-installed legacy placeholders');
const html=readFileSync(new URL('../keyholder.html',import.meta.url),'utf8');
for(const file of ['front-cabin.png','door-left.png','door-right.png','interior/right.webp'])
 assert(html.includes('/art/'+file),'shared approved photograph missing from Keyholder surface: '+file);
const roles=Object.keys(json('characters/manifest.json').atlases);
for(const role of ['doctor','nurse','patient','security','janitor','visitor','grandmother','courier','orderly','student','mechanic','retiree','entity-nurse','entity-jaw','entity-heavy','entity-shadow-bare','entity-ward','entity-mannequin'])
 assert(roles.includes(role),'missing Keyholder walking sprite atlas: '+role);
assert(existsSync(new URL('../public/audio/patient-plea-0.mp3',import.meta.url)),'panic sound missing');
console.log('Keyholder art preflight: all 60 hall registrations, existing plates, creature/civilian roles, alpha door art and panic audio exist.');
