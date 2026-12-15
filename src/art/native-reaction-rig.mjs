// Hostile Walker head/neck impact deformation only. Civilian rig removed.
export const WALKER_REACTION=Object.freeze([[0,0,1],[-5,-7,.98],[-11,-13,.96],[9,1,1.03],[15,12,1.09],[7,5,1.04],[-5,-3,1.01],[19,19,1.13]]);
function canvas(w,h){const c=document.createElement('canvas');c.width=w;c.height=h;return c;}
const smooth=x=>{const t=Math.max(0,Math.min(1,x));return t*t*(3-2*t);};
export function walkerRow(frame,y){
 const [dx,dy,scale]=WALKER_REACTION[frame];
 const influence=1-smooth((y-78)/100),tilt=(y-75)*.12*dx/19*influence;
 return {x:dx*influence+tilt,y:y+dy*influence,scale:1+(scale-1)*influence};
}
function walker(source,g,frame){
 for(let y=0;y<178;y+=2){
  const end=Math.min(178,y+2),a=walkerRow(frame,y),b=walkerRow(frame,end),scale=(a.scale+b.scale)/2;
  g.drawImage(source,0,y,source.width,end-y,(source.width*(1-scale)/2)+a.x,a.y,source.width*scale,Math.max(.1,b.y-a.y)+.3);
 }
 g.drawImage(source,0,178,source.width,source.height-178,0,178,source.width,source.height-178);
}
export function buildNativeReactionAtlas(walk,role){
 if(role!=='entity-backturned-impact'||!walk?.nativeAlpha||walk.cellWidth!==224||walk.cellHeight!==448)return null;
 const source=canvas(224,448),sg=source.getContext('2d');sg.drawImage(walk.image,0,0,224,448,0,0,224,448);
 const out=canvas(896,896),g=out.getContext('2d');
 for(let i=0;i<8;i++){
  const cell=canvas(224,448),cg=cell.getContext('2d');cg.imageSmoothingQuality='high';
  walker(source,cg,i);
  g.drawImage(cell,(i%4)*224,Math.floor(i/4)*448);
 }
 return out;
}
