// Warp original composed pixels for near-glass head/shoulder compression.
// Continuous strip mapping keeps the neck joined and lower body anchored.
const clamp=x=>Math.max(0,Math.min(1,x));
const smooth=x=>{const t=clamp(x);return t*t*(3-2*t);};
export function contactRow(mode,beat,t){
 const strike=clamp(beat?.strike??0),wind=clamp(beat?.wind??0),recoil=clamp(beat?.recoil??0);
 const head=1-smooth((t-.10)/.22),upper=1-smooth((t-.20)/.43);
 if(mode==='headbang')return {y:t+head*(.065*strike-.032*wind-.018*recoil),scale:1+head*(.19*strike-.075*wind-.055*recoil)};
 if(mode==='ram')return {y:t+upper*(.047*strike-.025*wind-.014*recoil),scale:1+upper*(.105*strike-.035*wind-.055*recoil)};
 // No invented arm art: deform existing approved *whole* torso/head pixels
 // as the striking shoulder advances, the head lags, then both recoil.
 // Feet and hips remain rooted; all mutation overlays share the same warp.
 if(mode==='punch')return {y:t+upper*(.025*strike-.012*wind-.010*recoil),
  scale:1+upper*(.088*strike-.032*wind-.052*recoil),
  x:(head*.084+upper*.025)*(strike-wind*.43-recoil*.64)};
 if(mode==='scratch')return {y:t+upper*(.014*strike-.008*wind-.012*recoil),
  scale:1+upper*(.032*strike-.018*wind-.026*recoil),
  x:(head*.068+upper*.044)*(strike-wind*.48-recoil*.56)};
 return {y:t,scale:1};
}
export function drawContactDeform(ctx,image,rect,atlas,frame,contact){
 if(!['headbang','ram','punch','scratch'].includes(contact?.mode)||!(contact.beat?.strike||contact.beat?.wind||contact.beat?.recoil))return false;
 const a=atlas.anchors[frame],cw=atlas.cellWidth,ch=atlas.cellHeight,top=ch*.5+a.top;
 const axis=(cw+a.head.x),sy=rect.h/ch,sx=rect.w/cw,ox=rect.x-rect.w,oy=rect.y-rect.h*.5;
 const map=y=>{const row=contactRow(contact.mode,contact.beat,(y-top)/a.h);return {y:top+row.y*a.h,scale:row.scale,x:row.x??0};};
 // Subdivide upper anatomy only; untouched lower rows are drawn in one pass.
 const end=Math.min(image.height,Math.ceil(top+a.h*.65)),step=Math.max(1,Math.floor(a.h/48));
 for(let y=0;y<end;y+=step){const next=Math.min(end,y+step),a=map(y),b=map(next),scale=(a.scale+b.scale)/2;
  ctx.drawImage(image,0,y,image.width,next-y,ox+axis*sx*(1-scale)+(a.x+b.x)*.5*rect.w*(contact.side<0?-1:1),oy+a.y*sy,image.width*sx*scale,(b.y-a.y)*sy+.25);
 }
 if(end<image.height)ctx.drawImage(image,0,end,image.width,image.height-end,ox,oy+end*sy,image.width*sx,(image.height-end)*sy);
 return true;
}
