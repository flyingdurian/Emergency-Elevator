import {test,expect} from '@playwright/test';
import {mkdir,writeFile} from 'node:fs/promises';
test('part three audio: real footsteps, entrance, close, reset and mute',async({page})=>{
 // Capture the actual post-limiter game mix, not a second offline approximation.
 await page.addInitScript(()=>{const C=window.AudioContext||window.webkitAudioContext;if(!C||!window.MediaRecorder)return;const original=C.prototype.createAnalyser;C.prototype.createAnalyser=function(){const a=original.call(this),dest=this.createMediaStreamDestination();a.connect(dest);const mime='audio/webm;codecs=opus';if(!MediaRecorder.isTypeSupported(mime))return a;const recorder=new MediaRecorder(dest.stream,{mimeType:mime}),chunks=[];recorder.ondataavailable=e=>{if(e.data.size)chunks.push(e.data);};recorder.start();window.__eeStopAudioReview=()=>new Promise(resolve=>{recorder.onstop=async()=>{const b=new Blob(chunks,{type:mime});a.disconnect(dest);for(const t of dest.stream.getTracks())t.stop();resolve(Array.from(new Uint8Array(await b.arrayBuffer())));};recorder.stop();});return a;};});
 const errors=[];page.on('pageerror',e=>errors.push(e.message));page.on('response',r=>{if(r.status()>=400)errors.push(r.url());});
 await page.goto('http://127.0.0.1:4173/?cast=supernatural&scenario=entrance-side-human',{waitUntil:'networkidle'});
 await page.getByRole('button',{name:'Start / enable sound'}).click();
 await expect.poll(()=>page.evaluate(()=>window.__eeReview().sound.counts['physical-entrance']??0),{timeout:8000}).toBeGreaterThan(0);
 await expect.poll(()=>page.evaluate(()=>window.__eeReview().sound.counts['physical-step']??0),{timeout:8000}).toBeGreaterThan(0);
 const open=await page.evaluate(()=>window.__eeReview().sound);expect(open.foleyReady).toBe(true);expect(open.foleyCached).toBeGreaterThan(0);expect(open.mix.hallway).toBeGreaterThan(0);
 await page.getByRole('button',{name:'Close doors / E'}).click();
 await expect(page.locator('#status')).toContainText('SEALED');
 const closed=await page.evaluate(()=>window.__eeReview().sound);expect(closed.mix.hallway).toBe(0);expect(closed.counts['foley-latch']).toBeGreaterThan(0);
 const recording=await page.evaluate(()=>window.__eeStopAudioReview?.());expect(recording?.length??0).toBeGreaterThan(1000);expect(recording.slice(0,4)).toEqual([26,69,223,163]);
 await mkdir('review-captures',{recursive:true});await writeFile('review-captures/part3-live-browser-mix.webm',Buffer.from(recording));
 await page.locator('#volume').fill('0');await page.waitForTimeout(750);
 const muted=await page.evaluate(()=>window.__eeReview().sound);expect(muted.peak).toBeLessThan(.001);
 await page.locator('#reset').click();await expect(page.locator('#error')).toHaveText('');
 expect(errors).toEqual([]);
 await mkdir('review-captures',{recursive:true});await writeFile('review-captures/part3-audio-browser.json',JSON.stringify({open,closed,muted,errors},null,2));
});
