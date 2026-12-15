import {test,expect} from '@playwright/test';
import {mkdir,writeFile} from 'node:fs/promises';

async function captureWhen(page,predicate,name){
 const shot=await page.evaluate(({predicate})=>new Promise((resolve,reject)=>{
  const check=Function('s','return ('+predicate+')(s)');
  const begin=performance.now();
  function frame(){
   const state=window.__eeReview?.().state;
   if(state&&check(state)){const canvas=document.querySelector('#view');resolve({data:canvas.toDataURL('image/png'),floor:state.displayFloor,phase:state.phase});return;}
   if(performance.now()-begin>9500){reject(Error('Capture condition timed out'));return;}
   requestAnimationFrame(frame);
  }
  frame();
 }),{predicate});
 await writeFile('review-captures/'+name+'.png',Buffer.from(shot.data.split(',')[1],'base64'));
 return shot;
}
for(const [name,viewport] of Object.entries({desktop:{width:1440,height:900},phone:{width:390,height:844}})){
 test(name+' photographic exterior and mechanical audio',async({browser})=>{
  const page=await browser.newPage({viewport,deviceScaleFactor:1,hasTouch:name==='phone'});
  const errors=[];page.on('pageerror',e=>errors.push(e.message));page.on('response',r=>{if(r.status()>=400)errors.push({status:r.status(),url:r.url()});});page.on('console',m=>{if(m.type()==='error')errors.push({message:m.text(),url:m.location().url});});
  await page.goto('http://127.0.0.1:4173/',{waitUntil:'networkidle'});
  await expect(page.locator('#status')).toHaveText('B09 / READY');
  await expect(page.locator('#floor-readout')).toHaveText('B09 · STOPPED');
  await mkdir('review-captures',{recursive:true});
  await page.getByRole('button',{name:'Start / enable sound'}).click();
  await expect(page.locator('#status')).toHaveText('ENCOUNTER · B09');
  await captureWhen(page,'s=>s.phase==="encounter"&&s.doorProgress===1',name+'-open');
  await page.screenshot({path:'review-captures/'+name+'-layout.png'});
  if(name==='desktop'){
   const b=await page.locator('#view').boundingBox();
   await page.mouse.click(b.x+b.width*(1540/1672),b.y+b.height*(608/941));
  }else await page.getByRole('button',{name:'Close doors / E'}).click();
  await expect(page.locator('#status')).toContainText('DESCENT');
  await expect(page.locator('#floor-readout')).toContainText('▼  B06');
  await captureWhen(page,'s=>s.phase==="descent"&&s.travel.progress<.20',name+'-latched');
  // Capture at the middle of a gap, then the near-glass figure on the next passing floor.
  await captureWhen(page,'s=>s.phase==="descent"&&s.travel.position<8.52&&s.travel.position>8.35',name+'-shaft');
  await captureWhen(page,'s=>s.phase==="descent"&&s.travel.portals.some(p=>p.floor===7&&p.sighting&&Math.abs(p.offsetY)<.11)',name+'-watcher');
  await expect(page.locator('#status')).toHaveText('ENCOUNTER · B06',{timeout:10000});
  await captureWhen(page,'s=>s.phase==="encounter"&&s.floor===6',name+'-maintenance');
  await expect(page.locator('#floor-readout')).toHaveText('B06 · STOPPED');
  const sound=await page.evaluate(()=>window.__eeReview().sound);
  expect(sound.state).toBe('running');expect(sound.counts.opening).toBeGreaterThanOrEqual(2);expect(sound.counts.closing).toBe(1);expect(sound.counts.latch).toBe(1);expect(sound.counts.arrival).toBe(1);expect(sound.counts.announcement).toBe(1);expect(sound.counts["motor-start"]).toBe(1);expect(sound.counts["motor-stop"]).toBe(1);expect(sound.voiceReady).toBe(true);expect(sound.voiceError).toBeNull();expect(sound.lastAnnouncement).toMatchObject({floor:6,words:["basement","6"]});
  const peak=await page.evaluate(async()=>{let max=0;for(let i=0;i<20;i++){max=Math.max(max,window.__eeReview().sound.peak);await new Promise(r=>setTimeout(r,30));}return max;});
  expect(peak).toBeGreaterThan(.00001);expect(peak).toBeLessThanOrEqual(1);
  await page.locator('#volume').fill('0');await page.waitForTimeout(700);
  const silent=await page.evaluate(()=>window.__eeReview().sound.peak);expect(silent).toBeLessThan(.001);
  await expect(page.locator('#error')).toHaveText('');
  await writeFile('review-captures/'+name+'-verification.json',JSON.stringify({sound,peak,silent,errors},null,2));
  expect(errors).toEqual([]);
  await page.close();
 });
}

test('anime front cast actually animates, boards and preserves manual closure',async({page})=>{
 const errors=[];page.on('pageerror',e=>errors.push(e.message));page.on('response',r=>{if(r.status()>=400)errors.push(r.url());});
 await page.goto('http://127.0.0.1:4173/?cast=1',{waitUntil:'networkidle'});
 await page.getByRole('button',{name:'Start / enable sound'}).click();
 await expect.poll(()=>page.evaluate(()=>window.__eeReview().art.drawn.length)).toBe(2);
 const first=await page.evaluate(()=>window.__eeReview().art.drawn.map(r=>r.frame));
 await expect.poll(()=>page.evaluate(()=>window.__eeReview().art.drawn.map(r=>r.frame))).not.toEqual(first);
 await mkdir('review-captures',{recursive:true});
 await captureWhen(page,'s=>s.phase==="encounter"&&s.runners[0]?.distance<1.5','anime-cast');
 await expect.poll(()=>page.evaluate(()=>window.__eeReview().state.cabin.length),{timeout:8000}).toBe(2);
 expect(await page.evaluate(()=>window.__eeReview().state.phase)).toBe('encounter');
 await page.getByRole('button',{name:'Close doors / E'}).click();
 await expect(page.locator('#status')).toContainText('DESCENT');
 expect(errors).toEqual([]);
});

test('dread review reveals trailing nurse transformation under moving light, manual close protects',async({page})=>{
 const errors=[];page.on('pageerror',e=>errors.push(e.message));page.on('response',r=>{if(r.status()>=400)errors.push(r.url());});
 await page.goto('http://127.0.0.1:4173/?cast=dread',{waitUntil:'networkidle'});
 await page.getByRole('button',{name:'Start / enable sound'}).click();
 await expect.poll(()=>page.evaluate(()=>window.__eeReview().art.drawn.map(r=>r.role).sort())).toEqual(['doctor','janitor']);
 await expect.poll(()=>page.evaluate(()=>window.__eeReview().art.drawn.some(r=>r.atlas==='nurse-hostile')),{timeout:9000}).toBe(true);
 await mkdir('review-captures',{recursive:true});
 await captureWhen(page,'s=>s.phase==="encounter"&&s.runners.some(r=>r.motion?.cueProgress>.38)','dread-transform');
 await expect.poll(()=>page.evaluate(()=>window.__eeReview().state.cabin.length)).toBe(2);
 await page.getByRole('button',{name:'Close doors / E'}).click();
 await expect(page.locator('#status')).toContainText('DESCENT');
 await expect(page.locator('#status')).toHaveText('ENCOUNTER · B06',{timeout:10000});
 await expect.poll(()=>page.evaluate(()=>window.__eeReview().art.drawn.map(r=>r.role).sort())).toEqual(['patient','visitor']);
 expect(errors).toEqual([]);
});

test('waiting review: early departure misses hidden passenger; patience earns delivery stars',async({page})=>{
 const errors=[];page.on('pageerror',e=>errors.push(e.message));page.on('response',r=>{if(r.status()>=400)errors.push(r.url());});
 await page.goto('http://127.0.0.1:4173/?cast=wait',{waitUntil:'networkidle'});
 await page.getByRole('button',{name:'Start / enable sound'}).click();
 await expect(page.locator('#status')).toHaveText('ENCOUNTER · B03');
 await expect(page.locator('#rescue-result')).toBeHidden();
 expect(await page.evaluate(()=>window.__eeReview().state.runners.length)).toBe(0);
 await page.getByRole('button',{name:'Close doors / E'}).click();
 await expect(page.locator('#rescue-result')).toContainText('0/1 delivered',{timeout:10000});
 await expect(page.locator('#rescue-result')).toContainText('1 not yet visible');
 await page.getByRole('button',{name:'Restart lab'}).click();
 await expect(page.locator('#status')).toHaveText('ENCOUNTER · B03');
 await expect(page.locator('#rescue-result')).toBeHidden();
 await expect.poll(()=>page.evaluate(()=>window.__eeReview().state.runners[0]?.motion.entry),{timeout:8000}).toBe('side-left');
 await expect.poll(()=>page.evaluate(()=>window.__eeReview().state.cabin.length),{timeout:8000}).toBe(1);
 await expect.poll(()=>page.evaluate(()=>window.__eeReview().art.drawn.some(r=>r.atlas==='nurse-hostile')),{timeout:4000}).toBe(true);
 await page.getByRole('button',{name:'Close doors / E'}).click();
 await expect(page.locator('#rescue-result')).toContainText('1/1 delivered',{timeout:10000});
 await expect(page.locator('#rescue-result')).toContainText('3/3 stars');
 expect(errors).toEqual([]);
});

test('interior review: continuous camera, visible persistent passengers, confirmed mimic purge and ground delivery',async({page})=>{
 const errors=[];page.on('pageerror',e=>errors.push(e.message));page.on('response',r=>{if(r.status()>=400)errors.push(r.url());});page.on('console',m=>{if(m.type()==='error')errors.push(m.text());});
 await page.goto('http://127.0.0.1:4173/?cast=inspect',{waitUntil:'networkidle'});
 await page.getByRole('button',{name:'Start / enable sound'}).click();
 await expect.poll(()=>page.evaluate(()=>window.__eeReview().state.cabin.length),{timeout:8000}).toBe(2);
 await page.getByRole('button',{name:'Close doors / E'}).click();
 await expect(page.locator('#turn')).toBeEnabled();
 await page.locator('#turn').click();
 await mkdir('review-captures',{recursive:true});
 await captureWhen(page,'s=>s.cameraAngle>55&&s.cameraAngle<125','interior-turn');
 await expect.poll(()=>page.evaluate(()=>window.__eeReview().art.passengers.length)).toBe(2);
 await captureWhen(page,'s=>s.cameraAngle===180&&s.phase==="descent"','interior-normal');
 await captureWhen(page,'s=>s.cameraAngle===180&&s.cabin.some(o=>o.clue==="neck")&&s.brownout==="red"','interior-mimic');
 const n=await page.evaluate(()=>window.__eeReview().art.passengers.find(p=>p.appearance==='nurse'));
 expect(n.atlas).toBe('nurse-hostile');
 const b=await page.locator('#view').boundingBox();
 await page.mouse.click(b.x+b.width*(n.x+n.w/2)/1672,b.y+b.height*(Math.min(850,n.y+n.h*.52))/941);
 await expect(page.locator('#purge')).toBeEnabled();
 await page.locator('#purge').click();
 await expect(page.locator('#selection')).toHaveText('Purge queued for next landing');
 await expect(page.locator('#status')).toHaveText('ENCOUNTER · B03',{timeout:10000});
 await expect.poll(()=>page.evaluate(()=>window.__eeReview().state.cabin.map(o=>o.appearance))).toEqual(['doctor']);
 await expect.poll(()=>page.evaluate(()=>window.__eeReview().state.cabin.length),{timeout:7000}).toBe(2);
 await page.getByRole('button',{name:'Close doors / E'}).click();
 await expect(page.locator('#turn')).toBeEnabled();
 await page.locator('#turn').click();
 await expect.poll(()=>page.evaluate(()=>window.__eeReview().art.passengers.length)).toBe(2);
 await captureWhen(page,'s=>s.cameraAngle===180&&s.cabin.some(o=>o.appearance==="visitor")','interior-second-leg');
 await expect(page.locator('#rescue-result')).toContainText('2/2 delivered',{timeout:10000});
 await expect(page.locator('#rescue-result')).toContainText('3/3 stars');
 expect(errors).toEqual([]);
});

test('sealed door impact review: approach, registered vibration, rear-relative sound and safe departure',async({page})=>{
 const errors=[];page.on('pageerror',e=>errors.push(e.message));page.on('response',r=>{if(r.status()>=400)errors.push(r.url());});
 await page.goto('http://127.0.0.1:4173/?cast=impact',{waitUntil:'networkidle'});
 await page.getByRole('button',{name:'Start / enable sound'}).click();
 await expect.poll(()=>page.evaluate(()=>window.__eeReview().state.cabin.length),{timeout:8000}).toBe(1);
 // Wait until the threat is about to reach the door, then latch in time.
 await expect.poll(()=>page.evaluate(()=>window.__eeReview().state.runners.some(r=>r.id==='cast-impact-nurse'&&r.distance<2.2)),{timeout:4000,intervals:[50]}).toBe(true);
 await page.getByRole('button',{name:'Close doors / E'}).click();
 await expect.poll(()=>page.evaluate(()=>window.__eeReview().state.departurePending)).toBe(true);
 await expect.poll(()=>page.evaluate(()=>window.__eeReview().sound.counts['impact-punch']??0),{timeout:4000,intervals:[50]}).toBeGreaterThan(0);
 const front=await page.evaluate(()=>window.__eeReview().sound.lastImpact);
 expect(front.rear).toBe(false);expect(front.pan).toBeGreaterThan(0);
 await mkdir('review-captures',{recursive:true});
 await captureWhen(page,'s=>s.doorThreat&&Math.abs(s.doorThreat.vibration)>.4','sealed-impact');
 await page.locator('#turn').click();
 await expect.poll(()=>page.evaluate(()=>window.__eeReview().state.cameraAngle)).toBe(180);
 await expect.poll(()=>page.evaluate(()=>window.__eeReview().sound.lastImpact?.rear),{timeout:4000,intervals:[50]}).toBe(true);
 const rear=await page.evaluate(()=>window.__eeReview().sound.lastImpact);
 expect(rear.pan).toBeLessThan(0);expect(rear.gain).toBeLessThan(front.gain);
 expect(await page.evaluate(()=>window.__eeReview().state.doorProgress)).toBe(0);
 await expect.poll(()=>page.evaluate(()=>window.__eeReview().state.doorThreat),{timeout:6000}).toBeNull();
 await expect(page.locator('#rescue-result')).toContainText('1/1 delivered',{timeout:10000});
 expect(errors).toEqual([]);
});

test('mutation review: same base identities, reusable layered parts and delayed reveal',async({page})=>{
 const errors=[];page.on('pageerror',e=>errors.push(e.message));page.on('response',r=>{if(r.status()>=400)errors.push(r.url());});
 await page.goto('http://127.0.0.1:4173/?cast=matrix',{waitUntil:'networkidle'});
 await page.getByRole('button',{name:'Start / enable sound'}).click();
 await expect.poll(()=>page.evaluate(()=>window.__eeReview().art.drawn.some(r=>r.role==='doctor'&&r.atlas==='doctor'&&r.mask===0))).toBe(true);
 await expect.poll(()=>page.evaluate(()=>window.__eeReview().art.drawn.some(r=>r.role==='doctor'&&r.atlas==='doctor'&&r.mask===3)),{timeout:7000}).toBe(true);
 await mkdir('review-captures',{recursive:true});
 await captureWhen(page,'s=>s.runners.some(r=>r.motion?.cueProgress>.56&&r.motion?.mutationMask===3)','matrix-doctor');
 await expect.poll(()=>page.evaluate(()=>window.__eeReview().state.cabin.length)).toBe(1);
 await page.getByRole('button',{name:'Close doors / E'}).click();
 await expect(page.locator('#status')).toHaveText('ENCOUNTER · B03',{timeout:10000});
 await expect.poll(()=>page.evaluate(()=>window.__eeReview().art.drawn.some(r=>r.role==='janitor'&&r.atlas==='janitor'&&r.mask===1)),{timeout:7000}).toBe(true);
 await captureWhen(page,'s=>s.runners.some(r=>r.motion?.cueProgress>.56&&r.motion?.mutationMask===1)','matrix-janitor');
 await page.getByRole('button',{name:'Close doors / E'}).click();
 await expect(page.locator('#rescue-result')).toContainText('2/2 delivered',{timeout:10000});
 expect(errors).toEqual([]);
});
