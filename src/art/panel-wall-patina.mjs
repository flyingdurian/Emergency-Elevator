// Sample the actual registered forward cabin wall immediately left of the panel,
// below the mirror and above the handrail. Preserve hardware/legends and the
// projective mapping; no fabricated rust decals or unrelated photographic plate.
export const WALL_PATCH=[1307,270,105,350];
const clamp=(n,a=0,b=1)=>Math.max(a,Math.min(b,n));
const lum=(r,g,b)=>.2126*r+.7152*g+.0722*b;
const smooth=t=>{t=clamp(t);return t*t*(3-2*t);};
function glass(x,y){return x>=45&&x<=225&&((y>=466&&y<=551)||(y>=619&&y<=704));}
export function patinaPixel(base,wall,x,y,W,H){
 if(glass(x,y))return base;
 const t=y/H,top=1-smooth(t/.58),Y=lum(...base),L=lum(...wall);
 // Real oxidized steel chroma and local streak structure; retain original
 // relief via the base luminance instead of printing texture over the grille.
 const w= y<176?.32:y>437?.40:.79,relief=clamp(Y-65,-55,110),sheen=Math.max(0,L-70)*.14;
 const light=.76+.24*top,metal=clamp((L*.82+13+relief*.52+sheen*1.7)*light,8,183);
 const result=[0,1,2].map(i=>{const chroma=wall[i]-L,weather=metal+chroma*(i===2?.82:1.05)+(i===0?4:i===2?-2:0)+top*Math.max(0,relief)*.10;return Math.round(clamp(base[i]*(1-w)*(.83+.14*top)+weather*w,0,255));});
 return result;
}
export function applyWallPatina(ctx,wall,W,H){
 const c=document.createElement('canvas');c.width=W;c.height=H;const g=c.getContext('2d',{willReadFrequently:true});
 g.drawImage(wall,...WALL_PATCH,0,0,W,H);
 const weather=g.getImageData(0,0,W,H),base=ctx.getImageData(0,0,W,H);
 for(let y=0;y<H;y++)for(let x=0;x<W;x++){const i=(y*W+x)*4;if(!base.data[i+3])continue;const rgb=patinaPixel(Array.from(base.data.subarray(i,i+3)),Array.from(weather.data.subarray(i,i+3)),x,y,W,H);base.data.set(rgb,i);}
 ctx.putImageData(base,0,0);
}
