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
   // Uneven pallor in existing skin pixels; preserve the actual face, texture and ink.
   const mottling=.83+.12*Math.sin(x*.47+y*.16)*Math.sin(y*.39-x*.12);
   const target=[l*.67*mottling,l*.75*mottling,l*.72*mottling];
   for(let k=0;k<3;k++)out[i+k]=Math.round(data[i+k]+(target[k]-data[i+k])*weight);
  }
 }
 return out;
}
