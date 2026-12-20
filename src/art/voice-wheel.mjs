// Optional player expression only. No speed, truth or rescue-score effects.
export const VOICE_LINES=Object.freeze(['Come on, get inside!','Quick! It’s coming!','Run! Run!','Hurry, please!','This way!','I’m sorry. I can’t let you in.']);
export function installVoiceWheel(canvas,{enabled,protectedHit,volume,playVoice=()=>false}){
 const menu=document.createElement('div');menu.id='voice-wheel';menu.hidden=true;menu.setAttribute('role','group');menu.setAttribute('aria-label','Player dialogue');
 Object.assign(menu.style,{position:'fixed',zIndex:'10',left:'50%',top:'50%',transform:'translate(-50%,-50%)',width:'min(86vw,286px)',aspectRatio:'1',borderRadius:'50%',background:'radial-gradient(circle,#15181765,#1b1b1670 65%,#3e403655)',border:'1px solid #797569',boxShadow:'0 5px 24px #000a',touchAction:'none'});
 const label=document.createElement('button');label.textContent='CALL OUT / CANCEL';label.setAttribute('aria-label','Cancel dialogue');Object.assign(label.style,{position:'absolute',left:'50%',top:'50%',transform:'translate(-50%,-50%)',font:'11px monospace',color:'#d9c59c',width:'27%',padding:'3px'});menu.append(label);
 const caption=document.createElement('output');caption.id='voice-caption';caption.setAttribute('aria-live','polite');Object.assign(caption.style,{position:'fixed',zIndex:'11',left:'50%',bottom:'16%',transform:'translateX(-50%)',background:'#101310e8',padding:'8px 14px',color:'#e0d4bd',pointerEvents:'none'});caption.hidden=true;
 let timer=null,captionTimer=null,press=null,consumed=null,open=false,disposed=false,last=-Infinity;
 function hide(){open=false;menu.hidden=true;menu.dataset.mode='';}
 function say(line,index){hide();if(performance.now()-last<850)return;last=performance.now();caption.textContent=line;caption.hidden=false;clearTimeout(captionTimer);captionTimer=setTimeout(()=>caption.hidden=true,2400);
  // Provisional local browser voice; captions remain available without a voice.
  if(volume()>0&&playVoice(index))return;
  if(globalThis.speechSynthesis&&globalThis.SpeechSynthesisUtterance&&volume()>0){try{speechSynthesis.cancel();const u=new SpeechSynthesisUtterance(line);u.lang='en-CA';u.rate=1.13;u.volume=Math.min(1,volume());speechSynthesis.speak(u);}catch{}}
 }
 for(let i=0;i<VOICE_LINES.length;i++){const b=document.createElement('button'),a=(i/VOICE_LINES.length-.25)*Math.PI*2;b.textContent=VOICE_LINES[i];b.dataset.voice=String(i);Object.assign(b.style,{position:'absolute',left:50+32*Math.cos(a)+'%',top:50+32*Math.sin(a)+'%',transform:'translate(-50%,-50%)',width:'31%',minHeight:'44px',padding:'3px',fontSize:'10px',background:'#161a1888',borderColor:'#8b877688',touchAction:'manipulation'});b.onclick=()=>say(VOICE_LINES[i],i);menu.append(b);}
 label.onclick=hide;document.body.append(menu,caption);
 function show(){if(!disposed&&enabled()){const r=canvas.getBoundingClientRect();menu.style.left=(r.left+r.width*.5)+'px';menu.style.top=(r.top+r.height*.5)+'px';menu.hidden=false;open=true;}}
 function openRadio(){if(disposed)return;menu.dataset.mode='radio';menu.style.borderRadius='8px';menu.style.aspectRatio='auto';menu.style.width='min(86vw,280px)';menu.style.background='#10140fe8';menu.style.padding='8px';label.textContent='INTERCOM';for(const b of menu.querySelectorAll('button[data-voice]'))Object.assign(b.style,{position:'static',left:'auto',top:'auto',transform:'none',width:'100%',display:'block',margin:'4px 0'});const r=canvas.getBoundingClientRect();menu.style.left=(r.left+r.width*.72)+'px';menu.style.top=(r.top+r.height*.42)+'px';menu.hidden=false;open=true;}
 const cancel=()=>{clearTimeout(timer);timer=null;press=null;};
 function down(e){if(!enabled()||protectedHit(e)||![0,2].includes(e.button))return;cancel();consumed=null;press={id:e.pointerId,x:e.clientX,y:e.clientY};try{canvas.setPointerCapture(e.pointerId)}catch{}timer=setTimeout(()=>{if(press){consumed=press.id;show();}},420);}
 function move(e){if(press&&e.pointerId===press.id&&!open&&Math.hypot(e.clientX-press.x,e.clientY-press.y)>18)cancel();}
 function up(e){if(press?.id===e.pointerId){cancel();if(open)consumed=e.pointerId;}if(open&&e.target===canvas)e.preventDefault();}
 function context(e){if(enabled())e.preventDefault();}
 function key(e){if(e.key==='Escape'){cancel();hide();}else if(e.key.toLowerCase()==='v'&&!e.repeat&&enabled())show();}
 canvas.addEventListener('pointerdown',down);canvas.addEventListener('pointermove',move);canvas.addEventListener('pointerup',up);canvas.addEventListener('pointercancel',cancel);canvas.addEventListener('contextmenu',context);window.addEventListener('keydown',key);
 return {consume(e){if(consumed!==e.pointerId)return false;consumed=null;return true;},openRadio,reset(){cancel();hide();consumed=null;caption.hidden=true;clearTimeout(captionTimer);},dispose(){disposed=true;cancel();clearTimeout(captionTimer);window.removeEventListener('keydown',key);canvas.removeEventListener('pointerdown',down);canvas.removeEventListener('pointermove',move);canvas.removeEventListener('pointerup',up);canvas.removeEventListener('pointercancel',cancel);canvas.removeEventListener('contextmenu',context);menu.remove();caption.remove();globalThis.speechSynthesis?.cancel();}};
}
