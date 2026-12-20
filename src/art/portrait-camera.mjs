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
export const LOOK_ZOOM=1.08;
const MIRROR_LEFT=1215;

function clamp(n,min,max){return Math.max(min,Math.min(max,n));}

function fitCover(src,dest){
 const scale=Math.max(dest.w/src.w,dest.h/src.h);
 const w=src.w*scale,h=src.h*scale;
 return {x:dest.x+(dest.w-w)/2,y:dest.y+(dest.h-h)/2,w,h,scale};
}

function inside(rect,x,y){return rect&&x>=rect.x&&x<rect.x+rect.w&&y>=rect.y&&y<rect.y+rect.h;}

export function frontVisibleSize(view=PORTRAIT_VIEW,source=FRONT_SOURCE){
 const scale=(view.h/source.h)*LOOK_ZOOM;
 return {w:Math.min(source.w,view.w/scale),h:Math.min(source.h,view.h/scale),scale};
}

export function clampLook(look,visible=frontVisibleSize(),source=FRONT_SOURCE){
 const maxX=Math.max(0,source.w-visible.w),maxY=Math.max(0,source.h-visible.h);
 return {x:clamp(look?.x??0,-maxX/2,maxX/2),y:clamp(look?.y??0,-maxY/2,maxY/2),maxX,maxY};
}

function lookCrop(visible,source,look){
 const homeX=clamp(DOOR_CENTER_X-visible.w/2,source.x,source.x+source.w-visible.w);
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
 const fitted={x:view.x,y:view.y,w:view.w,h:view.h,scale:visible.scale};
 return {rear:false,turn:false,stage,view,crop,fitted,look:clamped,buttons,front:view,panel:null,mirror:null,frontCrop:crop,cabin:null};
}

export function portraitToLandscape(layout,x,y){
 if(!layout?.fitted||!inside(layout.view,x,y)||!layout.crop)return null;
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
 return crop&&crop.x<=420&&crop.x+crop.w>=1188&&crop.x+crop.w<=MIRROR_LEFT;
}

export function frontCropExcludesMirror(crop){
 return crop&&crop.x+crop.w<=MIRROR_LEFT;
}

export function frontSourceShowsDoorFrame(){
 return FRONT_SOURCE.x<=420&&FRONT_SOURCE.x+FRONT_SOURCE.w>=1188&&FRONT_SOURCE.x+FRONT_SOURCE.w<=MIRROR_LEFT;
}
