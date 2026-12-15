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
  const p=y*w+x,i=p*4,a=src[i+3];if(!a)continue;let lo=255,hi=0,sum=0,weight=0,red=0,green=0,blue=0,opaque=0;
  for(let dy=-1;dy<=1;dy++)for(let dx=-1;dx<=1;dx++){
   const j=(p+dy*w+dx)*4,aa=src[j+3],k=(dx===0?2:1)*(dy===0?2:1);
   lo=Math.min(lo,aa);hi=Math.max(hi,aa);sum+=aa*k;weight+=k;
   if(aa>=160)opaque++;
   const q=aa*k;red+=src[j]*q;green+=Math.min(src[j+1],Math.max(src[j],src[j+2])+8)*q;blue+=src[j+2]*q;
  }
  if(!hi||hi-lo<36||lo>208)continue;
  // Never grow coverage into an originally transparent passage.
  const coverage=solid?Math.round(.40*a+.60*sum/weight):a;
  if(!coverage||!sum)continue;
  const mix=a?.35:1;
  data[i]=Math.round(src[i]*(1-mix)+red/sum*mix);
  data[i+1]=Math.round(Math.min(src[i+1],Math.max(src[i],src[i+2]))*(1-mix)+green/sum*mix);
  data[i+2]=Math.round(src[i+2]*(1-mix)+blue/sum*mix);
  data[i+3]=coverage;
 }
 return data;
}

// Selected owner-reviewed legacy sprites need extra coverage treatment, not a
// stronger global key threshold. This includes translucent apparition edges.
const reviewedRoles=new Set(['young-man','entity-heavy','entity-apparition','entity-red-knife']);
export function refineLegacyOutline(data,w,h,role){
 if(!reviewedRoles.has(role))return data;
 const src=new Uint8ClampedArray(data),strict=role!=='young-man';
 for(let y=2;y<h-2;y++)for(let x=2;x<w-2;x++){
  const i=(y*w+x)*4,a=src[i+3];if(!a)continue;
  let lo=255,hi=0,sum=0,weight=0,nearEmpty=false,rr=0,gg=0,bb=0,colors=0;
  for(let dy=-2;dy<=2;dy++)for(let dx=-2;dx<=2;dx++){
   const j=((y+dy)*w+x+dx)*4,aa=src[j+3],k=(3-Math.abs(dx))*(3-Math.abs(dy));
   lo=Math.min(lo,aa);hi=Math.max(hi,aa);sum+=aa*k;weight+=k;
   if(Math.abs(dx)<=1&&Math.abs(dy)<=1&&aa<24)nearEmpty=true;
   const ex=src[j+1]-Math.max(src[j],src[j+2]);
   if(aa>=Math.max(48,a*.7)&&ex<=12){
    const q=k*aa;colors+=q;rr+=src[j]*q;gg+=src[j+1]*q;bb+=src[j+2]*q;
   }
  }
  if(lo>=24||hi-lo<48)continue; // do not blur solid internal ink or cloth
  const ex=src[i+1]-Math.max(src[i],src[i+2]);
  if(ex>(strict?4:nearEmpty?4:20)){
   if(colors){const blend=nearEmpty?.65:.45;data[i]=Math.round(src[i]*(1-blend)+rr/colors*blend);data[i+1]=Math.round(src[i+1]*(1-blend)+gg/colors*blend);data[i+2]=Math.round(src[i+2]*(1-blend)+bb/colors*blend);}
   data[i+1]=Math.min(data[i+1],Math.max(data[i],data[i+2]));
  }
  // Fractional coverage softens staircase edges, including spectral sprites;
  // never raise alpha or paint across empty arm/waist gaps.
  if(nearEmpty)data[i+3]=Math.min(a,Math.round(.52*a+.48*sum/weight));
 }
 return data;
}

// Source alpha is evidence: the previous solid-interior recovery could turn
// partly transparent, mildly green enclosed pockets into opaque green slivers.
// Restrict this to the reviewed roles and require BOTH color and low source alpha.
export function recoverSoftKeyGaps(data,w,h,role){
 if(!reviewedRoles.has(role))return data;
 const src=new Uint8ClampedArray(data),key=new Uint8Array(w*h),young=role==='young-man';
 for(let p=0;p<key.length;p++){
  const i=p*4,a=src[i+3],ex=src[i+1]-Math.max(src[i],src[i+2]);
  if(a>0&&a<(young?150:175)&&ex>=(young?24:16))key[p]=1;
 }
 for(let p=0;p<key.length;p++){
  const i=p*4,a=src[i+3];if(!a)continue;
  if(key[p]){data.fill(0,i,i+4);continue;}
  const ex=src[i+1]-Math.max(src[i],src[i+2]);
  if(ex<(young?22:12)||a>=240)continue;
  const x=p%w,y=Math.floor(p/w);
  let near=false;
  for(let dy=-1;dy<=1&&!near;dy++)for(let dx=-1;dx<=1;dx++)if(x+dx>=0&&x+dx<w&&y+dy>=0&&y+dy<h&&key[p+dy*w+dx]){near=true;break;}
  if(near){data[i+1]=Math.max(src[i],src[i+2]);data[i+3]=Math.min(a,Math.round(a*.50));}
 }
 return data;
}
