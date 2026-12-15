// Identity-specific left (viewer-left) sleeve registration on neutral frame 0.
// Coordinates are source pixels, not generic anatomy or another person's art.
// Existing authored patient sheet and accepted schoolgirl rig take precedence.
// These are behind-glass cutout reactions, NOT independently drawn poses.
export const DISTRESS_JOINTS=Object.freeze({
 nurse:[[31,79],[24,118],[21,143],10,5,4,19],
 doctor:[[29,80],[20,118],[18,145],10,6,5,18],
 janitor:[[41,83],[35,120],[35,147],10,6,5,18],
 visitor:[[40,82],[35,119],[35,146],10,6,5,18],
 orderly:[[42,81],[36,119],[35,145],11,6,5,19],
 security:[[42,82],[35,119],[35,148],11,6,5,18],
 administrator:[[41,82],[34,120],[34,147],11,6,5,18],
 relative:[[41,82],[35,120],[35,146],11,6,5,18],
 technician:[[40,82],[34,120],[34,147],11,6,5,18],
 grandmother:[[42,83],[35,121],[35,147],11,6,5,17],
 courier:[[42,82],[35,119],[35,147],11,6,5,17],
 commuter:[[41,82],[35,119],[35,146],11,6,5,18],
 retiree:[[42,82],[35,119],[35,147],11,6,5,18],
 student:[[42,82],[35,119],[35,147],11,6,5,18],
 teacher:[[41,83],[35,120],[35,147],11,6,5,18],
 businessman:[[41,82],[35,120],[35,146],11,6,5,18],
 mechanic:[[41,82],[35,119],[35,147],11,6,5,18],
 'young-woman':[[41,82],[35,119],[35,147],11,6,5,18],
 'young-man':[[41,82],[35,119],[35,147],11,6,5,18],
 'athletic-man':[[71,110],[61,175],[59,232],18,11,8,31],
 'athletic-woman':[[76,111],[63,175],[62,232],15,10,8,28],
 'russian-schoolgirl':[[80,111],[67,179],[65,234],15,10,8,29],
 salaryman:[[69,110],[57,178],[54,232],16,10,8,29]
});
const POSES=[[0,0],[-.14,.90],[-.34,2.15],[-.23,2.05],[-.24,2.75],[-.25,1.70],[-.34,2.15],[0,0]];
// Keep the same contact semantics as the original patient atlas, but vary
// gesture amplitude deterministically with body type. No truth dependency.
export function distressAngles(role,frame){
 const [a,b]=POSES[frame];const k=['grandmother','retiree'].includes(role)?.82:['security','orderly','athletic-man'].includes(role)?1.05:1;
 return [a*k,b*k];
}
function poly(g,p){g.beginPath();g.moveTo(...p[0]);for(const v of p.slice(1))g.lineTo(...v);g.closePath();}
function cv(w,h){const c=document.createElement('canvas');c.width=w;c.height=h;return c;}
function crop(source,points){const c=cv(source.width,source.height),g=c.getContext('2d');poly(g,points);g.clip();g.drawImage(source,0,0);return c;}
function turn(g,p,a){g.translate(...p);g.rotate(a);g.translate(-p[0],-p[1]);}
export function distressHand(role,frame){
 const [s,e,w]=DISTRESS_JOINTS[role],[a,b]=distressAngles(role,frame),rot=([x,y],t)=>[x*Math.cos(t)-y*Math.sin(t),x*Math.sin(t)+y*Math.cos(t)];
 const u=rot([e[0]-s[0],e[1]-s[1]],a),v=rot([w[0]-e[0],w[1]-e[1]],a+b);
 return [s[0]+u[0]+v[0],s[1]+u[1]+v[1]];
}
export function buildCivilianDistress(walk){
 const role=walk.role,j=DISTRESS_JOINTS[role];if(!j)return null;
 const [s,e,w,sw,ew,ww,hand]=j,[sx,sy]=s,[ex,ey]=e,[wx,wy]=w;
 const cw=walk.cellWidth,ch=walk.cellHeight,source=cv(cw,ch),g=source.getContext('2d');
 g.drawImage(walk.image,0,0,cw,ch,0,0,cw,ch);
 // Sleeve polygons overlap at elbow; outer cut follows the hand envelope.
 const upper=[[sx-sw,sy-6],[sx+sw,sy-6],[ex+ew+2,ey+7],[ex-ew-3,ey+7]];
 const lower=[[ex-ew-3,ey-7],[ex+ew+2,ey-7],[wx+ww+3,wy+hand],[wx-ww-5,wy+hand]];
 const base=cv(cw,ch),bg=base.getContext('2d');bg.drawImage(source,0,0);
 bg.globalCompositeOperation='destination-out';poly(bg,upper);bg.fill();poly(bg,lower);bg.fill();
 const u=crop(source,upper),l=crop(source,lower),out=cv(cw*4,ch*2),og=out.getContext('2d');
 for(let i=0;i<8;i++){
  const cell=cv(cw,ch),cg=cell.getContext('2d'),[a,b]=distressAngles(role,i);
  if(!a&&!b)cg.drawImage(source,0,0);else{
   cg.drawImage(base,0,0);cg.save();turn(cg,s,a);cg.drawImage(u,0,0);turn(cg,e,b);cg.drawImage(l,0,0);cg.restore();
  }
  og.drawImage(cell,(i%4)*cw,Math.floor(i/4)*ch);
 }
 return out;
}
