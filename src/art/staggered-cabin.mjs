// Director's 26-person compositional target. Fixed 2D slot geometry in the
// existing close photographic cabin — no spatial reconstruction.
export const MAX_STAGGERED_CAPACITY=26;
// Hardcoded: row (front 0 → rear 4), normalized face X/Y, scale, brightness.
const composition=[
 [0,.115,.502,.95,1],[0,.305,.491,.98,1],[0,.500,.500,1,1],[0,.695,.491,.98,1],[0,.885,.502,.95,1],
 [1,.174,.405,.94,.982],[1,.341,.397,.95,.982],[1,.508,.410,.96,.982],[1,.675,.396,.95,.982],[1,.842,.406,.94,.982],
 [2,.100,.319,.88,.959],[2,.260,.310,.90,.959],[2,.420,.320,.91,.959],[2,.580,.309,.91,.959],[2,.740,.318,.90,.959],[2,.900,.310,.88,.959],
 [3,.157,.235,.84,.937],[3,.329,.246,.85,.937],[3,.501,.231,.86,.937],[3,.673,.244,.85,.937],[3,.845,.234,.84,.937],
 [4,.125,.158,.79,.917],[4,.312,.163,.80,.917],[4,.499,.153,.81,.917],[4,.686,.161,.80,.917],[4,.873,.158,.79,.917]
];
export const STAGGERED_ROWS=Object.freeze([5,5,6,5,5]);
export const STAGGERED_FILL=Object.freeze([2,1,3,0,4,7,6,8,5,9,12,13,11,14,10,15,18,17,19,16,20,23,22,24,21,25]);
export const STAGGERED_SLOTS=Object.freeze(composition.map(([row,x,y,scale,brightness],physical)=>Object.freeze({physical,row,x,y,scale,brightness,saturation:1-row*.024,depth:row+1,zIndex:5-row})));
const hash=n=>{const x=Math.sin((n+1)*91.17)*43758.5453;return x-Math.floor(x)};
export function staggeredFace(slot,width,height){
 if(!Number.isInteger(slot)||slot<0||slot>=MAX_STAGGERED_CAPACITY)throw Error('Staggered slot must be 0–25');
 const s=STAGGERED_SLOTS[STAGGERED_FILL[slot]],jx=(hash(slot*3)-.5)*.007,jy=(hash(slot*3+1)-.5)*.010;
 // A small common downward composition shift restores headroom beneath the
 // existing ceiling seam; the foreground moves slightly farther to retain
 // the face separation between depth rows. No new geometry or slot remapping.
 const headroom=.024+(4-s.row)*.0025;
 return {...s,slot,x:width*(s.x+jx),y:height*(s.y+jy+headroom),scale:s.scale+(hash(slot*3+2)-.5)*.010};
}

// Candidate02: fixture light is independent of character identity and hidden truth.
export function staggeredOverheadStrength(row,faceX,width){
 const energy=[.085,.130,.185,.245,.320][Math.max(0,Math.min(4,Math.floor(row)))];
 const centered=Math.max(0,1-Math.abs(faceX/width-.5)*1.7);
 return energy*(.60+.40*centered);
}
// A restrained warm bounce over the original registered photographic rear.
export function drawStaggeredOverheadSpill(ctx,width,height){
 ctx.save();ctx.globalCompositeOperation='screen';
 const spill=ctx.createRadialGradient(width*.5,height*.055,width*.035,width*.5,height*.32,width*.64);
 spill.addColorStop(0,'rgba(250,214,158,.115)');
 spill.addColorStop(.45,'rgba(233,187,123,.065)');
 spill.addColorStop(1,'rgba(209,167,112,0)');
 ctx.fillStyle=spill;ctx.fillRect(0,0,width,height);ctx.restore();
}
