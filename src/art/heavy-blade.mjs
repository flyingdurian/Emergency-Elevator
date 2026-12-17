// Shared per-frame blade registration in original 180x280 source cells.
// Stain and emitted drips use the same source coordinates.
export const HEAVY_BLADE=Object.freeze([[27,180,23,34],[27,182,23,34],[54,165,23,35],[65,163,23,35],[26,182,24,34],[57,174,25,34],[53,165,25,34],[53,163,25,34]]);
export function heavyBladeTip(p,frame){
 const [x,y,w,h]=HEAVY_BLADE[frame%8],s=p.body/(280*.885);
 return {x:p.cx+(x+w*.48-90)*s,y:p.feet+(y+h*.87-280*.955)*s};
}
