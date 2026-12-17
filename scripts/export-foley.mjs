// Optional local WAV review export. Generated output is not committed automatically.
import {mkdirSync,writeFileSync} from 'node:fs';
import {resolve} from 'node:path';
import {FOLEY,makeFoley,waveBytes} from '../src/audio/foley-bank.mjs';
import {AUDITIONS,stereoAudition,stereoWave} from '../src/audio/foley-audition.mjs';
const out=resolve(process.argv[2]??'review-captures/foley-wav');mkdirSync(out,{recursive:true});
for(const name of Object.keys(FOLEY))for(let n=0;n<3;n++)writeFileSync(resolve(out,name+'-'+n+'.wav'),waveBytes(makeFoley(name,n)));
console.log('Exported '+Object.keys(FOLEY).length*3+' original synthesized PCM WAV variants to '+out);

for(const name of Object.keys(AUDITIONS))writeFileSync(resolve(out,name+'.wav'),stereoWave(stereoAudition(name)));
const player=file=>'<audio controls preload="none" src="'+file+'.wav"></audio>';
const scenes=Object.entries(AUDITIONS).map(([n,s])=>'<section><h3>'+n+'</h3><p>'+s.description+'</p>'+player(n)+'</section>').join('');
const rows=Object.keys(FOLEY).map(n=>'<tr><th>'+n+'</th>'+[0,1,2].map(i=>'<td>'+player(n+'-'+i)+'</td>').join('')+'</tr>').join('');
writeFileSync(resolve(out,'index.html'),'<!doctype html><html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Emergency Elevator audio review</title><style>body{font:16px system-ui;background:#191d1c;color:#e6e2d9;max-width:1100px;margin:32px auto;padding:16px}h1,h2{font-weight:600}section{border-bottom:1px solid #555;padding-bottom:16px}audio{width:100%;min-width:130px}td,th{padding:8px;text-align:left}table{width:100%;border-collapse:collapse}tr{border-bottom:1px solid #555}p{color:#bdbdb4}.scroll{overflow:auto}</style><h1>Emergency Elevator — Audio review</h1><p>Original synthesized samples, not recorded Foley. Offline stereo scene examples reuse the game attenuation model; these are not gameplay recordings. Begin at a comfortable volume.</p><h2>Context examples</h2>'+scenes+'<h2>Individual variants</h2><div class="scroll"><table><thead><tr><th>Family</th><th>Variant 1</th><th>Variant 2</th><th>Variant 3</th></tr></thead><tbody>'+rows+'</tbody></table></div></html>');
