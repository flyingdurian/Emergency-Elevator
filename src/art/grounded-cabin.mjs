import {projectCabinPoint,HORIZONTAL_FOV} from './cabin-yaw.mjs';
// Plate-calibrated perspective approximation, not measured cabin geometry.
// The current rear photograph has a narrow visible floor. Stable slots are
// independent of roster count, and the same position is projected on every yaw.
const order=[2,1,3,0,4];
const heights=[.46,.57,.68,.78],feet=[.932,.952,.969,.987];
// Trial B: constrain the rear row to the visible back floor, widen nearer rows,
// and stagger neighboring rows by roughly half a seat rather than 3.8% of frame.
const rowX=[[.24,.37,.50,.63,.76],[.17,.30,.43,.56,.69],[.25,.40,.55,.70,.85],[.10,.28,.46,.64,.82]];
export function groundedSlot(slot,width,height){
 const row=Math.min(3,Math.floor(slot/5)),col=order[slot%5];
 const body=height*heights[row],fy=height*feet[row];
 const fx=width*rowX[row][col];
 const focal=width/(2*Math.tan(HORIZONTAL_FOV*Math.PI/360)),depth=focal*1.68/body;
 // Inverse of the rear camera projection. Each anchor is stored in cabin space.
 return {x:-(fx-width/2)*depth/focal,z:-depth,y:(fy-height/2)*depth/focal,body,fx,fy,depth,row};
}
export function groundedProjection(slot,yaw,width,height){
 const q=groundedSlot(slot,width,height),p=projectCabinPoint(q.x,q.z,q.y,yaw,width,height);
 if(!p)return null;
 const body=1.68*p.scale;
 // Reject out-of-frustum billboards before allocating extreme-sized draws.
 if(p.x < -body*.8 || p.x>width+body*.8 || p.y-body>height || p.y<0)return null;
 return {...p,body,row:q.row};
}
