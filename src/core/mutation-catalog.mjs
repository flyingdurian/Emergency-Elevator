// Approved overlay catalog. Legacy 32-bit masks stay in mutation-matrix.mjs.
// These IDs travel as mutationTags so the catalog can grow past 32 bits.
export const MUTATION_CATALOG=Object.freeze([
 {id:'split-jaw',socket:'mouth',layer:'front',family:'anatomy',set:'approved',kind:'face-overlay',anim:'droop',description:'The lower face hinges open and droops past the chin.'},
 {id:'extra-eyes-brow',socket:'eyes',layer:'front',family:'possession',set:'approved',kind:'face-overlay',anim:'blink',description:'A second pair of wet eyes opens across the brow.'},
 {id:'stitch-mask',socket:'face',layer:'front',family:'ritual',set:'approved',kind:'face-overlay',description:'Black surgical stitches pin the cheeks and brow.'},
 {id:'collar-spines',socket:'neck',layer:'front',family:'anatomy',set:'approved',kind:'neck-overlay',description:'Bone spines erupt from the collar and climb the neck.'},
 {id:'inverted-clavicle',socket:'chest',layer:'front',family:'anatomy',set:'approved',kind:'chest-overlay',description:'The collarbones fold inward above the sternum.'},
 {id:'slit-mouth-ear',socket:'mouth',layer:'front',family:'ritual',set:'approved',kind:'face-overlay',description:'The mouth is slit from ear to ear.'},
 {id:'wet-hair-mask',socket:'face',layer:'front',family:'possession',set:'approved',kind:'face-overlay',description:'Soaked hair curtains the face except for one staring eye.'},
 {id:'ofuda-flesh-seal',socket:'face',layer:'front',family:'ritual',set:'approved',kind:'face-overlay',description:'A paper seal is pressed into the brow.'},
 {id:'noppera-faceless',socket:'face',layer:'front',family:'supernatural',set:'approved',kind:'face-overlay',description:'The face is wiped blank.'},
 {id:'dislocated-long-neck',socket:'neck',layer:'replacement',family:'anatomy',set:'approved',kind:'neck-rig',anim:'stretch',description:'The neck disconnects, stretches, and keeps the head attached.'},
 {id:'extended-preta-tongue',socket:'mouth',layer:'front',family:'supernatural',set:'approved',kind:'face-overlay',anim:'grow',description:'A preta tongue unrolls past the chin.'},
 {id:'jiangshi-fangs',socket:'mouth',layer:'front',family:'supernatural',set:'approved',kind:'face-overlay',description:'Jiangshi fangs drop from the upper jaw.'},
 {id:'shaman-blindfold',socket:'eyes',layer:'front',family:'ritual',set:'approved',kind:'face-overlay',description:'A stained ritual blindfold wraps the eyes.'},
 {id:'cheek-parasite-mouth',socket:'face',layer:'front',family:'possession',set:'approved',kind:'face-overlay',anim:'twitch',description:'A second mouth opens in the cheek.'},
 {id:'weeping-ink-tears',socket:'eyes',layer:'front',family:'ritual',set:'approved',kind:'face-overlay',anim:'drip',split:true,description:'Black ink tears run from both eyes.'},
 {id:'crooked-spine-nape',socket:'neck',layer:'front',family:'anatomy',set:'approved',kind:'neck-overlay',description:'The spine kinks at the nape.'},
 {id:'porcelain-crack-mask',socket:'face',layer:'front',family:'ritual',set:'approved',kind:'face-overlay',description:'A porcelain doll face cracks across the cheek.'},
 {id:'pin-cluster-eyes',socket:'eyes',layer:'front',family:'possession',set:'approved',kind:'face-overlay',description:'Pins cluster where the eyes should be.'},
 {id:'mouth-tendrils',socket:'mouth',layer:'front',family:'supernatural',set:'new',kind:'animated-feature',anim:'sway',asset:'face-tendrils',description:'Wet tendrils spill from the mouth and sway with the head.'},
 {id:'blood-drip-eyes',socket:'eyes',layer:'front',family:'material',set:'new',kind:'animated-feature',anim:'drip',asset:'blood-eyes',description:'Blood wells in the eyes and drips down the cheeks.'},
 {id:'hollow-cheeks',socket:'face',layer:'material',family:'undead',set:'new',kind:'pixel',description:'The cheeks sink and darken on the walking face.'},
 {id:'hanging-jaw',socket:'mouth',layer:'front',family:'anatomy',set:'new',kind:'animated-feature',anim:'droop',asset:'open-mouth-depth',description:'The jaw unhinges and hangs lower as the tell completes.'},
 {id:'black-sclera',socket:'eyes',layer:'front',family:'possession',set:'new',kind:'face-overlay',description:'The whites of the eyes flood black on the walking face.'},
 {id:'cracked-lips',socket:'mouth',layer:'front',family:'anatomy',set:'new',kind:'face-overlay',description:'The lips split on the walking face.'},
 {id:'forehead-eye',socket:'brow',layer:'front',family:'possession',set:'new',kind:'face-overlay',anim:'blink',description:'A third eye opens in the forehead and travels with the head.'},
 {id:'one-white-eye',socket:'eyes',layer:'front',family:'possession',set:'new',kind:'face-overlay',description:'One eye rolls fully white while the other stays human.'},
 {id:'drool-strand',socket:'mouth',layer:'front',family:'material',set:'new',kind:'animated-feature',anim:'drip',description:'A thin strand of drool stretches from the mouth.'},
 {id:'neck-snap',socket:'neck',layer:'replacement',family:'anatomy',set:'new',kind:'neck-rig',anim:'snap',description:'The neck cracks sideways, then settles, still attached.'},
 {id:'face-tendrils',socket:'face',layer:'front',family:'supernatural',set:'new',kind:'animated-feature',anim:'sway',asset:'face-tendrils',description:'Tendrils burst from the face and thrash with the head.'},
 {id:'wide-stare',socket:'eyes',layer:'front',family:'possession',set:'new',kind:'face-overlay',anim:'blink',asset:'wide-eyes',description:'The eyes stretch wide and travel with the face.'},
 {id:'hollow-stare',socket:'eyes',layer:'front',family:'undead',set:'new',kind:'face-overlay',asset:'hollow-eyes',description:'The sockets sink into hollow staring pits.'},
 {id:'unhinged-grin',socket:'mouth',layer:'front',family:'possession',set:'new',kind:'face-overlay',anim:'droop',asset:'uncanny-grin',description:'A wide grin splits the mouth and sits on the jaw.'},
 {id:'blood-run-mouth',socket:'mouth',layer:'front',family:'material',set:'new',kind:'animated-feature',anim:'drip',asset:'blood-streaks',description:'Blood runs from the mouth down the chin.'},
 {id:'gaping-mouth',socket:'mouth',layer:'front',family:'anatomy',set:'new',kind:'face-overlay',anim:'droop',asset:'open-mouth',description:'The mouth hangs open on the walking face.'},
 {id:'sunken-sockets',socket:'eyes',layer:'material',family:'undead',set:'new',kind:'pixel',description:'The eye sockets sink and darken on the walking face.'},
 {id:'bloodshot-eyes',socket:'eyes',layer:'material',family:'possession',set:'new',kind:'pixel',description:'The whites of the eyes flood red on the walking face.'},
 {id:'split-crown',socket:'crown',layer:'front',family:'anatomy',set:'new',kind:'pixel',anim:'spread',description:'The scalp slits open and the crown spreads apart.'},
 {id:'mouth-stretch',socket:'mouth',layer:'front',family:'anatomy',set:'new',kind:'animated-feature',anim:'grow',asset:'open-mouth',description:'The mouth opens, then stretches down the jaw.'},
 {id:'temple-veins',socket:'face',layer:'material',family:'undead',set:'new',kind:'pixel',description:'Dark veins rise across both temples.'},
 {id:'cataract-eyes',socket:'eyes',layer:'material',family:'undead',set:'new',kind:'pixel',description:'A milky film clouds both eyes on the walking face.'},
 {id:'torn-smile',socket:'mouth',layer:'material',family:'anatomy',set:'new',kind:'pixel',description:'The mouth corners tear outward across the cheeks.'},
 {id:'asymmetric-stare',socket:'eyes',layer:'material',family:'possession',set:'new',kind:'pixel',description:'One eye stays wide while the other sinks shut.'},
 {id:'throat-pulse',socket:'neck',layer:'material',family:'anatomy',set:'new',kind:'pixel',description:'The throat swells and pulses under the skin.'},
 {id:'blood-chin',socket:'mouth',layer:'front',family:'material',set:'new',kind:'animated-feature',anim:'drip',description:'Blood beads at the lip and runs down the chin.'},
 {id:'nose-bleed',socket:'face',layer:'front',family:'material',set:'new',kind:'animated-feature',anim:'drip',description:'Blood runs from the nose down the lip.'},
 {id:'scalp-crack',socket:'crown',layer:'front',family:'anatomy',set:'new',kind:'pixel',description:'A dark crack opens across the scalp.'},
 {id:'cheek-scar',socket:'face',layer:'material',family:'anatomy',set:'new',kind:'pixel',description:'A torn scar cuts across one cheek.'},
 {id:'hollow-nose',socket:'face',layer:'material',family:'undead',set:'new',kind:'pixel',description:'The nose sinks into a dark hollow.'},
 {id:'blood-brow',socket:'brow',layer:'front',family:'material',set:'new',kind:'animated-feature',anim:'drip',description:'Blood beads on the brow and runs toward the eye.'},
 {id:'cracked-teeth',socket:'mouth',layer:'material',family:'anatomy',set:'new',kind:'pixel',description:'The teeth darken and crack in the open mouth.'},
 {id:'lid-bruise',socket:'eyes',layer:'material',family:'undead',set:'new',kind:'pixel',description:'Both eyelids bruise and sink.'},
 {id:'jaw-drip',socket:'mouth',layer:'front',family:'material',set:'new',kind:'animated-feature',anim:'drip',description:'A dark strand drips from the jaw hinge.'},
 {id:'ear-bleed',socket:'face',layer:'front',family:'material',set:'new',kind:'animated-feature',anim:'drip',description:'Blood runs from the ear down the jaw.'},
 {id:'brow-split',socket:'brow',layer:'front',family:'anatomy',set:'new',kind:'pixel',description:'A split opens across the brow.'},
 {id:'chin-scar',socket:'face',layer:'material',family:'anatomy',set:'new',kind:'pixel',description:'A pale scar cuts across the chin.'},
 {id:'nostril-flare',socket:'face',layer:'material',family:'undead',set:'new',kind:'pixel',description:'The nostrils darken and flare open.'},
 {id:'under-eye-vein',socket:'eyes',layer:'material',family:'undead',set:'new',kind:'pixel',description:'Dark veins rise under both eyes.'},
 {id:'lip-split',socket:'mouth',layer:'material',family:'anatomy',set:'new',kind:'pixel',description:'The lips split down the center.'},
 {id:'forehead-bruise',socket:'brow',layer:'material',family:'undead',set:'new',kind:'pixel',description:'A deep bruise spreads across the forehead.'},
 {id:'neck-vein',socket:'neck',layer:'material',family:'anatomy',set:'new',kind:'pixel',anim:'pulse',description:'A dark vein pulses along the neck.'},
 {id:'saliva-thread',socket:'mouth',layer:'front',family:'material',set:'new',kind:'animated-feature',anim:'drip',description:'A thin saliva thread stretches from the lip.'},
 {id:'eye-twitch',socket:'eyes',layer:'material',family:'possession',set:'new',kind:'pixel',anim:'blink',description:'One eyelid twitches while the other stays still.'},
 {id:'cyclops-eye',socket:'eyes',layer:'front',family:'supernatural',set:'new',kind:'procedural',description:'One oversized living eye grows out of the face.'},
 {id:'harlequin-smile',socket:'face',layer:'front',family:'ritual',set:'new',kind:'procedural',description:'Original face pixels become a vintage red carnival paint persona.'},
 {id:'greasepaint-tears',socket:'eyes',layer:'front',family:'ritual',set:'new',kind:'procedural',description:'Smeared black-red circus makeup runs down the cheeks.'},
 {id:'slasher-mask',socket:'face',layer:'front',family:'supernatural',set:'new',kind:'procedural',description:'An original pale slasher mask emerges from the actual face.'},
 {id:'chest-eye',socket:'chest',layer:'front',family:'possession',set:'new',kind:'procedural',description:'A third eye opens over the sternum, anchored to walking torso motion.'},
 {id:'porcelain-doll-face',socket:'face',layer:'front',family:'ritual',set:'new',kind:'procedural',description:'The face becomes ivory doll porcelain with hairline cracks.'},
 {id:'mannequin-joints',socket:'neck',layer:'front',family:'anatomy',set:'new',kind:'procedural',description:'Seamed doll-like articulation emerges across the neck and shoulder.'},
 {id:'button-eyes',socket:'eyes',layer:'front',family:'ritual',set:'new',kind:'procedural',description:'Black glossy button eyes emerge at the actual eye sockets.'}
]);
export const MUTATION_BY_ID=Object.freeze(Object.fromEntries(MUTATION_CATALOG.map(m=>[m.id,m])));
export const THEME_COMBOS=Object.freeze({
 'hopping-corpse':['jiangshi-fangs','ofuda-flesh-seal','black-sclera'],
 'shrine-bound-vessel':['shaman-blindfold','porcelain-crack-mask','collar-spines'],
 'ink-mourner':['weeping-ink-tears','wet-hair-mask','noppera-faceless'],
 'circus-widow':['harlequin-smile','greasepaint-tears','button-eyes'],
 'slasher-ward':['slasher-mask','neck-vein'],
 'porcelain-mannequin':['porcelain-doll-face','mannequin-joints','chest-eye'],
 'cyclops-vessel':['cyclops-eye','throat-pulse']
});
const FACE_COVER=new Set(['noppera-faceless','wet-hair-mask','porcelain-crack-mask','stitch-mask','slasher-mask','porcelain-doll-face']);
const MOUTH_FULL=new Set(['slit-mouth-ear','jiangshi-fangs','cheek-parasite-mouth','split-jaw','extended-preta-tongue','hanging-jaw','cracked-lips','mouth-tendrils','unhinged-grin','blood-run-mouth','gaping-mouth','mouth-stretch','torn-smile','blood-chin','cracked-teeth','jaw-drip','lip-split','saliva-thread']);
const EYE_FULL=new Set(['shaman-blindfold','weeping-ink-tears','pin-cluster-eyes','black-sclera','blood-drip-eyes','wide-stare','hollow-stare','one-white-eye','sunken-sockets','bloodshot-eyes','cataract-eyes','asymmetric-stare','lid-bruise','under-eye-vein','eye-twitch','cyclops-eye','button-eyes']);
const TENDRIL=new Set(['mouth-tendrils','face-tendrils']);
const HAIR_HEAVY=new Set(['wet-hair-mask']);
const NECK_RIG=new Set(['dislocated-long-neck','neck-snap','mannequin-joints']);
export function catalogConflicts(tags=[]){
 const set=new Set(tags??[]);
 if([...EYE_FULL].some(id=>set.has(id))&&(set.has('noppera-faceless')||set.has('wet-hair-mask')))return true;
 if([...EYE_FULL].filter(id=>set.has(id)).length>1)return true;
 if([...MOUTH_FULL].filter(id=>set.has(id)).length>1)return true;
 if([...FACE_COVER].filter(id=>set.has(id)).length>1)return true;
 if([...NECK_RIG].filter(id=>set.has(id)).length>1)return true;
 if([...TENDRIL].filter(id=>set.has(id)).length>1)return true;
 if(set.has('face-tendrils')&&[...FACE_COVER].some(id=>set.has(id)))return true;
 if(set.has('extra-eyes-brow')&&set.has('forehead-eye'))return true;
 if((set.has('cyclops-eye')||set.has('button-eyes'))&&(set.has('extra-eyes-brow')||set.has('forehead-eye')))return true;
 if((set.has('slasher-mask')||set.has('porcelain-doll-face'))&&([...EYE_FULL,...MOUTH_FULL,'extra-eyes-brow','forehead-eye','harlequin-smile'].some(id=>set.has(id))))return true;
 return false;
}
export function visibleCatalogTags(tags=[]){
 return (tags??[]).filter(id=>MUTATION_BY_ID[id]);
}
export function mutationCount(roll){
 if(roll<.45)return 1;
 if(roll<.80)return 2;
 if(roll<.95)return 3;
 return 4;
}
const BELOW_WAIST=new Set(['leg','foot']);
export function belowWaist(id){
 return BELOW_WAIST.has(MUTATION_BY_ID[id]?.socket);
}
// Creative-director review: only cyclops-eye of the eight experimental
// procedural additions is approved for random gameplay. Other seven remain
// available to the mutation studio for further development and are never
// selected on live encounters.
export const CATALOG_DIRECTOR_REJECTED=Object.freeze(new Set(['harlequin-smile','greasepaint-tears','slasher-mask','chest-eye','porcelain-doll-face','mannequin-joints','button-eyes']));
export const CATALOG_READY=Object.freeze(new Set(MUTATION_CATALOG.filter(m=>!CATALOG_DIRECTOR_REJECTED.has(m.id)).map(m=>m.id)));
export function pickCatalogLoadout(seed,stage,index,roll,budget=4){
 const ready=id=>CATALOG_READY.has(id);
 const count=Math.max(0,Math.min(4,budget,budget<=0?0:mutationCount(roll)));
 const pool=MUTATION_CATALOG.filter(m=>ready(m.id));
 const tags=[];
 const tryAdd=id=>{
  if(!id||!ready(id)||tags.includes(id)||tags.length>=count)return;
  if(catalogConflicts([...tags,id]))return;
  tags.push(id);
 };
 // New looks appear in one quarter of eligible hostile rolls, not every encounter.
 if(count&&((seed+stage*7+index*13)%4)===0){
  const fresh=['cyclops-eye','harlequin-smile','greasepaint-tears','slasher-mask','chest-eye','porcelain-doll-face','mannequin-joints','button-eyes'];
  tryAdd(fresh[Math.abs(seed*3+stage*5+index*11)%fresh.length]);
 }
 if(count>=3){
  const combos=Object.values(THEME_COMBOS).map(list=>list.filter(ready)).filter(list=>list.length&&list.length<=count);
  if(combos.length&&((seed*3+stage+index)%7)===0)for(const id of combos[(seed+stage+index)%combos.length])tryAdd(id);
 }
 for(let n=0;tags.length<count&&n<pool.length*4;n++){
  const pick=pool[Math.floor(((seed*17+stage*9+index*5+n)%pool.length+pool.length)%pool.length)];
  tryAdd(pick.id);
 }
 if(!tags.length&&count>0&&pool.length)tags.push(pool[0].id);
 return tags.slice(0,4);
}
export function hostileMutationLoadout(seed,stage,index,roll,mask=0,maskCount=0){
 const kept=Math.max(0,Math.min(4,maskCount||0));
 const want=Math.max(1,Math.min(4,mutationCount(roll)));
 const budget=Math.max(0,want-Math.min(kept,want));
 const tags=budget?pickCatalogLoadout(seed,stage,index,roll,budget):[];
 if((Math.min(kept,want)+tags.length)<1)return {mutationMask:mask,mutationTags:pickCatalogLoadout(seed,stage,index,.1,1)};
 return {mutationMask:mask,mutationTags:tags.slice(0,Math.max(0,4-kept))};
}
export function catalogNeckRig(tags=[]){
 const list=tags??[];
 if(list.includes('dislocated-long-neck'))return 'stretch';
 if(list.includes('neck-snap'))return 'snap';
 if(list.includes('crooked-spine-nape'))return 'nape';
 return null;
}
