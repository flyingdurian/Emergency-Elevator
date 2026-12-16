// CD001 local art audition. No runtime campaign assignment or generated replacement.
export const BUSINESSMAN_BLINK={role:'businessman',frame:3,width:144,height:280,windows:[{x:62,y:37,w:10,h:8},{x:74,y:37,w:10,h:8}]};
export function masterFrame(atlas){
 const m=BUSINESSMAN_BLINK;if(!atlas||atlas.role!==m.role||atlas.cellWidth!==m.width||atlas.cellHeight!==m.height||(atlas.idleFrame??3)!==m.frame)throw Error('Businessman master registration changed');
 const c=document.createElement('canvas');c.width=m.width;c.height=m.height;c.getContext('2d').drawImage(atlas.image,m.frame%atlas.columns*m.width,Math.floor(m.frame/atlas.columns)*m.height,m.width,m.height,0,0,m.width,m.height);return c;
}
export function validateAuthoredPixels(original,edited,width,height){
 const m=BUSINESSMAN_BLINK;if(width!==m.width||height!==m.height||original.length!==width*height*4||edited.length!==original.length)throw Error('Use the exact 144 × 280 native master frame');
 const changes=[0,0];
 for(let y=0;y<height;y++)for(let x=0;x<width;x++){
  const k=(y*width+x)*4;if(original[k+3]!==edited[k+3])throw Error('Alpha silhouette changed');
  if(original[k+3]===0)continue;
  if(![0,1,2].some(j=>original[k+j]!==edited[k+j]))continue;
  const eye=m.windows.findIndex(r=>x>=r.x&&x<r.x+r.w&&y>=r.y&&y<r.y+r.h);
  if(eye<0)throw Error('Pixels changed outside the two editable eye windows');
  changes[eye]++;
 }
 if(changes.some(n=>n===0))throw Error('Each authored state must change both eye regions');
 return changes;
}
let serial=0;
export function buildAuthoredReview(atlas,half,closed){
 const master=masterFrame(atlas),m=BUSINESSMAN_BLINK,read=c=>c.getContext('2d',{willReadFrequently:true}).getImageData(0,0,m.width,m.height).data,original=read(master);
 const make=(bitmap,name)=>{
  if(bitmap.width!==m.width||bitmap.height!==m.height)throw Error('Use native 144 × 280 PNG frames');
  const cell=document.createElement('canvas');cell.width=m.width;cell.height=m.height;cell.getContext('2d').drawImage(bitmap,0,0);
  const pixels=read(cell),changes=validateAuthoredPixels(original,pixels,m.width,m.height);
  const image=document.createElement('canvas');image.width=atlas.image.width;image.height=atlas.image.height;const ctx=image.getContext('2d'),sx=m.frame%atlas.columns*m.width,sy=Math.floor(m.frame/atlas.columns)*m.height;ctx.drawImage(atlas.image,0,0);ctx.clearRect(sx,sy,m.width,m.height);ctx.drawImage(cell,sx,sy);
  return {atlas:{...atlas,image,reviewVariant:'authored-'+(++serial)+'-'+name},changes,pixels};
 };
 const a=make(half,'half'),b=make(closed,'closed');if(a.pixels.every((v,i)=>v===b.pixels[i]))throw Error('Half and closed frames must be distinct');
 return {half:a.atlas,closed:b.atlas,changes:{half:a.changes,closed:b.changes}};
}
export function authoredBlinkState(amount){return amount>=.75?'closed':amount>=.25?'half':'open';}
