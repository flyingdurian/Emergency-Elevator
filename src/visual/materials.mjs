
import * as T from 'three';

function seeded(seed){let s=seed>>>0;return ()=>{s=(Math.imul(s,1664525)+1013904223)>>>0;return s/4294967296;};}
function canvas(w=512,h=w){const c=document.createElement('canvas');c.width=w;c.height=h;return [c,c.getContext('2d')];}
function texture(c,repeat=[1,1],color=true){const t=new T.CanvasTexture(c);t.wrapS=t.wrapT=T.RepeatWrapping;t.repeat.set(...repeat);if(color)t.colorSpace=T.SRGBColorSpace;t.anisotropy=4;return t;}
function noise(ctx,w,h,r,amount=18){
 const im=ctx.getImageData(0,0,w,h),d=im.data;
 for(let i=0;i<d.length;i+=4){let a=(r()-.5)*amount;d[i]+=a;d[i+1]+=a;d[i+2]+=a;}ctx.putImageData(im,0,0);
}
function stain(ctx,r,w,h,count=24,alpha=.14){
 for(let i=0;i<count;i++){let x=r()*w,y=r()*h,rad=12+r()*90;
 const g=ctx.createRadialGradient(x,y,0,x,y,rad);g.addColorStop(0,'rgba(38,29,17,'+(r()*alpha)+')');g.addColorStop(1,'rgba(38,29,17,0)');ctx.fillStyle=g;ctx.fillRect(x-rad,y-rad,rad*2,rad*2);}
}
function metal(seed,base){
 const [c,x]=canvas();const r=seeded(seed);x.fillStyle=base;x.fillRect(0,0,512,512);
 for(let i=0;i<1800;i++){let a=r()*.11;x.fillStyle=r()<.5?'rgba(224,235,222,'+a+')':'rgba(10,14,12,'+a+')';x.fillRect(0,r()*512,512,.35+r()*1.7);}
 stain(x,r,512,512,50,.26);
 for(let i=0;i<250;i++){let a=r()*.21,px=r()*512,py=r()*512;x.strokeStyle='rgba(228,228,212,'+a+')';x.lineWidth=.35+r()*.7;x.beginPath();x.moveTo(px,py);x.lineTo(px+(r()-.5)*13,py+7+r()*70);x.stroke();}
 noise(x,512,512,r,16);return c;
}
function tile(seed,base){
 const [c,x]=canvas();const r=seeded(seed);x.fillStyle='#333934';x.fillRect(0,0,512,512);
 for(let y=0;y<4;y++)for(let k=0;k<4;k++){
 const a=k*128,b=y*128;x.fillStyle=base;x.fillRect(a+3,b+3,122,122);
 const g=x.createLinearGradient(a,b,a+128,b+128);g.addColorStop(0,'rgba(236,241,222,.13)');g.addColorStop(.48,'rgba(0,0,0,0)');g.addColorStop(1,'rgba(0,0,0,.25)');x.fillStyle=g;x.fillRect(a+3,b+3,122,122);
 x.fillStyle='rgba(236,231,211,.16)';x.fillRect(a+4,b+4,120,1);}
 stain(x,r,512,512,45,.23);noise(x,512,512,r,19);return c;
}
function rubber(){
 const [c,x]=canvas();const r=seeded(812);x.fillStyle='#343632';x.fillRect(0,0,512,512);
 for(let i=0;i<512;i+=32){x.fillStyle='#1b1d1b';x.fillRect(i,0,3,512);x.fillStyle='#555951';x.fillRect(i+4,0,2,512);}
 stain(x,r,512,512,40,.35);noise(x,512,512,r,26);return c;
}
function concrete(seed,base){
 const [c,x]=canvas();const r=seeded(seed);x.fillStyle=base;x.fillRect(0,0,512,512);stain(x,r,512,512,55,.36);
 for(let i=0;i<2600;i++){const a=r()*.16;x.fillStyle='rgba(8,12,10,'+a+')';x.fillRect(r()*512,r()*512,1+r()*3,1+r()*3);}
 noise(x,512,512,r,28);return c;
}
export function makeMaterials(){
 const std=(map,opts={})=>new T.MeshStandardMaterial({map,...opts});
 const steel=texture(metal(10,'#777d78'));const dark=texture(metal(11,'#414b47'));
 const white=texture(tile(24,'#a2a79a'),[2,1]);const green=texture(tile(25,'#6e8277'),[2,1]);
 const ground=texture(tile(26,'#666e67'),[2,4]);const cement=texture(concrete(91,'#74786e'),[2,2]);
 return {
 steel:std(steel,{metalness:.54,roughness:.52,bumpMap:steel,bumpScale:.008}),
 darkSteel:std(dark,{metalness:.48,roughness:.62,bumpMap:dark,bumpScale:.007}),
 whiteTile:std(white,{roughness:.76,bumpMap:white,bumpScale:.012}),
 greenTile:std(green,{roughness:.68,bumpMap:green,bumpScale:.012}),
 ground:std(ground,{roughness:.54,bumpMap:ground,bumpScale:.012}),
 cement:std(cement,{roughness:.93,bumpMap:cement,bumpScale:.02}),
 rubber:std(texture(rubber(),[2,3]),{roughness:.91}),
 black:new T.MeshStandardMaterial({color:0x161c1a,roughness:.83}),
 frame:new T.MeshStandardMaterial({color:0x333b38,metalness:.5,roughness:.5}),
 glass:new T.MeshPhysicalMaterial({color:0x9aafa5,transparent:true,opacity:.13,metalness:.1,roughness:.26,depthWrite:false,side:T.DoubleSide}),
 wire:new T.MeshStandardMaterial({color:0x454944,metalness:.4,roughness:.7,transparent:true,opacity:.55,depthWrite:false}),
 amber:new T.MeshBasicMaterial({color:0xd7a354}),
 tube:new T.MeshBasicMaterial({color:0xcbd9c8}),
 redTube:new T.MeshBasicMaterial({color:0x4a1616}),
 paint:new T.MeshStandardMaterial({color:0x8a8061,roughness:.82}),
 rail:new T.MeshStandardMaterial({color:0x53605b,metalness:.7,roughness:.37}),
 doorSeal:new T.MeshStandardMaterial({color:0x101411,roughness:.95})
 };
}
export function label(lines,{width=512,height=256,background='#252e2a',ink='#c8c7ac',border=true,align='center',size=40}={}){
 const [c,x]=canvas(width,height);x.fillStyle=background;x.fillRect(0,0,width,height);
 if(border){x.strokeStyle='#888b76';x.lineWidth=3;x.strokeRect(8,8,width-16,height-16);}
 x.font='600 '+size+'px monospace';x.textAlign=align;x.textBaseline='middle';x.fillStyle=ink;
 const step=size*1.35;lines.forEach((line,i)=>x.fillText(line,align==='left'?20:width/2,height/2+(i-(lines.length-1)/2)*step,width-35));
 const t=texture(c);t.wrapS=t.wrapT=T.ClampToEdgeWrapping;return new T.MeshBasicMaterial({map:t,toneMapped:false});
}
export function floorDisplay(){
 const [c,x]=canvas(512,192);const t=texture(c);t.wrapS=t.wrapT=T.ClampToEdgeWrapping;
 const mat=new T.MeshBasicMaterial({map:t,toneMapped:false});
 let old='';function update(floor,descending){const key=floor+':'+descending;if(key===old)return;old=key;
 x.fillStyle='#141713';x.fillRect(0,0,512,192);x.strokeStyle='#5e5337';x.lineWidth=5;x.strokeRect(7,7,498,178);
 x.textBaseline='middle';x.font='bold 104px monospace';x.fillStyle='#d7a34c';x.textAlign='center';x.fillText('B'+String(floor).padStart(2,'0'),227,102);
 x.font='bold 50px monospace';x.fillText(descending?'↓':'·',437,98);t.needsUpdate=true;}
 update(10,false);return {mat,update};
}
