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
export function createCabinYaw(width,height,side,rear){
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
 uniform float yaw,tanHalf,aspect;
 vec3 sampleView(sampler2D tex,vec3 ray,float angle,out float w){
   float c=cos(angle),s=sin(angle),z=ray.z*c+ray.x*s;
   float x=ray.x*c-ray.z*s;
   vec2 q=vec2(x,ray.y*aspect)/(max(z,.001)*tanHalf);
   float edge=max(abs(q.x),abs(q.y));
   w=z>0.?1.-smoothstep(.80,1.00,edge):0.;
   // At face-centered yaw the registered plate has priority across the full viewport.
   w*=1.+5.*(1.-smoothstep(0.,.20,abs(yaw-angle)));
   return texture2D(tex,clamp(vec2(q.x*.5+.5,.5-q.y*.5),0.,1.)).rgb;
 }
 void main(){
   vec3 local=vec3((uv.x*2.-1.)*tanHalf,(uv.y*2.-1.)*tanHalf/aspect,1.);
   float c=cos(yaw),s=sin(yaw);
   vec3 ray=vec3(local.x*c+local.z*s,local.y,local.z*c-local.x*s);
   float a,b,d;
   vec3 f=sampleView(frontTex,ray,0.,a),m=sampleView(sideTex,ray,1.5707963,b),r=sampleView(rearTex,ray,3.14159265,d);
   // Closest-view fallback covers vertical edge rays in the overlap.
   vec3 fallback=ray.z>abs(ray.x)?f: -ray.z>abs(ray.x)?r:m;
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
 gl.uniform1f(gl.getUniformLocation(program,'tanHalf'),T);gl.uniform1f(gl.getUniformLocation(program,'aspect'),width/height);
 const yawLoc=gl.getUniformLocation(program,'yaw');gl.viewport(0,0,width,height);
 return {canvas,render(front,angle){upload(0,front);gl.uniform1f(yawLoc,angle*Math.PI/180);gl.drawArrays(gl.TRIANGLE_STRIP,0,4);}};
}
