import {characterProfile} from './character-profile.mjs';
import {MUTATION_BITS as B,activeModules} from './mutation-matrix.mjs';
// Explicit opt-in art/playtest scenario. Never used by the normal encounter generator.
export const MUTATION_TRIALS=Object.freeze({
 clasp:Object.freeze({appearance:'doctor',mask:B.faceClasp}),
 head:Object.freeze({appearance:'doctor',mask:B.headThroughHole}),
 chest:Object.freeze({appearance:'janitor',mask:B.chestCavity}),
 mouth:Object.freeze({appearance:'nurse',mask:B.bloodMouth}),
 combined:Object.freeze({appearance:'businessman',mask:B.chestCavity|B.bloodMouth|B.undeadSkin})
});
export function mutationTrial(kind,seed=1,{dim=false,role=null,postReject=null}={}){
 const spec=MUTATION_TRIALS[kind];if(!spec)throw Error('Unknown mutation trial');
 activeModules(spec.mask);
 const allowed=['doctor','janitor','nurse','businessman','salaryman'];
 const appearance=allowed.includes(role)?role:spec.appearance,behavior=postReject==='retreat'?'retreat':'camp';
 const runner=(nature,index,crossingMs,lane,speed,mask)=>({id:'mutation-trial-'+nature,nature,appearance,variant:0,lane,speed,crossingMs,visibleFromMs:0,entry:'corridor',profile:{...characterProfile(seed,1,index,nature),appearance,variant:0,speed,cadence:1.35,phase:.1,morph:nature==='hostile'?'face-warp':null,alreadyHostile:false,tellLeadMs:nature==='hostile'?3400:0,mutationMask:mask},...(nature==='hostile'?{postReject:behavior,impactMode:'punch'}:{})});
 // Identical role and clothing on both actors; distinct lanes and arrival times.
 return {lighting:dim?'low-light':'steady',brownout:false,runners:[runner('human',0,5200,-.65,1.35,0),runner('hostile',1,10500,.48,.83,spec.mask)]};
}
