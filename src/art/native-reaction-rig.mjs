// Runtime cutout articulation from the installed neutral native-alpha artwork.
// Original source and rejected reaction sheets are retained; no binary replacement.
// Coordinates are registered to the 224x448 neutral walk cells.
export const GIRL_JOINTS=Object.freeze({shoulder:[145,125],elbow:[158,187],wrist:[162,231]});
const arm=[[138,120],[151,120],[158,132],[162,162],[168,195],[173,227],[174,251],[166,266],[152,260],[150,243],[149,224],[145,204],[141,177],[137,148]];
const upper=[[138,120],[151,120],[158,132],[162,162],[168,195],[150,199],[141,177],[137,148]];
const lower=[[149,180],[165,181],[168,195],[173,227],[174,251],[166,266],[152,260],[150,243],[149,224],[145,204]];
// 0 neutral; 1 raises; 2 lowers; 3 ready; 4 knock; 5 recoil; 6 plea; 7 rest.
export const GIRL_REACTION=Object.freeze([[0,0],[-.30,-.80],[-.12,-.42],[-.38,-1.63],[-.48,-1.99],[-.25,-1.34],[-.60,-2.18],[0,0]]);
// Head-led wind-up, neck displacement and recoil, not a whole-body squash.
export const WALKER_REACTION=Object.freeze([[0,0,1],[-5,-7,.98],[-11,-13,.96],[9,1,1.03],[15,12,1.09],[7,5,1.04],[-5,-3,1.01],[19,19,1.13]]);
function poly(g,points){g.beginPath();g.moveTo(...points[0]);for(const p of points.slice(1))g.lineTo(...p);g.closePath();}
function canvas(w,h){const c=document.createElement('canvas');c.width=w;c.height=h;return c;}
function cut(source,points){const c=canvas(source.width,source.height),g=c.getContext('2d');poly(g,points);g.clip();g.drawImage(source,0,0);return c;}
function turn(g,point,angle){g.translate(...point);g.rotate(angle);g.translate(-point[0],-point[1]);}
export function handEndpoint(frame){
 const [a,b]=GIRL_REACTION[frame],{shoulder:s,elbow:e,wrist:w}=GIRL_JOINTS;
 const rot=([x,y],q)=>[x*Math.cos(q)-y*Math.sin(q),x*Math.sin(q)+y*Math.cos(q)];
 const u=rot([e[0]-s[0],e[1]-s[1]],a),v=rot([w[0]-e[0],w[1]-e[1]],a+b);
 return [s[0]+u[0]+v[0],s[1]+u[1]+v[1]];
}
function schoolgirl(source,g,frame){
 const [a,b]=GIRL_REACTION[frame];
 if(!a&&!b){g.drawImage(source,0,0);return;}
 // Keep the torso and other arm still. Overlap upper/lower sleeve around
 // the elbow so the original linework remains connected at the joint.
 const base=canvas(source.width,source.height),bg=base.getContext('2d');
 bg.drawImage(source,0,0);bg.globalCompositeOperation='destination-out';poly(bg,arm);bg.fill();
 g.drawImage(base,0,0);
 g.save();turn(g,GIRL_JOINTS.shoulder,a);g.drawImage(cut(source,upper),0,0);
 turn(g,GIRL_JOINTS.elbow,b);g.drawImage(cut(source,lower),0,0);g.restore();
}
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
 if(!walk?.nativeAlpha||walk.cellWidth!==224||walk.cellHeight!==448)return null;
 const source=canvas(224,448),sg=source.getContext('2d');sg.drawImage(walk.image,0,0,224,448,0,0,224,448);
 const out=canvas(896,896),g=out.getContext('2d');
 for(let i=0;i<8;i++){
  const cell=canvas(224,448),cg=cell.getContext('2d');cg.imageSmoothingQuality='high';
  if(role==='schoolgirl-distress')schoolgirl(source,cg,i);else walker(source,cg,i);
  g.drawImage(cell,(i%4)*224,Math.floor(i/4)*448);
 }
 return out;
}
