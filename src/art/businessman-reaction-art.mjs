// Exact native businessman frame 3, sampled from CI artifact 17089134413.
// Hand-selected RGB edits, preserving the rest of the character and alpha.
// Raised inner brow creases and tense, slightly parted lips. No generic overlay.
export const REACTION_EDITS=Object.freeze([
 [69,35,229,204,178,190,163,137],[70,35,230,205,179,168,141,113],
 [73,35,225,199,174,174,147,120],[74,35,233,207,182,197,170,143],
 [69,36,198,172,147,130,103,77],[70,36,172,147,121,105,79,52],
 [73,36,183,157,132,112,85,60],[74,36,187,162,136,139,111,83],
 [68,54,181,154,122,153,120,91],[69,54,171,142,110,128,94,70],
 [70,54,174,145,114,121,87,65],[71,54,190,161,130,129,94,73],
 [72,54,195,166,133,132,96,74],[73,54,189,157,125,128,92,69],
 [74,54,178,147,114,126,90,66],[75,54,172,138,106,140,104,78],
 [69,55,209,182,150,168,133,108],[70,55,228,202,170,133,96,80],
 [71,55,237,210,178,100,66,54],[72,55,239,211,177,97,65,53],
 [73,55,228,199,165,125,88,70],[74,55,212,181,148,164,126,99],
 [70,56,202,178,145,188,151,125],[71,56,155,128,96,172,135,109],
 [72,56,154,127,95,175,137,111],[73,56,179,150,119,191,154,126]
]);
export function applyBusinessmanReaction(original){if(original.length!==144*280*4)throw Error('Reaction master dimensions changed');const result=new Uint8ClampedArray(original);for(const [x,y,r,g,b,R,G,B] of REACTION_EDITS){const k=(y*144+x)*4;if(original[k]!==r||original[k+1]!==g||original[k+2]!==b||original[k+3]!==255)throw Error('Reaction native source mismatch '+x+','+y);result.set([R,G,B],k);}return result;}
export function publicReaction(s){return s.reactionReview===true||!!s.roleIdle&&s.inspectionBeat==='dim';}
