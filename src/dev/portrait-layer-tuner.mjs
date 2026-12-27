import {PORTRAIT_FRAME,setPortraitFrame,resetPortraitFrame} from '../art/portrait-camera.mjs';

const KEY='ee-portrait-tuner-v1';

export function mountPortraitTuner(visible=false){
 let state={...PORTRAIT_FRAME};
 try{
  const saved=JSON.parse(localStorage.getItem(KEY)||'null');
  if(saved&&Number.isFinite(saved.left)&&Number.isFinite(saved.right))state={...state,...saved};
 }catch{}
 const apply=()=>{
  setPortraitFrame(state);
  localStorage.setItem(KEY,JSON.stringify(state));
 };
 apply();
 const layers={ekgBottom:10.8,ekgShift:0,btnBottom:1.6,btnHeight:9.2,btnInset:3};
 try{Object.assign(layers,JSON.parse(localStorage.getItem(KEY+'-layers')||'{}'));}catch{}
 const applyLayers=()=>{
  const root=document.documentElement;
  root.style.setProperty('--portrait-ekg-bottom',layers.ekgBottom+'%');
  root.style.setProperty('--portrait-ekg-shift',layers.ekgShift+'px');
  root.style.setProperty('--portrait-btn-bottom',layers.btnBottom+'%');
  root.style.setProperty('--portrait-btn-height',layers.btnHeight+'%');
  root.style.setProperty('--portrait-btn-inset',layers.btnInset+'%');
  localStorage.setItem(KEY+'-layers',JSON.stringify(layers));
 };
 applyLayers();
 if(!visible)return;
 const form=document.createElement('form');
 form.id='portrait-tuner';
 form.style.cssText='position:fixed;right:8px;top:8px;z-index:31;display:grid;grid-template-columns:auto 120px;gap:2px 8px;padding:8px;background:rgba(12,10,8,.88);color:#eadfce;font:11px ui-monospace,monospace;max-width:46vw';
 const fields=[['left',280,520],['right',1100,1214],['pan',-80,80],['lift',-120,120]];
 for(const [key,min,max] of fields){
  const label=document.createElement('label');
  label.textContent='portrait.'+key;
  const input=document.createElement('input');
  input.type='range';
  input.min=String(min);
  input.max=String(max);
  input.step='1';
  input.value=String(state[key]??0);
  input.oninput=()=>{state[key]=Number(input.value);apply();};
  form.append(label,input);
 }
 for(const [key,min,max,step] of [['ekgBottom',4,28,.1],['ekgShift',-80,80,1],['btnBottom',0,12,.1],['btnHeight',6,16,.1],['btnInset',0,12,.1]]){
  const label=document.createElement('label');
  label.textContent='layer.'+key;
  const input=document.createElement('input');
  input.type='range';input.min=String(min);input.max=String(max);input.step=String(step);input.value=String(layers[key]);
  input.oninput=()=>{layers[key]=Number(input.value);applyLayers();};
  form.append(label,input);
 }
 const save=document.createElement('button');
 save.type='button';
 save.textContent='Download portrait';
 save.onclick=()=>{
  const blob=new Blob([JSON.stringify(state,null,2)],{type:'application/json'});
  const url=URL.createObjectURL(blob);
  const a=document.createElement('a');
  a.href=url;
  a.download='portrait-frame.json';
  a.click();
  URL.revokeObjectURL(url);
 };
 const reset=document.createElement('button');
 reset.type='button';
 reset.textContent='Reset portrait';
 reset.onclick=()=>{state={...resetPortraitFrame()};apply();for(const input of form.querySelectorAll('input')){const key=input.previousSibling?.textContent?.slice(9);if(key)input.value=String(state[key]??0);}};
 form.append(save,reset);
 document.body.append(form);
}
