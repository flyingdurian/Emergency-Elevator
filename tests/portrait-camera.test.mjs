import assert from 'node:assert/strict';
import {portraitLayout,portraitToLandscape,portraitButtonAt,frontCropExcludesMirror,frontCropShowsDoorFrame,frontSourceShowsDoorFrame,PORTRAIT_STAGE,PORTRAIT_VIEW,clampLook,FRONT_SOURCE} from '../src/art/portrait-camera.mjs';
import {portraitLineupFace,portraitLineupFits,PORTRAIT_LINEUP_SCALE} from '../src/art/portrait-cabin.mjs';

const front=portraitLayout(false);
assert.equal(front.rear,false);
assert.equal(front.panel,null);
assert.equal(front.mirror,null);
assert.equal(front.view.w,PORTRAIT_STAGE.width);
assert.equal(front.fitted.w,PORTRAIT_VIEW.w);
assert.equal(front.fitted.h,PORTRAIT_VIEW.h);
assert.equal(front.fitted.y,PORTRAIT_VIEW.y);
assert(front.view.h/PORTRAIT_STAGE.height>=0.8);
assert(frontSourceShowsDoorFrame());
assert(frontCropExcludesMirror(front.crop));
assert(FRONT_SOURCE.x+FRONT_SOURCE.w<=1215);
assert(front.fitted.h>front.fitted.w);
assert(front.fitted.w>=PORTRAIT_VIEW.w-1);
assert(front.crop.h>=FRONT_SOURCE.h*.9);
assert(front.crop.x>=470&&front.crop.x<=500);
assert(front.crop.x+front.crop.w>=1184&&front.crop.x+front.crop.w<=1214);
assert(front.look.maxX>0);
assert(frontCropShowsDoorFrame(front.crop));
const hall=portraitToLandscape(front,front.fitted.x+front.fitted.w*.5,front.fitted.y+front.fitted.h*.5);
assert(hall&&hall.x>500&&hall.x<1175);
assert.equal(portraitToLandscape(front,2,PORTRAIT_VIEW.h+20),null);
assert.equal(portraitButtonAt(front,front.buttons.door.x+20,front.buttons.door.y+20),'door');
assert.equal(portraitButtonAt(front,front.buttons.down.x+20,front.buttons.down.y+20),'down');

const looked=portraitLayout(false,clampLook({x:-40,y:0}));
assert(looked.crop.x!==front.crop.x);
assert(frontCropExcludesMirror(looked.crop));
const left=portraitLayout(false,clampLook({x:-400,y:0}));
const right=portraitLayout(false,clampLook({x:400,y:0}));
assert(left.crop.x<=420);
assert(right.crop.x+right.crop.w>=1188);
assert(Math.min(left.crop.x,right.crop.x)<=500);
assert(Math.max(left.crop.x+left.crop.w,right.crop.x+right.crop.w)>=1180);
const up=portraitLayout(false,clampLook({x:0,y:-400}));
const down=portraitLayout(false,clampLook({x:0,y:400}));
if(front.look.maxY>0){assert(up.crop.y<front.crop.y);assert(down.crop.y>front.crop.y);}
else{assert.equal(up.crop.y,front.crop.y);assert.equal(down.crop.y,front.crop.y);}
assert(frontCropExcludesMirror(up.crop)&&frontCropExcludesMirror(down.crop));

const rear=portraitLayout('rear');
assert.equal(rear.rear,true);
assert(rear.fitted.h>=rear.view.h-1);
assert(rear.view.h/PORTRAIT_STAGE.height>=0.8);
assert(portraitLineupFits(PORTRAIT_VIEW.w,PORTRAIT_VIEW.h));
assert(PORTRAIT_LINEUP_SCALE>=0.44);
const first=portraitLineupFace(0,PORTRAIT_VIEW.w,PORTRAIT_VIEW.h);
const last=portraitLineupFace(26,PORTRAIT_VIEW.w,PORTRAIT_VIEW.h);
assert(first.y>last.y);
assert.equal(PORTRAIT_STAGE.height>PORTRAIT_STAGE.width,true);

console.log('Portrait tall door fill, look pan, and rear cabin passed.');
