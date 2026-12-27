// Compact biometric monitor. Safe means the doorway is clear to open or close.
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));

export function ekgReading(state={}){
 const bpm=Math.round(clamp(state.tension?.bpm??72,48,220));
 const stress=Math.round(clamp((state.stress??state.tension?.level??.2)*100,0,100));
 const danger=state.doorThreatCue==='present'||(state.runners??[]).some(r=>(r.distance??9)<1.2&&(r.nature==='hostile'||r.silhouette==='distorted'||(r.motion?.cueProgress??0)>0));
 return {bpm,stress,danger,status:danger?'DANGER':'SAFE',strain:stress>=70||bpm>=150};
}

function pqrst(u,amp){
 if(u<.08)return Math.sin(u/.08*Math.PI)*.08*amp;
 if(u<.16)return 0;
 if(u<.20)return -((u-.16)/.04)*.12*amp;
 if(u<.24)return -.12*amp+((u-.20)/.04)*1.15*amp;
 if(u<.28)return 1.03*amp-((u-.24)/.04)*1.28*amp;
 if(u<.34)return -.25*amp+((u-.28)/.06)*.25*amp;
 if(u<.48)return Math.sin((u-.34)/.14*Math.PI)*.22*amp;
 return 0;
}

export function createEkgMonitor(host){
 const root=document.createElement('div');
 root.id='ekg-400';
 root.setAttribute('aria-label','Biometric monitoring system EKG-400');
 root.innerHTML='<div class="ekg-head"><span>EKG-400</span><b class="ekg-status">SAFE</b></div><canvas width="220" height="42" aria-hidden="true"></canvas><div class="ekg-readout"><span class="ekg-bpm">72</span><small>BPM</small><span class="ekg-stress">STRESS 20</span></div>';
 host.append(root);
 const canvas=root.querySelector('canvas'),status=root.querySelector('.ekg-status'),bpmEl=root.querySelector('.ekg-bpm'),stressEl=root.querySelector('.ekg-stress');
 const trace=new Float32Array(canvas.width);
 let last=0,beat=0;
 function draw(state,now=performance.now()){
  const reading=ekgReading(state);
  root.dataset.status=reading.danger?'danger':'safe';
  root.dataset.strain=reading.strain?'1':'0';
  status.textContent=reading.status;
  bpmEl.textContent=String(reading.bpm);
  stressEl.textContent=(reading.strain?'STRAIN ':'STRESS ')+reading.stress;
  const dt=last?Math.min(80,Math.max(0,now-last)):16;last=now;
  const steps=Math.max(1,Math.round(dt/8));
  const amp=reading.danger?1.15:reading.bpm>110?1.05:.92;
  for(let i=0;i<steps;i++){
   beat=(beat+dt/steps/1000*(reading.bpm/60))%1;
   trace.copyWithin(0,1);
   trace[trace.length-1]=pqrst(beat,amp);
  }
  const g=canvas.getContext('2d'),w=canvas.width,h=canvas.height;
  g.fillStyle=reading.danger?'#1a0808':'#07110c';
  g.fillRect(0,0,w,h);
  g.strokeStyle=reading.danger?'rgba(210,60,48,.28)':'rgba(90,170,120,.22)';
  g.lineWidth=1;
  for(let x=0;x<w;x+=16){g.beginPath();g.moveTo(x,0);g.lineTo(x,h);g.stroke();}
  for(let y=0;y<h;y+=10){g.beginPath();g.moveTo(0,y);g.lineTo(w,y);g.stroke();}
  g.strokeStyle=reading.danger?'#ff5a48':reading.bpm>110?'#e0b15a':'#7dcea0';
  g.lineWidth=reading.danger?2.2:1.6;
  g.beginPath();
  for(let x=0;x<w;x++){
   const y=h*.62-trace[x]*h*.42;
   x?g.lineTo(x,y):g.moveTo(x,y);
  }
  g.stroke();
  return reading;
 }
 return {root,draw};
}
