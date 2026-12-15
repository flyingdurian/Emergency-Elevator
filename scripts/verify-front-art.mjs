import {readFileSync} from 'node:fs';
import {createHash} from 'node:crypto';
import {mergeHallExpansion} from '../src/art/hall-expansion.mjs';
const root=new URL('../public/art/',import.meta.url);
const base=JSON.parse(readFileSync(new URL('front-registration.json',root),'utf8'));
const ext=JSON.parse(readFileSync(new URL('hall-expansion.json',root),'utf8'));
const reg=mergeHallExpansion(base,ext);
for(const [name,expected] of Object.entries(reg.assets)){
 const data=readFileSync(new URL(name,root));
 const sha=createHash('sha256').update(data).digest('hex');
 if(sha!==expected.sha256||data.length!==expected.bytes)throw new Error('Asset registration mismatch: '+name);
}
console.log('All '+Object.keys(reg.assets).length+' photographic assets match registration.');
