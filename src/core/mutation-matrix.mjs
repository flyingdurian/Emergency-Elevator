// Stable binary feature IDs, independent of character identity and encounter type.
// Stable IDs: material, replacement, and attachment channels remain independent.
import {floorSeed} from './transit.mjs';
export const MUTATION_BITS=Object.freeze({extraArm:1,veiledEyes:2,undeadSkin:4,longNeck:8,sunkenFace:16,tiltedHead:32,droopingNeck:64,wideEyes:128,grin:256,faceTwist:512,tendrils:1024,openMouth:2048,waistHair:4096,backHead:16384,openedCrown:32768,bloodEyes:65536,bloodStain:131072,bloodTrail:262144,headThroughHole:524288,chestCavity:1048576,bloodMouth:2097152,faceClasp:4194304});
export const ACTIVE_MASK=8191|16384|32768|65536|131072|262144|524288|1048576|2097152|4194304;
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
 {id:'open-mouth',bit:2048,socket:'mouth',layer:'front',asset:'open-mouth-depth',family:'supernatural'},
 {id:'waist-hair',bit:4096,socket:'head',layer:'replacement',asset:'waist-hair-front',family:'supernatural'},
 {id:'back-head',bit:16384,socket:'head',layer:'replacement',asset:'back-head',family:'anatomy'},
 {id:'opened-crown',bit:32768,socket:'crown',layer:'replacement',asset:'opened-crown',family:'anatomy'},
 {id:'blood-eyes',bit:65536,socket:'eyes',layer:'front',asset:'blood-eyes',family:'material'},
 {id:'blood-stain',bit:131072,socket:'clothing',layer:'material',asset:'blood-streaks',family:'material'},
 {id:'blood-trail',bit:262144,socket:'feet',layer:'environment',family:'material'},
 {id:'head-through-hole',bit:524288,socket:'head',layer:'cavity',family:'anatomy',trial:true},
 {id:'chest-cavity',bit:1048576,socket:'chest',layer:'cavity',family:'anatomy',trial:true},
 {id:'blood-mouth',bit:2097152,socket:'mouth',layer:'material',asset:'blood-streaks',family:'material',trial:true},
 {id:'face-clasp',bit:4194304,socket:'head',layer:'front',asset:'chest-rib-breakout',family:'supernatural',trial:true}
]);
export function mutationMask(seed,stage,index,nature){
 if(nature==='human')return 0;
 if(nature==='mimic')return MUTATION_BITS.veiledEyes;
 if(nature!=='hostile')return 0;
 return 1+Math.floor(floorSeed(seed,stage,0x58b3+index*173)*3);
}
export function activeModules(mask,progress=1){
 if(!Number.isInteger(mask)||mask<0||(mask&~ACTIVE_MASK)!==0)throw Error('Unknown mutation mask');
 if((mask&4194304)&&(mask&~(4194304|4|131072|262144|1048576)))throw Error('Face clasp conflicts with other head features');
 if((mask&524288)&&(mask&(2|8|16|32|64|128|256|512|1024|2048|4096|16384|32768|65536|2097152)))throw Error('Head opening conflicts with head features');
 if((mask&2097152)&&(mask&(2|512|1024|4096|16384)))throw Error('Mouth bleeding conflicts with covered or warped face');
 if((mask&2)&&(mask&(16|128|256|512)))throw Error("Conflicting face modules");
 if((mask&16)&&(mask&128))throw Error("Conflicting eye modules");
 if((mask&512)&&(mask&(16|128|256)))throw Error("Conflicting face modules");
 const replacement=[2,4096,16384].filter(b=>mask&b);
 if(replacement.length>1||replacement.length&&(mask&(16|128|256|512|1024|2048|32768|65536)))throw Error("Conflicting head features");
 if((mask&(2|4096))&&(mask&(8|32|64)))throw Error("Hair conflicts with neck rig");
 if((mask&32768)&&(mask&(8|32|64|512)))throw Error("Crown conflicts with neck or face warp");
 if([256,1024,2048].filter(b=>mask&b).length>1||mask&512&&mask&(1024|2048))throw Error("Conflicting mouth features");
 if([8,32,64].filter(b=>mask&b).length>1)throw Error("Conflicting neck modules");
 return MUTATION_MODULES.filter(m=>(mask&m.bit)!==0&&progress>0);
}

// Keep the original generator and review fixtures stable; select vetted recipes for the integrated demo.
export function demoMutationMask(seed,stage,index,original){
 const recipes=[original,4|16,4|8,8,4|1];
 return recipes[Math.floor(floorSeed(seed,stage,0x712c+index*131)*recipes.length)];
}
