// Stable binary feature IDs, independent of character identity and encounter type.
// Stable IDs: material, replacement, and attachment channels remain independent.
import {floorSeed} from './transit.mjs';
export const MUTATION_BITS=Object.freeze({extraArm:1,veiledEyes:2,undeadSkin:4,longNeck:8,sunkenFace:16,tiltedHead:32,droopingNeck:64,wideEyes:128,grin:256,faceTwist:512,tendrils:1024,openMouth:2048,waistHair:4096,slitHead:8192});
export const ACTIVE_MASK=16383;
export const MUTATION_MODULES=Object.freeze([
 {id:'extra-arm',bit:1,socket:'shoulder-right',layer:'behind',asset:'extra-arm',family:'anatomy'},
 {id:'veiled-eyes',bit:2,socket:'head',layer:'front',asset:'face-hair',family:'possession'},
 {id:'undead-skin',bit:4,socket:'skin',layer:'material',family:'undead'},
 {id:'long-neck',bit:8,socket:'neck',layer:'replacement',asset:'long-neck',family:'anatomy'},
 {id:'sunken-face',bit:16,socket:'head',layer:'front',asset:'hollow-eyes',family:'undead'},
 {id:'tilted-head',bit:32,socket:'neck',layer:'replacement',family:'anatomy'},
 {id:'drooping-neck',bit:64,socket:'neck',layer:'replacement',asset:'long-neck',family:'anatomy'},
 {id:'wide-eyes',bit:128,socket:'head',layer:'front',asset:'wide-eyes',family:'possession'},
 {id:'uncanny-grin',bit:256,socket:'mouth',layer:'front',asset:'uncanny-grin',family:'possession'},
 {id:'face-twist',bit:512,socket:'head',layer:'material',family:'possession'},
 {id:'face-tendrils',bit:1024,socket:'mouth',layer:'front',asset:'face-tendrils',family:'supernatural'},
 {id:'open-mouth',bit:2048,socket:'mouth',layer:'front',asset:'open-mouth',family:'supernatural'},
 {id:'waist-hair',bit:4096,socket:'head',layer:'replacement',asset:'waist-hair',family:'supernatural'},
 {id:'slit-head',bit:8192,socket:'head',layer:'replacement',asset:'slit-head',family:'supernatural'}
]);
export function mutationMask(seed,stage,index,nature){
 if(nature==='human')return 0;
 if(nature==='mimic')return MUTATION_BITS.veiledEyes;
 if(nature!=='hostile')return 0;
 return 1+Math.floor(floorSeed(seed,stage,0x58b3+index*173)*3);
}
export function activeModules(mask,progress=1){
 if(!Number.isInteger(mask)||mask<0||(mask&~ACTIVE_MASK)!==0)throw Error('Unknown mutation mask');
 if((mask&2)&&(mask&(16|128|256|512)))throw Error("Conflicting face modules");
 if((mask&16)&&(mask&128))throw Error("Conflicting eye modules");
 if((mask&512)&&(mask&(16|128|256)))throw Error("Conflicting face modules");
 const replacement=[2,4096,8192].filter(b=>mask&b);
 if(replacement.length>1||replacement.length&&(mask&(16|128|256|512|1024|2048)))throw Error("Conflicting head features");
 if([256,1024,2048].filter(b=>mask&b).length>1||mask&512&&mask&(1024|2048))throw Error("Conflicting mouth features");
 if([8,32,64].filter(b=>mask&b).length>1)throw Error("Conflicting neck modules");
 return MUTATION_MODULES.filter(m=>(mask&m.bit)!==0&&progress>0);
}

// Keep the original generator and review fixtures stable; select vetted recipes for the integrated demo.
export function demoMutationMask(seed,stage,index,original){
 const recipes=[original,4|16,4|8,8,4|1];
 return recipes[Math.floor(floorSeed(seed,stage,0x712c+index*131)*recipes.length)];
}
