// Pilot: one connected source-pixel arm mesh, not independently clipped limbs.
// Native neutral frame 0 only. Source sleeve seam and full hand traced per identity.
// The approved Russian schoolgirl and existing authored/native rigs are untouched.
export const CONTINUOUS_DISTRESS=Object.freeze({
 'athletic-man':{s:[70,110],e:[61,172],rows:[[96,60,79],[112,54,83],[140,50,78],[174,47,73],[203,47,70],[231,47,67],[250,46,68],[269,47,68]]},
 'athletic-woman':{s:[80,120],e:[66,175],rows:[[110,69,85],[124,65,88],[148,60,80],[177,55,75],[204,54,71],[232,49,68],[252,49,68],[271,49,68]]},
 salaryman:{s:[68,111],e:[57,174],rows:[[98,59,77],[114,53,81],[145,49,74],[176,45,68],[204,44,66],[228,43,65],[248,43,64],[268,43,64]]},
 'delivery-man':{s:[70,108],e:[55,178],rows:[[96,58,79],[113,48,83],[145,43,73],[178,38,70],[208,36,65],[235,37,64],[252,38,64],[270,39,64]]},
 'japanese-schoolboy':{s:[72,114],e:[57,178],rows:[[101,62,83],[120,52,85],[150,47,76],[178,43,70],[209,42,66],[236,42,65],[253,43,65],[269,43,65]]}
});
const smooth=t=>{t=Math.max(0,Math.min(1,t));return t*t*(3-2*t);};
const mix=(a,b,t)=>a+(b-a)*t;
const turn=([x,y],[ox,oy],a)=>[ox+(x-ox)*Math.cos(a)-(y-oy)*Math.sin(a),oy+(x-ox)*Math.sin(a)+(y-oy)*Math.cos(a)];
// Outward/same-side lift; avoid the rejected cross-chest pose. Limited
// projected angle range to preserve full-length forearm and hand inside cell.
const BEATS=[[0,0],[-.04,2.78],[-.07,2.92],[-.03,2.78],[.02,2.88],[-.08,2.96],[-.13,2.83],[0,0]];
export function continuousPoint(role,frame,p){
 const {s,e}=CONTINUOUS_DISTRESS[role],[a,b]=BEATS[frame];
 if(!a&&!b)return p.slice();
 const upper=turn(p,s,a),lower=turn(turn(p,e,b),s,a);
 const bend=smooth((p[1]-e[1]+20)/40);
 const shoulder=smooth((p[1]-s[1]+10)/24);
 return [mix(p[0],mix(upper[0],lower[0],bend),shoulder),mix(p[1],mix(upper[1],lower[1],bend),shoulder)];
}
export function continuousRows(role){
 const rows=CONTINUOUS_DISTRESS[role].rows,out=[];
 for(let i=0;i<rows.length-1;i++){const [y,l,r]=rows[i],[Y,L,R]=rows[i+1];for(let k=y;k<Y;k+=3){const t=(k-y)/(Y-y);out.push([k,mix(l,L,t),mix(r,R,t)]);}}
 out.push(rows.at(-1));return out;
}
function path(g,rows){g.beginPath();g.moveTo(rows[0][1],rows[0][0]);for(const [y,l] of rows.slice(1))g.lineTo(l,y);for(const [y,,r] of [...rows].reverse())g.lineTo(r,y);g.closePath();}
function canvas(w,h){const c=document.createElement('canvas');c.width=w;c.height=h;return c;}
function triangle(dst,src,w,h,a,b){
 const [p,q,r]=b,det=(q[1]-r[1])*(p[0]-r[0])+(r[0]-q[0])*(p[1]-r[1]);if(Math.abs(det)<.001)return;
 const x0=Math.max(0,Math.floor(Math.min(...b.map(v=>v[0])))),x1=Math.min(w-1,Math.ceil(Math.max(...b.map(v=>v[0]))));
 const y0=Math.max(0,Math.floor(Math.min(...b.map(v=>v[1])))),y1=Math.min(h-1,Math.ceil(Math.max(...b.map(v=>v[1]))));
 for(let y=y0;y<=y1;y++)for(let x=x0;x<=x1;x++){
  const X=x+.5,Y=y+.5,u=((q[1]-r[1])*(X-r[0])+(r[0]-q[0])*(Y-r[1]))/det,v=((r[1]-p[1])*(X-r[0])+(p[0]-r[0])*(Y-r[1]))/det,k=1-u-v;
  if(Math.min(u,v,k)<-.001)continue;
  const sx=Math.max(0,Math.min(w-1,Math.floor(a[0][0]*u+a[1][0]*v+a[2][0]*k))),sy=Math.max(0,Math.min(h-1,Math.floor(a[0][1]*u+a[1][1]*v+a[2][1]*k)));
  const si=(sy*w+sx)*4,di=(y*w+x)*4;if(src[si+3]&&src[si+3]>=dst[di+3])dst.set(src.subarray(si,si+4),di);
 }
}
export function buildContinuousDistress(walk){
 const role=walk.role,meta=CONTINUOUS_DISTRESS[role];if(!meta||walk.cellWidth!==224||walk.cellHeight!==448)return null;
 const w=walk.cellWidth,h=walk.cellHeight,source=canvas(w,h),sg=source.getContext('2d');sg.drawImage(walk.image,0,0,w,h,0,0,w,h);
 const rows=continuousRows(role),arm=canvas(w,h),ag=arm.getContext('2d');path(ag,rows);ag.clip();ag.drawImage(source,0,0);
 const pixels=ag.getImageData(0,0,w,h).data;
 const base=canvas(w,h),bg=base.getContext('2d');bg.drawImage(source,0,0);bg.globalCompositeOperation='destination-out';
 // Preserve the shoulder attachment and leave a small overlap at the root.
 path(bg,rows.filter(r=>r[0]>=meta.s[1]+3));bg.fill();
 const out=canvas(w*4,h*2),og=out.getContext('2d');
 for(let frame=0;frame<8;frame++){
  if(frame===0||frame===7){og.drawImage(source,(frame%4)*w,Math.floor(frame/4)*h);continue;}
  const posed=canvas(w,h),pg=posed.getContext('2d'),im=pg.createImageData(w,h);
  for(let i=0;i<rows.length-1;i++){
   const [y,l,r]=rows[i],[Y,L,R]=rows[i+1],a=[[l,y],[r,y],[R,Y],[L,Y]],b=a.map(p=>continuousPoint(role,frame,p));
   for(const ids of [[0,1,2],[0,2,3]])triangle(im.data,pixels,w,h,ids.map(j=>a[j]),ids.map(j=>b[j]));
  }
  pg.putImageData(im,0,0);const x=(frame%4)*w,y=Math.floor(frame/4)*h;
  og.drawImage(base,x,y);og.drawImage(posed,x,y);
 }
 return out;
}
