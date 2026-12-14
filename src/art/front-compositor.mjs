// All visible environment art is photographic. Coordinates are registration/clipping only.
const loadImage=src=>new Promise((resolve,reject)=>{const im=new Image();im.onload=()=>resolve(im);im.onerror=()=>reject(Error('Missing photographic asset: '+src));im.src=src;});
export async function createFrontCompositor(canvas,root='/art/'){
 const reg=await fetch(root+'front-registration.json').then(r=>{if(!r.ok)throw Error('Missing registration');return r.json();});
 const names=['front-cabin.png','door-left.png','door-right.png','glass-left.png','glass-right.png','patient-ward.webp','shaft.webp','close-pressed.png'];
 const images=Object.fromEntries(await Promise.all(names.map(async n=>[n,await loadImage(root+n)])));
 const {width:W,height:H,aperture:[x,y,w,h],doorWidths:[lw,rw],display:[dx,dy,dw,dh],closeButton:[bx,by,bw,bh]}=reg;
 canvas.width=W;canvas.height=H;const ctx=canvas.getContext('2d',{alpha:false});
 const draw=(n,...a)=>ctx.drawImage(images[n],...a);
 const hall=(offset=0,dim=false)=>{ctx.save();ctx.filter=dim?'brightness(.65)':'none';draw('patient-ward.webp',x,y+offset,w,h);ctx.restore();};
 function render(s,{reducedFlash=true}={}){
  if(s.cameraAngle>1)throw Error('Rear plate not installed; front compositor cannot render rotation');
  ctx.fillStyle='#101311';ctx.fillRect(0,0,W,H);
  ctx.save();ctx.beginPath();ctx.rect(x,y,w,h);ctx.clip();
  if(s.travel){
   const metresToPx=h/2.23,repeat=2*h,offset=((s.travel.position*3.6*metresToPx)%repeat+repeat)%repeat;
   draw('shaft.webp',x,y+offset-repeat,w,repeat);draw('shaft.webp',x,y+offset,w,repeat);
   for(const p of s.travel.portals)hall(p.offsetY*metresToPx,p.lighting==='dim');
  }else hall(0,s.exterior?.lighting==='dim');
  // No characters or sighting sprites are installed yet. Never present this lab as a rescue game.
  const p=Math.max(0,Math.min(1,s.doorProgress)),lx=x-lw*p,rx=x+lw+rw*p;
  draw('door-left.png',lx,y,lw,h);draw('glass-left.png',lx,y,lw,h);
  draw('door-right.png',rx,y,rw,h);draw('glass-right.png',rx,y,rw,h);ctx.restore();
  draw('front-cabin.png',0,0,W,H);
  if(s.phase==='closing')draw('close-pressed.png',bx,by,bw,bh);
  ctx.save();ctx.beginPath();ctx.rect(dx,dy,dw,dh);ctx.clip();ctx.fillStyle='#110e0b';ctx.fillRect(dx,dy,dw,dh);ctx.font='600 '+Math.round(dh*.73)+'px monospace';ctx.textAlign='center';ctx.textBaseline='middle';ctx.shadowColor='#ff622f';ctx.shadowBlur=6;ctx.fillStyle='#f69b59';ctx.fillText((s.travel?(s.travel.direction==='down'?'▼ ':'▲ '):'')+(s.displayFloor===0?'G':String(s.displayFloor).padStart(2,'0')),dx+dw/2,dy+dh/2,dw-8);ctx.restore();
  if(s.brownout){ctx.fillStyle=s.brownout==='red'?'rgba(105,7,5,.25)':reducedFlash?'rgba(0,0,0,.23)':'rgba(0,0,0,.75)';ctx.fillRect(0,0,W,H);}
 }
 function closeHit(clientX,clientY){const r=canvas.getBoundingClientRect(),u=(clientX-r.left)*W/r.width,v=(clientY-r.top)*H/r.height;return u>=bx-10&&u<=bx+bw+10&&v>=by-10&&v<=by+bh+10;}
 return {render,closeHit,registration:reg};
}
