// Photographic registration trial. Reuse the original grille and physical
// button pixels; no changes to the registered master or door layers.
export const PANEL=Object.freeze({door:[1493,313,65,64],depart:[1493,510,65,64],body:[1478,235,91,398]});
export function modularPanelHit(x,y){for(const [name,[a,b,w,h]] of [['door-toggle',PANEL.door],['depart',PANEL.depart]])if(x>=a-8&&x<=a+w+8&&y>=b-8&&y<=b+h+8)return name;return null;}
export function createModularPanel(source){
 const plate=document.createElement('canvas'),[x,y,w,h]=PANEL.body;plate.width=w;plate.height=h;const c=plate.getContext('2d');
 // Cover redundant number row with narrow authentic metal strips. Keep the
 // speaker, fasteners and outer original panel edges in the underlying photo.
 for(let v=0;v<h;v+=80)c.drawImage(source,1480,250+(Math.floor(v/80)%3)*100,16,80,0,v,w,Math.min(80,h-v));
 // Distinct separate hardware, taken from the actual registered control buttons.
 for(const [name,r,from] of [['DOOR',PANEL.door,[1518,583,45,50]],['DEPART',PANEL.depart,[1475,582,39,44]]]){
  const [bx,by,bw,bh]=r;c.drawImage(source,...from,bx-x,by-y,bw,bh);
  c.save();c.fillStyle='#d9cead';c.shadowColor='#171611';c.shadowBlur=2;c.font='bold 15px sans-serif';c.textAlign='center';c.fillText(name,bx-x+bw/2,by-y+bh+17);c.restore();
 }
 return plate;
}
export function drawModularPanel(ctx,plate,s,reduced=false){
 const [x,y,w,h]=PANEL.body;ctx.drawImage(plate,x,y,w,h);
 const active=s.doorFault?.active,pressed=s.phase==='closing'||active,depart=s.phase==='sealed';
 for(const [r,on,color] of [[PANEL.door,pressed,active?'#e8ad55':'#b9bda8'],[PANEL.depart,depart,'#b9caa0']]){
  if(!on)continue;ctx.save();ctx.strokeStyle=color;ctx.lineWidth=2;ctx.shadowColor=color;ctx.shadowBlur=6;ctx.strokeRect(r[0]+1,r[1]+1,r[2]-2,r[3]-2);ctx.restore();
 }
 if(active){const [bx,by,bw,bh]=PANEL.door;ctx.save();ctx.fillStyle='#e8ad55';ctx.font='bold 13px sans-serif';ctx.textAlign='center';ctx.fillText('JAM '+s.doorFault.presses+'/'+s.doorFault.required,bx+bw/2,by-8);if(!reduced&&s.now-s.doorFault.lastPressAt<160){ctx.strokeStyle='#efd7a0';ctx.lineWidth=1.5;for(let i=0;i<5;i++){const a=(i*2.39+s.doorFault.presses)*1.2,len=8+i*3;ctx.beginPath();ctx.moveTo(bx+bw*.5,by+bh*.5);ctx.lineTo(bx+bw*.5+Math.cos(a)*len,by+bh*.5+Math.sin(a)*len);ctx.stroke();}}ctx.restore();}
}
