
import * as T from 'three';
import {RoomEnvironment} from 'three/addons/environments/RoomEnvironment.js';
import {layout,doorPose,verticalFov,lightingState} from './layout.mjs';
import {makeMaterials,label,floorDisplay} from './materials.mjs';

export function createElevatorScene(canvas){
 const renderer=new T.WebGLRenderer({canvas,antialias:true,powerPreference:'high-performance'});
 renderer.outputColorSpace=T.SRGBColorSpace;renderer.toneMapping=T.ACESFilmicToneMapping;renderer.toneMappingExposure=1.03;
 renderer.setPixelRatio(Math.min(devicePixelRatio,1.5));
 const scene=new T.Scene();scene.background=new T.Color(0x090e0c);scene.fog=new T.FogExp2(0x101714,.055);
 const pmrem=new T.PMREMGenerator(renderer);const room=new RoomEnvironment();const env=pmrem.fromScene(room,.09);scene.environment=env.texture;scene.environmentIntensity=.20;room.dispose();pmrem.dispose();
 const camera=new T.PerspectiveCamera(58,1,.035,65);const pivot=new T.Group();pivot.position.set(layout.camera.x,layout.camera.y,layout.camera.z);pivot.add(camera);scene.add(pivot);
 camera.rotation.x=-.045;
 const m=makeMaterials(),hallTube=m.tube.clone(),cab=new T.Group(),hall=new T.Group(),shaft=new T.Group();
 scene.add(cab,hall,shaft);
 const box=(parent,mat,w,h,d,x,y,z)=>{const mesh=new T.Mesh(new T.BoxGeometry(w,h,d),mat);mesh.position.set(x,y,z);parent.add(mesh);return mesh;};
 const plate=(parent,mat,w,h,x,y,z,rot=0)=>{const mesh=new T.Mesh(new T.PlaneGeometry(w,h),mat);mesh.position.set(x,y,z);mesh.rotation.y=rot;parent.add(mesh);return mesh;};
 const tube=(parent,mat,a,b,r=.019)=>{const p=new T.Vector3(...a),q=new T.Vector3(...b),v=q.clone().sub(p);const o=new T.Mesh(new T.CylinderGeometry(r,r,v.length(),10),mat);o.position.copy(p.add(q).multiplyScalar(.5));o.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),v.normalize());parent.add(o);return o;};
 const screw=(parent,x,y,z,side=0)=>{const o=new T.Mesh(new T.CylinderGeometry(.013,.013,.007,8),m.rail);o.rotation.x=Math.PI/2;o.rotation.y=side;o.position.set(x,y,z);parent.add(o);};
 const C=layout.cabin,D=layout.door,H=layout.corridor;
 // Continuous cabin: front at Z=0, back at Z=4.55, corridor extends toward -Z.
 box(cab,m.rubber,3.7,.10,C.depth,0,-.05,C.depth/2);
 box(cab,m.darkSteel,3.7,.10,C.depth,0,C.height+.05,C.depth/2);
 for(const sign of [-1,1]){
 const x=sign*C.halfWidth;
 box(cab,m.darkSteel,.11,C.height,C.depth,x,C.height/2,C.depth/2);
 for(let j=0;j<3;j++){
 const z=.77+j*1.51;box(cab,m.steel,.035,2.38,1.46,x-sign*.068,1.35,z);
 box(cab,m.black,.044,2.38,.013,x-sign*.092,1.35,z+.735);
 }
 box(cab,m.black,.08,.15,C.depth,x-sign*.07,.075,C.depth/2);
 box(cab,m.frame,.07,.10,C.depth,x-sign*.08,2.51,C.depth/2);
 // Rails, standoffs, lower kick panels and vertical corner trim.
 tube(cab,m.rail,[x-sign*.19,.94,.75],[x-sign*.19,.94,4.08],.035);
 for(const z of [.81,2.45,4.02])tube(cab,m.frame,[x-sign*.09,.94,z],[x-sign*.19,.94,z],.027);
 box(cab,m.darkSteel,.045,.37,C.depth-.12,x-sign*.095,.22,C.depth/2);
 box(cab,m.frame,.10,2.48,.10,x-sign*.07,1.27,4.45);
 }
 // Rear wall panels and inset service hatch.
 box(cab,m.darkSteel,3.7,C.height,.12,0,C.height/2,C.depth);
 for(let i=-1;i<=1;i++)box(cab,m.steel,1.18,2.32,.035,i*1.22,1.35,C.depth-.078);
 box(cab,m.black,1.0,.77,.042,0,1.83,C.depth-.103);
 box(cab,m.darkSteel,.91,.68,.045,0,1.83,C.depth-.132);
 plate(cab,label(['SERVICE ACCESS','AUTHORIZED PERSONNEL'],{size:30}),.70,.25,0,1.87,C.depth-.16,Math.PI);
 for(const x of [-.41,.41])for(const y of [1.53,2.13])screw(cab,x,y,C.depth-.16);
 tube(cab,m.rail,[-1.56,.94,4.34],[1.56,.94,4.34],.035);
 for(const x of [-1.48,0,1.48])tube(cab,m.frame,[x,.94,4.34],[x,.94,4.44],.027);
 // Rear vent with black recess and actual slats.
 box(cab,m.black,1.03,.28,.045,0,2.30,4.44);
 for(let k=0;k<7;k++)box(cab,m.frame,.99,.019,.035,0,2.18+k*.039,4.406);
 plate(cab,label(['CONTAINMENT TRANSPORT','CAR 07 / LOAD 15'],{size:34}),.73,.33,1.08,1.74,4.429,Math.PI);
 plate(cab,label(['DO NOT HOLD','THE DOORS'],{background:'#50472e',ink:'#d9c8a3',size:42}),.56,.28,-1.11,1.73,4.429,Math.PI);
 // Front jamb with a real doorway, side pockets, header and sill.
 for(const sign of [-1,1]){
 box(cab,m.darkSteel,.92,2.52,.055,sign*1.43,1.26,.144);
 box(cab,m.darkSteel,.92,2.52,.055,sign*1.43,1.26,-.10);
 box(cab,m.frame,.08,D.height,.24,sign*(D.opening/2+.04),D.height/2,.11);
 box(cab,m.steel,.11,D.height+.03,.07,sign*(D.opening/2+.105),D.height/2,.25);
 }
 box(cab,m.darkSteel,3.7,.42,.24,0,2.43,.035);
 box(cab,m.frame,2.03,.10,.20,0,D.height+.05,.10);
 box(cab,m.rail,1.95,.035,.29,0,.017,.065);
 for(let j=0;j<6;j++)box(cab,m.black,1.91,.004,.007,0,.037,-.04+j*.034);
 const doors=[];
 for(const sign of [-1,1]){
 const group=new T.Group();cab.add(group);doors.push(group);group.position.z=.02;
 const w=D.panelWidth,h=D.height,ww=D.windowWidth,b=D.windowBottom,wh=D.windowHeight;
 // Build the leaf around an actual empty aperture. No opaque mesh behind glass.
 const side=(w-ww)/2;
 for(const x of [-(ww+side)/2,(ww+side)/2])box(group,m.steel,side,h,.075,x,h/2,0);
 box(group,m.steel,ww,b,.075,0,b/2,0);
 box(group,m.steel,ww,h-b-wh,.075,0,b+wh+(h-b-wh)/2,0);
 for(const x of [-ww/2,ww/2])box(group,m.doorSeal,.028,wh+.055,.093,x,b+wh/2,0);
 for(const y of [b,b+wh])box(group,m.frame,ww+.045,.030,.093,0,y,0);
 const g=box(group,m.glass,ww-.028,wh-.03,.009,0,b+wh/2,0);g.renderOrder=2;
 // Wired safety glazing, diagonal grid of fine lines clipped to the aperture.
 const points=[],hw=(ww-.039)/2,hh=(wh-.038)/2;
 for(const slope of [-1,1])for(let intercept=-.62;intercept<.63;intercept+=.085){
 let x0=-hw,x1=hw;const y0=(x0*slope+intercept),y1=(x1*slope+intercept);
 if(Math.max(y0,y1)<-hh||Math.min(y0,y1)>hh)continue;
 if(slope>0){x0=Math.max(x0,-hh-intercept);x1=Math.min(x1,hh-intercept);}
 else{x0=Math.max(x0,intercept-hh);x1=Math.min(x1,intercept+hh);}
 if(x1>x0)points.push(x0,b+wh/2+slope*x0+intercept,.012,x1,b+wh/2+slope*x1+intercept,.012);
 }
 const geom=new T.BufferGeometry();geom.setAttribute('position',new T.Float32BufferAttribute(points,3));
 group.add(new T.LineSegments(geom,new T.LineBasicMaterial({color:0x566059,transparent:true,opacity:.33,depthWrite:false})));
 box(group,m.doorSeal,.016,h,.079,sign===-1?w/2-.009:-w/2+.009,h/2,0);
 box(group,m.darkSteel,w,.17,.013,0,.115,.045);
 for(const x of [-.39,.39])for(const y of [.25,2.10])screw(group,x,y,.043);
 }
 // Diegetic front display and controls.
 const display=floorDisplay();
 box(cab,m.black,.77,.285,.064,0,2.43,.185);
 plate(cab,display.mat,.70,.23,0,2.43,.221);
 box(cab,m.black,.32,.81,.065,1.39,1.27,.17);
 box(cab,m.steel,.285,.76,.04,1.39,1.27,.212);
 plate(cab,label(['CAR 07','EMERGENCY'],{size:45}),.245,.14,1.39,1.53,.237);
 for(const y of [1.12,1.29]){box(cab,m.frame,.105,.105,.024,1.39,y,.245);box(cab,y===1.12?m.amber:m.black,.072,.072,.025,1.39,y,.259);}
 plate(cab,label(['CLOSE'],{size:70}),.16,.055,1.39,1.005,.236);
 plate(cab,label(['SITE 0','MEDICAL CONTAINMENT'],{size:36}),.58,.25,-1.40,1.73,.154);
 // Ceiling fluorescent housing and guard; emergency fixture separate.
 box(cab,m.black,.58,.10,1.74,0,2.53,2.15);
 box(cab,m.frame,.52,.065,1.66,0,2.46,2.15);
 for(const x of [-.13,.13])box(cab,m.tube,.072,.054,1.49,x,2.408,2.15);
 for(let z=1.39;z<2.98;z+=.19)tube(cab,m.frame,[-.25,2.365,z],[.25,2.365,z],.009);
 for(const x of [-.26,.26])tube(cab,m.frame,[x,2.365,1.35],[x,2.365,2.95],.015);
 box(cab,m.black,.34,.12,.21,0,2.49,4.03);
 box(cab,m.redTube,.27,.075,.15,0,2.405,4.03);
 const main=new T.PointLight(0xd7e7d5,24,8,2);main.position.set(0,2.32,2.15);cab.add(main);
 const fill=new T.PointLight(0xa8c1b6,5,5,2);fill.position.set(0,1.95,.8);cab.add(fill);
 const red=new T.PointLight(0xe02925,0,7,2);red.position.set(0,2.3,4.02);cab.add(red);
 const hemi=new T.HemisphereLight(0xa6b4a8,0x242b25,.25);scene.add(hemi);
 // Corridor: individually modeled bays, door recesses, overhead services, equipment.
 box(hall,m.ground,3.24,.09,H.length,0,-.055,-H.length/2-.15);
 box(hall,m.cement,3.24,.10,H.length,0,H.height+.05,-H.length/2-.15);
 for(let i=0;i<8;i++){
 const z=-2.1-i*4;
 for(const sign of [-1,1]){
 const x=sign*H.halfWidth;
 box(hall,m.greenTile,.12,1.07,4,x,.535,z);
 box(hall,m.whiteTile,.12,1.76,4,x,1.95,z);
 box(hall,m.frame,.045,.055,4,x-sign*.08,1.08,z);
 box(hall,m.darkSteel,.045,.10,4,x-sign*.085,.05,z);
 box(hall,m.cement,.20,H.height,.19,x-sign*.065,H.height/2,z+2);
 // Closed recessed service-door panels along the walls; no false open passages.
 if(i%2===0){
 box(hall,m.frame,.06,2.17,1.17,x-sign*.098,1.13,z-.24);
 box(hall,m.darkSteel,.065,2.04,1.04,x-sign*.133,1.08,z-.24);
 box(hall,m.black,.075,.46,.24,x-sign*.171,1.58,z-.24);
 box(hall,m.glass,.008,.42,.20,x-sign*.214,1.58,z-.24);
 box(hall,m.rail,.05,.04,.19,x-sign*.201,1.03,z-.59);
 }
 }
 box(hall,m.cement,3.2,.16,.20,0,2.70,z+2);
 box(hall,m.frame,.55,.075,1.16,0,2.73,z-.05);
 if(i!==4&&i!==7){
 box(hall,hallTube,.30,.037,1.04,0,2.675,z-.05);
 const l=new T.PointLight(i===2?0xb0c8ad:0xc3d9cc,i===5?9:21,8,2);l.position.set(0,2.54,z);hall.add(l);
 }
 }
 for(const x of [-1.20,1.20])tube(hall,m.rail,[x,2.63,-.55],[x,2.63,-32],.032);
 for(const sign of [-1,1]){
 box(hall,m.greenTile,.12,1.07,1.10,sign*H.halfWidth,.535,-32.65);
 box(hall,m.whiteTile,.12,1.76,1.10,sign*H.halfWidth,1.95,-32.65);
 }
 box(hall,m.darkSteel,3.23,2.83,.12,0,1.415,-33.2);
 box(hall,m.black,1.48,2.29,.13,0,1.145,-33.10);
 plate(hall,label(['WARD C','ISOLATION'],{size:46}),.72,.28,0,2.46,-33.01);
 // Gurney parked off center, with real tubular frame and castors.
 const cart=new T.Group();cart.position.set(-1.02,0,-7.9);hall.add(cart);
 box(cart,m.darkSteel,.66,.10,1.68,0,.67,0);box(cart,m.whiteTile,.60,.09,1.58,0,.765,0);
 for(const x of [-.26,.26])for(const z of [-.65,.65]){
 tube(cart,m.rail,[x,.14,z],[x,.65,z],.025);const wheel=new T.Mesh(new T.CylinderGeometry(.085,.085,.055,12),m.black);wheel.rotation.z=Math.PI/2;wheel.position.set(x,.095,z);cart.add(wheel);
 }
 for(const x of [-.29,.29])tube(cart,m.rail,[x,.84,-.69],[x,.84,.69],.018);
 // Separate shaft surfaces move behind door glazing during descent.
 box(shaft,m.darkSteel,3.6,7,.18,0,2.0,-.64);
 for(let i=0;i<11;i++){box(shaft,m.frame,3.65,.055,.08,0,-1+i*.64,-.53);}
 for(const x of [-1.04,1.04])box(shaft,m.rail,.065,7,.06,x,2,-.50);
 shaft.visible=false;
 const shaftLight=new T.PointLight(0x7c9487,4,4,2);shaftLight.position.set(0,1.8,-.25);shaft.add(shaftLight);
 function resize(w,h){if(w<1||h<1)return;renderer.setSize(w,h,false);camera.aspect=w/h;camera.fov=verticalFov(w/h);camera.updateProjectionMatrix();}
 function render(state){
 const p=doorPose(state.doorProgress);doors[0].position.x=p.left;doors[1].position.x=p.right;
 pivot.rotation.y=state.cameraAngle*Math.PI/180;
 const descent=state.phase==='descent';shaft.visible=descent;hall.visible=!descent;
 shaft.position.y=descent?((state.now||0)*.0017)%.64:0;
 display.update(state.floor??10,descent);
 const l=lightingState(state.brownout,state.reducedFlash);main.intensity=24*l.main;fill.intensity=5*l.main;red.intensity=18*l.red;
 m.tube.color.setRGB(.77*l.main,.85*l.main,.77*l.main);m.redTube.color.setRGB(.28+.65*l.red,.045,.04);
 scene.environmentIntensity=.20*Math.max(.18,l.main);hemi.intensity=.25*Math.max(.18,l.main);
 renderer.render(scene,camera);
 }
 function dispose(){
 const geometries=new Set(),materials=new Set(),textures=new Set();
 scene.traverse(o=>{if(o.geometry)geometries.add(o.geometry);if(o.material)for(const mat of Array.isArray(o.material)?o.material:[o.material]){materials.add(mat);for(const v of Object.values(mat))if(v?.isTexture)textures.add(v);}});
 geometries.forEach(g=>g.dispose());materials.forEach(mat=>mat.dispose());textures.forEach(t=>t.dispose());env.dispose();renderer.dispose();
 }
 return {render,resize,dispose,renderer};
}
