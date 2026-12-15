import {clearKeyPockets,reconstructContour} from './contour.mjs';
// Repair chroma-key fringe without replacing original line art or filling holes.
// Work on source pixels, once per atlas load, before anchors and undead variants.
const excess=(d,i)=>d[i+1]-Math.max(d[i],d[i+2]);
export function repairSpriteMatte(data,w,h,{solid=true}={}){
 clearKeyPockets(data,w,h);
 const src=new Uint8ClampedArray(data),n=w*h,bad=new Uint8Array(n);
 for(let p=0;p<n;p++){
  const i=p*4,a=src[i+3],g=excess(src,i);
  if(!a)continue;
  // Saturated key remnants occur even at full alpha. Muted green fabric does not.
  if(g>34){bad[p]=1;continue;}
  if(a>=245||g<=14)continue;
  const x=p%w,y=Math.floor(p/w);
  // Low alpha alone is not a key defect: keep genuine muted cloth and ghosts.
  // Weak green spill is suspect only adjacent to a transparent/strong-key edge.
  for(let dy=-1;dy<=1&&!bad[p];dy++)for(let dx=-1;dx<=1;dx++){
   if(x+dx<0||x+dx>=w||y+dy<0||y+dy>=h)continue;
   const j=(p+dy*w+dx)*4;if(src[j+3]<16||excess(src,j)>34){bad[p]=1;break;}
  }
 }
 for(let p=0;p<n;p++){
  const i=p*4;if(!bad[p])continue;
  const x=p%w,y=Math.floor(p/w),g=excess(src,i),a=src[i+3];
  if(g>145||a<12){data.fill(0,i,i+4);continue;}
  let best=-1,dist=Infinity;
  for(let dy=-5;dy<=5;dy++)for(let dx=-5;dx<=5;dx++){
   const d=dx*dx+dy*dy;if(d>=dist||d>25||x+dx<0||x+dx>=w||y+dy<0||y+dy>=h)continue;
   const q=p+dy*w+dx,j=q*4;
   if(!bad[q]&&src[j+3]>=180){best=j;dist=d;}
  }
  if(best<0){data.fill(0,i,i+4);continue;}
  // Borrow foreground colour, not the green background. Estimate the coverage
  // of this contaminated boundary pixel; never increase its alpha here.
  const coverage=Math.max(0,1-Math.max(0,g-excess(src,best))/180);
  for(let k=0;k<3;k++)data[i+k]=src[best+k];
  data[i+3]=Math.min(a,Math.round(255*coverage));
 }
 if(solid){
  const matte=new Uint8ClampedArray(data);
  for(let y=1;y<h-1;y++)for(let x=1;x<w-1;x++){
   const p=y*w+x,i=p*4;if(bad[p]||matte[i+3]<32)continue;
   let interior=true;
   for(let dy=-1;dy<=1&&interior;dy++)for(let dx=-1;dx<=1;dx++){
    const q=p+dy*w+dx;if(bad[q]||matte[q*4+3]<32){interior=false;break;}
   }
   if(interior)data[i+3]=255;
  }
 }
 return polishSpriteEdge(reconstructContour(polishSpriteEdge(data,w,h,false),w,h,{solid}),w,h,false);
}
// Boundary distance including actual holes. Stronger spill can extend four pixels inward.
export function polishSpriteEdge(data,w,h,solid=true){
 const src=new Uint8ClampedArray(data),n=w*h,band=new Uint8Array(n);
 for(let p=0;p<n;p++)if(src[p*4+3]<24)band[p]=1;
 for(let pass=2;pass<=5;pass++){
  for(let p=0;p<n;p++){
   if(band[p])continue;const x=p%w,y=Math.floor(p/w);
   if((x>0&&band[p-1]===pass-1)||(x<w-1&&band[p+1]===pass-1)||(y>0&&band[p-w]===pass-1)||(y<h-1&&band[p+w]===pass-1))band[p]=pass;
  }
 }
 for(let p=0;p<n;p++){
  const i=p*4,a=src[i+3],b=band[p];if(!a||!b)continue;
  const x=p%w,y=Math.floor(p/w);
  const g=excess(src,i);if(g>0&&(b<=3||g>16))data[i+1]=Math.max(src[i],src[i+2]);
  // Subpixel coverage: gently attenuate exposed pixels, never fill cutouts.
  if(solid&&(b===1||b===2)){
   let sum=0,weight=0;
   for(let dy=-1;dy<=1;dy++)for(let dx=-1;dx<=1;dx++){
    if(x+dx<0||x+dx>=w||y+dy<0||y+dy>=h)continue;
    const k=(dx===0?2:1)*(dy===0?2:1);sum+=src[(p+dy*w+dx)*4+3]*k;weight+=k;
   }
   data[i+3]=Math.min(a,Math.round(.58*a+.42*sum/weight));
  }
 }
 return data;
}
