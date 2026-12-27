// Handheld industrial high-beam lamp. Toggle arms the device. Hold shines and aims.
// Release conserves the battery. Occasional flicker is presentation only.
export const UV_FLASHLIGHT_MS=9000;

export function createUvFlashlight({durationMs=UV_FLASHLIGHT_MS}={}){
 let battery=1,armed=false,held=false,last=null,floorKey='',aim={x:.5,y:.48},flicker=1,power=0;
 function available(scan){return !!scan;}
 function shining(){return armed&&held&&battery>0;}
 return {
  resetFloor(key,scan){
   if(key!==floorKey){floorKey=key;battery=1;armed=false;held=false;last=null;aim={x:.5,y:.48};power=0;}
   if(!available(scan)){armed=false;held=false;}
  },
  toggle(scan){
   if(!available(scan)||battery<=0){armed=false;held=false;return false;}
   armed=!armed;if(!armed)held=false;return armed;
  },
  hold(on,scan){
   held=!!on&&armed&&available(scan)&&battery>0;
   return shining();
  },
  aimAt(x,y){
   aim={x:Math.max(.08,Math.min(.92,x)),y:Math.max(.12,Math.min(.88,y))};
   return aim;
  },
  tick(now,scan){
   if(!available(scan)){armed=false;held=false;last=now;return this.inspect(now);}
   if(shining()&&last!=null){battery=Math.max(0,battery-(now-last)/durationMs);if(battery<=0){held=false;armed=false;}}
   last=now;
   const beat=Math.sin(now*.017)+Math.sin(now*.053)*.4;
   flicker=shining()?(beat<-1.05?.12:beat<-.62?.48:1):0;
   const target=shining()?(.42+.58*battery):0;
   power=shining()?target:power+(target-power)*.16;
   if(!shining()&&power<.03)power=0;
   return this.inspect(now);
  },
  inspect(now=0){
   return {available:true,armed,held,on:shining()||power>.03,battery,aim:{...aim},flicker:shining()?flicker:Math.max(flicker,power),power,now};
  }
 };
}
