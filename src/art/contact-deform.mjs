// Warp original composed pixels for near-glass head/shoulder compression.
// Continuous strip mapping keeps the neck joined and lower body anchored.
const clamp=x=>Math.max(0,Math.min(1,x));
const smooth=x=>{const t=clamp(x);return t*t*(3-2*t);};
export function contactRow(mode,beat,t){
 const strike=clamp(beat?.strike??0),wind=clamp(beat?.wind??0);
 const head=1-smooth((t-.10)/.22),upper=1-smooth((t-.20)/.43);
 if(mode==='headbang')return {y:t+head*(.065*strike-.032*wind),scale:1+head*(.19*strike-.075*wind)};
 if(mode==='ram')return {y:t+upper*(.047*strike-.025*wind),scale:1+upper*(.105*strike-.035*wind)};
 return {y:t,scale:1};
}
export function drawContactDeform(ctx,image,rect,atlas,frame,contact){
 if(!['headbang','ram'].includes(contact?.mode)||!atlas.role.startsWith('entity-')||!(contact.beat?.strike||contact.beat?.wind))return false;
 const a=atlas.anchors[frame],cw=atlas.cellWidth,ch=atlas.cellHeight,top=ch*.5+a.top;
 const axis=(cw+a.head.x),sy=rect.h/ch,sx=rect.w/cw,ox=rect.x-rect.w,oy=rect.y-rect.h*.5;
 const map=y=>{const row=contactRow(contact.mode,contact.beat,(y-top)/a.h);return {y:top+row.y*a.h,scale:row.scale};};
 // Subdivide upper anatomy only; untouched lower rows are drawn in one pass.
 const end=Math.min(image.height,Math.ceil(top+a.h*.65)),step=Math.max(1,Math.floor(a.h/48));
 for(let y=0;y<end;y+=step){const next=Math.min(end,y+step),a=map(y),b=map(next),scale=(a.scale+b.scale)/2;
  ctx.drawImage(image,0,y,image.width,next-y,ox+axis*sx*(1-scale),oy+a.y*sy,image.width*sx*scale,(b.y-a.y)*sy+.25);
 }
 if(end<image.height)ctx.drawImage(image,0,end,image.width,image.height-end,ox,oy+end*sy,image.width*sx,(image.height-end)*sy);
 return true;
}
