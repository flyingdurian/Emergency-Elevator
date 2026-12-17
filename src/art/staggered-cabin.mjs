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
 // Preserve the locked 5+5+6+5+5 identities. Extra chin clearance is shared
 // between the two rear rows so no head is pushed into the caged fixture.
 const rearClearance=s.row===4?-.014:s.row===3?.009:0;
 // Compress the foreground inside the photographed converging handrails.
 // Face positions remain centered; the source sprite keeps its aspect ratio.
 const near=s.row===0,centered=near?.5+(s.x-.5)*.981:s.x;
 return {...s,slot,x:width*(centered+jx),y:height*(s.y+jy+headroom+rearClearance),
  scale:(s.scale+(hash(slot*3+2)-.5)*.010)*(near?.962:1)};
}

// Candidate02: fixture light is independent of character identity and hidden truth.
export function staggeredOverheadStrength(row,faceX,width){
 const energy=[.085,.130,.185,.245,.320][Math.max(0,Math.min(4,Math.floor(row)))];
 const centered=Math.max(0,1-Math.abs(faceX/width-.5)*1.7);
 return energy*(.60+.40*centered);
}
// A restrained warm bounce over the original registered photographic rear.
export function drawStaggeredOverheadSpill(ctx,width,height,lighting=null){
 ctx.save();ctx.globalCompositeOperation='screen';
 const falloff=lighting?Math.max(.25,Math.min(1.25,lighting.overheadFalloff)):.64;
 const intensity=lighting?Math.max(0,Math.min(.5,lighting.overheadOpacity))/.12:1;
 const spill=ctx.createRadialGradient(width*.5,height*.055,width*.035,width*.5,height*.32,width*falloff);
 spill.addColorStop(0,'rgba(250,214,158,'+Math.min(.6,.115*intensity)+')');
 spill.addColorStop(.45,'rgba(233,187,123,'+Math.min(.35,.065*intensity)+')');
 spill.addColorStop(1,'rgba(209,167,112,0)');
 ctx.fillStyle=spill;ctx.fillRect(0,0,width,height);ctx.restore();
}

// Soft ambient-occlusion shadow is placed *behind* each physical row while
// drawing back-to-front. The final group pass retains it behind the distant
// heads on the real steel wall; no new scenery or silhouette is fabricated.
export function drawStaggeredContactOcclusion(ctx,p,lighting=null){
 if(p.row==null||p.ghost&&p.alpha<=.04)return;
 const cx=p.x+p.w*.5,cy=p.y+p.h*(p.row===4?.18:.20);
 const strength=lighting?lighting.contactStrength:1,blur=lighting?lighting.contactBlur:1;
 const rx=p.w*(p.row===4?.86:.69)*(0.85+blur*.15),ry=p.h*(p.row===4?.20:.155)*(0.8+blur*.2);
 if(rx<=0||ry<=0)return;
 ctx.save();ctx.globalAlpha*=Math.max(0,Math.min(2,strength))*(p.row===4?.41:p.row===3?.33:.26);
 ctx.translate(cx,cy);ctx.scale(rx,ry);
 const shade=ctx.createRadialGradient(0,0,.04,0,0,1);
 shade.addColorStop(0,'rgba(19,13,11,.78)');
 shade.addColorStop(.55,'rgba(18,12,11,.48)');
 shade.addColorStop(1,'rgba(18,12,11,0)');
 ctx.fillStyle=shade;ctx.fillRect(-1,-1,2,2);ctx.restore();
}
// Apply a unified, alpha-preserving multiply-style grade ONLY to passengers,
// not to photographic rails, clipboard, control panel, or ceiling light.
// source-atop with dark translucent pixels is equivalent to a gentle
// multiplicative falloff while retaining every pre-existing alpha/hit shape.
export function shadeStaggeredCrowd(ctx,width,height,lighting=null){
 ctx.save();ctx.globalCompositeOperation='source-atop';
 const edgeOpacity=lighting?Math.max(0,Math.min(1,lighting.edgeDarkening)):.37;
 const lowerOpacity=lighting?Math.max(0,Math.min(.75,lighting.lowerDarkening)):.22;
 const edge=ctx.createRadialGradient(width*.5,height*.22,width*.09,width*.5,height*.42,width*.73);
 edge.addColorStop(0,'rgba(13,9,7,0)');
 edge.addColorStop(.38,'rgba(13,9,7,.025)');
 edge.addColorStop(.73,'rgba(11,8,7,'+(.14*edgeOpacity/.37)+')');
 edge.addColorStop(1,'rgba(11,7,7,'+edgeOpacity+')');
 ctx.fillStyle=edge;ctx.fillRect(0,0,width,height);
 const lower=ctx.createLinearGradient(0,height*.36,0,height);
 lower.addColorStop(0,'rgba(19,12,9,0)');
 lower.addColorStop(.57,'rgba(16,11,9,.025)');
 lower.addColorStop(1,'rgba(14,9,8,'+lowerOpacity+')');
 ctx.fillStyle=lower;ctx.fillRect(0,0,width,height);
 ctx.restore();
}
