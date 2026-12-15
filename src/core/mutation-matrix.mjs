// Stable binary feature IDs, independent of character identity and encounter type.
// Only the two first attachments are enabled after art registration. Other concepts are catalogued, not faked.
import {floorSeed} from './transit.mjs';
export const MUTATION_BITS=Object.freeze({extraArm:1,veiledEyes:2});
export const ACTIVE_MASK=3;
export const MUTATION_MODULES=Object.freeze([
 {id:'extra-arm',bit:1,socket:'shoulder-right',layer:'behind',asset:'extra-arm',family:'anatomy'},
 {id:'veiled-eyes',bit:2,socket:'head',layer:'front',asset:'veiled-eyes',family:'possession'}
]);
export function mutationMask(seed,stage,index,nature){
 if(nature==='human')return 0;
 if(nature==='mimic')return MUTATION_BITS.veiledEyes;
 if(nature!=='hostile')return 0;
 return 1+Math.floor(floorSeed(seed,stage,0x58b3+index*173)*3);
}
export function activeModules(mask,progress=1){
 if(!Number.isInteger(mask)||mask<0||(mask&~ACTIVE_MASK)!==0)throw Error('Unknown mutation mask');
 return MUTATION_MODULES.filter(m=>(mask&m.bit)!==0&&progress>0);
}
