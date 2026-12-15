// Optional local WAV review export. Generated output is not committed automatically.
import {mkdirSync,writeFileSync} from 'node:fs';
import {resolve} from 'node:path';
import {FOLEY,makeFoley,waveBytes} from '../src/audio/foley-bank.mjs';
const out=resolve(process.argv[2]??'review-captures/foley-wav');mkdirSync(out,{recursive:true});
for(const name of Object.keys(FOLEY))for(let n=0;n<3;n++)writeFileSync(resolve(out,name+'-'+n+'.wav'),waveBytes(makeFoley(name,n)));
console.log('Exported '+Object.keys(FOLEY).length*3+' original synthesized PCM WAV variants to '+out);
