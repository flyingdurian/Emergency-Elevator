// Review-only anatomical material experiment. Uses existing source pixels;
// no replacement sprite, painted black disc, or new authored anatomical art.
const clamp=(v,a=0,b=1)=>Math.max(a,Math.min(b,v));
export function cavityGeometry(anchor,kind,progress){
 const p=clamp(progress),f=anchor.face,h=anchor.h;
 if(kind==='head')return {x:f.x,y:f.y+f.h*.48,rx:f.w*.34*p,ry:f.h*.34*p};
 return {x:anchor.head.x,y:anchor.top+h*.31,rx:Math.min(h*.085,anchor.head.w*.46)*p,ry:h*.092*p};
}
function outline(a,seed){
 return 1+.075*Math.sin(a*3+seed)+.045*Math.sin(a*7-seed*.7)+.027*Math.cos(a*11+seed);
}
export function applyCavity(data,w,h,geometry,kind,phase=0){
 const {x,y,rx,ry}=geometry;if(rx<1.5||ry<1.5)return false;
 const margin=1.26,src=new Uint8ClampedArray(data);
 const pixel=(X,Y)=>(Math.max(0,Math.min(h-1,Math.round(Y)))*w+Math.max(0,Math.min(w-1,Math.round(X))))*4;
 // Reject unsafe placement at an existing silhouette edge or transparent prop gap.
 for(let j=0;j<24;j++){const a=j*Math.PI/12,r=outline(a,kind==='head'?2:4)*1.12;if(src[pixel(x+rx*r*Math.cos(a),y+ry*r*Math.sin(a))+3]<150)return false;}
 for(let yy=Math.max(0,Math.floor(y-ry*margin));yy<Math.min(h,Math.ceil(y+ry*margin));yy++)for(let xx=Math.max(0,Math.floor(x-rx*margin));xx<Math.min(w,Math.ceil(x+rx*margin));xx++){
  const u=(xx+.5-x)/rx,v=(yy+.5-y)/ry,a=Math.atan2(v,u),r=Math.hypot(u,v)/outline(a,kind==='head'?2:4);
  if(r>1.13)continue;const i=(yy*w+xx)*4;if(src[i+3]<20)continue;
  // Preserve the outer source color and detail, shade inward into an uneven rim.
  const rim=clamp((1.13-r)/.16),edge=pixel(x+rx*1.11*Math.cos(a),y+ry*1.11*Math.sin(a));
  const shade=.57+.21*Math.sin(a+.6)+.055*Math.sin(a*9);
  if(kind==='head'){
   const inner=.76,coverage=clamp((r-inner)*Math.min(rx,ry)*1.1+.5);
   if(coverage===0){data.fill(0,i,i+4);continue;}
   const lip=clamp(1-Math.abs(r-.95)/.085),innerWall=clamp((r-.76)/.22),mix=rim;
   for(let c=0;c<3;c++){const color=src[edge+c]*(.36+.48*innerWall)*shade+(c===0?18:5)+lip*(c===0?24:15);data[i+c]=Math.round(src[i+c]*(1-mix)+color*mix);}
   data[i+3]=Math.round(src[i+3]*coverage);
  }else{
   // Recessed, opaque torso interior with source cloth/tissue shading. Not a
   // through-hole: only the head mutation exposes the moving world behind it.
   // A defined outer lip, recessed wall and dark interior rather than a diffuse stain.
   const deep=clamp((.91-r)/.16),lip=clamp(1-Math.abs(r-.98)/.07),breath=.95+.05*Math.sin(phase*Math.PI/4+v*3);
   const detail=.65+.35*src[i]/255,texture=(Math.sin(a*9+v*7)+1)*.5;
   const target=[(39+texture*13)*breath*detail,10+texture*6,13+texture*5];
   for(let c=0;c<3;c++){const wall=src[edge+c]*shade+(c===0?14:4)+lip*(c===0?29:16),t=wall*(1-deep)+target[c]*deep;data[i+c]=Math.round(src[i+c]*(1-rim)+t*rim);}
  }
 }
 return true;
}
export function drawCavityMaterial(ctx,atlas,frame,rect,mask,progress,pose){
 const a=atlas.anchors[frame],applied=[];
 for(const [bit,kind,id] of [[524288,'head','head-through-hole'],[1048576,'chest','chest-cavity']]){
  if(!(mask&bit)||progress<=0)continue;
  const g=cavityGeometry(a,kind,progress),x0=Math.floor(rect.x+g.x-g.rx*1.3-2),y0=Math.floor(rect.y+g.y-g.ry*1.3-2),w=Math.ceil(g.rx*2.6+5),h=Math.ceil(g.ry*2.6+5);
  if(w<4||h<4||x0<0||y0<0||x0+w>ctx.canvas.width||y0+h>ctx.canvas.height)continue;
  const im=ctx.getImageData(x0,y0,w,h);
  if(applyCavity(im.data,w,h,{...g,x:rect.x+g.x-x0,y:rect.y+g.y-y0},kind,pose)){ctx.putImageData(im,x0,y0);applied.push(id);}
 }
 return applied;
}

// Independent authored raster, fitted to the existing chest socket. The source-atop pass cannot expose the hallway.
export function authoredChestRect(anchor,rect,progress){const p=clamp(progress);if(p<=0)return null;const g=cavityGeometry(anchor,'chest',1),growth=.30+.70*Math.sqrt(p),w=g.rx*2.30*growth,h=g.ry*2.32*growth;return {x:rect.x+g.x-w/2,y:rect.y+g.y-h/2,w,h,opacity:Math.min(1,p*2.4)};}
export function drawAuthoredChest(ctx,atlas,frame,rect,progress,part){const q=authoredChestRect(atlas.anchors[frame],rect,progress);if(!q||!part?.image)return false;const cx=Math.round(q.x+q.w/2),cy=Math.round(q.y+q.h/2);if(cx<0||cy<0||cx>=ctx.canvas.width||cy>=ctx.canvas.height||ctx.getImageData(cx,cy,1,1).data[3]<150)return false;ctx.save();ctx.globalCompositeOperation='source-atop';ctx.globalAlpha=q.opacity;ctx.drawImage(part.image,q.x,q.y,q.w,q.h);ctx.restore();return true;}

// Separate art direction: broad thoracic breakout with individually authored ribs.
// Keep body silhouette and opaque cavity so a new mutation cannot make selection unfair.
export function ribBreakoutRect(anchor,rect,progress){const p=clamp(progress);if(p<=0)return null;const growth=.44+.56*Math.sqrt(p),w=Math.min(anchor.h*.225,anchor.head.w*1.64)*growth,h=anchor.h*.285*growth;return {x:rect.x+anchor.head.x-w/2,y:rect.y+anchor.top+anchor.h*.32-h/2,w,h,opacity:Math.min(1,p*2.8)};}
export function drawRibBreakout(ctx,atlas,frame,rect,progress,part){const q=ribBreakoutRect(atlas.anchors[frame],rect,progress);if(!q||!part?.image)return false;const x=Math.round(q.x+q.w/2),y=Math.round(q.y+q.h/2);if(x<0||y<0||x>=ctx.canvas.width||y>=ctx.canvas.height||ctx.getImageData(x,y,1,1).data[3]<150)return false;ctx.save();ctx.globalCompositeOperation='source-atop';ctx.globalAlpha=q.opacity;ctx.drawImage(part.image,q.x,q.y,q.w,q.h);ctx.restore();return true;}
