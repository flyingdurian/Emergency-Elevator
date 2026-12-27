// Experimental Milestone 02 portrait camera. The landscape compositor stays the
// source of truth. Portrait keeps a tall phone view: the elevator fills the
// screen, Door and Down sit under the view, and look/tilt pans the door frame.
// Mirror and the photographic panel stay landscape-only.

export const PORTRAIT_STAGE=Object.freeze({width:780,height:1688});
export const LANDSCAPE_STAGE=Object.freeze({width:1672,height:941});
export const PORTRAIT_VIEW=Object.freeze({x:0,y:0,w:780,h:1448});
export const PORTRAIT_BUTTONS=Object.freeze({
 door:Object.freeze({x:24,y:1488,w:354,h:168}),
 down:Object.freeze({x:402,y:1488,w:354,h:168})
});

// Aperture is x=497..1175. Source includes the side jambs and stops before the mirror.
export const FRONT_SOURCE=Object.freeze({x:280,y:0,w:930,h:941});
export const DOOR_CENTER_X=836;
const MIRROR_LEFT=1215;

// Default crop shows a thin strip of both door ends, then the draw keeps the
// source aspect so the tall phone view does not stretch the cabin.
export const PORTRAIT_FRAME_DEFAULT=Object.freeze({left:488,right:1196,pan:8,lift:90});
export let PORTRAIT_FRAME={...PORTRAIT_FRAME_DEFAULT};
export let LOOK_ZOOM=1;

function clamp(n,min,max){return Math.max(min,Math.min(max,n));}

export function setPortraitFrame(next={}){
 const left=clamp(Number(next.left??PORTRAIT_FRAME.left),FRONT_SOURCE.x,FRONT_SOURCE.x+FRONT_SOURCE.w-40);
 const right=clamp(Number(next.right??PORTRAIT_FRAME.right),left+40,Math.min(MIRROR_LEFT-1,FRONT_SOURCE.x+FRONT_SOURCE.w));
 PORTRAIT_FRAME={
  left,
  right,
  pan:clamp(Number(next.pan??PORTRAIT_FRAME.pan),-80,80),
  lift:clamp(Number(next.lift??PORTRAIT_FRAME.lift),-120,120)
 };
 LOOK_ZOOM=PORTRAIT_VIEW.w/Math.max(1,right-left);
 return PORTRAIT_FRAME;
}

export function resetPortraitFrame(){
 return setPortraitFrame({...PORTRAIT_FRAME_DEFAULT});
}

function fitCover(src,dest){
 const scale=Math.max(dest.w/src.w,dest.h/src.h);
 const w=src.w*scale,h=src.h*scale;
 return {x:dest.x+(dest.w-w)/2,y:dest.y+(dest.h-h)/2,w,h,scale};
}

function fitContain(src,dest){
 const scale=Math.min(dest.w/src.w,dest.h/src.h);
 const w=src.w*scale,h=src.h*scale;
 return {x:dest.x+(dest.w-w)/2,y:dest.y+(dest.h-h)/2,w,h,scale};
}

function inside(rect,x,y){return rect&&x>=rect.x&&x<rect.x+rect.w&&y>=rect.y&&y<rect.y+rect.h;}

export function frontVisibleSize(view=PORTRAIT_VIEW,source=FRONT_SOURCE){
 const width=clamp(PORTRAIT_FRAME.right-PORTRAIT_FRAME.left,40,source.w);
 return {w:width,h:source.h,scale:view.w/width};
}

export function clampLook(look,visible=frontVisibleSize(),source=FRONT_SOURCE){
 const maxX=Math.max(0,source.w-visible.w),maxY=Math.max(0,source.h-visible.h);
 return {x:clamp(look?.x??0,-maxX/2,maxX/2),y:clamp(look?.y??0,-maxY/2,maxY/2),maxX,maxY};
}

function lookCrop(visible,source,look){
 const homeX=clamp(PORTRAIT_FRAME.left+PORTRAIT_FRAME.pan,source.x,source.x+source.w-visible.w);
 const homeY=source.y+(source.h-visible.h)/2;
 const x=clamp(homeX+(look?.x??0),source.x,source.x+source.w-visible.w);
 const y=clamp(homeY+(look?.y??0),source.y,source.y+source.h-visible.h);
 return {x,y,w:visible.w,h:visible.h};
}

function mapViewPoint(crop,fitted,x,y){
 return {x:crop.x+(x-fitted.x)/fitted.w*crop.w,y:crop.y+(y-fitted.y)/fitted.h*crop.h};
}

export function portraitLayout(mode=false,look=null){
 const rear=mode===true||mode==='rear';
 const turn=mode==='turn';
 const stage={x:0,y:0,w:PORTRAIT_STAGE.width,h:PORTRAIT_STAGE.height};
 const view={...PORTRAIT_VIEW};
 const buttons={door:{...PORTRAIT_BUTTONS.door},down:{...PORTRAIT_BUTTONS.down}};
 if(rear||turn){
  const crop={x:0,y:0,w:LANDSCAPE_STAGE.width,h:LANDSCAPE_STAGE.height};
  const fitted=fitCover(crop,view);
  return {rear,turn,stage,view,crop,fitted,look:{x:0,y:0},buttons,front:null,panel:null,mirror:null,cabin:view};
 }
 const visible=frontVisibleSize(view,FRONT_SOURCE);
 const clamped=clampLook(look,visible,FRONT_SOURCE);
 const crop=lookCrop(visible,FRONT_SOURCE,clamped);
 const fitted=fitContain(crop,view);
 // Keep the real ceiling, drop the duplicated band fill, and stretch the cabin
 // so the doorway meets the top of the tall view. The sill stays at the bottom.
 fitted.x=view.x;
 fitted.y=view.y;
 fitted.w=view.w;
 fitted.h=view.h;
 return {rear:false,turn:false,stage,view,crop,fitted,look:clamped,buttons,front:view,panel:null,mirror:null,frontCrop:crop,cabin:null};
}

export function portraitToLandscape(layout,x,y){
 if(!layout?.fitted||!inside(layout.view,x,y)||!layout.crop)return null;
 if(!inside(layout.fitted,x,y))return null;
 return mapViewPoint(layout.crop,layout.fitted,x,y);
}

export function portraitButtonAt(layout,x,y){
 if(inside(layout?.buttons?.door,x,y))return 'door';
 if(inside(layout?.buttons?.down,x,y))return 'down';
 return null;
}

export function drawPortraitFrame(portrait,landscape,mode=false,look=null){
 const ctx=portrait.getContext('2d',{alpha:false});
 const layout=portraitLayout(mode,look);
 ctx.fillStyle='#0b0e0c';
 ctx.fillRect(0,0,portrait.width,portrait.height);
 ctx.save();
 ctx.beginPath();
 ctx.rect(layout.view.x,layout.view.y,layout.view.w,layout.view.h);
 ctx.clip();
 ctx.drawImage(landscape,layout.crop.x,layout.crop.y,layout.crop.w,layout.crop.h,layout.fitted.x,layout.fitted.y,layout.fitted.w,layout.fitted.h);
 ctx.restore();
 ctx.fillStyle='#121512';
 ctx.fillRect(0,PORTRAIT_VIEW.h,PORTRAIT_STAGE.width,PORTRAIT_STAGE.height-PORTRAIT_VIEW.h);
 return layout;
}

export function portraitClientPoint(canvas,clientX,clientY){
 const box=canvas.getBoundingClientRect();
 return {x:(clientX-box.left)*canvas.width/box.width,y:(clientY-box.top)*canvas.height/box.height};
}

export function landscapeClientPoint(source,landscape){
 const box=source.getBoundingClientRect();
 return {clientX:box.left+landscape.x/LANDSCAPE_STAGE.width*box.width,clientY:box.top+landscape.y/LANDSCAPE_STAGE.height*box.height};
}

export function frontCropShowsDoorFrame(crop){
 return crop&&crop.x<=500&&crop.x>=470&&crop.x+crop.w>=1184&&crop.x+crop.w<=MIRROR_LEFT;
}

export function frontCropExcludesMirror(crop){
 return crop&&crop.x+crop.w<=MIRROR_LEFT;
}

export function frontSourceShowsDoorFrame(){
 return FRONT_SOURCE.x<=420&&FRONT_SOURCE.x+FRONT_SOURCE.w>=1188&&FRONT_SOURCE.x+FRONT_SOURCE.w<=MIRROR_LEFT;
}

setPortraitFrame(PORTRAIT_FRAME_DEFAULT);
