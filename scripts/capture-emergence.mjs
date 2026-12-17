// Capture the live game canvas, not an animated reconstruction.
import {chromium} from '@playwright/test';
import {spawn} from 'node:child_process';
import {mkdir,writeFile} from 'node:fs/promises';
const server=spawn('npm',['run','preview','--','--host','127.0.0.1','--port','4188','--strictPort'],{stdio:'ignore'});
let browser;
try{
 for(let n=0;n<80;n++){try{if((await fetch('http://127.0.0.1:4188/')).ok)break;}catch{}await new Promise(r=>setTimeout(r,150));}
 browser=await chromium.launch({executablePath:process.env.EE_CHROME||undefined,args:['--no-sandbox']});
 const page=await browser.newPage({viewport:{width:1280,height:800}});
 const errors=[];page.on('pageerror',e=>errors.push(e.message));
 await page.goto('http://127.0.0.1:4188/?cast=shadow',{waitUntil:'networkidle'});
 await page.locator('#start').click();
 const capture=await page.evaluate(async()=>{
  const canvas=document.querySelector('#view'),stream=canvas.captureStream(20);
  const rec=new MediaRecorder(stream,{mimeType:'video/webm;codecs=vp8',videoBitsPerSecond:1800000});
  const chunks=[],trace=[];rec.ondataavailable=e=>chunks.push(e.data);
  const stop=new Promise(r=>rec.onstop=r);rec.start();
  const timer=setInterval(()=>{const {state,art}=window.__eeReview();trace.push({now:state.now,actors:art.drawn.map(a=>({id:a.id,visibility:a.visibility,mask:a.mask})),runners:state.runners.map(a=>({id:a.id,distance:a.distance}))});},200);
  await new Promise(r=>setTimeout(r,11900));clearInterval(timer);rec.stop();await stop;stream.getTracks().forEach(t=>t.stop());
  const blob=new Blob(chunks,{type:'video/webm'}),buf=new Uint8Array(await blob.arrayBuffer());
  let bin='';for(let i=0;i<buf.length;i+=8192)bin+=String.fromCharCode(...buf.subarray(i,i+8192));
  return {video:btoa(bin),trace};
 });
 await mkdir('review-captures',{recursive:true});
 await writeFile('review-captures/emergence-live.webm',Buffer.from(capture.video,'base64'));
 await writeFile('review-captures/emergence-trace.json',JSON.stringify({errors,trace:capture.trace},null,2));
 if(errors.length)throw Error(errors.join('; '));
}finally{await browser?.close();server.kill();}
