import {test,expect} from '@playwright/test';
import {mkdir,writeFile,readFile} from 'node:fs/promises';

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
// Run the latest visual checkpoint first: its evidence survives even when a
// lengthy legacy regression reaches the CI job time limit.
test('part two review: real ingress, contact, mannequin pauses and corrected mirror',async({page})=>{
 test.setTimeout(540000);
 const errors=[];page.on('pageerror',e=>errors.push(e.message));page.on('response',r=>{if(r.status()>=400)errors.push(r.url());});
 await mkdir('review-captures',{recursive:true});
 const samples=[
  ['crawler-cling',1,450,false,'entity-crawler'],
  ['crawler-drop',1,1400,false,'entity-crawler'],
  ['crawler-ground',1,2200,false,'entity-crawler'],
  ['peek-right',4,500,false,'entity-chorus'],
  ['peek-left',8,500,false,'entity-shadow'],
  ['peek-enter',4,2700,false,'entity-chorus'],
  ['peek-right-silhouette',4,300,false,'entity-chorus'],
  ['peek-right-reveal',4,1700,false,'entity-chorus'],
  ['peek-right-threshold',4,3350,false,'entity-chorus'],
  ['peek-left-silhouette',8,300,false,'entity-shadow'],
  ['peek-left-reveal',8,1700,false,'entity-shadow'],
  ['peek-left-threshold',8,3350,false,'entity-shadow'],
  ['doll-stop-a',14,850,false,'entity-display-doll'],
  ['doll-stop-b',14,1000,false,'entity-display-doll'],
  ['headbang-ready',2,100,true,'entity-tall'],
  ['headbang-strike',2,180,true,'entity-tall'],
  ['headbang-recoil',2,320,true,'entity-tall'],
  ['ram-ready',5,100,true,'entity-heavy'],
  ['ram-strike',5,180,true,'entity-heavy'],
  ['ram-recoil',5,320,true,'entity-heavy'],
  ['aged-mannequin',6,2800,false,'entity-mannequin'],
  ['painted-doll',19,2800,false,'entity-painted-doll'],
  ['backturned-walker',20,2800,false,'entity-backturned'],
  ['crawler-recovery',1,1925,false,'entity-crawler']
 ];
 let stop=null;
 for(const [name,n,time,contact,role] of samples){
  await page.goto('http://127.0.0.1:4173/?cast=behavior-preview&n='+n+'&time='+time+'&contact='+Number(contact),{waitUntil:'networkidle'});
  await expect(page.locator('#status')).toHaveText('CREATURE BEHAVIOR REVIEW · '+role);
  const q=await page.evaluate(()=>window.__eeReview());
  const actor=(contact?q.state.heldActors:q.state.runners)[0];
  if(name.endsWith('silhouette'))expect(q.art.drawn[0].visibility.detail).toBe(0);
  if(name.endsWith('threshold'))expect(actor.motion.remainingMs).toBe(50);
  expect(actor.appearance).toBe(role);expect(q.art.drawn.some(a=>a.atlas===role)).toBe(true);
  if(role==='entity-chorus'&&!name.endsWith('silhouette'))expect(q.art.drawn.find(a=>a.atlas===role).modules).toContain('chorus-center-expression');
  if(role==='entity-backturned'){const modules=q.art.drawn.find(a=>a.atlas===role).modules;if(q.art.roles.includes('schoolgirl'))expect(modules).not.toContain('back-head');else expect(modules).toContain('back-head');}
  if(contact){expect(q.state.phase).toBe('sealed');expect(q.state.doorProgress).toBe(0);
   expect(q.state.doorThreat.id).toBe(actor.id);
   if(name.endsWith('strike'))expect(q.state.doorThreat.motion.strike).toBe(1);
   if(name.endsWith('recoil'))expect(q.state.doorThreat.motion.strike).toBeCloseTo(.5,5);
  }
  if(name==='doll-stop-a')stop={distance:actor.distance,frame:actor.motion.frame};
  if(name==='doll-stop-b'){expect(actor.distance).toBeCloseTo(stop.distance,8);expect(actor.motion.frame).toBe(stop.frame);}
  const data=await page.locator('#view').evaluate(c=>c.toDataURL('image/jpeg',.93));
  await writeFile('review-captures/part2-'+name+'.jpg',Buffer.from(data.split(',')[1],'base64'));
 }
 await page.goto('http://127.0.0.1:4173/?cast=mirror-preview&count=5',{waitUntil:'networkidle'});
 await expect(page.locator('#status')).toHaveText('MIRROR REVIEW · 5');
 expect(await page.evaluate(()=>window.__eeReview().art.mirror.rect)).toEqual([1215,49,213,198]);
 expect(await page.evaluate(()=>window.__eeReview().art.framing)).toBe(1.065);
 const data=await page.locator('#view').evaluate(c=>c.toDataURL('image/jpeg',.93));
 await writeFile('review-captures/part2-corrected-mirror.jpg',Buffer.from(data.split(',')[1],'base64'));
 for(const [name,url] of [['mirror-empty','?cast=mirror-preview&count=0'],['mirror-anomaly','?cast=mirror-preview&count=5&anomaly=1'],['lanes-open','?cast=lane-preview'],['lanes-sealed','?cast=lane-preview&sealed=1']]){
  await page.goto('http://127.0.0.1:4173/'+url,{waitUntil:'networkidle'});await expect(page.locator('#status')).toContainText(name.startsWith('mirror')?'MIRROR REVIEW':'LANE REVIEW');
  const r=await page.evaluate(()=>window.__eeReview());if(name==='mirror-empty')expect(r.art.mirror.count).toBe(0);if(name==='mirror-anomaly')expect(r.art.mirror.reveals).toBe(1);if(name==='lanes-open')expect(new Set(r.state.runners.map(a=>a.lane)).size).toBe(4);if(name==='lanes-sealed'){expect(r.state.doorProgress).toBe(0);expect(new Set(r.state.heldActors.filter(a=>a.waiting).map(a=>a.lane)).size).toBe(3);}
  const shot=await page.locator('#view').evaluate(c=>c.toDataURL('image/jpeg',.93));await writeFile('review-captures/part2-'+name+'.jpg',Buffer.from(shot.split(',')[1],'base64'));
 }
 for(const [name,time] of [['follower-overlap',8000],['follower-exposed',9000]]){
  await page.goto('http://127.0.0.1:4173/?cast=follower-preview&time='+time,{waitUntil:'networkidle'});await expect(page.locator('#status')).toHaveText('FOLLOWER REVIEW · '+time);
  const q=await page.evaluate(()=>window.__eeReview()),lead=q.state.runners.find(a=>a.id==='crowd-10-1'),tail=q.state.runners.find(a=>a.id==='crowd-10-4');expect(tail).toBeTruthy();expect(q.art.drawn.some(a=>a.id===tail.id)).toBe(true);
  if(name==='follower-overlap'){expect(lead).toBeTruthy();expect(tail.lane).toBe(lead.lane);expect(tail.distance).toBeGreaterThan(lead.distance);expect(tail.motion.frame).toBe(lead.motion.frame);expect(q.art.drawn.findIndex(a=>a.id===tail.id)).toBeLessThan(q.art.drawn.findIndex(a=>a.id===lead.id));}else{expect(lead).toBeUndefined();expect(q.state.cabin.some(a=>a.id==='crowd-10-1')).toBe(true);}
  const data=await page.locator('#view').evaluate(c=>c.toDataURL('image/jpeg',.93));await writeFile('review-captures/part2-'+name+'.jpg',Buffer.from(data.split(',')[1],'base64'));
 }
 for(const [name,stage,time] of [['tight-follower',10,7750],['tight-reveal',10,9250],['harmless-followers',2,6800],['fast-knife',1,1550],['fast-crawler',6,10300]]){
  await page.goto('http://127.0.0.1:4173/?cast=follower-preview&route=5&stage='+stage+'&time='+time,{waitUntil:'networkidle'});await expect(page.locator('#status')).toHaveText('FOLLOWER REVIEW · '+time);
  const q=await page.evaluate(()=>window.__eeReview());expect(q.state.phase).toBe('encounter');expect(q.art.drawn.length).toBeGreaterThan(0);
  if(stage===10)expect(q.art.drawn.some(a=>a.id==='crowd-10-4')).toBe(true);
  if(stage===2)expect(q.state.runners.length).toBe(2);
  const data=await page.locator('#view').evaluate(c=>c.toDataURL('image/jpeg',.93));await writeFile('review-captures/part2-'+name+'.jpg',Buffer.from(data.split(',')[1],'base64'));
 }
 for(const [name,style,time,cabin] of [['fixture-right','swinging-light',650,'on'],['fixture-left','swinging-light',1950,'on'],['fixture-flicker','flicker',1780,'on'],['fixture-burnout','burnout',2500,'off'],['fixture-residual-glow','burnout',2800,'off']]){
  await page.goto('http://127.0.0.1:4173/?cast=fixture-preview&style='+style+'&time='+time+'&cabin='+cabin,{waitUntil:'networkidle'});await expect(page.locator('#status')).toHaveText('FIXTURE REVIEW · '+style+' · '+time);
  const q=await page.evaluate(()=>window.__eeReview());expect(q.art.fixture.asset).toBe('patient-ward.webp');expect(q.art.fixture.style).toBe(style);expect(q.art.drawn.some(a=>a.role==='retiree')).toBe(true);
  if(name==='fixture-right')expect(q.art.fixture.angle).toBeGreaterThan(0);if(name==='fixture-left')expect(q.art.fixture.angle).toBeLessThan(0);if(name==='fixture-burnout'){expect(q.art.fixture.power).toBeLessThan(.1);expect(q.art.fixture.sparkCount).toBeGreaterThan(100);}
  const data=await page.locator('#view').evaluate(c=>c.toDataURL('image/jpeg',.93));await writeFile('review-captures/part2-'+name+'.jpg',Buffer.from(data.split(',')[1],'base64'));
 }
 for(const [name,style,time] of [['school-swing','swinging-light',650],['school-burnout','burnout',2500]]){
  await page.goto('http://127.0.0.1:4173/?cast=fixture-preview&hall=school&style='+style+'&time='+time,{waitUntil:'networkidle'});await expect(page.locator('#status')).toHaveText('FIXTURE REVIEW · '+style+' · '+time);
  const q=await page.evaluate(()=>window.__eeReview());expect(q.art.fixture.asset).toBe('school.webp');if(style==='burnout')expect(q.art.fixture.sparkCount).toBeGreaterThan(100);
  const data=await page.locator('#view').evaluate(c=>c.toDataURL('image/jpeg',.93));await writeFile('review-captures/part2-'+name+'.jpg',Buffer.from(data.split(',')[1],'base64'));
 }
 // Same actor, camera and location; sample luminance rather than only checking
 // that an animation parameter changed. Keep normal recognition in lit frames.
 const exposure={};
 for(const [name,style,time] of [['swing-on','swinging-light',100],['swing-off','swinging-light',1950],['flicker-on','flicker',100],['flicker-off','flicker',1780],['burnout-dark','burnout',1950],['burnout-sparks','burnout',2500]]){
  await page.goto('http://127.0.0.1:4173/?cast=fixture-preview&style='+style+'&time='+time,{waitUntil:'networkidle'});await expect(page.locator('#status')).toHaveText('FIXTURE REVIEW · '+style+' · '+time);
  exposure[name]=await page.locator('#view').evaluate(c=>{const g=c.getContext('2d'),p=g.getImageData(855,415,55,85).data;let sum=0;for(let i=0;i<p.length;i+=4)sum+=.2126*p[i]+.7152*p[i+1]+.0722*p[i+2];return sum/(p.length/4);});
  const data=await page.locator('#view').evaluate(c=>c.toDataURL('image/jpeg',.93));await writeFile('review-captures/part2-'+name+'.jpg',Buffer.from(data.split(',')[1],'base64'));
 }
 expect(exposure['swing-on']).toBeGreaterThan(exposure['swing-off']*3);
 expect(exposure['flicker-on']).toBeGreaterThan(exposure['flicker-off']*3);
 expect(exposure['burnout-dark']).toBeLessThan(exposure['flicker-on']*.35);
 expect(exposure['burnout-sparks']).toBeGreaterThan(exposure['burnout-dark']+2);
 await page.goto('http://127.0.0.1:4173/?cast=dual-preview',{waitUntil:'networkidle'});await expect(page.locator('#status')).toHaveText('DUAL THREAT REVIEW');
 const dualState=await page.evaluate(()=>window.__eeReview());expect(dualState.state.phase).toBe('sealed');expect(dualState.state.doorThreats.length).toBe(2);expect(dualState.art.drawn.filter(a=>a.contact).length).toBe(2);
 const dualShot=await page.locator('#view').evaluate(c=>c.toDataURL('image/jpeg',.93));await writeFile('review-captures/part2-dual-contact.jpg',Buffer.from(dualShot.split(',')[1],'base64'));
 const characterExtension=JSON.parse(await readFile('public/art/characters/character-expansion.json','utf8'));
 if(characterExtension.enabled)for(const [name,boarded] of [['native-schoolgirl-approach',false],['native-schoolgirl-boarded',true]]){
  await page.goto('http://127.0.0.1:4173/?cast=survivor-preview&boarded='+(boarded?1:0),{waitUntil:'networkidle'});await expect(page.locator('#status')).toContainText('SURVIVOR REVIEW');
  const q=await page.evaluate(()=>window.__eeReview());expect(q.art.roles).toContain('schoolgirl');
  if(boarded){expect(q.state.cabin.some(a=>a.appearance==='schoolgirl')).toBe(true);expect(q.art.mirror.count).toBe(1);}else expect(q.art.drawn.some(a=>a.atlas==='schoolgirl')).toBe(true);
  const data=await page.locator('#view').evaluate(c=>c.toDataURL('image/jpeg',.93));await writeFile('review-captures/part2-'+name+'.jpg',Buffer.from(data.split(',')[1],'base64'));
 }
 if(characterExtension.enabled&&characterExtension.version===2)for(const [name,role,atlas] of [['native-walker-impact','walker','entity-backturned-impact']]){
  await page.goto('http://127.0.0.1:4173/?cast=native-reaction-preview&role='+role,{waitUntil:'networkidle'});await expect(page.locator('#status')).toContainText('NATIVE REACTION REVIEW');
  const q=await page.evaluate(()=>window.__eeReview());expect(q.state.phase).toBe('sealed');expect(q.art.drawn.some(a=>a.atlas===atlas&&a.reactionRig&&a.modules.includes('articulated-reaction'))).toBe(true);
  const data=await page.locator('#view').evaluate(c=>c.toDataURL('image/jpeg',.93));await writeFile('review-captures/part2-'+name+'.jpg',Buffer.from(data.split(',')[1],'base64'));
 }
 if(characterExtension.enabled&&characterExtension.version===2)for(const [name,role,time] of [['native-walker-wind','walker',5540],['native-walker-recoil','walker',5830]]){
  await page.goto('http://127.0.0.1:4173/?cast=native-reaction-preview&role='+role+'&time='+time,{waitUntil:'networkidle'});await expect(page.locator('#status')).toContainText('NATIVE REACTION REVIEW');
  const q=await page.evaluate(()=>window.__eeReview());expect(q.art.drawn.some(a=>a.reactionRig)).toBe(true);
  const data=await page.locator('#view').evaluate(c=>c.toDataURL('image/jpeg',.93));await writeFile('review-captures/part2-'+name+'.jpg',Buffer.from(data.split(',')[1],'base64'));
 }
 await page.goto('http://127.0.0.1:4173/?cast=blood-preview',{waitUntil:'networkidle'});await expect(page.locator('#status')).toHaveText('BLOOD TRAIL REVIEW');
 const blood=await page.evaluate(()=>window.__eeReview());expect(blood.art.blood.some(m=>m.kind==='foot')).toBe(true);expect(blood.art.blood.some(m=>m.kind==='drip')).toBe(true);expect(blood.art.bloodStats.skipped).toBeGreaterThan(0);expect(blood.art.bloodStats.landed).toBeGreaterThan(0);expect(blood.art.drawn.some(a=>a.modules.includes('axe-blood'))).toBe(true);
 const bs=await page.locator('#view').evaluate(c=>c.toDataURL('image/jpeg',.93));await writeFile('review-captures/part2-blood-trail.jpg',Buffer.from(bs.split(',')[1],'base64'));
 // Crop actual rendered ground at native pixel scale for tread review, no fabricated detail.
 const detail=await page.locator('#view').evaluate(c=>{const d=document.createElement('canvas');d.width=500;d.height=300;d.getContext('2d').drawImage(c,690,565,500,300,0,0,500,300);return d.toDataURL('image/jpeg',.96);});await writeFile('review-captures/part2-blood-detail.jpg',Buffer.from(detail.split(',')[1],'base64'));
 for(const [label,query] of [['falling','drip=1'],['dim','dim=1'],['close','close=1']]){
  await page.goto('http://127.0.0.1:4173/?cast=blood-preview&'+query,{waitUntil:'networkidle'});await expect(page.locator('#status')).toHaveText('BLOOD TRAIL REVIEW');
  const q=await page.evaluate(()=>window.__eeReview());if(label==='falling'){expect(q.art.drawn.some(a=>a.role==='entity-heavy')).toBe(true);expect(q.art.bloodDrops.some(d=>d.drawY>d.y&&d.drawY<d.floor)).toBe(true);}else if(label==='dim')expect(q.state.exterior.encounterLighting).toBe('low-light');else{expect(q.art.blood.some(m=>m.kind==='foot'&&m.depth<3)).toBe(true);expect(q.art.blood.every(m=>Number.isFinite(m.depth))).toBe(true);}
  const shot=await page.locator('#view').evaluate(c=>c.toDataURL('image/jpeg',.93));await writeFile('review-captures/part2-blood-'+label+'.jpg',Buffer.from(shot.split(',')[1],'base64'));
 }
 for(const [label,expired] of [['fresh',false],['expired',true]]){
  await page.goto('http://127.0.0.1:4173/?cast=glass-blood-preview&expired='+(expired?1:0),{waitUntil:'networkidle'});await expect(page.locator('#status')).toHaveText('GLASS BLOOD REVIEW');
  const q=await page.evaluate(()=>window.__eeReview());expect(q.art.glassBlood.length===0).toBe(expired);
  const data=await page.locator('#view').evaluate(c=>c.toDataURL('image/jpeg',.93));await writeFile('review-captures/part2-glass-blood-'+label+'.jpg',Buffer.from(data.split(',')[1],'base64'));
 }
 // Compare first and accumulated impacts using the actual session, not fabricated overlays.
 await page.goto('http://127.0.0.1:4173/?cast=glass-blood-preview&first=1',{waitUntil:'networkidle'});await expect(page.locator('#status')).toHaveText('GLASS BLOOD REVIEW');
 const early=await page.evaluate(()=>window.__eeReview());expect(early.art.glassBlood.length).toBeGreaterThan(0);const earlyShot=await page.locator('#view').evaluate(c=>c.toDataURL('image/jpeg',.93));await writeFile('review-captures/part2-glass-blood-first.jpg',Buffer.from(earlyShot.split(',')[1],'base64'));
 // Physical impact coverage, independent leak lifetime, actual hit-driven dust.
 for(const [label,query] of [['head','mode=headbang'],['hand','mode=punch'],['body','mode=ram'],['scratch','mode=scratch'],['seep','edge=1&seep=1'],['dust','dust=1'],['all-clear','edge=1&expired=1']]){
  await page.goto('http://127.0.0.1:4173/?cast=glass-blood-preview&'+query,{waitUntil:'networkidle'});await expect(page.locator('#status')).toHaveText('GLASS BLOOD REVIEW');
  const q=await page.evaluate(()=>window.__eeReview());
  if(label==='seep'){expect(q.art.glassBlood).toHaveLength(0);expect(q.art.glassSeep.some(m=>m.alpha>.2)).toBe(true);}
  else if(label==='dust'){expect(q.art.impactDust.length).toBeGreaterThan(0);expect(Math.abs(q.art.mechanical.x)+Math.abs(q.art.mechanical.y)).toBeGreaterThan(0);}
  else if(label==='all-clear'){expect(q.art.glassBlood).toHaveLength(0);expect(q.art.glassSeep).toHaveLength(0);}
  else expect(q.art.glassBlood.some(m=>m.kind==={head:'headbang',hand:'punch',body:'ram',scratch:'scratch'}[label]),label+' '+JSON.stringify({threats:q.state.doorThreats,marks:q.art.glassBlood})).toBe(true);
  const shot=await page.locator('#view').evaluate(c=>c.toDataURL('image/jpeg',.93));await writeFile('review-captures/part2-glass-blood-'+label+'.jpg',Buffer.from(shot.split(',')[1],'base64'));
 }
 const civilianExtension=JSON.parse(await readFile('public/art/characters/civilian-expansion.json','utf8'));
 // Sample every installed civilian in real sealed-door encounters. One group
 // per page to keep the actual browser capture and compositor deterministic.
 const civilianCount=20+(characterExtension.enabled?1:0)+(civilianExtension.enabled?Object.keys(civilianExtension.atlases).length:0);
 for(let group=0;group<Math.ceil(civilianCount/3);group++){
  await page.goto('http://127.0.0.1:4173/?cast=distress-preview&group='+group+'&age=220',{waitUntil:'networkidle'});await expect(page.locator('#status')).toHaveText('DISTRESS REVIEW · '+group+' · 220');
  const q=await page.evaluate(()=>window.__eeReview());expect(q.state.phase).toBe('sealed');expect(q.art.drawn.length).toBe(Math.min(3,civilianCount-group*3));
  for(const a of q.art.drawn){expect(a.waiting).toBe(true);expect(a.reactionRig).toBe(false);if(a.role==='patient'||a.poseSource==='authored')expect(a.atlas).toBe(a.role+'-distress');else{expect(a.atlas).toBe(a.role);expect(a.frame).toBe(0);}}
  const shot=await page.locator('#view').evaluate(c=>c.toDataURL('image/jpeg',.93));await writeFile('review-captures/part2-distress-group-'+group+'.jpg',Buffer.from(shot.split(',')[1],'base64'));
 }
 // Capture distinct states for the newest installed group, in the real compositor.
 const lastGroup=Math.ceil(civilianCount/3)-1;
 for(const [label,age,frame] of [['ready',120,3],['plea',680,6],['recoil',1540,5]]){
  await page.goto('http://127.0.0.1:4173/?cast=distress-preview&group='+lastGroup+'&age='+age,{waitUntil:'networkidle'});await expect(page.locator('#status')).toHaveText('DISTRESS REVIEW · '+lastGroup+' · '+age);
  const q=await page.evaluate(()=>window.__eeReview());expect(q.state.phase).toBe('sealed');expect(q.art.drawn.length).toBeGreaterThan(0);
  for(const actor of q.art.drawn){expect(actor.waiting).toBe(true);expect(actor.frame).toBe(actor.poseSource==='authored'||actor.role==='patient'?frame:0);}
  const shot=await page.locator('#view').evaluate(c=>c.toDataURL('image/jpeg',.93));await writeFile('review-captures/part2-distress-state-'+label+'.jpg',Buffer.from(shot.split(',')[1],'base64'));
 }
 // Inspect the three rejected identities individually without another actor obscuring the arm.
 if(civilianExtension.enabled)for(const role of ['athletic-man','athletic-woman','salaryman','delivery-man','japanese-schoolboy'].filter(r=>civilianExtension.atlases[r])){
  for(const [label,age] of [['contact',220],['plea',680]]){
   await page.goto('http://127.0.0.1:4173/?cast=distress-preview&role='+role+'&age='+age,{waitUntil:'networkidle'});await expect(page.locator('#status')).toHaveText('DISTRESS REVIEW · 0 · '+age);
   const q=await page.evaluate(()=>window.__eeReview());expect(q.art.drawn.length).toBe(1);expect(q.art.drawn[0].role).toBe(role);expect(q.art.drawn[0].reactionRig).toBe(false);expect(q.art.drawn[0].atlas).toBe(q.art.drawn[0].poseSource==='authored'?role+'-distress':role);
   const shot=await page.locator('#view').evaluate(c=>c.toDataURL('image/jpeg',.93));await writeFile('review-captures/part2-distress-'+role+'-'+label+'.jpg',Buffer.from(shot.split(',')[1],'base64'));
  }
 }
 const extension=JSON.parse(await readFile('public/art/hall-expansion.json','utf8'));
 for(const kind of (extension.enabled?['side','hatch','grate']:['side']))for(const [label,time] of [['opening',650],['emerge',1500],['approach',3000]]){
  await page.goto('http://127.0.0.1:4173/?cast=entrance-preview&kind='+kind+'&time='+time,{waitUntil:'networkidle'});await expect(page.locator('#status')).toHaveText('ENTRANCE REVIEW · '+kind+' · '+time);
  const q=await page.evaluate(()=>window.__eeReview());expect(q.art.entrance.kind).toBe(kind);expect(q.art.entrance.photographic).toBe(true);
  if(label==='opening')expect(q.state.runners.length).toBe(0);else expect(q.art.drawn.some(a=>a.id==='physical-'+kind)).toBe(true);
  const data=await page.locator('#view').evaluate(c=>c.toDataURL('image/jpeg',.93));await writeFile('review-captures/part2-entrance-'+kind+'-'+label+'.jpg',Buffer.from(data.split(',')[1],'base64'));
 }
 await page.goto('http://127.0.0.1:4173/?cast=entrance-preview&kind=side&time=1900&human=1',{waitUntil:'networkidle'});await expect(page.locator('#status')).toHaveText('ENTRANCE REVIEW · side · 1900');
 const human=await page.evaluate(()=>window.__eeReview());expect(human.art.drawn.some(a=>a.role==='retiree')).toBe(true);
 const hs=await page.locator('#view').evaluate(c=>c.toDataURL('image/jpeg',.93));await writeFile('review-captures/part2-entrance-side-human.jpg',Buffer.from(hs.split(',')[1],'base64'));
 if(extension.enabled)for(const hall of Object.keys(extension.halls)){
  await page.goto('http://127.0.0.1:4173/?cast=hall-preview&hall='+hall,{waitUntil:'networkidle'});await expect(page.locator('#status')).toHaveText('HALL REVIEW · '+hall);
  const data=await page.locator('#view').evaluate(c=>c.toDataURL('image/jpeg',.93));await writeFile('review-captures/part2-hall-'+hall+'.jpg',Buffer.from(data.split(',')[1],'base64'));
 }
 for(const [name,time] of [['floor-50',0],['floor-roll',2170],['floor-46',3500],['floor-42',7000]]){
  await page.goto('http://127.0.0.1:4173/?cast=floor-preview&time='+time,{waitUntil:'networkidle'});await expect(page.locator('#status')).toContainText('FLOOR TICK REVIEW');const shot=await page.locator('#view').evaluate(c=>c.toDataURL('image/jpeg',.93));await writeFile('review-captures/part2-'+name+'.jpg',Buffer.from(shot.split(',')[1],'base64'));
 }
 await page.goto('http://127.0.0.1:4173/?cast=supernatural&route=6&startFloor=50&scenario=controls-review',{waitUntil:'networkidle'});
 await page.getByRole('button',{name:'Start / enable sound'}).click();
 await expect(page.locator('#status')).toContainText('ENCOUNTER');
 const b=await page.locator('#view').boundingBox();await page.mouse.move(b.x+b.width*.5,b.y+b.height*.5);await page.mouse.down();await expect(page.locator('#voice-wheel')).toBeVisible({timeout:2000});await page.mouse.up();
 await page.screenshot({path:'review-captures/part2-voice-wheel.jpg',type:'jpeg',quality:90});
 await page.locator('#voice-wheel button[data-voice="5"]').click();await expect(page.locator('#voice-caption')).toContainText('let you in');await expect(page.locator('#voice-wheel')).toBeHidden();
 // Painted panel hit regions must follow the tighter view, not old canvas coordinates.
 const panelClick=async(x,y)=>{const b=await page.locator('#view').boundingBox();const z=await page.evaluate(()=>window.__eeReview().art.framing);await page.mouse.click(b.x+b.width*(836+(x-836)*z)/1672,b.y+b.height*(470.5+(y-470.5)*z)/941);};
 await panelClick(1540,608);await expect(page.locator('#status')).toContainText('SEALED');
 await panelClick(1494,604);await expect(page.locator('#status')).toContainText('ENCOUNTER');
 expect(errors).toEqual([]);
});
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
  expect(sound.state).toBe('running');expect(sound.counts.opening).toBeGreaterThanOrEqual(2);expect(sound.counts.closing).toBe(1);expect(sound.counts.latch).toBe(1);expect(sound.counts.arrival).toBe(1);expect(sound.counts.announcement).toBe(1);expect(sound.counts["motor-start"]).toBe(1);expect(sound.counts["motor-stop"]).toBe(1);expect(sound.foleyReady).toBe(true);expect(sound.foleyCached).toBeGreaterThan(0);expect(sound.voiceReady).toBe(true);expect(sound.voiceError).toBeNull();expect(sound.lastAnnouncement).toMatchObject({floor:6,words:["basement","6"]});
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

 await expect.poll(()=>page.evaluate(()=>window.__eeReview().state.cabin.length)).toBe(2);
 await page.keyboard.press('e');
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
 await page.keyboard.press('q');
 await mkdir('review-captures',{recursive:true});
 await expect.poll(()=>page.evaluate(()=>window.__eeReview().state.cameraAngle),{intervals:[25]}).toBeGreaterThan(0);
 await expect.poll(()=>page.evaluate(()=>window.__eeReview().art.passengers.length)).toBe(2);

 await expect.poll(()=>page.evaluate(()=>window.__eeReview().art.passengers.find(p=>p.appearance==='nurse')?.atlas),{timeout:4000,intervals:[50]}).toBe('nurse-hostile');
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
 await page.keyboard.press('q');
 await expect.poll(()=>page.evaluate(()=>window.__eeReview().art.passengers.length)).toBe(2);
 await expect.poll(()=>page.evaluate(()=>window.__eeReview().state.cameraAngle)).toBe(180);
 expect(await page.evaluate(()=>window.__eeReview().state.cabin.some(o=>o.appearance==='visitor'))).toBe(true);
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
 expect(await page.evaluate(()=>window.__eeReview().sound.counts['foley-punch']??0)).toBeGreaterThan(0);
 expect(front.rear).toBe(false);expect(front.pan).toBeGreaterThan(0);
 await mkdir('review-captures',{recursive:true});
 await expect.poll(()=>page.evaluate(()=>Math.abs(window.__eeReview().art.doorMotion)),{timeout:1800,intervals:[25]}).toBeGreaterThan(.2);
 await page.keyboard.press('q');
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

 await expect.poll(()=>page.evaluate(()=>window.__eeReview().state.cabin.length)).toBe(1);
 await page.keyboard.press('e');
 await expect(page.locator('#status')).toHaveText('ENCOUNTER · B03',{timeout:10000});
 await expect.poll(()=>page.evaluate(()=>window.__eeReview().art.drawn.some(r=>r.role==='janitor'&&r.atlas==='janitor'&&r.mask===1)),{timeout:7000}).toBe(true);
 await expect.poll(()=>page.evaluate(()=>window.__eeReview().state.cabin.length)).toBe(2);
 await page.keyboard.press('e');
 await expect(page.locator('#rescue-result')).toContainText('2/2 delivered',{timeout:10000});
 expect(errors).toEqual([]);
});

test('depth review: actual hidden-to-silhouette-to-lit progression and existing character attachments',async({page})=>{
 test.setTimeout(60000);
 const errors=[];page.on('pageerror',e=>errors.push(e.message));page.on('response',r=>{if(r.status()>=400)errors.push(r.url());});
 await page.goto('http://127.0.0.1:4173/?cast=shadow',{waitUntil:'networkidle'});
 await page.getByRole('button',{name:'Start / enable sound'}).click();
 await expect.poll(()=>page.evaluate(()=>window.__eeReview().art.drawn.find(r=>r.id==='cast-shadow-human-1')?.visibility.stage),{intervals:[50]}).toBe('hidden');
 await mkdir('review-captures',{recursive:true});
 await page.locator('#view').screenshot({path:'review-captures/depth-hidden.png'});
 await expect.poll(()=>page.evaluate(()=>{const v=window.__eeReview().art.drawn.find(r=>r.id==='cast-shadow-human-1')?.visibility;return !!v&&v.stage==='silhouette'&&v.alpha>.75;}),{timeout:10000,intervals:[50]}).toBe(true);
 await page.locator('#view').screenshot({path:'review-captures/depth-silhouette.png'});
 await expect.poll(()=>page.evaluate(()=>window.__eeReview().art.drawn.find(r=>r.id==='cast-shadow-human-1')?.visibility.stage),{timeout:10000,intervals:[50]}).toBe('lit');
 await page.locator('#view').screenshot({path:'review-captures/depth-lit.png'});
 await expect.poll(()=>page.evaluate(()=>window.__eeReview().state.cabin.length),{timeout:7000}).toBe(1);
 await expect.poll(()=>page.evaluate(()=>window.__eeReview().art.drawn.some(r=>r.role==='doctor'&&r.mask===1&&r.visibility.stage==='lit'&&r.visibility.detail>.98)),{timeout:10000,intervals:[50]}).toBe(true);
 await page.locator('#view').screenshot({path:'review-captures/depth-monster.png'});
 await page.getByRole('button',{name:'Close doors / E'}).click();
 await expect(page.locator('#status')).toHaveText('ENCOUNTER · B03',{timeout:10000});
 expect(errors).toEqual([]);
});

test('randomized technical demo: layered haze, real roster, rear mimic and safe ground delivery',async({page})=>{
 test.setTimeout(85000);
 const errors=[];page.on('pageerror',e=>errors.push(e.message));page.on('response',r=>{if(r.status()>=400)errors.push(r.url());});
 await page.goto('http://127.0.0.1:4173/?cast=demo&seed=30',{waitUntil:'networkidle'});
 await expect(page.locator('#demo-seed')).toHaveText('Run 30');
 await page.getByRole('button',{name:'Start / enable sound'}).click();
 const poll=(fn,timeout=12000)=>expect.poll(()=>page.evaluate(fn),{timeout,intervals:[75]});
 await poll(()=>window.__eeReview().art.hazePlanes).toBeGreaterThanOrEqual(3);
 await poll(()=>window.__eeReview().art.drawn.some(r=>r.id==='S1-0'&&r.visibility.stage==='silhouette')).toBe(true);
 await page.locator('#view').screenshot({path:'review-captures/demo-haze.png'});
 await poll(()=>window.__eeReview().state.cabin.length).toBe(1);
 await poll(()=>window.__eeReview().art.drawn.some(r=>r.id==='S1-1'&&r.mask>0&&r.visibility.detail>.7)).toBe(true);
 await page.keyboard.press('e');
 await expect(page.locator('#status')).toHaveText('ENCOUNTER · B06',{timeout:12000});
 await poll(()=>window.__eeReview().state.cabin.length,18000).toBe(4);
 await page.keyboard.press('e');
 await expect(page.locator('#turn')).toBeEnabled();
 await page.keyboard.press('q');
 await poll(()=>window.__eeReview().art.passengers.some(p=>p.mask===2),5000).toBe(true);
 // A real pointer sequence, without locator actionability retries consuming the fixed window.
 // Measure the actual available interval and accepted selection separately.
 const before=await page.evaluate(()=>{const q=window.__eeReview(),b=[...document.querySelectorAll('#passenger-controls button')].find(x=>x.textContent==='doctor · seat 2'),p=document.querySelector('#purge');const box=e=>{const r=e.getBoundingClientRect();return {x:r.x,y:r.y,width:r.width,height:r.height};};return {remaining:q.state.inspectionRemainingMs,angle:q.state.cameraAngle,seat:b?box(b):null,purge:box(p)};});
 expect(before.seat,JSON.stringify(before)).not.toBeNull();expect(before.remaining,JSON.stringify(before)).toBeGreaterThan(0);const purgeBefore=before.purge;
 await page.mouse.click(before.seat.x+before.seat.width/2,before.seat.y+before.seat.height/2);
 const selected=await page.evaluate(()=>({input:window.__eeReview().lastInput,remaining:window.__eeReview().state.inspectionRemainingMs,enabled:!document.querySelector('#purge').disabled}));expect(selected.input?.accepted,JSON.stringify({before,selected})).toBe(true);expect(selected.enabled,JSON.stringify({before,selected})).toBe(true);
 await page.mouse.click(purgeBefore.x+purgeBefore.width/2,purgeBefore.y+purgeBefore.height/2);
 const diagnostic=await page.evaluate(()=>({input:window.__eeReview().lastInput,pointer:window.__eeReview().purgePointer}));const q=diagnostic.input;expect(q?.type,JSON.stringify(diagnostic)).toBe('confirm-purge');expect(q?.accepted,JSON.stringify(diagnostic)).toBe(true);expect(diagnostic.pointer?.accepted).toBe(true);
 const purgeAfter=await page.locator('#purge').boundingBox();expect(Math.abs(purgeBefore.x-purgeAfter.x)).toBeLessThan(2);
 await expect(page.locator('#status')).toHaveText('ENCOUNTER · B03',{timeout:12000});
 expect(await page.evaluate(()=>window.__eeReview().state.cabin.length)).toBe(3);
 await page.keyboard.press('e');
 await expect(page.locator('#rescue-result')).toContainText('3/3 delivered',{timeout:12000});
 await expect(page.locator('#rescue-result')).toContainText('3/3 stars');
 expect(errors).toEqual([]);
 await page.getByRole('button',{name:'New randomized run'}).click();
 await expect(page.locator('#demo-seed')).not.toHaveText('Run 30');
});

test('undead modules: actual neck replacement and sunken-face overlays on original identities',async({page})=>{
 test.setTimeout(75000);
 const errors=[];page.on('pageerror',e=>errors.push(e.message));page.on('response',r=>{if(r.status()>=400)errors.push(r.url());});
 await page.goto('http://127.0.0.1:4173/?cast=undead',{waitUntil:'networkidle'});
 await page.getByRole('button',{name:'Start / enable sound'}).click();
 const poll=(fn,timeout=18000)=>expect.poll(()=>page.evaluate(fn),{timeout,intervals:[75]});
 await poll(()=>window.__eeReview().state.cabin.length).toBe(1);
 await poll(()=>window.__eeReview().art.drawn.some(r=>r.role==='doctor'&&r.atlas==='doctor'&&r.modules?.includes('long-neck')&&r.visibility.detail>.90)).toBe(true);
 await page.locator('#view').screenshot({path:'review-captures/undead-neck.png'});
 await page.keyboard.press('e');
 await expect(page.locator('#status')).toHaveText('ENCOUNTER · B03',{timeout:12000});
 await poll(()=>window.__eeReview().state.cabin.length).toBe(2);
 await poll(()=>window.__eeReview().art.drawn.some(r=>r.role==='janitor'&&r.atlas==='janitor'&&r.modules?.includes('sunken-face')&&r.visibility.detail>.9)).toBe(true);
 await page.locator('#view').screenshot({path:'review-captures/undead-face.png'});
 await page.keyboard.press('e');
 await expect(page.locator('#rescue-result')).toContainText('2/2 delivered',{timeout:12000});
 expect(errors).toEqual([]);
});

test('stationary rejection route: hostile-first, simultaneous arrivals, retreat, reopening and extraction',async({page})=>{
 test.setTimeout(100000);
 const errors=[];page.on('pageerror',e=>errors.push(e.message));page.on('response',r=>{if(r.status()>=400)errors.push(r.url());});
 await page.goto('http://127.0.0.1:4173/?cast=hold&scenario=review&seed=1',{waitUntil:'networkidle'});
 await page.getByRole('button',{name:'Start / enable sound'}).click();
 const poll=(fn,timeout=14000)=>expect.poll(()=>page.evaluate(fn),{timeout,intervals:[50]});
 for(let stage=1;stage<=3;stage++){
  await expect(page.locator('#status')).toHaveText('ENCOUNTER · B0'+(12-stage*3),{timeout:12000});
  await poll(()=>window.__eeReview().state.runners.some(r=>r.motion.mutationMask&&r.motion.remainingMs<1800)).toBe(true);
  await page.keyboard.press('e');
  await expect(page.locator('#status')).toHaveText('SEALED · B0'+(12-stage*3));
  await poll(()=>window.__eeReview().state.heldActors.some(r=>r.contact)).toBe(true);
  if(stage===1){
   await poll(()=>window.__eeReview().sound.counts['impact-punch']??0).toBeGreaterThan(0);
   await poll(()=>window.__eeReview().art.drawn.some(r=>r.contact&&r.atlas==='nurse-impact'&&r.modules?.includes('extra-arm')&&r.modules?.includes('veiled-eyes'))).toBe(true);
   await page.locator('#view').screenshot({path:'review-captures/hold-contact.png'});
  }
  if(stage===3){
   await poll(()=>window.__eeReview().sound.counts['impact-scratch']>0).toBe(true);
   await poll(()=>window.__eeReview().art.drawn.some(r=>r.contact&&r.atlas==='nurse-scratch'&&r.modules?.includes('extra-arm')&&[2,3,4].includes(r.frame))).toBe(true);
   await page.locator('#view').screenshot({path:'review-captures/hold-scratch.png'});
  }
  await poll(()=>{const s=window.__eeReview().state;return s.heldActors.some(r=>r.waiting)&&!s.heldActors.some(r=>r.contact);}).toBe(true);
  expect(await page.evaluate(()=>window.__eeReview().state.stats.abandoned)).toBe(0);
  if(stage===1){
   await poll(()=>window.__eeReview().sound.pleaReady&&window.__eeReview().sound.counts['civilian-plea']>0&&window.__eeReview().sound.lastPlea.pan<0).toBe(true);
   await poll(()=>window.__eeReview().art.drawn.some(r=>r.waiting&&r.atlas==='patient-distress'&&r.frame===6)).toBe(true);
   await page.locator('#view').screenshot({path:'review-captures/hold-waiting.png'});
  }
  await page.getByRole('button',{name:'Reopen doors / R'}).click();
  await poll(()=>window.__eeReview().state.cabin.length).toBe(stage);
  if(stage===2)await poll(()=>window.__eeReview().state.runners.some(r=>r.motion.mutationMask>0)).toBe(true);
  await page.keyboard.press('e');
  await expect(page.locator('#status')).toHaveText('SEALED · B0'+(12-stage*3));
  await page.getByRole('button',{name:'Depart floor / D'}).click();
 }
 await expect(page.locator('#rescue-result')).toContainText('3/3 delivered',{timeout:12000});
 await expect(page.locator('#rescue-result')).toContainText('3/3 stars');
 expect(errors).toEqual([]);
});

test('horror mechanics trial: stationary rejection, cabin blackout, timed rear reveal and one-tap ejection',async({page})=>{
 test.setTimeout(100000);
 const errors=[];page.on('pageerror',e=>errors.push(e.message));page.on('response',r=>{if(r.status()>=400)errors.push(r.url());});
 await page.goto('http://127.0.0.1:4173/?cast=trial',{waitUntil:'networkidle'});
 await page.getByRole('button',{name:'Start / enable sound'}).click();
 const poll=(fn,timeout=14000)=>expect.poll(()=>page.evaluate(fn),{timeout,intervals:[50]});
 await expect(page.locator('#status')).toHaveText('ENCOUNTER · B09');
 await poll(()=>window.__eeReview().state.runners.some(r=>r.motion.mutationMask&&r.motion.remainingMs<1800)).toBe(true);
 await page.keyboard.press('e');
 await expect(page.locator('#status')).toHaveText('SEALED · B09');
 await poll(()=>window.__eeReview().state.heldActors.some(r=>r.waiting)&&!window.__eeReview().state.heldActors.some(r=>r.contact)).toBe(true);
 await page.keyboard.press('r');
 await poll(()=>window.__eeReview().state.cabin.length).toBe(1);
 await page.keyboard.press('e');await expect(page.locator('#status')).toHaveText('SEALED · B09');
 await page.keyboard.press('d');
 await expect(page.locator('#status')).toHaveText('ENCOUNTER · B06',{timeout:12000});
 await poll(()=>window.__eeReview().state.cabinPower).toBe(0);
 await poll(()=>window.__eeReview().sound.counts['cabin-power-loss']??0).toBe(1);
 await mkdir('review-captures',{recursive:true});
 await page.locator('#view').screenshot({path:'review-captures/trial-blackout.png'});
 await poll(()=>window.__eeReview().state.cabin.length).toBe(3);
 await page.keyboard.press('e');await expect(page.locator('#status')).toHaveText('SEALED · B06');
 await page.keyboard.press('d');await expect(page.locator('#turn')).toBeEnabled();
 await page.keyboard.press('q');
 await poll(()=>window.__eeReview().sound.counts['inspection-start']??0).toBe(1);
 const capture=await page.evaluate(()=>new Promise((resolve,reject)=>{
  const begin=performance.now();
  function check(){
   const {state,art}=window.__eeReview();
   const p=art.passengers.find(p=>p.mask===2);
   if(p&&state.inspectionBeat==='reveal'){
    const c=document.querySelector('#view'),r=c.getBoundingClientRect();
    resolve({x:r.left+(p.x+p.w*.5)*r.width/c.width,y:r.top+(p.y+p.h*.25)*r.height/c.height,data:c.toDataURL('image/jpeg',.86)});
   }else if(performance.now()-begin>5000)reject(Error('Rendered inspection reveal missed'));
   else requestAnimationFrame(check);
  }check();
 }));
 await page.mouse.click(capture.x,capture.y);
 await writeFile('review-captures/trial-exact-reveal.jpg',Buffer.from(capture.data.split(',')[1],'base64'));
 await poll(()=>window.__eeReview().state.cabin.length,3000).toBe(2);
 await poll(()=>window.__eeReview().sound.counts['ejection']??0).toBe(1);
 await expect(page.locator('#purge')).toBeHidden();
 await expect(page.locator('#status')).toHaveText('ENCOUNTER · B03',{timeout:12000});
 expect(await page.evaluate(()=>window.__eeReview().state.cabinPower)).toBe(1);
 await poll(()=>window.__eeReview().state.runners.some(r=>r.motion.mutationMask&&r.motion.remainingMs<1800)).toBe(true);
 await page.keyboard.press('e');await expect(page.locator('#status')).toHaveText('SEALED · B03');
 await poll(()=>window.__eeReview().state.heldActors.some(r=>r.waiting)&&!window.__eeReview().state.heldActors.some(r=>r.contact)).toBe(true);
 await page.keyboard.press('r');await poll(()=>window.__eeReview().state.cabin.length).toBe(3);
 await page.keyboard.press('e');await expect(page.locator('#status')).toHaveText('SEALED · B03');
 await page.keyboard.press('d');
 await expect(page.locator('#rescue-result')).toContainText('3/3 delivered',{timeout:12000});
 expect(errors).toEqual([]);
});

test('crowd framing review: fifteen and twenty actual identities with independent face hit targets',async({page})=>{
 const errors=[];page.on('pageerror',e=>errors.push(e.message));page.on('response',r=>{if(r.status()>=400)errors.push(r.url());});
 await mkdir('review-captures',{recursive:true});
 for(const count of [15,20]){
  await page.goto('http://127.0.0.1:4173/?cast=crowd-preview&count='+count,{waitUntil:'networkidle'});
  await expect(page.locator('#status')).toHaveText('CROWD FRAMING REVIEW · '+count+' occupants');
  const data=await page.evaluate(()=>{const {art,state}=window.__eeReview();return {faces:art.passengers.map(p=>({id:p.id,face:p.face,mask:p.mask})),cabin:state.cabin.length};});
  expect(data.faces.length).toBe(count);expect(data.cabin).toBe(count);expect(data.faces.filter(p=>p.mask===2)).toHaveLength(1);
  expect(data.faces.every(p=>Number.isFinite(p.face.x)&&Number.isFinite(p.face.y))).toBe(true);
  await page.locator('#view').screenshot({path:'review-captures/crowd-'+count+'.png'});
 }
 expect(errors).toEqual([]);
});


test('twenty assembled hostile recipes render on fifteen identity atlases',async({page})=>{
 test.setTimeout(120000);
 const errors=[];page.on('pageerror',e=>errors.push(e.message));page.on('response',r=>{if(r.status()>=400)errors.push(r.url());});
 await mkdir('review-captures',{recursive:true});
 for(let n=1;n<=20;n++){
  await page.goto('http://127.0.0.1:4173/?cast=recipe-preview&n='+n,{waitUntil:'networkidle'});
  await expect(page.locator('#status')).toHaveText('HOSTILE RECIPE REVIEW · '+n);
  const r=await page.evaluate(()=>window.__eeReview().art.drawn[0]);
  expect(r.mask).toBeGreaterThan(0);expect(r.modules.length).toBeGreaterThan(0);
  await page.locator('#view').screenshot({path:'review-captures/recipe-'+n+'.png'});
 }
 expect(errors).toEqual([]);
});

test('ten-landing crowd route: real rescue, independent reveal timing and full cabin',async({page})=>{
 test.setTimeout(240000);
 const errors=[];page.on('pageerror',e=>errors.push(e.message));page.on('response',r=>{if(r.status()>=400)errors.push(r.url());});
 await page.goto('http://127.0.0.1:4173/?cast=crowd',{waitUntil:'networkidle'});
 await page.getByRole('button',{name:'Start / enable sound'}).click();
 const poll=(fn,timeout=16000)=>expect.poll(()=>page.evaluate(fn),{timeout,intervals:[60]});
 const counts=[1,2,1,3,1,2,1,2,2,2];let boarded=0;
 for(let stage=1;stage<=10;stage++){
  await expect(page.locator('#status')).toHaveText('ENCOUNTER · B'+String(11-stage).padStart(2,'0'),{timeout:14000});
  if(stage===1){
   await poll(()=>window.__eeReview().state.runners.some(r=>r.motion.mutationMask&&r.motion.remainingMs<1800)).toBe(true);
   await page.keyboard.press('e');await expect(page.locator('#status')).toHaveText('SEALED · B10');
   await poll(()=>window.__eeReview().state.heldActors.some(r=>r.waiting)&&!window.__eeReview().state.heldActors.some(r=>r.contact)).toBe(true);
   await page.keyboard.press('r');
  }
  boarded+=counts[stage-1];
  await expect.poll(()=>page.evaluate(()=>window.__eeReview().state.cabin.length),{timeout:18000,intervals:[50]}).toBe(boarded);
  await page.keyboard.press('e');
  await expect(page.locator('#status')).toHaveText('SEALED · B'+String(11-stage).padStart(2,'0'));
  await page.keyboard.press('d');
  await expect(page.locator('#turn')).toBeEnabled();
  await page.keyboard.press('q');
  if(stage===3||stage===9){
   const target=await page.evaluate(()=>new Promise((resolve,reject)=>{
    const start=performance.now();
    function check(){
     const {art,state}=window.__eeReview(),p=art.passengers.find(p=>p.mask>0);
     if(state.cameraAngle>=160&&p){const c=document.querySelector('#view'),r=c.getBoundingClientRect(),f=p.face??{x:p.x+p.w*.5,y:p.y+p.h*.25};resolve({x:r.left+f.x*r.width/c.width,y:r.top+f.y*r.height/c.height});}
     else if(performance.now()-start>5700)reject(Error('Mimic reveal not visible'));
     else requestAnimationFrame(check);
    }check();
   }));
   await page.mouse.click(target.x,target.y);boarded--;
   await expect.poll(()=>page.evaluate(()=>window.__eeReview().state.cabin.length),{timeout:2000}).toBe(boarded);
  }
 }
 await expect(page.locator('#rescue-result')).toContainText('15/15 delivered',{timeout:12000});
 expect(errors).toEqual([]);
});


test('close rear face registration: actual assembled sprites at native resolution',async({page})=>{
 test.setTimeout(70000);
 const errors=[];page.on('pageerror',e=>errors.push(e.message));
 await mkdir('review-captures',{recursive:true});
 for(const n of [2,4,6,7,8,13]){
  await page.goto('http://127.0.0.1:4173/?cast=face-preview&n='+n,{waitUntil:'networkidle'});
  await expect(page.locator('#status')).toHaveText('FACE REGISTRATION REVIEW · '+n);
  const r=await page.evaluate(()=>({p:window.__eeReview().art.passengers[0],data:document.querySelector('#view').toDataURL('image/jpeg',.93)}));
  expect(r.p.mask).toBeGreaterThan(0);
  await writeFile('review-captures/face-'+n+'.jpg',Buffer.from(r.data.split(',')[1],'base64'));
 }
 expect(errors).toEqual([]);
});

test('supernatural route: ten landings and actual ejections',async({page})=>{
 test.setTimeout(240000);
 const errors=[];page.on('pageerror',e=>errors.push(e.message));page.on('response',r=>{if(r.status()>=400)errors.push(r.url());});
 await page.goto('http://127.0.0.1:4173/?cast=supernatural',{waitUntil:'networkidle'});
 await page.getByRole('button',{name:'Start / enable sound'}).click();
 const poll=(fn,timeout=16000)=>expect.poll(()=>page.evaluate(fn),{timeout,intervals:[60]});
 const counts=[1,2,1,3,1,2,1,2,2,2];let boarded=0;
 for(let stage=1;stage<=10;stage++){
  await expect(page.locator('#status')).toHaveText('ENCOUNTER · B'+String(11-stage).padStart(2,'0'),{timeout:14000});
  if(stage===1){
   await poll(()=>window.__eeReview().state.runners.some(r=>r.appearance==='entity-tall'&&r.motion.remainingMs<1800)).toBe(true);
   await page.keyboard.press('e');await expect(page.locator('#status')).toHaveText('SEALED · B10');
   await poll(()=>window.__eeReview().state.heldActors.some(r=>r.waiting)&&!window.__eeReview().state.heldActors.some(r=>r.contact)).toBe(true);
   await page.keyboard.press('r');
  }
  boarded+=counts[stage-1];
  await expect.poll(()=>page.evaluate(()=>window.__eeReview().state.cabin.length),{timeout:18000,intervals:[50]}).toBe(boarded);
  await page.keyboard.press('e');
  await expect(page.locator('#status')).toHaveText('SEALED · B'+String(11-stage).padStart(2,'0'));
  await page.keyboard.press('d');
  await expect(page.locator('#turn')).toBeEnabled();
  await page.keyboard.press('q');
  if(stage===3||stage===9){
   const target=await page.evaluate(()=>new Promise((resolve,reject)=>{
    const start=performance.now();
    function check(){
     const {art,state}=window.__eeReview(),p=art.passengers.find(p=>state.cabin.some(o=>o.id===p.id&&o.clue));
     if(state.cameraAngle>=160&&p){const c=document.querySelector('#view'),r=c.getBoundingClientRect(),f=p.face??{x:p.x+p.w*.5,y:p.y+p.h*.25};resolve({x:r.left+f.x*r.width/c.width,y:r.top+f.y*r.height/c.height});}
     else if(performance.now()-start>5700)reject(Error('Mimic reveal not visible'));
     else requestAnimationFrame(check);
    }check();
   }));
   await page.mouse.click(target.x,target.y);boarded--;
   await expect.poll(()=>page.evaluate(()=>window.__eeReview().state.cabin.length),{timeout:2000}).toBe(boarded);
  }
 }
 await expect(page.locator('#rescue-result')).toContainText('15/15 delivered',{timeout:12000});
 expect(errors).toEqual([]);
});


test('Candidate 02 release: ten landing integrated desktop playthrough',async({page})=>{
 test.setTimeout(300000);const errors=[];page.on('pageerror',e=>errors.push(e.message));await mkdir('review-captures',{recursive:true});await page.goto('http://127.0.0.1:4173/?cast=supernatural&candidate=02&route=1&audit=1',{waitUntil:'networkidle'});await page.getByRole('button',{name:'Start / enable sound'}).click();const poll=(fn,timeout=18000)=>expect.poll(()=>page.evaluate(fn),{timeout,intervals:[60]});const read=()=>page.evaluate(()=>window.__eeReview());const counts=[1,2,1,3,1,2,1,2,2,2],evidence=[];let boarded=0;
 async function closeAndRepair(){await page.keyboard.press('e');await poll(()=>['door-fault','closing','sealed'].includes(window.__eeReview().state.phase)).toBe(true);const q=await read();if(q.state.phase==='door-fault'){await poll(()=>{const s=window.__eeReview().state;return s.doorFault&&s.now>=s.doorFault.readyAt;}).toBe(true);for(let i=0;i<4;i++){await page.waitForTimeout(135);await page.keyboard.press('e');}}await expect(page.locator('#status')).toContainText('SEALED');return q.state.doorFault?.kind??null;}
 for(let stage=1;stage<=10;stage++){await expect(page.locator('#status')).toHaveText('ENCOUNTER · B'+String(11-stage).padStart(2,'0'),{timeout:20000});if(stage===1){await poll(()=>window.__eeReview().state.runners.some(r=>r.appearance==='entity-tall'&&r.motion.remainingMs<1800)).toBe(true);await closeAndRepair();await poll(()=>{const s=window.__eeReview().state;return s.heldActors.some(r=>r.waiting)&&!s.heldActors.some(r=>r.contact||r.retreating);}).toBe(true);await page.keyboard.press('r');}
 boarded+=counts[stage-1];await poll(()=>window.__eeReview().state.cabin.length).toBe(boarded);const fault=await closeAndRepair();await page.keyboard.press('d');await expect(page.locator('#turn')).toBeEnabled();await page.keyboard.press('q');await poll(()=>{const q=window.__eeReview(),s=q.state;return s.cameraAngle===180&&s.tension.blink===0&&q.art.passengers.length===s.cabin.length;}).toBe(true);const initial=await read();expect(initial.art.authoredBlinkReady).toBe(true);const selected=[],decisionSamples=[];
 // Only react to a visible clue, never to audit truth or an expected stage.
 while(true){const q=await read();if(q.state.phase!=='descent'||q.state.inspectionRemainingMs<750)break;const exposed=q.state.cabin.find(o=>o.clue);if(decisionSamples.length<120)decisionSamples.push({at:q.state.now,remaining:q.state.inspectionRemainingMs,angle:q.state.cameraAngle,blink:q.state.tension?.blink,beat:q.state.inspectionBeat,clue:exposed?.id??null,drawn:q.art.passengers.length});if(exposed&&q.state.cameraAngle>=160&&q.state.tension.blink<.15){const probe=await page.evaluate(id=>{const before=window.__eeReview(),target=window.__eeLiveTargets(id)[0];const p=target?.face.visible>=5&&target.face.point?.score>=4?target.face.point:target?.torso.visible>=5&&target.torso.point?.score>=4?target.torso.point:null;return {p,target,remaining:before.state.inspectionRemainingMs,hit:p?window.__eeLiveHit(p.x,p.y):null,element:p?document.elementFromPoint(p.x,p.y)?.id:null};},exposed.id);const p=probe.p;expect(p,JSON.stringify(probe)).toBeTruthy();const hit=probe.hit;await page.mouse.click(p.x,p.y);const after=await read();if(after.lastInput?.type!=='select'||after.lastInput?.id!==exposed.id||!after.lastInput.accepted){await writeFile('review-captures/candidate02-route1-click-diagnostic.json',JSON.stringify({stage,visible:exposed.id,remaining:q.state.inspectionRemainingMs,prePhase:q.state.phase,preBlink:q.state.tension.blink,probe,hit,point:p,rearPointer:after.rearPointer,lastInput:after.lastInput,afterPhase:after.state.phase,afterRemaining:after.state.inspectionRemainingMs,afterCount:after.state.cabin.length},null,2));}expect(after.lastInput?.type).toBe('select');expect(after.lastInput?.id).toBe(exposed.id);expect(after.lastInput?.accepted).toBe(true);boarded--;await poll(()=>window.__eeReview().state.cabin.length,1500).toBe(boarded);selected.push({id:exposed.id,remaining:q.state.inspectionRemainingMs,mask:exposed.mutationMask});}else await page.waitForTimeout(80);}
 const latest=await read();evidence.push({stage,fault,boarded,selected,initialRemaining:initial.state.inspectionRemainingMs,discovery:latest.sound.lastDiscovery});
 if(stage===3||stage===9)await writeFile('review-captures/candidate02-route1-stage-'+stage+'-decision.json',JSON.stringify({stage,initialRemaining:initial.state.inspectionRemainingMs,samples:decisionSamples,selected,after:{phase:latest.state.phase,remaining:latest.state.inspectionRemainingMs,stage:latest.state.stage,reason:latest.state.reason,stats:latest.state.stats}},null,2));
 if(latest.state.phase==='descent'&&latest.state.cameraAngle>=160){const rearCapture=await page.evaluate(()=>{const source=document.querySelector('#view'),c=document.createElement('canvas');c.width=836;c.height=471;c.getContext('2d').drawImage(source,0,0,c.width,c.height);return c.toDataURL('image/jpeg',.78);});await writeFile('review-captures/candidate02-route1-rear-'+stage+'.jpg',Buffer.from(rearCapture.split(',')[1],'base64'));}
 await writeFile('review-captures/candidate02-route1.json',JSON.stringify(evidence,null,2));}
 await expect(page.locator('#rescue-result')).toContainText('15/15 delivered',{timeout:15000});await expect(page.locator('#rescue-result')).toContainText('0 wrongly ejected');expect(errors).toEqual([]);await writeFile('review-captures/candidate02-route1.json',JSON.stringify({evidence,result:await page.locator('#rescue-result').textContent()},null,2));
});

test('supernatural art review: distinct body atlases and new modular expressions',async({page})=>{
 test.setTimeout(180000);
 const errors=[];page.on('pageerror',e=>errors.push(e.message));page.on('response',r=>{if(r.status()>=400)errors.push(r.url());});
 await mkdir('review-captures',{recursive:true});
 for(let n=1;n<=18;n++){
  await page.goto('http://127.0.0.1:4173/?cast=entity-preview&n='+n,{waitUntil:'networkidle'});
  await expect(page.locator('#status')).toHaveText('SUPERNATURAL BODY REVIEW · '+n);
  const r=await page.evaluate(()=>window.__eeReview().art.drawn[0]);expect(r.atlas.startsWith('entity-')).toBe(true);
  await page.locator('#view').screenshot({path:'review-captures/entity-'+n+'.png'});
 }
 for(let n=1;n<=16;n++){
  await page.goto('http://127.0.0.1:4173/?cast=new-recipe-preview&n='+n,{waitUntil:'networkidle'});
  await expect(page.locator('#status')).toHaveText('HOSTILE RECIPE REVIEW · '+n);
  const r=await page.evaluate(()=>window.__eeReview().art.drawn[0]);expect(r.modules.length).toBeGreaterThan(0);
  await page.locator('#view').screenshot({path:'review-captures/new-recipe-'+n+'.png'});
 }
 expect(errors).toEqual([]);
});

test('corner mirror reflects actual passengers without exposing hidden anomalies',async({page})=>{
 test.setTimeout(60000);
 const errors=[];page.on('pageerror',e=>errors.push(e.message));
 await mkdir('review-captures',{recursive:true});
 for(const count of [0,5,20]){
  await page.goto('http://127.0.0.1:4173/?cast=mirror-preview&count='+count,{waitUntil:'networkidle'});
  await expect(page.locator('#status')).toHaveText('MIRROR REVIEW · '+count);
  const info=await page.evaluate(()=>window.__eeReview().art.mirror);
  expect(info.count).toBe(count);
  await page.locator('#view').screenshot({path:'review-captures/mirror-'+count+'.png'});
 }
 expect(errors).toEqual([]);
});


test('revised face depth and actual transformation progress',async({page})=>{
 test.setTimeout(90000);
 const errors=[];page.on('pageerror',e=>errors.push(e.message));
 for(const n of [2,3,4,8,10,11,13,15]){
  await page.goto('http://127.0.0.1:4173/?cast=new-face-preview&n='+n,{waitUntil:'networkidle'});
  await expect(page.locator('#status')).toHaveText('FACE REGISTRATION REVIEW · '+n);
  const r=await page.evaluate(()=>({p:window.__eeReview().art.passengers[0],data:document.querySelector('#view').toDataURL('image/jpeg',.93)}));
  expect(r.p.mask).toBeGreaterThan(0);
  await writeFile('review-captures/revised-face-'+n+'.jpg',Buffer.from(r.data.split(',')[1],'base64'));
 }
 for(const progress of [0,.33,.66,1]){
  await page.goto('http://127.0.0.1:4173/?cast=new-recipe-preview&n=2&progress='+progress,{waitUntil:'networkidle'});
  await expect(page.locator('#status')).toHaveText('HOSTILE RECIPE REVIEW · 2');
  await page.locator('#view').screenshot({path:'review-captures/mouth-progress-'+progress+'.png'});
 }
 expect(errors).toEqual([]);
});


test('six requested creature variants and time-varying corner mirror',async({page})=>{
 test.setTimeout(120000);
 const errors=[];page.on('pageerror',e=>errors.push(e.message));page.on('response',r=>{if(r.status()>=400)errors.push(r.url());});
 await mkdir('review-captures',{recursive:true});
 for(let n=13;n<=18;n++){
  await page.goto('http://127.0.0.1:4173/?cast=entity-preview&n='+n,{waitUntil:'networkidle'});
  await expect(page.locator('#status')).toHaveText('SUPERNATURAL BODY REVIEW · '+n);
  expect(await page.evaluate(()=>window.__eeReview().art.drawn[0].atlas)).toBe(['entity-shadow-bare','entity-display-doll','entity-nurse','entity-tongue','entity-red-knife','entity-dragger'][n-13]);
  await page.locator('#view').screenshot({path:'review-captures/variant-'+n+'.png'});
 }
 for(const [count,time] of [[0,0],[5,0],[5,2000],[20,0]]){
  await page.goto('http://127.0.0.1:4173/?cast=mirror-preview&count='+count+'&time='+time,{waitUntil:'networkidle'});
  await expect(page.locator('#status')).toHaveText('MIRROR REVIEW · '+count);
  const info=await page.evaluate(()=>window.__eeReview().art.mirror);expect(info.count).toBe(count);expect(info.rect[0]).toBeGreaterThan(1200);
  await page.locator('#view').screenshot({path:'review-captures/mirror-corner-'+count+'-'+time+'.png'});
 }
 expect(errors).toEqual([]);
});


test('part four review: cavity and material trials',async({page})=>{
 test.setTimeout(120000);const errors=[];page.on('pageerror',e=>errors.push(e.message));await mkdir('review-captures',{recursive:true});
 for(const [label,kind,role,frame,progress,rear] of [['head-neutral','head','doctor',0,0,false],['head-forming','head','doctor',0,.55,false],['head-doctor-a','head','doctor',0,1,false],['head-doctor-b','head','doctor',4,1,false],['head-janitor','head','janitor',2,1,false],['head-rear','head','doctor',0,1,true],['chest','chest','janitor',2,1,false],['mouth','mouth','nurse',2,1,false],['combined','combined','businessman',4,1,false]]){
  await page.goto('http://127.0.0.1:4173/?cast=mutation-trial&kind='+kind+'&role='+role+'&frame='+frame+'&progress='+progress+'&rear='+(rear?1:0),{waitUntil:'networkidle'});await expect(page.locator('#status')).toHaveText('PART 4 MUTATION TRIAL · '+kind);
  const q=await page.evaluate(()=>window.__eeReview());if(rear){expect(q.art.passengers.some(a=>a.appearance===role)).toBe(true);}else{const a=q.art.drawn[0];expect(a.role).toBe(role);const id={head:'head-through-hole',chest:'chest-cavity',mouth:'blood-mouth',combined:'blood-mouth'}[kind];if(progress===0)expect(a.modules).not.toContain(id);else expect(a.modules).toContain(id);}
  const shot=await page.locator('#view').evaluate(c=>c.toDataURL('image/jpeg',.96));await writeFile('review-captures/part4-'+label+'.jpg',Buffer.from(shot.split(',')[1],'base64'));
 }
 // Reuse the actual renderer on a loaded review page. Native-frame crops are
 // assembled into evidence sheets, not new character artwork.
 for(const [kind,role] of [['head','doctor'],['head','janitor'],['head','salaryman'],['chest','janitor'],['chest','businessman'],['mouth','nurse'],['combined','businessman']]){
  const result=await page.evaluate(({kind,role})=>{
   const c=document.querySelector('#view'),sheet=document.createElement('canvas');sheet.width=1280;sheet.height=880;const g=sheet.getContext('2d'),frames=[];
   for(let frame=0;frame<8;frame++){
    const a=window.__eeMutationReview({kind,role,frame,progress:1}).drawn[0];frames.push({frame:a.frame,role:a.role,modules:a.modules});
    const p=a.projection,scale=p.body,cw=scale*.82,ch=scale*1.10,dx=frame%4*320,dy=Math.floor(frame/4)*440;
    g.drawImage(c,p.cx-cw/2,p.feet-ch,cw,ch,dx,dy,320,440);
   }
   return {frames,jpeg:sheet.toDataURL('image/jpeg',.95)};
  },{kind,role});
  const id={head:'head-through-hole',chest:'chest-cavity',mouth:'blood-mouth',combined:'blood-mouth'}[kind];
  for(const [i,a] of result.frames.entries()){expect(a.frame).toBe(i);expect(a.role).toBe(role);expect(a.modules,role+' '+kind+' frame '+i).toContain(id);if(kind==='combined')expect(a.modules).toContain('chest-cavity');}
  await writeFile('review-captures/part4-frames-'+kind+'-'+role+'.jpg',Buffer.from(result.jpeg.split(',')[1],'base64'));
 }
 for(const [label,opts] of [['head-dim',{kind:'head',role:'doctor',dim:'1'}],['head-mirror',{kind:'head',role:'doctor',mirror:'1'}],['chest-dim',{kind:'chest',role:'janitor',dim:'1'}]]){
  const q=await page.evaluate(opts=>window.__eeMutationReview(opts),opts);
  if(opts.mirror)expect(q.mirror.reveals).toBe(1);else expect(q.drawn[0].modules).toContain(opts.kind==='head'?'head-through-hole':'chest-cavity');
  const shot=await page.locator('#view').evaluate(c=>c.toDataURL('image/jpeg',.96));await writeFile('review-captures/part4-'+label+'.jpg',Buffer.from(shot.split(',')[1],'base64'));
 }
 expect(errors).toEqual([]);
});


test('part four review: authored chest asset in front rear and mirror',async({page})=>{
 test.setTimeout(65000);await page.goto('http://127.0.0.1:4173/?cast=mutation-trial&controls=1',{waitUntil:'networkidle'});await expect(page.getByRole('region',{name:'Part 4 mutation audition'})).toBeVisible();await mkdir('review-captures',{recursive:true});for(const view of ['front','rear','mirror'])for(const progress of [0,.5,1]){const q=await page.evaluate(({view,progress})=>window.__eeMutationReview({kind:'chest',role:'businessman',artwork:'authored',rear:view==='rear'?'1':'0',mirror:view==='mirror'?'1':'0',frame:3,layout:'torso',progress}),{view,progress});const modules=view==='front'?q.drawn[0].modules:view==='rear'?q.passengers[0].modules:q.mirror.modules[0].modules;expect(modules.includes('chest-cavity-authored')).toBe(progress>0);const png=await page.locator('#view').evaluate(c=>c.toDataURL('image/jpeg',.96));await writeFile('review-captures/part4-authored-chest-'+view+'-'+progress+'.jpg',Buffer.from(png.split(',')[1],'base64'));}for(const role of ['doctor','janitor','nurse','salaryman']){const q=await page.evaluate(role=>window.__eeMutationReview({kind:'chest',role,artwork:'authored',progress:1,frame:3}),role);expect(q.drawn[0].modules).toContain('chest-cavity-authored');const png=await page.locator('#view').evaluate(c=>c.toDataURL('image/jpeg',.96));await writeFile('review-captures/part4-authored-chest-'+role+'.jpg',Buffer.from(png.split(',')[1],'base64'));}const old=await page.evaluate(()=>window.__eeMutationReview({kind:'chest',role:'businessman',artwork:'original',progress:1,frame:3}));expect(old.drawn[0].modules).toContain('chest-cavity');expect(old.drawn[0].modules).not.toContain('chest-cavity-authored');
});

test('part four review: rib breakout artwork and native frame registration',async({page})=>{test.setTimeout(60000);await page.goto('http://127.0.0.1:4173/?cast=mutation-trial&controls=1',{waitUntil:'networkidle'});await expect(page.getByRole('region',{name:'Part 4 mutation audition'})).toBeVisible();await mkdir('review-captures',{recursive:true});for(const view of ['front','rear','mirror'])for(const progress of [0,.5,1]){const q=await page.evaluate(({view,progress})=>window.__eeMutationReview({kind:'chest',role:'businessman',artwork:'ribs',rear:view==='rear'?'1':'0',mirror:view==='mirror'?'1':'0',frame:3,layout:'torso',progress}),{view,progress});const mods=view==='front'?q.drawn[0].modules:view==='rear'?q.passengers[0].modules:q.mirror.modules[0].modules;expect(mods.includes('chest-rib-breakout')).toBe(progress>0);const png=await page.locator('#view').evaluate(c=>c.toDataURL('image/jpeg',.96));await writeFile('review-captures/part4-ribs-'+view+'-'+progress+'.jpg',Buffer.from(png.split(',')[1],'base64'));}for(const role of ['doctor','janitor','nurse','salaryman']){const q=await page.evaluate(role=>window.__eeMutationReview({kind:'chest',role,artwork:'ribs',progress:1,frame:3}),role);expect(q.drawn[0].modules).toContain('chest-rib-breakout');}for(const frame of [0,2,4,6,7]){const q=await page.evaluate(frame=>window.__eeMutationReview({kind:'chest',role:'businessman',artwork:'ribs',progress:1,frame}),frame);expect(q.drawn[0].modules).toContain('chest-rib-breakout');}const old=await page.evaluate(()=>window.__eeMutationReview({kind:'chest',role:'businessman',artwork:'authored',progress:1,frame:3}));expect(old.drawn[0].modules).toContain('chest-cavity-authored');});

test('part four review: director chest asset progression and preserved comparison',async({page})=>{test.setTimeout(60000);await page.goto('http://127.0.0.1:4173/?cast=mutation-trial&controls=1',{waitUntil:'networkidle'});await expect(page.getByRole('region',{name:'Part 4 mutation audition'})).toBeVisible();await mkdir('review-captures',{recursive:true});for(const view of ['front','rear','mirror'])for(const progress of [0,.5,1]){const q=await page.evaluate(({view,progress})=>window.__eeMutationReview({kind:'chest',role:'businessman',artwork:'director',rear:view==='rear'?'1':'0',mirror:view==='mirror'?'1':'0',frame:3,layout:'torso',progress}),{view,progress});const mods=view==='front'?q.drawn[0].modules:view==='rear'?q.passengers[0].modules:q.mirror.modules[0].modules;expect(mods.includes('chest-rib-director')).toBe(progress>0);await page.locator('#view').screenshot({path:'review-captures/part4-director-'+view+'-'+progress+'.png'});}for(const role of ['doctor','janitor','nurse','salaryman']){const q=await page.evaluate(role=>window.__eeMutationReview({kind:'chest',role,artwork:'director',progress:1,frame:3}),role);expect(q.drawn[0].modules).toContain('chest-rib-director');}const old=await page.evaluate(()=>window.__eeMutationReview({kind:'chest',role:'businessman',artwork:'ribs',progress:1,frame:3}));expect(old.drawn[0].modules).toContain('chest-rib-breakout');});

test('part four review: face clasp native registration',async({page})=>{test.setTimeout(60000);await page.goto('http://127.0.0.1:4173/?cast=mutation-trial&controls=1',{waitUntil:'networkidle'});await expect(page.getByRole('region',{name:'Part 4 mutation audition'})).toBeVisible();await mkdir('review-captures',{recursive:true});for(const view of ['front','rear','mirror'])for(const progress of [0,.5,1]){const q=await page.evaluate(({view,progress})=>window.__eeMutationReview({kind:'clasp',role:'businessman',rear:view==='rear'?'1':'0',mirror:view==='mirror'?'1':'0',frame:3,layout:'torso',progress}),{view,progress});const mods=view==='front'?q.drawn[0].modules:view==='rear'?q.passengers[0].modules:q.mirror.modules[0].modules;expect(mods.filter(m=>m==='face-clasp').length).toBe(progress>0?1:0);const png=await page.locator('#view').evaluate(c=>c.toDataURL('image/jpeg',.96));await writeFile('review-captures/part4-clasp-'+view+'-'+progress+'.jpg',Buffer.from(png.split(',')[1],'base64'));}});

test('part four review: material motion and chest flow',async({page})=>{test.setTimeout(45000);await page.goto('http://127.0.0.1:4173/?cast=mutation-trial&controls=1',{waitUntil:'networkidle'});await expect(page.getByRole('region',{name:'Part 4 mutation audition'})).toBeVisible();await mkdir('review-captures',{recursive:true});for(const view of ['front','rear','mirror']){for(const age of [0,1300,2600]){const q=await page.evaluate(({view,age})=>window.__eeMutationReview({kind:'chest',role:'businessman',artwork:'director',rear:view==='rear'?'1':'0',mirror:view==='mirror'?'1':'0',frame:3,layout:'torso',progress:1,age}),{view,age});const mods=view==='front'?q.drawn[0].modules:view==='rear'?q.passengers[0].modules:q.mirror.modules[0].modules;expect(mods.includes('chest-flow')).toBe(age>0);await page.locator('#view').screenshot({path:'review-captures/part4-flow-'+view+'-'+age+'.png'});}for(const age of [0,520]){const q=await page.evaluate(({view,age})=>window.__eeMutationReview({kind:'clasp',role:'businessman',rear:view==='rear'?'1':'0',mirror:view==='mirror'?'1':'0',frame:3,layout:'torso',progress:1,age}),{view,age});const mods=view==='front'?q.drawn[0].modules:view==='rear'?q.passengers[0].modules:q.mirror.modules[0].modules;expect(mods).toContain('face-clasp');await page.locator('#view').screenshot({path:'review-captures/part4-clasp-motion-'+view+'-'+age+'.png'});}}});

test('part four review: live clasp sound follows visible attachment',async({page})=>{test.setTimeout(40000);await page.goto('http://127.0.0.1:4173/?cast=supernatural&revision=cd001&scenario=mutation-clasp',{waitUntil:'networkidle'});await page.getByRole('button',{name:'Start / enable sound'}).click();const poll=fn=>expect.poll(()=>page.evaluate(fn),{timeout:16000,intervals:[60]});await poll(()=>window.__eeReview().art.drawn.some(a=>a.id==='mutation-trial-hostile'&&a.mask===0)).toBe(true);expect(await page.evaluate(()=>window.__eeReview().sound.counts['face-clasp-motion']??0)).toBe(0);await poll(()=>window.__eeReview().sound.counts['face-clasp-motion']??0).toBeGreaterThan(0);const q=await page.evaluate(()=>window.__eeReview());expect(q.art.drawn.some(a=>a.modules?.includes('face-clasp'))).toBe(true);await mkdir('review-captures',{recursive:true});await page.locator('#view').screenshot({path:'review-captures/part4-clasp-live-sound.png'});await writeFile('review-captures/part4-clasp-live-sound.json',JSON.stringify({at:q.state.now,count:q.sound.counts['face-clasp-motion'],rendered:q.art.drawn.filter(a=>a.modules?.includes('face-clasp')).map(a=>a.id)},null,2));await page.keyboard.press('e');await expect(page.locator('#status')).toContainText('SEALED');await page.keyboard.press('d');await expect(page.locator('#rescue-result')).toContainText('1/1 delivered',{timeout:15000});});

test('part four review: playable delayed transformation and safe rejection',async({page})=>{
 test.setTimeout(45000);const errors=[];page.on('pageerror',e=>errors.push(e.message));await mkdir('review-captures',{recursive:true});
 await page.goto('http://127.0.0.1:4173/?cast=supernatural&scenario=mutation-head',{waitUntil:'networkidle'});
 await page.getByRole('button',{name:'Start / enable sound'}).click();
 const poll=(fn,timeout=16000)=>expect.poll(()=>page.evaluate(fn),{timeout,intervals:[75]});
 await poll(()=>window.__eeReview().art.drawn.some(a=>a.id==='mutation-trial-hostile'&&a.mask===0)).toBe(true);
 await poll(()=>window.__eeReview().state.cabin.length).toBe(1);
 await poll(()=>window.__eeReview().art.drawn.some(a=>a.id==='mutation-trial-hostile'&&a.modules?.includes('head-through-hole'))).toBe(true);
 const screenshot=await page.locator('#view').evaluate(c=>c.toDataURL('image/jpeg',.96));await writeFile('review-captures/part4-live-transformation.jpg',Buffer.from(screenshot.split(',')[1],'base64'));
 await page.keyboard.press('e');await expect(page.locator('#status')).toContainText('SEALED');
 await poll(()=>window.__eeReview().state.heldActors.some(a=>a.id==='mutation-trial-hostile'&&a.contact)).toBe(true);
 const sealed=await page.locator('#view').evaluate(c=>c.toDataURL('image/jpeg',.96));await writeFile('review-captures/part4-live-sealed.jpg',Buffer.from(sealed.split(',')[1],'base64'));
 await page.keyboard.press('d');await expect(page.locator('#rescue-result')).toContainText('1/1 delivered',{timeout:15000});expect(errors).toEqual([]);
});


test('CD001 reliability: photographic turn fallback preserves live loop',async({page})=>{
 test.setTimeout(45000);const errors=[];page.on('pageerror',e=>errors.push(e.message));
 await page.addInitScript(()=>{const original=HTMLCanvasElement.prototype.getContext;HTMLCanvasElement.prototype.getContext=function(type,...args){return type==='webgl'?null:original.call(this,type,...args);};});
 await page.goto('http://127.0.0.1:4173/?cast=supernatural&scenario=mutation-head&revision=cd001',{waitUntil:'networkidle'});
 await page.getByRole('button',{name:'Start / enable sound'}).click();
 const poll=(fn,timeout=16000)=>expect.poll(()=>page.evaluate(fn),{timeout,intervals:[60]});
 await poll(()=>window.__eeReview().state.cabin.length).toBe(1);
 await poll(()=>window.__eeReview().art.drawn.some(a=>a.boarding)).toBe(true);
 await page.keyboard.press('e');await expect(page.locator('#status')).toContainText('SEALED');
 await page.keyboard.press('d');await expect(page.locator('#turn')).toBeEnabled();
 await page.keyboard.press('q');
 await poll(()=>window.__eeReview().art.yawFallback).toBe(true);
 await poll(()=>window.__eeReview().state.cameraAngle).toBe(180);
 await poll(()=>window.__eeReview().art.passengers.length).toBe(1);
 await mkdir('review-captures',{recursive:true});await page.locator('#view').screenshot({path:'review-captures/cd001-fallback-rear.png'});
 await expect(page.locator('#rescue-result')).toContainText('1/1 delivered',{timeout:15000});
 expect(errors).toEqual([]);expect(await page.evaluate(()=>window.__eeReview().error)).toBe('');
});


test('CD001 reliability: actual retreat and waiting patient recovery',async({page})=>{
 test.setTimeout(45000);const errors=[];page.on('pageerror',e=>errors.push(e.message));await mkdir('review-captures',{recursive:true});
 await page.goto('http://127.0.0.1:4173/?cast=supernatural&scenario=cd001-retreat&revision=cd001',{waitUntil:'networkidle'});
 await page.getByRole('button',{name:'Start / enable sound'}).click();await expect(page.locator('#status')).toContainText('ENCOUNTER');await page.keyboard.press('e');await expect(page.locator('#status')).toContainText('SEALED');
 const poll=(fn,timeout=10000)=>expect.poll(()=>page.evaluate(fn),{timeout,intervals:[40]});
 await poll(()=>window.__eeReview().art.drawn.some(a=>a.id==='cd001-review-hostile'&&a.contact)).toBe(true);
 await page.locator('#view').screenshot({path:'review-captures/cd001-retreat-contact.png'});
 await poll(()=>window.__eeReview().art.drawn.some(a=>a.id==='cd001-review-hostile'&&a.disengaging)).toBe(true);
 const sequence=await page.evaluate(()=>new Promise((resolve,reject)=>{
  const start=performance.now(),frames=[],canvas=document.querySelector('#view'),sheet=document.createElement('canvas');sheet.width=960;sheet.height=540;const ctx=sheet.getContext('2d');let last=-Infinity;
  function sample(){const q=window.__eeReview(),a=q.art.drawn.find(a=>a.id==='cd001-review-hostile'&&a.disengaging);
   if(!q.running)return reject(Error(q.error||'game stopped'));
   if(a&&q.state.now-last>=350&&frames.length<6){last=q.state.now;const i=frames.length;frames.push({at:q.state.now,x:a.projection.cx,feet:a.projection.feet,body:a.projection.body});ctx.drawImage(canvas,i%3*320,Math.floor(i/3)*270,320,270);if(frames.length===6)return resolve({frames,jpeg:sheet.toDataURL('image/jpeg',.93)});}
   if(!a&&frames.length>=3)return resolve({frames,jpeg:sheet.toDataURL('image/jpeg',.93)});
   if(performance.now()-start>5000)return reject(Error('retreat sequence not captured'));requestAnimationFrame(sample);
  }sample();
 }));
 expect(sequence.frames.length).toBeGreaterThanOrEqual(3);for(let i=1;i<sequence.frames.length;i++){expect(sequence.frames[i].x).toBeGreaterThanOrEqual(sequence.frames[i-1].x);expect(sequence.frames[i].body).toBeCloseTo(sequence.frames[0].body,3);expect(sequence.frames[i].feet).toBeCloseTo(sequence.frames[0].feet,3);}
 await writeFile('review-captures/cd001-retreat-sequence.jpg',Buffer.from(sequence.jpeg.split(',')[1],'base64'));
 await poll(()=>!window.__eeReview().state.heldActors.some(a=>a.id==='cd001-review-hostile')).toBe(true);
 await page.keyboard.press('r');await poll(()=>window.__eeReview().state.cabin.some(a=>a.id==='cd001-review-patient')).toBe(true);
 await poll(()=>window.__eeReview().art.drawn.some(a=>a.boarding&&a.id==='cd001-review-patient')).toBe(true);
 await page.locator('#view').screenshot({path:'review-captures/cd001-retreat-rescue.png'});
 await page.keyboard.press('e');await expect(page.locator('#status')).toContainText('SEALED');await page.keyboard.press('d');await expect(page.locator('#rescue-result')).toContainText('1/1 delivered',{timeout:15000});
 expect(errors).toEqual([]);expect(await page.evaluate(()=>window.__eeReview().error)).toBe('');
});


test('CD001 reliability: grounded crowd comparison and stable yaw',async({page})=>{
 test.setTimeout(90000);const errors=[];page.on('pageerror',e=>errors.push(e.message));await mkdir('review-captures',{recursive:true});
 await page.goto('http://127.0.0.1:4173/?cast=crowd-preview&count=20&layout=grounded&controls=1',{waitUntil:'networkidle'});
 await expect.poll(()=>page.evaluate(()=>document.querySelector('#error')?.textContent||document.querySelector('#status')?.value||''),{timeout:20000}).toBe('CROWD FRAMING REVIEW · 20 occupants');
 await expect(page.getByRole('region',{name:'Director crowd and face review'})).toBeVisible();
 for(const count of [1,5,10,15,20]){
  const q=await page.evaluate(count=>window.__eeCrowdReview({count,layout:'grounded',angle:180,blink:'neutral'}),count);expect(q.passengers.length).toBe(count);
  for(const p of q.passengers){expect(p.ground.y).toBeGreaterThan(941*.92);expect(p.ground.y).toBeLessThan(941);}
  const coverage=await page.evaluate(()=>window.__eeCrowdTargets());expect(coverage).toHaveLength(count);const targets=coverage.filter(r=>r.face.visible>=5&&r.face.point?.score>=4);expect(targets.length,JSON.stringify(coverage)).toBeGreaterThan(0);for(const target of targets){await page.mouse.click(target.face.point.x,target.face.point.y);await expect(page.locator('#crowd-target')).toHaveText('Selected: '+target.id);}await writeFile('review-captures/cd001-targets-'+count+'.json',JSON.stringify(coverage,null,2));
  await page.locator('#view').screenshot({path:'review-captures/cd001-crowd-'+count+'.png'});
 }
 const a=await page.evaluate(()=>window.__eeCrowdReview({count:20,layout:'grounded',angle:159}));const b=await page.evaluate(()=>window.__eeCrowdReview({count:20,layout:'grounded',angle:160}));
 for(const p of a.passengers){const n=b.passengers.find(v=>v.id===p.id);if(n)expect(Math.abs(n.ground.x-p.ground.x)).toBeLessThan(150);}
 await page.evaluate(()=>window.__eeCrowdReview({count:20,layout:'legacy',angle:180}));await page.locator('#view').screenshot({path:'review-captures/cd001-crowd-legacy.png'});
 await page.evaluate(()=>window.__eeCrowdReview({count:1,layout:'grounded',role:'businessman',blink:'legacy',amount:1,angle:180}));await page.locator('#view').screenshot({path:'review-captures/cd001-blink-legacy.png'});
 await page.evaluate(()=>window.__eeCrowdReview({count:1,layout:'grounded',role:'businessman',blink:'neutral',amount:1,angle:180}));await page.locator('#view').screenshot({path:'review-captures/cd001-blink-neutral.png'});
 for(const amount of [0,.25,.5,.75,1]){const result=await page.evaluate(amount=>{const q=window.__eeCrowdReview({count:1,layout:'grounded',role:'businessman',blink:'registered',amount,angle:180});const p=q.passengers[0],r=p.hitRect,c=document.querySelector('#view'),out=document.createElement('canvas');out.width=360;out.height=420;out.getContext('2d').drawImage(c,r.x+r.w*40/144,r.y+r.h*12/280,r.w*64/144,r.h*73/280,0,0,360,420);return {registered:p.registeredBlink,jpeg:out.toDataURL('image/jpeg',.95)};},amount);expect(result.registered).toBe(true);await writeFile('review-captures/cd001-registered-blink-'+amount+'.jpg',Buffer.from(result.jpeg.split(',')[1],'base64'));}
 const yawEvidence=[];for(const angle of [90,120,150,159,160,180,0]){const q=await page.evaluate(angle=>window.__eeCrowdReview({count:20,layout:'grounded',angle}),angle);if(angle===0)expect(q.passengers).toHaveLength(0);yawEvidence.push({angle,fallback:q.yawFallback,error:q.yawError});await page.locator('#view').screenshot({path:'review-captures/cd001-yaw-'+angle+'.png'});}await writeFile('review-captures/cd001-yaw-backend.json',JSON.stringify(yawEvidence,null,2));
 expect(errors).toEqual([]);
});

test('CD001 reliability: director index and real mobile crowd touch',async({browser})=>{
 const context=await browser.newContext({viewport:{width:390,height:844},isMobile:true,hasTouch:true,deviceScaleFactor:1});const page=await context.newPage();try{await page.goto('http://127.0.0.1:4173/?cast=director-console');await expect(page.getByRole('heading',{name:'Director encounter review — CD001'})).toBeVisible();await page.getByRole('link',{name:'Grounded crowd and face lab'}).click();await expect(page.getByRole('region',{name:'Director crowd and face review'})).toBeVisible({timeout:20000});for(const count of [5,20]){const rows=await page.evaluate(count=>{window.__eeCrowdReview({count,layout:'grounded',angle:180});return window.__eeCrowdTargets();},count);const target=rows.find(r=>r.face.visible>=5&&r.face.point?.score>=4);expect(target).toBeTruthy();await page.touchscreen.tap(target.face.point.x,target.face.point.y);await expect(page.locator('#crowd-target')).toHaveText('Selected: '+target.id);} }finally{await context.close();}
});

test('CD001 reliability: live grounded six-passenger inspection and direct ejection',async({page})=>{
 test.setTimeout(65000);const errors=[];page.on('pageerror',e=>errors.push(e.message));await mkdir('review-captures',{recursive:true});await page.goto('http://127.0.0.1:4173/?cast=supernatural&revision=cd001&scenario=cd001-inspection',{waitUntil:'networkidle'});await page.getByRole('button',{name:'Start / enable sound'}).click();const poll=(fn,timeout=18000)=>expect.poll(()=>page.evaluate(fn),{timeout,intervals:[50]});
 await poll(()=>window.__eeReview().state.cabin.length).toBe(3);await page.keyboard.press('e');await expect(page.locator('#status')).toContainText('SEALED');await page.keyboard.press('d');await expect(page.locator('#status')).toHaveText('ENCOUNTER · B01',{timeout:16000});
 await poll(()=>window.__eeReview().state.cabin.length).toBe(6);await page.keyboard.press('e');await expect(page.locator('#status')).toContainText('SEALED');await page.keyboard.press('d');await expect(page.locator('#turn')).toBeEnabled();await page.keyboard.press('q');await poll(()=>window.__eeReview().state.cameraAngle).toBe(180);await poll(()=>window.__eeReview().art.passengers.some(p=>p.id==='cd001-inspection-2-1'&&p.mask===2)).toBe(true);
 const evidence=await page.evaluate(()=>({remaining:window.__eeReview().state.inspectionRemainingMs,targets:window.__eeLiveTargets()}));const target=evidence.targets.find(r=>r.id==='cd001-inspection-2-1');expect(target?.face.visible,JSON.stringify(evidence)).toBeGreaterThanOrEqual(5);expect(target.face.point?.score).toBeGreaterThanOrEqual(4);await page.mouse.click(target.face.point.x,target.face.point.y);const input=await page.evaluate(()=>window.__eeReview().lastInput);expect(input?.id,JSON.stringify(input)).toBe(target.id);expect(input?.accepted).toBe(true);await poll(()=>window.__eeReview().state.cabin.length).toBe(5);await expect(page.locator('#rescue-result')).toContainText('5/5 delivered',{timeout:15000});await writeFile('review-captures/cd001-live-grounded-ejection.json',JSON.stringify({evidence,input,result:await page.locator('#rescue-result').textContent()},null,2));expect(errors).toEqual([]);
});

test('Archived spatial: local photo pair audition is reversible',async({page})=>{
 test.setTimeout(90000);await page.goto('http://127.0.0.1:4173/?cast=crowd-preview&count=20&layout=grounded&controls=1',{waitUntil:'networkidle'});await expect(page.getByRole('region',{name:'Director crowd and face review'})).toBeVisible({timeout:20000});
 // Existing assets exercise local import plumbing only; NOT evidence of new photographic geometry.
 await page.getByLabel('Local rear photo',{exact:true}).setInputFiles('public/art/interior/rear.webp');await page.getByLabel('Local right photo',{exact:true}).setInputFiles('public/art/interior/right.webp');await expect(page.locator('#photo-pair-status')).toContainText('Local photo pair loaded');const planar=await page.evaluate(()=>window.__eeCrowdReview({count:20,layout:'planar',angle:180}));expect(planar.reviewPair).toBe(true);expect(planar.passengers).toHaveLength(20);expect(planar.passengers.every(p=>p.ground.y<941)).toBe(true);
 const reg={version:1,rear:{file:'rear.webp',width:1280,height:720,leftCorner:[.25,.93],rightCorner:[.75,.93]},right:{file:'right.webp',width:1280,height:720,rearCorner:[.77,.97]}};await page.getByLabel('Local photo registration JSON',{exact:true}).setInputFiles({name:'registration.json',mimeType:'application/json',buffer:Buffer.from(JSON.stringify(reg))});await expect(page.locator('#photo-registration-status')).toContainText('Registration mismatch');expect(await page.evaluate(()=>window.__eePhotoAudit().withinTolerance)).toBe(false);
 const report=await page.evaluate(()=>{const rows=[];for(const layout of ['legacy','grounded','planar'])for(const count of [1,5,10,15,20]){window.__eeCrowdReview({count,layout,angle:180,blink:'neutral'});const targets=window.__eeCrowdTargets();rows.push({layout,count,face:targets.filter(r=>r.face.visible>=5).length,faceOrTorso:targets.filter(r=>r.face.visible>=5||r.torso.visible>=5).length,targets});}return {scope:'Model-only targetability; original photos loaded for plumbing, NOT alternate photographic evidence',rows};});await mkdir('review-captures',{recursive:true});await writeFile('review-captures/cd001-planar-model-coverage.json',JSON.stringify(report,null,2));const target=report.rows.at(-1).targets.find(r=>r.face.visible>=5&&r.face.point?.score>=4);expect(target).toBeTruthy();await page.mouse.click(target.face.point.x,target.face.point.y);await expect(page.locator('#crowd-target')).toHaveText('Selected: '+target.id);
 // Static multi-yaw audit: existing photo files are only test plumbing. Keep world slots fixed.
 const yawTargets=[];for(const angle of [160,165,170,175,180]){const q=await page.evaluate(angle=>window.__eeCrowdReview({count:20,layout:'planar',angle,blink:'neutral'}),angle);const rows=await page.evaluate(()=>window.__eeCrowdTargets());yawTargets.push({angle,drawn:q.passengers.length,face:rows.filter(r=>r.face.visible>=5).map(r=>r.id),faceOrTorso:rows.filter(r=>r.face.visible>=5||r.torso.visible>=5).map(r=>r.id),robust:rows.filter(r=>[r.face,r.torso].some(v=>v.visible>=5&&v.point?.score>=4)).map(r=>r.id)});await page.locator('#view').screenshot({path:'review-captures/cd001-planar-model-yaw-'+angle+'.png'});}await writeFile('review-captures/cd001-planar-model-yaw-coverage.json',JSON.stringify({scope:'Model only; no matched photographic approval or live time window',yawTargets},null,2));
 const oblique=await page.evaluate(()=>window.__eeCrowdReview({count:20,layout:'planar',angle:135}));expect(oblique.reviewYawError).toBeNull();await page.getByRole('button',{name:'Clear local photo pair'}).click();await expect(page.locator('#photo-pair-status')).toContainText('Original photo pair restored');const original=await page.evaluate(()=>window.__eeCrowdReview({count:20,layout:'grounded',angle:180}));expect(original.reviewPair).toBe(false);expect(original.passengers.every(p=>p.ground.y>941*.92)).toBe(true);
});

test('CD001 native master evidence: civilian source frames for authored expressions',async({page})=>{test.setTimeout(45000);await page.goto('http://127.0.0.1:4173/?cast=crowd-preview&count=1&layout=torso&controls=1',{waitUntil:'networkidle'});await expect(page.getByRole('region',{name:'Director crowd and face review'})).toBeVisible({timeout:20000});await page.waitForFunction(()=>typeof window.__eeNativeRoleMaster==='function');await mkdir('review-captures',{recursive:true});const meta=[];for(const role of ['doctor','nurse','patient','janitor','businessman','salaryman','security','visitor']){const q=await page.evaluate(role=>window.__eeNativeRoleMaster(role),role);expect(q.role).toBe(role);expect(q.width).toBeGreaterThan(0);await writeFile('review-captures/cd001-role-master-'+role+'.png',Buffer.from(q.png.split(',')[1],'base64'));const {png,...m}=q;meta.push(m);}await writeFile('review-captures/cd001-role-master-registration.json',JSON.stringify(meta,null,2));});

test('CD001 reliability: native businessman concern expression and blink composition',async({page})=>{test.setTimeout(45000);await page.goto('http://127.0.0.1:4173/?cast=crowd-preview&count=1&layout=torso&controls=1&role=businessman',{waitUntil:'networkidle'});await page.getByRole('button',{name:'Load authored businessman pilot'}).click();await expect(page.locator('#authored-blink-status')).toContainText('Native authored pilot ready');await mkdir('review-captures',{recursive:true});for(const reaction of ['0','1'])for(const amount of [0,.5,1]){const q=await page.evaluate(({reaction,amount})=>window.__eeCrowdReview({count:1,layout:'torso',role:'businessman',blink:'authored',angle:180,amount,reaction}),{reaction,amount});expect(q.authoredReactionReady).toBe(true);expect(q.passengers[0].authoredReactionState??null).toBe(reaction==='1'?'concern':null);await page.locator('#view').screenshot({path:'review-captures/cd001-concern-'+reaction+'-'+amount+'.png'});}await page.getByRole('button',{name:'Clear authored frames'}).click();expect((await page.evaluate(()=>window.__eeReview())).art.authoredReactionReady).toBe(false);});

test('CD001 native master evidence: export exact cleaned businessman frame',async({page})=>{
 test.setTimeout(45000);await page.goto('http://127.0.0.1:4173/?cast=crowd-preview&count=1&layout=grounded&controls=1&role=businessman&blink=neutral',{waitUntil:'networkidle'});await expect(page.getByRole('region',{name:'Director crowd and face review'})).toBeVisible({timeout:20000});const master=await page.evaluate(()=>window.__eeBlinkMaster());await mkdir('review-captures',{recursive:true});await writeFile('review-captures/cd001-businessman-frame-3-master.png',Buffer.from(master.split(',')[1],'base64'));
 const detail=await page.evaluate(async()=>{const bitmap=await createImageBitmap(await (await fetch(window.__eeBlinkMaster())).blob()),c=document.createElement('canvas');c.width=144;c.height=280;const g=c.getContext('2d');g.drawImage(bitmap,0,0);return {width:bitmap.width,height:bitmap.height,crop:{x:58,y:31,w:32,h:20},rgba:Array.from(g.getImageData(58,31,32,20).data)};});expect(detail.width).toBe(144);expect(detail.height).toBe(280);await writeFile('review-captures/cd001-businessman-native-eye-region.json',JSON.stringify(detail));
});

test('CD001 reliability: local authored blink import and master preservation',async({page})=>{
 test.setTimeout(45000);await page.goto('http://127.0.0.1:4173/?cast=crowd-preview&count=1&layout=grounded&controls=1&role=businessman',{waitUntil:'networkidle'});await expect(page.getByRole('region',{name:'Director crowd and face review'})).toBeVisible({timeout:20000});
 const frames=await page.evaluate(async()=>{const master=window.__eeBlinkMaster(),im=await createImageBitmap(await (await fetch(master)).blob());const canvas=document.createElement('canvas');canvas.width=144;canvas.height=280;const ctx=canvas.getContext('2d');const make=(delta,bad=false)=>{ctx.clearRect(0,0,144,280);ctx.drawImage(im,0,0);const data=ctx.getImageData(0,0,144,280);for(const [x,y] of [[67,40],[79,40],...(bad?[[67,35]]:[])]){const k=(y*144+x)*4;data.data[k]=(data.data[k]+delta)%256;}ctx.putImageData(data,0,0);return canvas.toDataURL('image/png');};return {master,half:make(12),closed:make(24),bad:make(24,true)};});
 const file=(name,data)=>({name,mimeType:'image/png',buffer:Buffer.from(data.split(',')[1],'base64')});await page.getByLabel('Local businessman half PNG',{exact:true}).setInputFiles(file('half.png',frames.half));await page.getByLabel('Local businessman closed PNG',{exact:true}).setInputFiles(file('bad.png',frames.bad));await expect(page.locator('#authored-blink-status')).toContainText('outside');await page.getByLabel('Local businessman closed PNG',{exact:true}).setInputFiles(file('closed.png',frames.closed));await expect(page.locator('#authored-blink-status')).toContainText('Authored frames registered');
 for(const [amount,state] of [[0,'open'],[.5,'half'],[1,'closed'],[.5,'half'],[0,'open']]){const actual=await page.evaluate(amount=>window.__eeCrowdReview({count:1,layout:'grounded',role:'businessman',blink:'authored',angle:180,amount}).passengers[0].authoredBlinkState,amount);expect(actual).toBe(state);}await page.getByRole('button',{name:'Clear authored frames'}).click();expect(await page.evaluate(()=>window.__eeBlinkMaster())).toBe(frames.master);
});

test('CD001 reliability: actual authored businessman native pilot',async({page})=>{
 test.setTimeout(60000);await page.goto('http://127.0.0.1:4173/?cast=crowd-preview&count=1&layout=grounded&controls=1&role=businessman',{waitUntil:'networkidle'});await expect(page.getByRole('region',{name:'Director crowd and face review'})).toBeVisible({timeout:20000});const master=await page.evaluate(()=>window.__eeBlinkMaster());await page.getByRole('button',{name:'Load authored businessman pilot'}).click();await expect(page.locator('#authored-blink-status')).toContainText('Native authored pilot ready');const native=await page.evaluate(()=>window.__eeBusinessmanPilotNative());expect(native.master).toBe(master);await mkdir('review-captures',{recursive:true});for(const [state,png] of Object.entries(native))await writeFile('review-captures/cd001-businessman-authored-'+state+'.png',Buffer.from(png.split(',')[1],'base64'));
 const states=[];for(const [index,amount] of [0,.5,1,.5,0].entries()){const result=await page.evaluate(amount=>{const q=window.__eeCrowdReview({count:1,layout:'grounded',role:'businessman',blink:'authored',amount,angle:180});const p=q.passengers[0],r=p.hitRect,c=document.querySelector('#view'),out=document.createElement('canvas');out.width=360;out.height=420;out.getContext('2d').drawImage(c,r.x+r.w*40/144,r.y+r.h*12/280,r.w*64/144,r.h*73/280,0,0,360,420);return {state:p.authoredBlinkState,png:out.toDataURL('image/png')};},amount);states.push(result.state);await writeFile('review-captures/cd001-authored-blink-cycle-'+index+'.png',Buffer.from(result.png.split(',')[1],'base64'));}expect(states).toEqual(['open','half','closed','half','open']);await page.getByRole('button',{name:'Clear authored frames'}).click();expect(await page.evaluate(()=>window.__eeBlinkMaster())).toBe(master);
});

test('Archived spatial: spatial photographic material review and original restoration',async({page})=>{
 test.setTimeout(90000);const errors=[];page.on('pageerror',e=>errors.push(e.message));await page.goto('http://127.0.0.1:4173/?cast=crowd-preview&layout=grounded&controls=1&count=20',{waitUntil:'networkidle'});await expect(page.getByRole('region',{name:'Director crowd and face review'})).toBeVisible({timeout:20000});await mkdir('review-captures',{recursive:true});
 const rows=[];for(const count of [0,1,5,10,15,20]){const q=await page.evaluate(count=>window.__eeCrowdReview({count,layout:'spatial',angle:180,blink:'neutral'}),count);expect(q.spatialReview.source).toBe('public/art/interior/rear.webp');expect(q.passengers).toHaveLength(count);const targets=await page.evaluate(()=>window.__eeCrowdTargets());expect(robust).toHaveLength(count);expect(targets.filter(r=>r.face.visible>=5)).toHaveLength(count);rows.push({count,face:targets.filter(r=>r.face.visible>=5).length,faceOrTorso:targets.filter(r=>r.face.visible>=5||r.torso.visible>=5).length,targets});await page.locator('#view').screenshot({path:'review-captures/cd001-spatial-c-'+count+'.png'});}
 for(const angle of [90,120,150,180]){await page.evaluate(angle=>window.__eeCrowdReview({count:0,layout:'spatial',angle}),angle);await page.locator('#view').screenshot({path:'review-captures/cd001-spatial-empty-yaw-'+angle+'.png'});}await writeFile('review-captures/cd001-spatial-c-coverage.json',JSON.stringify({scope:'Review-only photographic-textured model; no creative acceptance',rows},null,2));
 await page.evaluate(()=>window.__eeCrowdReview({count:20,layout:'spatial',angle:180,blink:'neutral'}));const targets=await page.evaluate(()=>window.__eeCrowdTargets());const target=targets.find(r=>r.face.visible>=5&&r.face.point?.score>=4);expect(target).toBeTruthy();await page.mouse.click(target.face.point.x,target.face.point.y);await expect(page.locator('#crowd-target')).toHaveText('Selected: '+target.id);const restored=await page.evaluate(()=>window.__eeCrowdReview({count:20,layout:'grounded',angle:180}));expect(restored.spatialReview).toBeNull();expect(restored.passengers).toHaveLength(20);expect(errors).toEqual([]);
});

test('Archived spatial: spatial material B and mixed roster stress',async({page})=>{
 test.setTimeout(90000);const errors=[];page.on('pageerror',e=>errors.push(e.message));await page.goto('http://127.0.0.1:4173/?cast=crowd-preview&layout=grounded&controls=1&count=20',{waitUntil:'networkidle'});await expect(page.getByRole('region',{name:'Director crowd and face review'})).toBeVisible({timeout:20000});await mkdir('review-captures',{recursive:true});
 const rows=[];for(const angle of [90,135,180]){const q=await page.evaluate(angle=>window.__eeCrowdReview({count:0,layout:'spatial-b',angle}),angle);expect(q.spatialReview.variant).toBe('materials-b');expect(q.spatialReview.additionalSource).toBe('public/art/interior/right.webp');await page.locator('#view').screenshot({path:'review-captures/cd001-spatial-b-empty-'+angle+'.png'});}
 for(const rosterOffset of [0,1,3,7]){const q=await page.evaluate(rosterOffset=>window.__eeCrowdReview({count:20,layout:'spatial-b',angle:180,rosterOffset,blink:'neutral'}),rosterOffset);expect(q.passengers).toHaveLength(20);const targets=await page.evaluate(()=>window.__eeCrowdTargets());const robust=targets.filter(r=>[r.face,r.torso].some(v=>v.visible>=5&&v.point?.score>=4));rows.push({rosterOffset,face:targets.filter(r=>r.face.visible>=5).length,faceOrTorso:targets.filter(r=>r.face.visible>=5||r.torso.visible>=5).length,robust:robust.length,hidden:targets.filter(r=>r.face.visible<5&&r.torso.visible<5).map(r=>({slot:r.slot,role:r.role}))});for(const r of robust){const p=r.face.visible>=5&&r.face.point?.score>=4?r.face.point:r.torso.point;await page.mouse.click(p.x,p.y);await expect(page.locator('#crowd-target')).toHaveText('Selected: '+r.id);}await page.locator('#view').screenshot({path:'review-captures/cd001-spatial-b-roster-'+rosterOffset+'.png'});}
 await writeFile('review-captures/cd001-spatial-b-roster-coverage.json',JSON.stringify({scope:'Static model coverage with real pointer verification; no campaign change',rows},null,2));const old=await page.evaluate(()=>window.__eeCrowdReview({count:20,layout:'spatial',angle:180}));expect(old.spatialReview.variant).toBe('original');const baseline=await page.evaluate(()=>window.__eeCrowdReview({count:20,layout:'grounded',angle:180}));expect(baseline.spatialReview).toBeNull();expect(errors).toEqual([]);
});

test('CD001 reliability: mobile staggered 10 and 26 occupant selection',async({browser})=>{test.setTimeout(70000);const context=await browser.newContext({viewport:{width:390,height:844},isMobile:true,hasTouch:true,deviceScaleFactor:1});const page=await context.newPage();try{await page.goto('http://127.0.0.1:4173/?cast=crowd-preview&layout=staggered&count=26&controls=1',{waitUntil:'networkidle'});await expect(page.getByRole('region',{name:'Director crowd and face review'})).toBeVisible({timeout:20000});await mkdir('review-captures',{recursive:true});for(const count of [10,26]){const q=await page.evaluate(count=>window.__eeCrowdReview({count,layout:'staggered',angle:180,blink:'neutral',light:'normal',anomaly:'0'}),count);expect(q.passengers).toHaveLength(count);const rows=await page.evaluate(()=>window.__eeCrowdTargets());expect(rows).toHaveLength(count);for(const row of rows){const point=row.face.visible>=5&&row.face.point?.score>=4?row.face.point:row.torso.point;expect(point,'Mobile face or torso must be independently touchable').toBeTruthy();await page.touchscreen.tap(point.x,point.y);await expect(page.locator('#crowd-target')).toHaveText('Selected: '+row.id);}await page.locator('#view').screenshot({path:'review-captures/cd001-staggered-mobile-'+count+'.png'});}}finally{await context.close();}});

test('CD001 reliability: Candidate 02 live mobile ejection',async({browser})=>{
 test.setTimeout(85000);const context=await browser.newContext({viewport:{width:390,height:844},isMobile:true,hasTouch:true,deviceScaleFactor:1});const page=await context.newPage();await mkdir('review-captures',{recursive:true});const evidence=[];try{
 await page.goto('http://127.0.0.1:4173/?cast=supernatural&candidate=02&scenario=candidate-smoke',{waitUntil:'networkidle'});await page.getByRole('button',{name:'Start / enable sound'}).tap();const poll=fn=>expect.poll(()=>page.evaluate(fn),{timeout:16000,intervals:[50]});
 for(const stage of [1,2]){await poll(()=>window.__eeReview().state.cabin.length).toBe(stage*3);await page.locator('#close').tap();await expect(page.locator('#status')).toContainText('DOOR-FAULT');await poll(()=>{const s=window.__eeReview().state;return s.doorFault&&s.now>=s.doorFault.readyAt;}).toBe(true);for(let i=0;i<4;i++){await page.waitForTimeout(135);await page.locator('#close').tap();}await expect(page.locator('#status')).toContainText('SEALED');await page.locator('#depart').tap();await page.locator('#turn').tap();await page.locator('#view').scrollIntoViewIfNeeded();await poll(()=>{const q=window.__eeReview(),s=q.state;return s.cameraAngle===180&&s.tension.blink===0&&q.art.passengers.length===s.cabin.length;}).toBe(true);
 if(stage===2){await poll(()=>window.__eeReview().state.cabin.some(p=>p.clue)).toBe(true);const probe=await page.evaluate(()=>{const q=window.__eeReview(),id=q.state.cabin.find(p=>p.clue)?.id,t=window.__eeLiveTargets(id)[0],p=t?.face.point;return {id,p,hit:p?window.__eeLiveHit(p.x,p.y):null,element:p?document.elementFromPoint(p.x,p.y)?.id:null,remaining:q.state.inspectionRemainingMs};});expect(probe.p).toBeTruthy();expect(probe.hit).toBe(probe.id);expect(probe.element).toBe('view');await page.touchscreen.tap(probe.p.x,probe.p.y);const after=await page.evaluate(()=>window.__eeReview());evidence.push({probe,input:after.lastInput,pointer:after.rearPointer});await writeFile('review-captures/cd001-candidate-mobile-live.json',JSON.stringify(evidence,null,2));expect(after.rearPointer?.pointerType).toBe('touch');expect(after.lastInput?.id).toBe(probe.id);expect(after.lastInput?.accepted).toBe(true);await poll(()=>window.__eeReview().state.cabin.length).toBe(5);}
 }await expect(page.locator('#rescue-result')).toContainText('5/5 delivered',{timeout:15000});}finally{await context.close();}});

test('Director27: director submitted wide photo, 27 individually targetable faces',async({page})=>{
 test.setTimeout(65000);const errors=[];page.on('pageerror',e=>errors.push(e.message));
 await page.goto('http://127.0.0.1:4173/?cast=crowd-preview&layout=director27&count=27&controls=1',{waitUntil:'networkidle'});
 await expect(page.getByRole('region',{name:'Director crowd and face review'})).toBeVisible({timeout:20000});
 await expect.poll(()=>page.evaluate(()=>window.__eeReview().art.directorPlateReady),{timeout:15000}).toBe(true);
 for(const n of [1,5,10,15,20,26,27]){
  const result=await page.evaluate(count=>window.__eeCrowdReview({layout:'director27',count,angle:180,light:'normal',anomaly:'0',blink:'neutral'}),n);
  expect(result.rearFraming).toBe('director27-wide');
  expect(result.passengers).toHaveLength(n);
  const targets=await page.evaluate(()=>window.__eeCrowdTargets());
  expect(targets).toHaveLength(n);
  const visible=targets.filter(x=>x.face.visible>=5&&x.face.point?.score>=4);
  expect(visible.length,'Director27 face occlusion at '+n).toBe(n);
  if(n===27){
   expect(new Set(visible.map(x=>x.slot)).size).toBe(27);
   const rearLeft=visible.find(x=>x.slot===26);
   expect(rearLeft?.face.point).toBeTruthy();
   await page.mouse.click(rearLeft.face.point.x,rearLeft.face.point.y);
   await expect(page.locator('#crowd-target')).toHaveText('Selected: '+rearLeft.id);
   await mkdir('review-captures',{recursive:true});
   await page.locator('#view').screenshot({path:'review-captures/cd001-director27-approved-plate.png'});
  }
 }
 expect(errors).toEqual([]);
});

test('CD001 reliability: original wide photographic enclosure and overhead row lighting',async({page})=>{
 test.setTimeout(60000);await page.goto('http://127.0.0.1:4173/?cast=crowd-preview&layout=staggered&count=26&controls=1',{waitUntil:'networkidle'});await expect(page.getByRole('region',{name:'Director crowd and face review'})).toBeVisible({timeout:20000});await mkdir('review-captures',{recursive:true});
 for(const count of [0,26]){
  const q=await page.evaluate(count=>window.__eeCrowdReview({count,layout:'staggered',angle:180,blink:'neutral',light:'normal',anomaly:'0'}),count);
  const a=await page.evaluate(()=>window.__eeReview().art);expect(a.rearFraming).toBe('registered-wide');expect(q.passengers).toHaveLength(count);
  if(count===26){const rows=[0,1,2,3,4].map(row=>q.passengers.filter(p=>p.row===row));expect(rows.map(x=>x.length)).toEqual([5,5,6,5,5]);expect(Math.min(...rows[4].map(x=>x.brightness))).toBeGreaterThan(.9);expect(Math.min(...rows[4].map(x=>x.overhead))).toBeGreaterThan(Math.max(...rows[0].map(x=>x.overhead)));const targets=await page.evaluate(()=>window.__eeCrowdTargets());expect(targets.filter(x=>x.face.visible>=5&&x.face.point?.score>=4)).toHaveLength(26);}
  const img=await page.locator('#view').evaluate(c=>c.toDataURL('image/jpeg',.84));await writeFile('review-captures/cd001-wide-overhead-'+count+'.jpg',Buffer.from(img.split(',')[1],'base64'));
 }
 const original=await page.evaluate(()=>window.__eeCrowdReview({count:1,layout:'torso',angle:180}));expect(original.passengers).toHaveLength(1);expect(await page.evaluate(()=>window.__eeReview().art.rearFraming)).toBe('legacy-crop');
});

test('CD001 reliability: Part 4 crowd-level visible anomaly, no slot displacement',async({page})=>{
 test.setTimeout(75000);await mkdir('review-captures',{recursive:true});
 await page.goto('http://127.0.0.1:4173/?cast=crowd-preview&layout=staggered&controls=1&count=26',{waitUntil:'networkidle'});
 await expect(page.getByRole('region',{name:'Director crowd and face review'})).toBeVisible({timeout:20000});
 for(const [anomaly,module] of [['rib','chest-rib-director'],['clasp','face-clasp']]){
  const q=await page.evaluate(anomaly=>window.__eeCrowdReview({count:26,layout:'staggered',angle:180,anomaly,blink:'neutral',light:'normal'}),anomaly);
  expect(q.passengers).toHaveLength(26);
  const changed=q.passengers.filter(p=>p.mask!==0);expect(changed).toHaveLength(1);
  expect(changed[0].modules).toContain(module);
  const targets=await page.evaluate(()=>window.__eeCrowdTargets());
  expect(targets.filter(p=>p.face.visible>=5&&p.face.point?.score>=4)).toHaveLength(26);
  const hit=targets.find(p=>p.id===changed[0].id),pt=hit.face.point;await page.mouse.click(pt.x,pt.y);
  await expect(page.locator('#crowd-target')).toHaveText('Selected: '+changed[0].id);
  const data=await page.locator('#view').evaluate(c=>c.toDataURL('image/jpeg',.8));
  await writeFile('review-captures/cd001-wide-part4-'+anomaly+'.jpg',Buffer.from(data.split(',')[1],'base64'));
 }
});

test('CD001 reliability: director crowd backplate, row clearance and unified vignette',async({page})=>{
 test.setTimeout(90000);
 await page.goto('http://127.0.0.1:4173/?cast=crowd-preview&layout=staggered&count=26&controls=1',{waitUntil:'networkidle'});
 await expect(page.getByRole('region',{name:'Director crowd and face review'})).toBeVisible({timeout:20000});
 const q=await page.evaluate(()=>window.__eeCrowdReview({count:26,layout:'staggered',angle:180,blink:'neutral',light:'normal',anomaly:'0'}));
 expect(q.rearFraming).toBe('registered-wide');expect(q.passengers).toHaveLength(26);
 const rows=[0,1,2,3,4].map(row=>q.passengers.filter(p=>p.row===row));
 expect(rows.map(x=>x.length)).toEqual([5,5,6,5,5]);
 const backMouthClearance=Math.min(...rows[3].map(p=>p.face.y))-Math.max(...rows[4].map(p=>p.face.y));
 expect(backMouthClearance).toBeGreaterThan(65);
 expect(Math.max(...rows[0].map(p=>p.h/941))).toBeLessThan(.97);
 const target=await page.evaluate(()=>window.__eeCrowdTargets());
 expect(target.filter(p=>p.face.visible>=5&&p.face.point?.score>=4)).toHaveLength(26);
 await mkdir('review-captures',{recursive:true});
 await page.locator('#view').screenshot({path:'review-captures/cd001-director-crowd-vignette-26.png'});
 for(const row of [rows[0][0],rows[3][0],rows[4][0]]){const hit=target.find(p=>p.id===row.id),pt=hit.face.point;await page.mouse.click(pt.x,pt.y);await expect(page.locator('#crowd-target')).toHaveText('Selected: '+row.id);}
});

test('CD001 reliability: 26-slot staggered crowd and pointer-selection audit',async({page})=>{
 test.setTimeout(150000);await page.goto('http://127.0.0.1:4173/?cast=crowd-preview&layout=staggered&controls=1&count=26',{waitUntil:'networkidle'});await expect(page.getByRole('region',{name:'Director crowd and face review'})).toBeVisible({timeout:20000});await mkdir('review-captures',{recursive:true});const results=[];for(const count of [1,5,10,15,16,20,25,26]){const q=await page.evaluate(count=>window.__eeCrowdReview({count,layout:'staggered',angle:180,blink:'neutral',light:'normal',anomaly:'0'}),count);const targets=await page.evaluate(()=>window.__eeCrowdTargets());const faces=targets.filter(r=>r.face.visible>=5&&r.face.point?.score>=4),robust=targets.filter(r=>[r.face,r.torso].some(v=>v.visible>=5&&v.point?.score>=4));for(const p of robust){const target=p.face.visible>=5&&p.face.point?.score>=4?p.face.point:p.torso.point;await page.mouse.click(target.x,target.y);await expect(page.locator('#crowd-target')).toHaveText('Selected: '+p.id);}results.push({count,drawn:q.passengers.length,faces:faces.length,robust:robust.length,unique:new Set(targets.map(r=>r.id)).size,rows:q.passengers.map(r=>({id:r.id,row:r.row,x:r.face?.x,y:r.face?.y,brightness:r.brightness,scale:r.h/941})),targets});await page.locator('#view').screenshot({path:'review-captures/cd001-staggered-'+count+'.png'});}await writeFile('review-captures/cd001-staggered-coverage.json',JSON.stringify({scope:'Experimental director composition, source-alpha visibility and real clicks; not creative approval',results},null,2));for(const row of results){expect(row.drawn).toBe(row.count);expect(row.unique).toBe(row.count);expect(row.faces).toBe(row.count);expect(row.robust).toBe(row.count);}const original=await page.evaluate(()=>window.__eeCrowdReview({count:20,layout:'torso',angle:180,blink:'neutral'}));expect(original.passengers).toHaveLength(20);});

test('CD001 reliability: close legacy torso framing and readable targets',async({page})=>{
 test.setTimeout(90000);await page.goto('http://127.0.0.1:4173/?cast=crowd-preview&layout=torso&controls=1&count=20',{waitUntil:'networkidle'});await expect(page.getByRole('region',{name:'Director crowd and face review'})).toBeVisible({timeout:20000});await mkdir('review-captures',{recursive:true});const rows=[];for(const count of [0,1,5,10,15,20]){const q=await page.evaluate(count=>window.__eeCrowdReview({count,layout:'torso',angle:180,blink:'neutral'}),count);expect(q.torsoInspection).toBe(true);expect(q.passengers).toHaveLength(count);expect(q.passengers.every(p=>p.footY>941)).toBe(true);if(count<=5)expect(q.passengers.every(p=>p.kneeY>941)).toBe(true);const targets=await page.evaluate(()=>window.__eeCrowdTargets());const robust=targets.filter(r=>[r.face,r.torso].some(v=>v.visible>=5&&v.point?.score>=4));rows.push({count,face:targets.filter(r=>r.face.visible>=5).length,faceOrTorso:targets.filter(r=>r.face.visible>=5||r.torso.visible>=5).length,robust:robust.length,targets});for(const r of robust){const p=r.face.visible>=5&&r.face.point?.score>=4?r.face.point:r.torso.point;await page.mouse.click(p.x,p.y);await expect(page.locator('#crowd-target')).toHaveText('Selected: '+r.id);}await page.locator('#view').screenshot({path:'review-captures/cd001-close-legacy-'+count+'.png'});}await writeFile('review-captures/cd001-close-legacy-coverage.json',JSON.stringify({scope:'New director-selected composition; coverage gate not yet accepted',rows},null,2));const old=await page.evaluate(()=>window.__eeCrowdReview({count:20,layout:'legacy',angle:180}));expect(old.torsoInspection).toBe(false);
});

test('part four review: rear progress and actual composite target transparency',async({page})=>{
 test.setTimeout(45000);await page.goto('http://127.0.0.1:4173/?cast=mutation-trial&controls=1',{waitUntil:'networkidle'});await expect(page.getByRole('region',{name:'Part 4 mutation audition'})).toBeVisible();await mkdir('review-captures',{recursive:true});for(const kind of ['head','chest','mouth','combined'])for(const progress of [0,.5,1]){const q=await page.evaluate(({kind,progress})=>window.__eeMutationReview({kind,role:'doctor',rear:'1',layout:'torso',progress}),{kind,progress});const p=q.passengers[0];expect(p).toBeTruthy();const id={head:'head-through-hole',chest:'chest-cavity',mouth:'blood-mouth',combined:'blood-mouth'}[kind];if(progress===0)expect(p.modules).not.toContain(id);if(progress===1)expect(p.modules).toContain(id);await page.locator('#view').screenshot({path:'review-captures/part4-rear-'+kind+'-'+progress+'.png'});}
 const q=await page.evaluate(()=>window.__eeMutationReview({kind:'head',role:'doctor',rear:'1',layout:'torso',progress:1}));expect(q.passengers[0].modules).toContain('head-through-hole');const targets=await page.evaluate(()=>window.__eeMutationTargets());expect(targets[0].face.visible).toBeLessThan(121);await page.getByRole('combobox',{name:'View',exact:true}).selectOption('rear');await page.getByRole('combobox',{name:'Mutation',exact:true}).selectOption('chest');await expect(page.locator('#status')).toContainText('chest');
});

test('part four review: mirror progress and material age invalidation',async({page})=>{
 test.setTimeout(45000);await page.goto('http://127.0.0.1:4173/?cast=mutation-trial&controls=1',{waitUntil:'networkidle'});await expect(page.getByRole('region',{name:'Part 4 mutation audition'})).toBeVisible();await mkdir('review-captures',{recursive:true});for(const kind of ['head','chest','mouth','combined'])for(const progress of [0,.5,1]){const q=await page.evaluate(({kind,progress})=>window.__eeMutationReview({kind,role:'doctor',mirror:'1',progress,age:1600,dim:'1'}),{kind,progress});const modules=q.mirror.modules[0].modules,id={head:'head-through-hole',chest:'chest-cavity',mouth:'blood-mouth',combined:'blood-mouth'}[kind];if(progress===0)expect(modules).not.toContain(id);if(progress===1)expect(modules).toContain(id);await page.locator('#view').screenshot({path:'review-captures/part4-mirror-'+kind+'-'+progress+'.png'});}const change=await page.evaluate(()=>{const a=window.__eeMutationReview({kind:'mouth',role:'doctor',mirror:'1',progress:1,age:100});const c=document.querySelector('#view'),before=c.toDataURL();window.__eeMutationReview({kind:'mouth',role:'doctor',mirror:'1',progress:1,age:2600});return before!==c.toDataURL();});expect(change).toBe(true);
});

test('CD001 reliability: modular panel, recoverable jam and tension trial',async({page})=>{
 test.setTimeout(45000);const errors=[];page.on('pageerror',e=>errors.push(e.message));await mkdir('review-captures',{recursive:true});await page.goto('http://127.0.0.1:4173/?cast=supernatural&revision=cd001&systems=trial&fault=half&scenario=mutation-head',{waitUntil:'networkidle'});await page.getByRole('button',{name:'Start / enable sound'}).click();await expect(page.locator('#status')).toContainText('ENCOUNTER');
 // Registered panel targets through actual client coordinates; not DOM-only calls.
 const point=async(x,y)=>page.locator('#view').evaluate((c,{x,y})=>{const r=c.getBoundingClientRect(),scale=1.065;return {x:r.left+(836+(x-836)*scale)/1672*r.width,y:r.top+(470.5+(y-470.5)*scale)/941*r.height};},{x,y});const targets=await page.evaluate(()=>window.__eeReview().art.panelTargets);const door=await point(...targets.door),depart=await point(...targets.depart);await page.mouse.click(door.x,door.y);await expect(page.locator('#status')).toContainText('DOOR-FAULT');await expect(page.locator('#depart')).toBeDisabled();await expect.poll(()=>page.evaluate(()=>window.__eeReview().state.doorProgress)).toBe(.48);await expect.poll(()=>page.evaluate(()=>window.__eeReview().art.doorSparks.length),{timeout:2500,intervals:[30]}).toBeGreaterThan(0);await page.locator('#view').screenshot({path:'review-captures/cd001-systems-jam.png'});for(let n=1;n<=4;n++){await page.waitForTimeout(130);await page.mouse.click(door.x,door.y);if(n<4)await expect(page.locator('#systems-status')).toContainText(String(4-n)+' more times');}await expect(page.locator('#status')).toContainText('SEALED');await page.locator('#view').screenshot({path:'review-captures/cd001-systems-sealed.png'});await page.mouse.click(depart.x,depart.y);await expect(page.locator('#status')).toContainText('DESCENT');await page.keyboard.press('q');await expect.poll(()=>page.evaluate(()=>window.__eeReview().state.cameraAngle)).toBe(180);await page.locator('#view').screenshot({path:'review-captures/cd001-systems-rear.png'});const q=await page.evaluate(()=>window.__eeReview());expect(q.state.tension.bpm).toBeGreaterThan(64);await expect(page.getByLabel('Simulated heartbeat waveform')).toBeVisible();expect(q.sound.counts['door-malfunction']).toBeGreaterThan(0);expect(q.sound.counts['door-repaired']).toBeGreaterThan(0);expect(q.sound.counts.heartbeat).toBeGreaterThan(0);expect(errors).toEqual([]);await writeFile('review-captures/cd001-systems-trial.json',JSON.stringify({state:q.state,sound:q.sound.counts},null,2));
});

test('CD001 reliability: occupied close inspection, stable disposal and extraction',async({page})=>{
 test.setTimeout(45000);await mkdir('review-captures',{recursive:true});await page.goto('http://127.0.0.1:4173/?cast=supernatural&revision=cd001&systems=trial&scenario=systems-inspection',{waitUntil:'networkidle'});await page.getByRole('button',{name:'Start / enable sound'}).click();const poll=fn=>expect.poll(()=>page.evaluate(fn),{timeout:15000,intervals:[50]});await poll(()=>window.__eeReview().state.cabin.length).toBe(3);await page.keyboard.press('e');await expect(page.locator('#status')).toContainText('SEALED');await page.keyboard.press('d');await expect(page.locator('#status')).toContainText('DESCENT');await page.keyboard.press('q');await poll(()=>{const s=window.__eeReview().state;return s.cameraAngle===180&&s.tension.blink===0;}).toBe(true);const before=await page.evaluate(()=>({state:window.__eeReview().state,targets:window.__eeLiveTargets(),passengers:window.__eeReview().art.passengers}));const target=before.targets.find(r=>r.id==='cd001-inspection-2-1');expect(target.face.visible).toBeGreaterThanOrEqual(5);await page.locator('#view').screenshot({path:'review-captures/cd001-systems-occupied-before.png'});await page.mouse.click(target.face.point.x,target.face.point.y);await poll(()=>window.__eeReview().state.cabin.length).toBe(2);const after=await page.evaluate(()=>window.__eeReview());expect(after.lastInput.accepted).toBe(true);expect(after.state.inspectionLayout).toEqual(before.state.inspectionLayout);for(const p of after.art.passengers){const original=before.passengers.find(x=>x.id===p.id);expect(Math.abs(p.x-original.x)).toBeLessThan(2);expect(Math.abs(p.y-original.y)).toBeLessThan(2);}await page.locator('#view').screenshot({path:'review-captures/cd001-systems-occupied-after.png'});await expect(page.locator('#rescue-result')).toContainText('2/2 delivered',{timeout:15000});await writeFile('review-captures/cd001-systems-occupied.json',JSON.stringify({before:{remaining:before.state.inspectionRemainingMs,layout:before.state.inspectionLayout},after:{input:after.lastInput,layout:after.state.inspectionLayout},result:await page.locator('#rescue-result').textContent()},null,2));
});

test('CD001 reliability: Candidate 02 integrated two landing smoke',async({page})=>{test.setTimeout(65000);await mkdir('review-captures',{recursive:true});await page.goto('http://127.0.0.1:4173/?cast=supernatural&candidate=02&scenario=candidate-smoke',{waitUntil:'networkidle'});await page.getByRole('button',{name:'Start / enable sound'}).click();const poll=fn=>expect.poll(()=>page.evaluate(fn),{timeout:15000,intervals:[50]});const results=[];for(const stage of [1,2]){await poll(()=>window.__eeReview().state.cabin.length).toBe(stage*3);await page.keyboard.press('e');await expect(page.locator('#status')).toContainText('DOOR-FAULT');await poll(()=>window.__eeReview().state.doorProgress).toBe(.48);for(let n=0;n<4;n++){await page.waitForTimeout(130);await page.keyboard.press('e');}await expect(page.locator('#status')).toContainText('SEALED');await page.keyboard.press('d');await expect(page.locator('#status')).toContainText('DESCENT');await page.keyboard.press('q');await poll(()=>{const q=window.__eeReview(),s=q.state;return s.cameraAngle===180&&s.tension.blink===0&&q.art.passengers.length===s.cabin.length;}).toBe(true);const q=await page.evaluate(()=>window.__eeReview());expect(q.state.modularPanel&&q.state.characterDistress&&q.state.contextualAudio&&q.state.roleIdle).toBe(true);const frameData=await page.evaluate(()=>document.querySelector('#view').toDataURL('image/jpeg',.84));if(stage===2){const target=(await page.evaluate(()=>window.__eeLiveTargets('cd001-inspection-2-1')))[0];expect(target,'Mimic target must be rendered before timed selection').toBeTruthy();expect(target.face.visible).toBeGreaterThanOrEqual(5);await page.mouse.click(target.face.point.x,target.face.point.y);await poll(()=>window.__eeReview().state.cabin.length).toBe(5);}results.push({stage,tension:q.state.tension,remaining:q.state.inspectionRemainingMs,sound:q.sound.counts});await writeFile('review-captures/cd001-candidate-smoke-'+stage+'.jpg',Buffer.from(frameData.split(',')[1],'base64'));}await expect(page.locator('#rescue-result')).toContainText('5/5 delivered',{timeout:15000});await writeFile('review-captures/cd001-candidate-smoke.json',JSON.stringify({results,result:await page.locator('#rescue-result').textContent()},null,2));});

test('CD001 reliability: deterministic boarding and mounted panel comparison',async({page})=>{test.setTimeout(45000);await page.goto('http://127.0.0.1:4173/?cast=boarding-preview',{waitUntil:'networkidle'});await expect(page.getByRole('region',{name:'Director boarding and panel review'})).toBeVisible();await mkdir('review-captures',{recursive:true});for(const panel of ['v3','v4']){const q=await page.evaluate(panel=>window.__eeBoardingReview({panel,progress:1}),panel);expect(q.panel.wallPatina).toBe(panel==='v4');expect(q.panel.door).toBe('DOOR CLOSE');await page.locator('#view').screenshot({path:'review-captures/cd001-panel-mounted-'+panel+'.png'});}for(const side of ['left','right'])for(const progress of [0,.16,.42,.64,.85,1]){const q=await page.evaluate(({side,progress})=>window.__eeBoardingReview({side,progress,role:side==='left'?'nurse':'doctor'}),{side,progress});expect(q.drawn.filter(a=>a.boarding)).toHaveLength(progress===1?0:1);if(progress===.16)expect(q.drawn.find(a=>a.boarding).boardingLight).toBeLessThan(.5);if(progress===.64)expect(q.drawn.find(a=>a.boarding).boardingLight).toBe(1);await page.locator('#view').screenshot({path:'review-captures/cd001-boarding-'+side+'-'+progress+'.png'});}});

test('CD001 reliability: candidate boarding light, near-scale passage and synchronized steps',async({page})=>{test.setTimeout(45000);await mkdir('review-captures',{recursive:true});await page.goto('http://127.0.0.1:4173/?cast=supernatural&candidate=02&scenario=candidate-smoke',{waitUntil:'networkidle'});await page.getByRole('button',{name:'Start / enable sound'}).click();const rows=await page.evaluate(()=>new Promise(resolve=>{const rows=[],started=performance.now();function tick(){const q=window.__eeReview();for(const a of q.art.drawn.filter(a=>a.boarding))rows.push({now:q.state.now,id:a.id,progress:a.boardingProgress,light:a.boardingLight,cx:a.projection.cx,body:a.projection.body,frame:a.frame,steps:q.sound.counts['boarding-step']??0});if(q.state.cabin.length>=3&&!q.state.boardingActors.length||performance.now()-started>14000)resolve(rows);else requestAnimationFrame(tick);}tick();}));expect(rows.length).toBeGreaterThan(12);const ids=[...new Set(rows.map(r=>r.id))];expect(ids.length).toBe(3);for(const id of ids){const a=rows.filter(r=>r.id===id);expect(Math.min(...a.map(r=>r.light))).toBeLessThan(.65);expect(Math.max(...a.map(r=>r.light))).toBeGreaterThan(.92);expect(Math.max(...a.map(r=>r.body))).toBeGreaterThan(Math.min(...a.map(r=>r.body))*1.20);expect(a.at(-1).cx<0||a.at(-1).cx>1672).toBe(true);}expect(Math.max(...rows.map(r=>r.steps))).toBeGreaterThanOrEqual(3);const q=await page.evaluate(()=>window.__eeReview());expect(q.art.panel.wallPatina).toBe(true);await page.locator('#view').screenshot({path:'review-captures/cd001-panel-wall-patina.png'});await writeFile('review-captures/cd001-boarding-motion.json',JSON.stringify(rows,null,2));});

test('CD001 reliability: full plate power, prompt and ripple state',async({page})=>{test.setTimeout(35000);await page.goto('http://127.0.0.1:4173/?cast=supernatural&revision=cd001&systems=trial&fault=off&power=trial&scenario=controls-review',{waitUntil:'networkidle'});await page.getByRole('button',{name:'Start / enable sound'}).click();await expect.poll(()=>page.evaluate(()=>window.__eeReview().state.panelPower),{intervals:[30]}).toBe(false);let q=await page.evaluate(()=>window.__eeReview());expect(q.art.panel.door).toBe('');await page.keyboard.press('e');q=await page.evaluate(()=>window.__eeReview());expect(q.lastInput.accepted).toBe(false);expect(q.state.phase).toBe('encounter');await expect.poll(()=>page.evaluate(()=>window.__eeReview().state.panelPower)).toBe(true);await expect.poll(()=>page.evaluate(()=>window.__eeReview().art.panel.door)).toBe('DOOR CLOSE');await page.keyboard.press('e');await page.keyboard.press('e');await expect(page.locator('#status')).toContainText('SEALED');await expect.poll(()=>page.evaluate(()=>window.__eeReview().art.panel.door)).toBe('DOOR OPEN');await mkdir('review-captures',{recursive:true});await page.locator('#view').screenshot({path:'review-captures/cd001-full-plate-sealed.png'});await page.keyboard.press('e');await expect(page.locator('#status')).toContainText('REOPENING');await page.keyboard.press('e');await expect(page.locator('#status')).toContainText('ENCOUNTER');await expect.poll(()=>page.evaluate(()=>window.__eeReview().art.panel.door)).toBe('DOOR CLOSE');});

test('CD001 reliability: matched ordinary and delayed inspection suspense',async({page})=>{test.setTimeout(65000);await mkdir('review-captures',{recursive:true});const evidence=[];for(const kind of ['ordinary','delayed']){await page.goto('http://127.0.0.1:4173/?cast=supernatural&revision=cd001&systems=trial&scenario=systems-'+kind,{waitUntil:'networkidle'});await page.getByRole('button',{name:'Start / enable sound'}).click();const poll=fn=>expect.poll(()=>page.evaluate(fn),{timeout:15000,intervals:[60]});await poll(()=>window.__eeReview().state.cabin.length).toBe(3);await page.keyboard.press('e');await expect(page.locator('#status')).toContainText('SEALED');await page.keyboard.press('d');await page.keyboard.press('q');await poll(()=>{const s=window.__eeReview().state;return s.cameraAngle===180&&s.tension.blink===0;}).toBe(true);const before=await page.evaluate(()=>window.__eeReview());expect(before.state.cabin.every(o=>!o.clue)).toBe(true);await page.locator('#view').screenshot({path:'review-captures/cd001-paired-'+kind+'-quiet.png'});await poll(()=>window.__eeReview().state.inspectionBeat).toBe('reveal');const reveal=await page.evaluate(()=>window.__eeReview());expect(reveal.state.cabin.some(o=>o.clue==='eyes')).toBe(kind==='delayed');await page.locator('#view').screenshot({path:'review-captures/cd001-paired-'+kind+'-reveal.png'});if(kind==='delayed'){const targets=await page.evaluate(()=>window.__eeLiveTargets());const t=targets.find(o=>o.id==='cd001-inspection-2-1');expect(t.face.visible).toBeGreaterThanOrEqual(5);await page.mouse.click(t.face.point.x,t.face.point.y);await poll(()=>window.__eeReview().state.cabin.length).toBe(2);}await expect(page.locator('#rescue-result')).toContainText(kind==='delayed'?'2/2 delivered':'3/3 delivered',{timeout:15000});const end=await page.evaluate(()=>window.__eeReview());evidence.push({kind,before:before.state.tension,reveal:reveal.state.tension,counts:end.sound.counts,result:await page.locator('#rescue-result').textContent()});}await writeFile('review-captures/cd001-paired-inspection.json',JSON.stringify(evidence,null,2));});

test('CD001 reliability: immediate anomaly appears after player eyes reopen',async({page})=>{test.setTimeout(40000);await mkdir('review-captures',{recursive:true});await page.goto('http://127.0.0.1:4173/?cast=supernatural&revision=cd001&systems=trial&scenario=systems-immediate',{waitUntil:'networkidle'});await page.getByRole('button',{name:'Start / enable sound'}).click();const poll=fn=>expect.poll(()=>page.evaluate(fn),{timeout:15000,intervals:[25]});await poll(()=>window.__eeReview().state.cabin.length).toBe(3);await page.keyboard.press('e');await expect(page.locator('#status')).toContainText('SEALED');await page.keyboard.press('d');await page.keyboard.press('q');await poll(()=>window.__eeReview().state.tension.blink).toBeGreaterThan(.15);const closed=await page.evaluate(()=>window.__eeReview());expect(closed.state.cabin.every(p=>!p.clue)).toBe(true);expect(closed.sound.counts.discovery??0).toBe(0);await poll(()=>{const s=window.__eeReview().state;return s.cameraAngle===180&&s.tension.blink===0&&s.cabin.some(p=>p.clue==='eyes');}).toBe(true);const opened=await page.evaluate(()=>window.__eeReview());expect(opened.sound.counts.discovery).toBe(1);const target=(await page.evaluate(()=>window.__eeLiveTargets())).find(p=>p.id==='cd001-inspection-2-1');expect(target.face.visible).toBeGreaterThanOrEqual(5);await page.locator('#view').screenshot({path:'review-captures/cd001-immediate-reveal.png'});await page.mouse.click(target.face.point.x,target.face.point.y);await poll(()=>window.__eeReview().state.cabin.length).toBe(2);await expect(page.locator('#rescue-result')).toContainText('2/2 delivered',{timeout:15000});await writeFile('review-captures/cd001-immediate-reveal.json',JSON.stringify({closed:{blink:closed.state.tension.blink,discovery:closed.sound.counts.discovery??0},opened:{blink:opened.state.tension.blink,remaining:opened.state.inspectionRemainingMs,discovery:opened.sound.counts.discovery},result:await page.locator('#rescue-result').textContent()},null,2));});

test('CD001 reliability: character-specific distress with matched human and mimic cast',async({page})=>{test.setTimeout(60000);await mkdir('review-captures',{recursive:true});const evidence=[];for(const kind of ['human','mimic']){await page.goto('http://127.0.0.1:4173/?cast=supernatural&revision=cd001&scenario=distress-'+kind,{waitUntil:'networkidle'});await page.getByRole('button',{name:'Start / enable sound'}).click();await expect(page.locator('#status')).toContainText('ENCOUNTER');const open=await page.evaluate(()=>window.__eeReview().sound.mix);expect(open.hallContext).toBeTruthy();await page.keyboard.press('e');await expect(page.locator('#status')).toContainText('SEALED');await expect.poll(()=>page.evaluate(()=>window.__eeReview().state.heldActors.length),{timeout:12000}).toBe(3);await expect.poll(()=>page.evaluate(()=>window.__eeReview().sound.counts['civilian-knock']??0),{timeout:8000}).toBeGreaterThan(0);const q=await page.evaluate(()=>window.__eeReview());expect(q.state.heldActors.map(r=>r.appearance)).toEqual(['patient','nurse','doctor']);expect(q.sound.mix.hallway).toBeLessThan(open.hallway);await page.locator('#view').screenshot({path:'review-captures/cd001-distress-'+kind+'.png'});evidence.push({kind,roles:q.state.heldActors.map(r=>r.appearance),open,closed:q.sound.mix,counts:q.sound.counts,voiceRoles:q.sound.characterVoiceRoles,lastPlea:q.sound.lastPlea});}await writeFile('review-captures/cd001-distress-matched.json',JSON.stringify(evidence,null,2));});

test('CD001 reliability: isolated audio audition controls',async({page})=>{
 test.setTimeout(90000);const errors=[];page.on('pageerror',e=>errors.push(e.message));await page.goto('http://127.0.0.1:4173/?cast=audio-console',{waitUntil:'networkidle'});
 await expect(page.getByRole('heading',{name:'Director audio audition — CD001'})).toBeVisible();await page.getByLabel('Context',{exact:true}).selectOption('sealed');await page.getByRole('button',{name:'Play original'}).click();await expect(page.locator('#audio-status')).toContainText('Playing original');const a=await page.evaluate(()=>window.__eeAudioReview());expect(a.last.context).toBe('sealed');expect(a.last.cutoff).toBeLessThan(700);expect(a.last.gain).toBeLessThan(.2);
 await page.getByRole('button',{name:'Stop',exact:true}).click();await page.getByRole('button',{name:'Reset settings'}).click();expect(await page.evaluate(()=>window.__eeAudioReview().settings.context)).toBe('open');
 const downloadPromise=page.waitForEvent('download');await page.getByRole('button',{name:'Export audition settings'}).click();expect((await downloadPromise).suggestedFilename()).toBe('ee-audio-audition.json');
 await page.getByLabel('Context',{exact:true}).selectOption('rear');await page.getByLabel('Runtime event',{exact:true}).selectOption('impact-punch');await page.getByRole('button',{name:'Play game event'}).click();await expect(page.locator('#audio-status')).toContainText('Triggered game event: impact-punch',{timeout:15000});const hit=await page.evaluate(()=>window.__eeAudioReview().runtime.lastImpact);expect(hit.kind).toBe('punch');expect(hit.rear).toBe(true);await page.getByLabel('Runtime event',{exact:true}).selectOption('civilian-knock');await page.getByRole('button',{name:'Play game event'}).click();await expect(page.locator('#audio-status')).toContainText('Triggered game event: civilian-knock');expect(await page.evaluate(()=>window.__eeAudioReview().runtime.counts['civilian-knock'])).toBeGreaterThan(0);expect(errors).toEqual([]);
});
