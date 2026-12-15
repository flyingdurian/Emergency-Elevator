// Reject key-colour cores even when they are opaque or enclosed by a limb.
// This is a matte correction, not a blanket green colour grade.
export function clearKeyPockets(data,w,h){
 const src=new Uint8ClampedArray(data),n=w*h,band=new Uint8Array(n),g=p=>src[p*4+1]-Math.max(src[p*4],src[p*4+2]);
 for(let p=0;p<n;p++)if(src[p*4+3]<24||g(p)>60)band[p]=1;
 for(let pass=2;pass<=3;pass++)for(let p=0;p<n;p++){
  if(band[p]||g(p)<16)continue;
  const x=p%w,y=Math.floor(p/w);
  if((x&&band[p-1]===pass-1)||(x<w-1&&band[p+1]===pass-1)||(y&&band[p-w]===pass-1)||(y<h-1&&band[p+w]===pass-1))band[p]=pass;
 }
 for(let p=0;p<n;p++){
  const i=p*4,a=src[i+3],ex=g(p);
  if(!a)continue;
  if(ex>60){data.fill(0,i,i+4);continue;}
  if(band[p]&&ex>=16){
   // Mixed key pixels are fractional coverage, not opaque green linework.
   data[i+3]=Math.round(a*Math.max(.05,1-(ex-12)/60));
   data[i+1]=Math.max(src[i],src[i+2]);
  }
 }
 return data;
}
// Reconstruct local coverage and foreground colour along both outer and inner
// contours. Preserve interior detail; no global blur, dilation or fake outline.
export function reconstructContour(data,w,h,{solid=true}={}){
 const src=new Uint8ClampedArray(data);
 for(let y=1;y<h-1;y++)for(let x=1;x<w-1;x++){
  const p=y*w+x,i=p*4,a=src[i+3];let lo=255,hi=0,sum=0,weight=0,red=0,green=0,blue=0,opaque=0;
  for(let dy=-1;dy<=1;dy++)for(let dx=-1;dx<=1;dx++){
   const j=(p+dy*w+dx)*4,aa=src[j+3],k=(dx===0?2:1)*(dy===0?2:1);
   lo=Math.min(lo,aa);hi=Math.max(hi,aa);sum+=aa*k;weight+=k;
   if(aa>=160)opaque++;
   const q=aa*k;red+=src[j]*q;green+=Math.min(src[j+1],Math.max(src[j],src[j+2])+8)*q;blue+=src[j+2]*q;
  }
  if(!hi||hi-lo<36||lo>208)continue;
  // A genuine empty passage remains empty; only round single-pixel concavities.
  if(!a&&(!solid||opaque<6))continue;
  const coverage=solid?Math.round(.40*a+.60*sum/weight):a;
  if(!coverage||!sum)continue;
  const mix=a?.35:1;
  data[i]=Math.round(src[i]*(1-mix)+red/sum*mix);
  data[i+1]=Math.round(Math.min(src[i+1],Math.max(src[i],src[i+2]))*(1-mix)+green/sum*mix);
  data[i+2]=Math.round(src[i+2]*(1-mix)+blue/sum*mix);
  data[i+3]=a?coverage:Math.min(64,coverage);
 }
 return data;
}
