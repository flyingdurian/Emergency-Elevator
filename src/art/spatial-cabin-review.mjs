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
export function createSpatialCabinReview(width,height,source){
 if(source.width!==1280||source.height!==720)throw Error('Spatial review material source registration changed');
 const renderer=new THREE.WebGLRenderer({antialias:true,alpha:false,preserveDrawingBuffer:true});
 renderer.setPixelRatio(1);renderer.setSize(width,height,false);renderer.outputColorSpace=THREE.SRGBColorSpace;
 const scene=new THREE.Scene(),room=SPATIAL_ROOM,depth=room.rear-room.front,center=(room.rear+room.front)/2;
 // Remove low-frequency baked illumination from repeated photographic samples.
 // Retain local photographic detail; never modify the registered source image.
 const material=(name,repeatX=1,repeatY=1)=>{

  const c=document.createElement('canvas'),[x,y,w,h]=crops[name];c.width=w;c.height=h;
  c.getContext('2d').drawImage(source,x,y,w,h,0,0,w,h);
  if(['wallUpper','wallLower','floor','ceiling'].includes(name)){
   const ctx=c.getContext('2d'),original=ctx.getImageData(0,0,w,h);
   const blur=document.createElement('canvas');blur.width=w;blur.height=h;
   const bc=blur.getContext('2d');
   // Overscan avoids transparent blur edges.
   bc.filter='blur('+Math.max(3,Math.round(Math.min(w,h)/7))+'px)';
   bc.drawImage(c,-w*.15,-h*.15,w*1.3,h*1.3);
   const low=bc.getImageData(0,0,w,h).data,d=original.data;
   let mean=0;for(let i=0;i<d.length;i+=4)mean+=.2126*d[i]+.7152*d[i+1]+.0722*d[i+2];
   mean/=w*h;
   for(let i=0;i<d.length;i+=4){
    const l=.2126*low[i]+.7152*low[i+1]+.0722*low[i+2];
    const gain=Math.max(.72,Math.min(1.35,1+.65*(mean-l)/Math.max(24,l)));
    for(let k=0;k<3;k++)d[i+k]=Math.round(d[i+k]*gain);
   }
   ctx.putImageData(original,0,0);
  }
  const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;t.wrapS=t.wrapT=THREE.MirroredRepeatWrapping;t.repeat.set(repeatX,repeatY);t.anisotropy=Math.min(4,renderer.capabilities.getMaxAnisotropy());
  return new THREE.MeshBasicMaterial({map:t,side:THREE.DoubleSide,color:name==='floor'?0xdedbd5:name==='wallLower'?0xe5e3df:0xffffff});
 };
 const upper=material('wallUpper'),lower=material('wallLower'),sideUpper=material('wallUpper',2,1),sideLower=material('wallLower',2,1);
 const floor=material('floor',2,5),ceiling=material('ceiling',3,4),rail=material('rail'),light=material('light');
 const plane=(w,h,m,x,y,z,rx=0,ry=0)=>{const mesh=new THREE.Mesh(new THREE.PlaneGeometry(w,h),m);mesh.position.set(x,y,z);mesh.rotation.set(rx,ry,0);scene.add(mesh);return mesh;};
 const split=room.railHeight;
 for(const z of [room.front,room.rear]){
  plane(room.width,split,lower,0,split/2,z);
  plane(room.width,room.height-split,upper,0,(room.height+split)/2,z);
 }
 for(const x of [-room.width/2,room.width/2]){
  plane(depth,split,sideLower,x,split/2,center,0,Math.PI/2);
  plane(depth,room.height-split,sideUpper,x,(room.height+split)/2,center,0,Math.PI/2);
 }
 plane(room.width,depth,floor,0,0,center,-Math.PI/2);
 plane(room.width,depth,ceiling,0,room.height,center,Math.PI/2);
 plane(1.32,.68,light,0,room.height-.012,1.55,Math.PI/2);
 const line=(a,b)=>{const from=new THREE.Vector3(...a),to=new THREE.Vector3(...b),d=to.clone().sub(from),m=new THREE.Mesh(new THREE.CylinderGeometry(.045,.045,d.length(),12),rail);m.position.copy(from.add(to).multiplyScalar(.5));m.quaternion.setFromUnitVectors(new THREE.Vector3(0,1,0),d.normalize());scene.add(m);};
 const side=room.width/2-.10,back=room.rear-.10,front=room.front+.10;
 line([-side,split,back],[side,split,back]);for(const x of [-side,side]){line([x,split,front],[x,split,back]);for(const z of [.4,2.1,3.8])line([x,split-.04,z],[Math.sign(x)*room.width/2,split-.04,z]);}
 for(const x of [-1,0,1])line([x,split-.04,back],[x,split-.04,room.rear]);
 return {canvas:renderer.domElement,render(yaw){renderer.render(scene,spatialReviewCamera(width,height,yaw));},inspect:()=>({source:'public/art/interior/rear.webp',room:{...room},camera:{...PLANAR_REVIEW},crops,materialRevision:'bounded low-frequency photographic illumination normalization; reduced floor and ceiling repetition',limitations:'Review-only material reconstruction; no finished architectural or photographic match. Floor sample is foreshortened, textures mirrored, front entrance not modeled, sprite lighting/depth composite provisional.'})};
}
