// Portrait-only rear cabin. Landscape keeps the locked 27-slot director layout.
// Phone play uses the same staggered cabin composition, scaled up so people
// stand in the photographed rear cabin rather than a tiny numbered grid.
import {director27Face} from './director27-layout.mjs';

export const PORTRAIT_CABIN_SCALE=0.46;

export function portraitCabinFace(slot,width,height){
 const face=director27Face(slot,width,height);
 const scale=Math.max(.36,Math.min(.50,face.scale*PORTRAIT_CABIN_SCALE));
 return {...face,scale};
}

export function portraitCabinFits(width,height){
 const faces=Array.from({length:27},(_,slot)=>portraitCabinFace(slot,width,height));
 return faces.every(face=>face.x>width*.04&&face.x<width*.96&&face.y>height*.16&&face.y<height*.90);
}

export const portraitLineupFace=portraitCabinFace;
export const portraitLineupFits=portraitCabinFits;
export const PORTRAIT_LINEUP_SCALE=PORTRAIT_CABIN_SCALE;
