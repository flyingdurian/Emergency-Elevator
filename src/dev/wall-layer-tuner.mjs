import {retunePlate} from '../art/modular-control-panel.mjs';
const KEY='ee-wall-tuner-plate-v3';
const DEFAULTS={plate:{left:1260,right:1390,top:352,bottom:558}};
export function mountWallTuner(_compositor,visible=false){
 let state=DEFAULTS;
 try{const saved=JSON.parse(localStorage.getItem(KEY)||'null');if(saved?.plate)state=saved;}catch{}
 const apply=()=>{retunePlate(state.plate.left,state.plate.right,state.plate.top,state.plate.bottom);localStorage.setItem(KEY,JSON.stringify(state));};
 apply();
 if(!visible)return;
 const form=document.createElement('form');form.id='wall-tuner';
 form.style.cssText='position:fixed;left:8px;bottom:8px;z-index:30;display:grid;grid-template-columns:auto 140px;gap:2px 8px;padding:8px;background:rgba(12,10,8,.88);color:#eadfce;font:11px ui-monospace,monospace';
 const fields=[['plate.left',1260,1100,1550],['plate.right',1390,1200,1620],['plate.top',352,220,520],['plate.bottom',558,400,760]];
 const set=(path,value)=>{const [a,b]=path.split('.');state[a][b]=value;};
 for(const [path,fallback,min,max] of fields){
  const [a,b]=path.split('.');
  const label=document.createElement('label');label.textContent=path;
  const input=document.createElement('input');input.type='range';input.min=min;input.max=max;input.value=state[a][b]??fallback;
  input.oninput=()=>{set(path,Number(input.value));apply();};
  form.append(label,input);
 }
 const save=document.createElement('button');save.type='button';save.textContent='Download layout';
 save.onclick=()=>{const blob=new Blob([JSON.stringify(state,null,2)],{type:'application/json'});const url=URL.createObjectURL(blob);const a=document.createElement('a');a.href=url;a.download='wall-layer.json';a.click();URL.revokeObjectURL(url);};
 form.append(save);document.body.append(form);
}
