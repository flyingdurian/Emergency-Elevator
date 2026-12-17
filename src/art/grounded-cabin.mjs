import {projectCabinPoint,HORIZONTAL_FOV} from './cabin-yaw.mjs';
import {fitPhotoPair} from './photo-registration-study.mjs';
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

 // Review-only geometry C. Dimensions and pitch are assumptions for an alternate
 // photo pair, not surveyed cabin dimensions. All feet occupy ONE physical plane.
 export const PLANAR_REVIEW=Object.freeze({height:1.82,pitch:14,fov:100,body:1.68,width:3.4,near:1.95,far:3.9});
 export function planarReviewSlot(slot){const row=Math.min(3,Math.floor(slot/5)),col=order[slot%5];return {x:-((col-2)*.60+(row%2?.15:-.15)),z:-(PLANAR_REVIEW.far-row*.65),y:PLANAR_REVIEW.height,row};}
 export function planarReviewProjection(slot,yaw,width,height){
  const q=planarReviewSlot(slot),a=yaw*Math.PI/180,c=Math.cos(a),s=Math.sin(a),z=q.z*c+q.x*s,x=q.x*c-q.z*s;
  const p=PLANAR_REVIEW.pitch*Math.PI/180,cp=Math.cos(p),sp=Math.sin(p),f=width/(2*Math.tan(PLANAR_REVIEW.fov*Math.PI/360));
  const project=y=>{const d=z*cp+y*sp;if(d<=.18)return null;return {x:width/2+x*f/d,y:height/2+(y*cp-z*sp)*f/d,depth:d};};
  const feet=project(q.y),head=project(q.y-PLANAR_REVIEW.body);if(!feet||!head)return null;
  const body=feet.y-head.y;if(body<=0||feet.x < -body*.8||feet.x>width+body*.8||head.y>height||feet.y<0)return null;
  return {...feet,scale:body/PLANAR_REVIEW.body,body,row:q.row};
 }

 // Registration audit: normalized measured floor corners, not invented image geometry.
 // Rear right corner and right view rear corner are the same point after a 90° turn.
 export function inverseReviewFloorPoint(point,aspect=16/9){
  if(!Array.isArray(point)||point.length!==2||point.some(v=>!Number.isFinite(v)||v<0||v>1)||!Number.isFinite(aspect)||aspect<1.7||aspect>1.85)throw Error('Invalid normalized photograph landmark');
  const t=Math.tan(PLANAR_REVIEW.fov*Math.PI/360),p=PLANAR_REVIEW.pitch*Math.PI/180,c=Math.cos(p),s=Math.sin(p);
  const x=(point[0]-.5)*2*t,y=(point[1]-.5)*2*t/aspect,k=s+y*c;
  if(k<=0)throw Error('Floor landmark above horizon');
  const d=PLANAR_REVIEW.height/k;return {lateral:x*d,depth:(c-y*s)*d};
 }
 export function auditPlanarRegistration(reg){
  if(reg?.version!==1||!reg.rear||!reg.right)throw Error('Expected version 1 rear/right registration');
  const rear=reg.rear,right=reg.right,aspect=rear.width/rear.height,sideAspect=right.width/right.height;
  const rr=inverseReviewFloorPoint(rear.rightCorner,aspect),rl=inverseReviewFloorPoint(rear.leftCorner,aspect),sr=inverseReviewFloorPoint(right.rearCorner,sideAspect);
  if(rear.leftCorner[0]>=rear.rightCorner[0]||rr.lateral<=0||rl.lateral>=0||sr.lateral<=0)throw Error('Unexpected floor corner orientation');
  const cornerError=Math.hypot(rr.lateral-sr.depth,rr.depth-sr.lateral),wallDepthDifference=Math.abs(rr.depth-rl.depth);
  const rowEvidence=Array.from({length:4},(_,row)=>{
   const points=Array.from({length:5},(_,col)=>planarReviewProjection(row*5+col,180,aspect*1000,1000));
   const inside=points.filter(p=>p&&p.x>=0&&p.x<=aspect*1000&&p.y>=0&&p.y<=1000).filter(p=>{
    const x=p.x/(aspect*1000),y=p.y/1000;
    // Conservative trapezoid: wall seam interpolates across rear wall; actual side seams expand toward bottom.
    const u=(x-rear.leftCorner[0])/(rear.rightCorner[0]-rear.leftCorner[0]);
    const seam=rear.leftCorner[1]+Math.max(0,Math.min(1,u))*(rear.rightCorner[1]-rear.leftCorner[1]);
    if(y<seam)return false;
    const v=(y-seam)/Math.max(.001,1-seam),left=rear.leftCorner[0]*(1-v),rightEdge=rear.rightCorner[0]+(1-rear.rightCorner[0])*v;
    return x>=left&&x<=rightEdge;
   }).length;
   return {row,inside,total:5,projectedY:points[0]?.y/1000};
  });
  // Provisional engineering tolerances, not an artistic acceptance criterion.
  const cameraFit=rear.parallelLines?fitPhotoPair(reg):null;
  const withinTolerance=cornerError<=.12&&wallDepthDifference<=.12&&rowEvidence.every(r=>r.inside===r.total)&&!!cameraFit?.consistent;
  return {cameraFit,camera:{...PLANAR_REVIEW},cornerError,wallDepthDifference,rearRight:rr,rightRear:sr,rearLeft:rl,rows:rowEvidence,withinTolerance,scope:'Approximate floor landmarks and common-corner registration only; not a photographic or creative approval.'};
 }
