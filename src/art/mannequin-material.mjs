// Regrade existing authored alpha artwork, no replacement silhouette.
export function ageMannequin(atlas,painted=false){
 const c=document.createElement('canvas');c.width=atlas.image.width;c.height=atlas.image.height;
 const g=c.getContext('2d',{willReadFrequently:true});g.drawImage(atlas.image,0,0);
 const im=g.getImageData(0,0,c.width,c.height),b=im.data,cw=atlas.cellWidth,ch=atlas.cellHeight;
 for(let y=0;y<c.height;y++)for(let x=0;x<c.width;x++){
  const i=(y*c.width+x)*4;if(!b[i+3])continue;
  const u=x%cw,v=y%ch,n=Math.sin(u*.18+v*.07)*Math.sin(v*.12-u*.05),grain=((Math.imul(u+17,73856093)^Math.imul(v+3,19349663))>>>0)%101/100;
  const dirt=Math.max(0,n-.20)*.42+grain*.09;
  const l=.24*b[i]+.65*b[i+1]+.11*b[i+2],k=.78-dirt;
  b[i]=Math.max(0,Math.min(255,(b[i]*.47+l*.53)*k+6));
  b[i+1]=Math.max(0,Math.min(255,(b[i+1]*.47+l*.53)*k-1));
  b[i+2]=Math.max(0,Math.min(255,(b[i+2]*.47+l*.53)*k-8));
 }g.putImageData(im,0,0);
 if(painted){
  g.save();g.globalCompositeOperation='source-atop';g.strokeStyle='rgba(43,24,22,.92)';g.lineCap='round';g.lineJoin='round';
  for(let i=0;i<atlas.frames;i++){
   const a=atlas.anchors[i],x=(i%atlas.columns)*cw+a.head.x,y=Math.floor(i/atlas.columns)*ch+a.top,w=a.head.w;
   g.lineWidth=Math.max(1,w*.055);
   for(const sign of [-1,1]){g.beginPath();g.moveTo(x+sign*w*.12-w*.075,y+w*.30);g.lineTo(x+sign*w*.12+w*.075,y+w*.42);g.moveTo(x+sign*w*.12+w*.075,y+w*.30);g.lineTo(x+sign*w*.12-w*.075,y+w*.42);g.stroke();}
   g.beginPath();g.moveTo(x-w*.28,y+w*.54);g.quadraticCurveTo(x-w*.04,y+w*.91,x+w*.30,y+w*.53);g.stroke();
   for(const s of [-1,1]){g.beginPath();g.moveTo(x+s*w*.28,y+w*.49);g.lineTo(x+s*w*.26,y+w*.62);g.stroke();}
  }g.restore();
 }return c;
}
