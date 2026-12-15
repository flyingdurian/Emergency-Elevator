// Skin-only material adjustment on existing source pixels; preserve costume and alpha.
const clamp=v=>Math.max(0,Math.min(1,v));
export function undeadPixels(data,width,meta,anchors){
 const out=new Uint8ClampedArray(data);
 for(let f=0;f<meta.frames;f++){
  const a=anchors[f],ox=f%meta.columns*meta.cellWidth,oy=Math.floor(f/meta.columns)*meta.cellHeight;
  for(let y=Math.floor(a.top);y<Math.min(meta.cellHeight,a.top+a.h*.23);y++)for(let x=0;x<meta.cellWidth;x++){
   const i=((oy+y)*width+ox+x)*4,r=data[i],g=data[i+1],b=data[i+2];
   // Warm skin highlights only, avoid hair, black linework and cool/white clothes.
   const weight=clamp((r-g-3)/14)*clamp((g-b-2)/13)*clamp((r-68)/55);
   if(!data[i+3]||!weight)continue;
   const l=.2126*r+.7152*g+.0722*b;
   const target=[l*.79,l*.85,l*.82];
   for(let k=0;k<3;k++)out[i+k]=Math.round(data[i+k]+(target[k]-data[i+k])*weight);
  }
 }
 return out;
}
