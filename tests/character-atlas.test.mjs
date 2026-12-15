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

import {solidMatteRgba} from '../src/art/character-atlas.mjs';
const matte=new Uint8ClampedArray(9*9*4);for(let y=1;y<8;y++)for(let x=1;x<8;x++){const i=(y*9+x)*4;matte.set([35,110,40,185],i);}matte[(4*9+4)*4+3]=0;
solidMatteRgba(matte,9,9);assert.equal(matte[(2*9+2)*4+3],255);assert.equal(matte[(1*9+1)*4+3],185);assert.equal(matte[(4*9+4)*4+3],0);assert.equal(matte[3],0);assert(matte[(2*9+2)*4+1]<110);
console.log('Solid sprite interiors restored without filling genuine transparent cutouts.');
