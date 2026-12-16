import * as THREE from 'three';
import {PLANAR_REVIEW} from './grounded-cabin.mjs';

// Director-only spatial study: a single metric model, camera and photographic
// material source. No use of independently generated rear/right plate blending.
// Model dimensions are hypotheses; the narrow source floor is a fidelity limit.
export const SPATIAL_ROOM=Object.freeze({width:PLANAR_REVIEW.width,height:2.70,front:-.70,rear:4.25,railHeight:.92});
export function spatialReviewCamera(width,height,yaw){
 const fov=2*Math.atan(Math.tan(PLANAR_REVIEW.fov*Math.PI/360)*height/width)*180/Math.PI;
 const cam=new THREE.PerspectiveCamera(fov,width/height,.08,20);
 const p=PLANAR_REVIEW.pitch*Math.PI/180,a=yaw*Math.PI/180;
 cam.position.set(0,PLANAR_REVIEW.height,0);
 // Engine cabin z is positive forward; Three coordinates reverse z.
 cam.lookAt(Math.sin(a)*Math.cos(p),PLANAR_REVIEW.height-Math.sin(p),-Math.cos(a)*Math.cos(p));
 cam.updateMatrixWorld();return cam;
}
export function spatialProjectPoint(q,width,height,yaw){
 const p=new THREE.Vector3(q.x,PLANAR_REVIEW.height-q.y,-q.z).project(spatialReviewCamera(width,height,yaw));
 return {x:(p.x*.5+.5)*width,y:(.5-p.y*.5)*height};
}
// Exact crops of the registered 1280×720 original rear plate. These are
// deliberately separated material samples, NOT a claim that its perspective
// can be reconstructed. Floor is a narrow foreshortened sample; replace with
// suitable high-resolution photographic material only after art review.
const crops={wallUpper:[356,151,570,306],wallLower:[356,522,570,107],floor:[391,673,500,43],ceiling:[280,56,110,51],rail:[373,472,480,21],light:[435,0,410,62]};
// Rectify a measured trapezoid on the floor into a material strip. For each
// uniformly spaced world-depth row, the reciprocal depth is proportional to
// the projected width. This is a local planar estimate, not a new cabin plate.
export const FLOOR_SAMPLE={far:[510,790,675],near:[487,813,719],width:320,height:64};
export function floorSampleRow(t,s=FLOOR_SAMPLE){const [a,b,y0]=s.far,[c,d,y1]=s.near,w0=b-a,w1=d-c,k=t*w1/((1-t)*w0+t*w1);return {left:a+(c-a)*k,right:b+(d-b)*k,y:y0+(y1-y0)*k};}
function rectifiedFloor(source){const c=document.createElement('canvas'),s=FLOOR_SAMPLE;c.width=s.width;c.height=s.height;const g=c.getContext('2d');for(let row=0;row<c.height;row++){const q=floorSampleRow((row+.5)/c.height);g.drawImage(source,q.left,q.y,q.right-q.left,1,0,row,c.width,1);}return c;}
export function createSpatialCabinReview(width,height,source,{variant='original',right=null}={}){
 if(source.width!==1280||source.height!==720)throw Error('Spatial review material source registration changed');
 const refined=variant==='materials-b';if(refined&&(!right||right.width!==1280||right.height!==720))throw Error('Spatial material B requires the registered right plate');
 const renderer=new THREE.WebGLRenderer({antialias:true,alpha:false,preserveDrawingBuffer:true});
 renderer.setPixelRatio(1);renderer.setSize(width,height,false);renderer.outputColorSpace=THREE.SRGBColorSpace;
 const scene=new THREE.Scene(),room=SPATIAL_ROOM,depth=room.rear-room.front,center=(room.rear+room.front)/2;
 const material=(name,repeatX=1,repeatY=1,{image=source,rect=crops[name],tile=null,tint=0xffffff,repeat=false}={})=>{
  const c=tile??document.createElement('canvas');if(!tile){const [x,y,w,h]=rect;c.width=w;c.height=h;c.getContext('2d').drawImage(image,x,y,w,h,0,0,w,h);}
  const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;t.wrapS=t.wrapT=repeat?THREE.RepeatWrapping:THREE.MirroredRepeatWrapping;t.repeat.set(repeatX,repeatY);t.anisotropy=Math.min(4,renderer.capabilities.getMaxAnisotropy());
  return new THREE.MeshBasicMaterial({map:t,side:THREE.DoubleSide,color:tint});
 };
 const upper=material('wallUpper'),lower=material('wallLower'),sideUpper=refined?material('wallUpper',1,1,{image:right,rect:[285,133,690,342]}):material('wallUpper',2,1),sideLower=refined?material('wallLower',1,1,{image:right,rect:[292,541,678,117]}):material('wallLower',2,1);
 const oppositeUpper=refined?material('wallUpper',1,1,{rect:[328,153,617,306],tint:0xd6d6d6}):sideUpper,oppositeLower=refined?material('wallLower',1,1,{rect:[328,522,617,107],tint:0xd6d6d6}):sideLower;
 const floor=refined?material('floor',3,9,{tile:rectifiedFloor(source),repeat:true,tint:0xbcbcbc}):material('floor',2,7),ceiling=refined?material('ceiling',2,2,{rect:[337,78,600,42],tint:0xa7a7a7}):material('ceiling',4,5),rail=material('rail',1,1,{tint:refined?0x929292:0xffffff}),light=material('light');
 const trim=refined?material('wallLower',1,1,{rect:[330,638,619,26]}):null;
 const plane=(w,h,m,x,y,z,rx=0,ry=0)=>{const mesh=new THREE.Mesh(new THREE.PlaneGeometry(w,h),m);mesh.position.set(x,y,z);mesh.rotation.set(rx,ry,0);scene.add(mesh);return mesh;};
 const split=room.railHeight;
 for(const z of [room.front,room.rear]){
  plane(room.width,split,lower,0,split/2,z);
  plane(room.width,room.height-split,upper,0,(room.height+split)/2,z);
 }
 for(const x of [-room.width/2,room.width/2]){
  plane(depth,split,x>0?sideLower:oppositeLower,x,split/2,center,0,Math.PI/2);
  plane(depth,room.height-split,x>0?sideUpper:oppositeUpper,x,(room.height+split)/2,center,0,Math.PI/2);
 }
 plane(room.width,depth,floor,0,0,center,-Math.PI/2);
 plane(room.width,depth,ceiling,0,room.height,center,Math.PI/2);
 plane(1.32,.68,light,0,room.height-.012,refined?2.85:1.55,Math.PI/2);
 if(trim){plane(room.width,.105,trim,0,.0525,room.rear-.005);for(const x of [-room.width/2+.005,room.width/2-.005])plane(depth,.105,trim,x,.0525,center,0,Math.PI/2);}
 const line=(a,b)=>{const from=new THREE.Vector3(...a),to=new THREE.Vector3(...b),d=to.clone().sub(from),m=new THREE.Mesh(new THREE.CylinderGeometry(.045,.045,d.length(),12),rail);m.position.copy(from.add(to).multiplyScalar(.5));m.quaternion.setFromUnitVectors(new THREE.Vector3(0,1,0),d.normalize());scene.add(m);};
 const side=room.width/2-.10,back=room.rear-.10,front=room.front+.10;
 line([-side,split,back],[side,split,back]);for(const x of [-side,side]){line([x,split,front],[x,split,back]);for(const z of [.4,2.1,3.8])line([x,split-.04,z],[Math.sign(x)*room.width/2,split-.04,z]);}
 for(const x of [-1,0,1])line([x,split-.04,back],[x,split-.04,room.rear]);
 return {canvas:renderer.domElement,render(yaw){renderer.render(scene,spatialReviewCamera(width,height,yaw));},inspect:()=>({source:'public/art/interior/rear.webp',variant,additionalSource:refined?'public/art/interior/right.webp':null,floorSample:refined?FLOOR_SAMPLE:null,room:{...room},camera:{...PLANAR_REVIEW},crops,limitations:'Review-only material reconstruction; no finished architectural or photographic match. Floor sample is foreshortened, textures mirrored, front entrance not modeled, sprite lighting/depth composite provisional.'})};
}
