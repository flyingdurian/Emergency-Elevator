// Regrade existing decal pixels only, preserving source alpha and luminance detail.
export function toneBloodPixels(data){
 for(let i=0;i<data.length;i+=4){
  if(!data[i+3])continue;
  const l=(.2126*data[i]+.7152*data[i+1]+.0722*data[i+2])/255;
  data[i]=Math.round(42+112*l);data[i+1]=Math.round(10+29*l);data[i+2]=Math.round(12+20*l);
 }
 return data;
}
const cache=new WeakMap();
export function bloodDecalImage(part){
 const source=part.image;if(cache.has(source))return cache.get(source);
 const canvas=document.createElement('canvas');canvas.width=source.width;canvas.height=source.height;
 const g=canvas.getContext('2d');g.drawImage(source,0,0);const pixels=g.getImageData(0,0,canvas.width,canvas.height);
 toneBloodPixels(pixels.data);g.putImageData(pixels,0,0);cache.set(source,canvas);return canvas;
}
