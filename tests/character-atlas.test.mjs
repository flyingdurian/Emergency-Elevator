import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {createHash} from 'node:crypto';
import {runnerProjection} from '../src/art/character-atlas.mjs';
const m=JSON.parse(readFileSync(new URL('../public/art/characters/manifest.json',import.meta.url)));
for(const a of Object.values(m.atlases)){
 assert.equal(a.frames,8);assert.equal(a.width,a.cellWidth*4);assert.equal(a.height,a.cellHeight*2);
 const b=readFileSync(new URL('../public/art/characters/'+a.file,import.meta.url));assert.equal(b.length,a.bytes);assert.equal(createHash('sha256').update(b).digest('hex'),a.sha256);
}
const rect=[497,210,678,665],near=runnerProjection({distance:.1,lane:0},rect),far=runnerProjection({distance:4,lane:0},rect);
assert.ok(near.body>far.body&&near.feet>far.feet);assert.equal(near.cx,836);
console.log('Anime atlas hashes, dimensions and perspective projection passed.');
