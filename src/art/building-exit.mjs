import {passengerGender} from '../core/passenger-gender.mjs';

const sheets={male:null,female:null};
let loading=null;

function keyMagenta(data){
 for(let i=0;i<data.length;i+=4){
  const r=data[i],g=data[i+1],b=data[i+2];
  const magenta=r>90&&b>90&&g<150&&r+b>g*2.1&&Math.abs(r-b)<90;
  if(magenta){
   const spill=Math.min(r,b)-g;
   if(spill>28||g<70){data[i+3]=0;continue;}
   data[i]=Math.min(r,g+18);
   data[i+2]=Math.min(b,g+18);
   data[i+3]=Math.max(0,data[i+3]-spill*3);
  }
 }
}

function loadSheet(src){
 return new Promise((resolve,reject)=>{
  const im=new Image();
  im.onload=()=>{
   const c=document.createElement('canvas');
   c.width=im.naturalWidth;c.height=im.naturalHeight;
   const g=c.getContext('2d');
   g.drawImage(im,0,0);
   const pixels=g.getImageData(0,0,c.width,c.height);
   keyMagenta(pixels.data);
   g.putImageData(pixels,0,0);
   resolve(c);
  };
  im.onerror=()=>reject(Error(src));
  im.src=src;
 });
}

export function loadExitWalkers(){
 if(sheets.male&&sheets.female)return Promise.resolve(sheets);
 if(!loading)loading=Promise.all([
  loadSheet('/art/characters/back-walk-male.webp'),
  loadSheet('/art/characters/back-walk-female.webp')
 ]).then(([male,female])=>{sheets.male=male;sheets.female=female;return sheets;});
 return loading;
}

export function exitWalkReady(){return !!(sheets.male&&sheets.female);}

export function drawExitWalkers(ctx,aperture,cabin,now,startedAt){
 if(!exitWalkReady()||!cabin?.length)return;
 const [x,y,w,h]=aperture;
 const elapsed=Math.max(0,now-startedAt);
 const people=cabin.filter(p=>p.nature!=='hostile');
 people.forEach((person,index)=>{
  const gender=passengerGender(person.appearance);
  const sheet=sheets[gender];
  const cols=4,rows=2;
  const cw=sheet.width/cols,ch=sheet.height/rows;
  const delay=index*90;
  const local=Math.max(0,elapsed-delay);
  const bunch=Math.min(1,local/700);
  const walk=Math.max(0,Math.min(1,(local-500)/3800));
  const frame=walk<=0?0:Math.floor(local/130)%8;
  const spread=((index%5)-2)*0.045*(0.25+walk*0.75);
  const depth=0.90-walk*0.46;
  const scale=(0.50-walk*0.28)*(0.82+bunch*0.18);
  const dw=cw*scale,dh=ch*scale;
  const px=x+w*(0.50+spread)-dw/2;
  const py=y+h*depth-dh;
  ctx.save();
  ctx.globalAlpha=local<=0?0:Math.max(0,1-Math.max(0,walk-0.86)/0.14);
  ctx.drawImage(sheet,(frame%cols)*cw,Math.floor(frame/cols)*ch,cw,ch,px,py,dw,dh);
  ctx.restore();
 });
}

export function presentGroundExit(state,openedAt){
 if(!state||state.phase!=='extracted')return state;
 const age=Math.max(0,(state.now??0)-(openedAt??state.now??0));
 const door=Math.max(0,Math.min(1,age/780));
 return {...state,doorProgress:door,displayFloor:0,floor:0,runners:[],heldActors:[],boardingActors:[],exterior:{...state.exterior,hallId:'building-exit',authoredHall:true,encounterLighting:'steady',format:null,weather:null,entrance:null,floor:0}};
}

export function exitWalkDone(cabin,now,startedAt){
 const count=(cabin??[]).filter(p=>p.nature!=='hostile').length;
 return now-startedAt>4200+Math.max(0,count-1)*180+400;
}
