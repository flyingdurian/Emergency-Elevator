import {drawRunner,runnerProjection} from './character-atlas.mjs';

// Allocate the renderer scratch surface only when drawing. Pure projection/tests
// can import the compositor in Node without a DOM; browser visuals stay unchanged.
let scratch=null;
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
const smooth=t=>{const x=clamp(t,0,1);return x*x*(3-2*x);};
const mix=(a,b,t)=>a+(b-a)*t;

function bounds(data,w,h){
 let minX=w,minY=h,maxX=0,maxY=0,found=false;
 for(let y=0;y<h;y++)for(let x=0;x<w;x++)if(data[(y*w+x)*4+3]>40){found=true;if(x<minX)minX=x;if(y<minY)minY=y;if(x>maxX)maxX=x;if(y>maxY)maxY=y;}
 return found?{minX,minY,maxX,maxY}:null;
}

function rotate(x,y,cx,cy,ang){
 const dx=x-cx,dy=y-cy,c=Math.cos(ang),s=Math.sin(ang);
 return {x:cx+dx*c-dy*s,y:cy+dx*s+dy*c};
}

function deform(x,y,box,amount,now){
 const h=box.maxY-box.minY+1,w=box.maxX-box.minX+1,cx=(box.minX+box.maxX)/2;
 const v=clamp((y-box.minY)/h,0,1),u=(x-cx)/(w*.5);
 let px=x,py=y;
 const hip=box.minY+h*.56,neckY=box.minY+h*.21;

 if(v>.54){
  const leg=smooth((v-.54)/.46),side=u<0?-1:1;
  const knee=Math.sin(Math.PI*clamp((v-.58)/.28,0,1));
  px+=side*amount*w*.22*leg;
  px-=side*amount*w*.09*knee;
  py+=amount*h*.04*knee;
  py+=amount*h*.03*(1-leg*.3);
 }

 if(v>.18&&v<.58){
  const rise=smooth((.58-v)/.40);
  px+=amount*w*.08*rise;
  py+=amount*h*.07*rise;
  const bend=rotate(px,py,cx+amount*w*.03,hip,amount*.16*rise);
  px=mix(px,bend.x,rise);py=mix(py,bend.y,rise);
 }

 if(v>.26&&v<.62&&Math.abs(u)>.32){
  const side=u<0?-1:1,weight=smooth((Math.abs(u)-.32)/.18)*.9;
  const shoulderX=cx+side*w*.18+amount*w*.04,shoulderY=box.minY+h*.30+amount*h*.04;
  const swung=rotate(px,py,shoulderX,shoulderY,side*amount*.62);
  px=mix(px,swung.x+side*amount*w*.05,weight);
  py=mix(py,swung.y+amount*h*.05,weight);
 }

 if(v<.22){px=x;py=y;}

 px+=amount*Math.sin(now*.07+v*9)*.7;
 py+=amount*Math.cos(now*.085+u*4)*.45;
 return {x:px,y:py};
}

function drawTriangle(ctx,image,s0,s1,s2,d0,d1,d2){
 const denom=s0.x*(s1.y-s2.y)+s1.x*(s2.y-s0.y)+s2.x*(s0.y-s1.y);
 if(Math.abs(denom)<.01)return;
 const m11=(d0.x*(s1.y-s2.y)+d1.x*(s2.y-s0.y)+d2.x*(s0.y-s1.y))/denom;
 const m12=(d0.y*(s1.y-s2.y)+d1.y*(s2.y-s0.y)+d2.y*(s0.y-s1.y))/denom;
 const m21=(d0.x*(s2.x-s1.x)+d1.x*(s0.x-s2.x)+d2.x*(s1.x-s0.x))/denom;
 const m22=(d0.y*(s2.x-s1.x)+d1.y*(s0.x-s2.x)+d2.y*(s1.x-s0.x))/denom;
 const dx=(d0.x*(s1.x*s2.y-s2.x*s1.y)+d1.x*(s2.x*s0.y-s0.x*s2.y)+d2.x*(s0.x*s1.y-s1.x*s0.y))/denom;
 const dy=(d0.y*(s1.x*s2.y-s2.x*s1.y)+d1.y*(s2.x*s0.y-s0.x*s2.y)+d2.y*(s0.x*s1.y-s1.x*s0.y))/denom;
 ctx.save();
 ctx.beginPath();ctx.moveTo(d0.x,d0.y);ctx.lineTo(d1.x,d1.y);ctx.lineTo(d2.x,d2.y);ctx.closePath();ctx.clip();
 ctx.transform(m11,m12,m21,m22,dx,dy);
 ctx.drawImage(image,0,0);
 ctx.restore();
}

function drawMesh(ctx,src,box,amount,now){
 const cols=14,rows=26,pts=[],headRow=Math.round(rows*.20);
 for(let row=0;row<=rows;row++){
  pts[row]=[];
  for(let col=0;col<=cols;col++){
   const x=box.minX+(box.maxX-box.minX)*col/cols,y=box.minY+(box.maxY-box.minY)*row/rows;
   pts[row][col]={s:{x,y},d:deform(x,y,box,amount,now)};
  }
 }
 for(let row=headRow;row<rows;row++)for(let col=0;col<cols;col++){
  const a=pts[row][col],b=pts[row][col+1],c=pts[row+1][col],d=pts[row+1][col+1];
  drawTriangle(ctx,src,a.s,b.s,c.s,a.d,b.d,c.d);
  drawTriangle(ctx,src,b.s,d.s,c.s,b.d,d.d,c.d);
 }
}

function drawHead(ctx,src,box,amount,now){
 const h=box.maxY-box.minY+1,w=box.maxX-box.minX+1,cx=(box.minX+box.maxX)/2;
 const neckY=box.minY+h*.23,neck=deform(cx,neckY,box,amount,now);
 const tilt=-amount*(0.82+Math.sin(now*.045)*0.03);
 ctx.save();
 ctx.translate(neck.x-amount*w*.02,neck.y+amount*h*.01);
 ctx.rotate(tilt);
 ctx.translate(-cx,-neckY);
 ctx.beginPath();
 ctx.rect(box.minX-6,box.minY-6,w+12,h*.30);
 ctx.clip();
 ctx.drawImage(src,0,0);
 ctx.restore();
}

function motionMarks(ctx,projection,amount,now){
 if(amount<.2)return;
 const {cx,feet,body}=projection;
 ctx.save();ctx.strokeStyle='rgba(236,232,224,'+(0.22+amount*.3)+')';ctx.lineWidth=1.5;
 const marks=[[-.36,-.58],[.34,-.52],[-.30,-.18],[.32,-.12],[-.24,.10],[.26,.16]];
 for(let i=0;i<marks.length;i++){
  const [ux,uy]=marks[i],pulse=Math.sin(now*.04+i)*3*amount;
  const x=cx+ux*body+pulse,y=feet+uy*body;
  ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(x+ux*12*amount,y+9*amount);ctx.stroke();
 }
 ctx.restore();
}

export function drawUncannyRunner(ctx,atlas,r,aperture,portalY,now,options={}){
 const amount=clamp(r.uncanny??0,0,1);
 if(amount<.02)return drawRunner(ctx,atlas,r,aperture,portalY,now,options);
 const projection=runnerProjection(r,aperture,portalY);
 const canvas=ctx.canvas;
 if(!scratch)scratch=document.createElement('canvas');
 if(scratch.width!==canvas.width||scratch.height!==canvas.height){scratch.width=canvas.width;scratch.height=canvas.height;}
 const g=scratch.getContext('2d',{willReadFrequently:true});
 g.setTransform(1,0,0,1,0,0);g.clearRect(0,0,scratch.width,scratch.height);
 const frame=drawRunner(g,atlas,{...r,uncanny:0,contact:false,impactPose:undefined},aperture,portalY,now,{...options,mask:0});
 const box=bounds(g.getImageData(0,0,scratch.width,scratch.height).data,scratch.width,scratch.height);
 if(!box){drawRunner(ctx,atlas,r,aperture,portalY,now,options);return frame;}
 ctx.save();
 ctx.imageSmoothingEnabled=true;
 drawMesh(ctx,scratch,box,amount,now);
 drawHead(ctx,scratch,box,amount,now);
 ctx.restore();
 motionMarks(ctx,projection,amount,now);
 return frame;
}
