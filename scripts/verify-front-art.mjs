import {readFileSync} from 'node:fs';
import {createHash} from 'node:crypto';
const root=new URL('../public/art/',import.meta.url);
const reg=JSON.parse(readFileSync(new URL('front-registration.json',root),'utf8'));
for(const [name,expected] of Object.entries(reg.assets)){
 const data=readFileSync(new URL(name,root));
 const sha=createHash('sha256').update(data).digest('hex');
 if(sha!==expected.sha256||data.length!==expected.bytes)throw new Error('Asset registration mismatch: '+name);
}
console.log('All '+Object.keys(reg.assets).length+' photographic assets match registration.');
