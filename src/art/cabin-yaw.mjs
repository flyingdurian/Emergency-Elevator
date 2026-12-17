// Rectilinear camera-ray reprojection from three registered photographic views.
// No full-screen dissolve: each output pixel samples the corresponding viewing ray.
export const HORIZONTAL_FOV=100;
const T=Math.tan(HORIZONTAL_FOV*Math.PI/360);
export function projectCabinPoint(x,z,y,yaw,width,height){
 const a=yaw*Math.PI/180,c=Math.cos(a),s=Math.sin(a),depth=z*c+x*s;
 if(depth<=.18)return null;
 const lateral=x*c-z*s,f=width/(2*T);
 return {x:width/2+lateral/depth*f,y:height/2+y/depth*f,scale:f/depth,depth};
}
export function createCabinYaw(width,height,side,rear,{pitch=0,pairOnly=false}={}){
 const canvas=document.createElement('canvas');canvas.width=width;canvas.height=height;
 const gl=canvas.getContext('webgl',{alpha:false,antialias:false,preserveDrawingBuffer:true});
 if(!gl)throw Error('Cabin rotation requires WebGL');
 const compile=(type,source)=>{const sh=gl.createShader(type);gl.shaderSource(sh,source);gl.compileShader(sh);if(!gl.getShaderParameter(sh,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(sh));return sh;};
 const program=gl.createProgram();
 gl.attachShader(program,compile(gl.VERTEX_SHADER,'attribute vec2 p; varying vec2 uv; void main(){uv=p*.5+.5;gl_Position=vec4(p,0.,1.);}'));
 gl.attachShader(program,compile(gl.FRAGMENT_SHADER,`
 precision mediump float;
 varying vec2 uv;
 uniform sampler2D frontTex,sideTex,rearTex;
 uniform float yaw,tanHalf,aspect,pitch,pairOnly;
 vec3 sampleView(sampler2D tex,vec3 ray,float angle,out float w){
   float c=cos(angle),s=sin(angle),z=ray.z*c+ray.x*s;
   float x=ray.x*c-ray.z*s;
   float cp=cos(pitch),sp=sin(pitch),vertical=ray.y*cp+z*sp;z=z*cp-ray.y*sp;
   // Bound vertical coverage as in the CPU fallback. The old GPU path
   // clamped uncovered rays to one edge texel, creating long vertical bands.
   vec2 q=vec2(x/(max(z,.001)*tanHalf),vertical*aspect/(max(z,1.)*tanHalf));
   float edge=max(abs(q.x),abs(q.y));
   w=z>0.?1.-smoothstep(.80,1.00,edge):0.;
   // At face-centered yaw the registered plate has priority across the full viewport.
   w*=1.+5.*(1.-smoothstep(0.,.20,abs(yaw-angle)));
   return texture2D(tex,clamp(vec2(q.x*.5+.5,.5-q.y*.5),0.,1.)).rgb;
 }
 void main(){
   vec3 local=vec3((uv.x*2.-1.)*tanHalf,(uv.y*2.-1.)*tanHalf/aspect,1.);
   float c=cos(yaw),s=sin(yaw);
   float cp=cos(pitch),sp=sin(pitch),ly=local.y*cp-local.z*sp,lz=local.z*cp+local.y*sp;
   vec3 ray=vec3(local.x*c+lz*s,ly,lz*c-local.x*s);
   float a,b,d;
   vec3 f=sampleView(frontTex,ray,0.,a),m=sampleView(sideTex,ray,1.5707963,b),r=sampleView(rearTex,ray,3.14159265,d);
   // Closest-view fallback covers vertical edge rays in the overlap.
   a*=1.-pairOnly;
   vec3 fallback=pairOnly>.5?(-ray.z>ray.x?r:m):(ray.z>abs(ray.x)?f: -ray.z>abs(ray.x)?r:m);
   float total=a+b+d;
   gl_FragColor=vec4(total>.001?(f*a+m*b+r*d)/total:fallback,1.);
 }`));
 gl.linkProgram(program);if(!gl.getProgramParameter(program,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(program));
 gl.useProgram(program);
 const buf=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,buf);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,1,-1,-1,1,1,1]),gl.STATIC_DRAW);
 const p=gl.getAttribLocation(program,'p');gl.enableVertexAttribArray(p);gl.vertexAttribPointer(p,2,gl.FLOAT,false,0,0);
 const textures=[0,1,2].map(i=>{const tex=gl.createTexture();gl.activeTexture(gl.TEXTURE0+i);gl.bindTexture(gl.TEXTURE_2D,tex);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.LINEAR);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE);return tex;});
 function upload(i,source){gl.activeTexture(gl.TEXTURE0+i);gl.bindTexture(gl.TEXTURE_2D,textures[i]);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,source);}
 upload(1,side);upload(2,rear);
 for(const [i,name] of ['frontTex','sideTex','rearTex'].entries())gl.uniform1i(gl.getUniformLocation(program,name),i);
 gl.uniform1f(gl.getUniformLocation(program,'pitch'),pitch*Math.PI/180);gl.uniform1f(gl.getUniformLocation(program,'pairOnly'),pairOnly?1:0);
 gl.uniform1f(gl.getUniformLocation(program,'tanHalf'),T);gl.uniform1f(gl.getUniformLocation(program,'aspect'),width/height);
 const yawLoc=gl.getUniformLocation(program,'yaw');gl.viewport(0,0,width,height);
 return {canvas,dispose(){for(const tex of textures)gl.deleteTexture(tex);gl.deleteBuffer(buf);gl.deleteProgram(program);},render(front,angle){if(gl.isContextLost())throw Error('Cabin WebGL context lost');upload(0,front);gl.uniform1f(yawLoc,angle*Math.PI/180);gl.drawArrays(gl.TRIANGLE_STRIP,0,4);if(gl.getError()!==gl.NO_ERROR)throw Error('Cabin WebGL render failed');}};
}

// CPU fallback for unavailable/lost WebGL: photograph ray strips, no drawn
// substitute scenery. Vertical perspective follows the same depth ratio.
export function yawStrip(angle,u){
 const a=angle*Math.PI/180,local=(2*u-1)*T,rx=local*Math.cos(a)+Math.sin(a),rz=Math.cos(a)-local*Math.sin(a);
 let best=null;
 for(const deg of [0,90,180]){
  const p=deg*Math.PI/180,z=rz*Math.cos(p)+rx*Math.sin(p),x=rx*Math.cos(p)-rz*Math.sin(p);
  if(z<=0)continue;
  const sourceU=.5+x/(2*T*z);
  if(sourceU<0||sourceU>1)continue;
  const score=(1-Math.abs(sourceU-.5)*2)*(1+5*Math.max(0,1-Math.abs(angle-deg)/12));
  if(!best||score>best.score)best={deg,sourceU,depth:z,score};
 }
 return best;
}
export function createCabinYawFallback(width,height,side,rear){
 const canvas=document.createElement('canvas');canvas.width=width;canvas.height=height;
 const ctx=canvas.getContext('2d',{alpha:false}),copy=document.createElement('canvas');copy.width=width;copy.height=height;
 const g=copy.getContext('2d',{alpha:false});
 return {canvas,render(front,angle){
  g.drawImage(front,0,0,width,height);
  ctx.fillStyle='#151413';ctx.fillRect(0,0,width,height);
  const strip=Math.max(2,Math.ceil(width/240));
  for(let x=0;x<width;x+=strip){
   const q=yawStrip(angle,(x+strip*.5)/width);if(!q)continue;
   const source=q.deg===0?copy:q.deg===90?side:rear,sw=source.width,sh=source.height;
   const dw=Math.min(strip,width-x),sourceWidth=Math.max(1,sw*dw/width/(q.depth*q.depth)),sourceHeight=sh/Math.max(1,q.depth);
   // Bound vertical sampling to photographed coverage. At oblique rays this
   // trades exact projection for avoiding the stretched one-pixel floor/ceiling.
   const sy=Math.max(0,(sh-sourceHeight)/2),cropH=Math.min(sh,sourceHeight),dh=height*cropH/sourceHeight,dy=(height-dh)/2;
   const sx=Math.max(0,Math.min(sw-sourceWidth,q.sourceU*sw-sourceWidth/2));
   ctx.drawImage(source,sx,sy,Math.min(sw,sourceWidth),cropH,x,dy,dw,dh);
   if(dy>0){ctx.drawImage(source,sx,0,Math.min(sw,sourceWidth),1,x,0,dw,dy+.5);ctx.drawImage(source,sx,sh-1,Math.min(sw,sourceWidth),1,x,height-dy-.5,dw,dy+.5);}
  }
 }};
}
