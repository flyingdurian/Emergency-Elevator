import {test,expect} from '@playwright/test';
test('dev layout tuner: 27 native sprites, drag/nudge, occupancy, JSON and guide mapping',async({page})=>{
 await page.goto('http://127.0.0.1:4174/dev-cabin-tuner.html',{waitUntil:'domcontentloaded'});
 await expect(page.locator('#status')).toContainText('Ready',{timeout:60000});
 const original=await page.evaluate(()=>window.__eeTuner.snapshot());
 expect(original.schema).toBe('ee.dev.cabin-layout.v1');
 expect(original.slots).toHaveLength(27);
 expect(original.rows).toHaveLength(5);
 await page.getByRole('button',{name:'5 occupants',exact:true}).click();
 await expect(page.getByRole('button',{name:'5 occupants',exact:true})).toHaveAttribute('aria-pressed','true');
 await page.getByRole('button',{name:'27 occupants',exact:true}).click();
 await page.locator('#slot').selectOption('4');
 await page.locator('h1').click();await page.keyboard.press('ArrowRight');
 const afterArrow=await page.evaluate(()=>window.__eeTuner.snapshot());
 expect(afterArrow.slots[4].x).toBeGreaterThan(original.slots[4].x);
 const box=await page.locator('#scene').boundingBox();
 const pt=afterArrow.slots[4],r=afterArrow.rows[pt.row],x=box.x+(.5+(pt.x-.5)*r.spread)*box.width,y=box.y+(pt.y+r.yOffset)*box.height;
 await page.mouse.move(x,y);await page.mouse.down();await page.mouse.move(x+14,y+9,{steps:3});await page.mouse.up();
 const moved=await page.evaluate(()=>window.__eeTuner.snapshot());
 expect(moved.slots[4].x).toBeGreaterThan(afterArrow.slots[4].x);
 await page.locator('#row').selectOption('0');
 const slider=page.locator('#row-controls input[type=range]').first();
 await slider.evaluate(el=>{el.value='.02';el.dispatchEvent(new Event('input',{bubbles:true}));});
 expect((await page.evaluate(()=>window.__eeTuner.snapshot())).rows[0].yOffset).toBeCloseTo(.02);
 await page.getByText('Boundary and guide mapping',{exact:true}).click();
 await page.locator('#guide').selectOption('left-rail');
 const guideSlider=page.locator('#guide-controls input[type=range]').first();
 await guideSlider.evaluate(el=>{el.value='.2';el.dispatchEvent(new Event('input',{bubbles:true}));});
 expect((await page.evaluate(()=>window.__eeTuner.snapshot())).guides['left-rail'][0][0]).toBeCloseTo(.2);
 await page.evaluate(original=>window.__eeTuner.import(original),original);
 expect(await page.evaluate(()=>window.__eeTuner.snapshot())).toEqual(original);
 await expect(page.locator('#scene')).toBeVisible();
 await page.locator('#default-plate').click();
 await expect(page.locator('#status')).toContainText('Original registered rear.webp restored');
});
test('dev layout tuner: import rejects mismatched slot identities and does not alter active state',async({page})=>{
 await page.goto('http://127.0.0.1:4174/dev-cabin-tuner.html',{waitUntil:'domcontentloaded'});
 await expect(page.locator('#status')).toContainText('Ready',{timeout:60000});
 const result=await page.evaluate(()=>{
  const original=window.__eeTuner.snapshot(),tampered=structuredClone(original);
  tampered.slots[0].physical=25;let rejected=false;
  try{window.__eeTuner.import(tampered);}catch{rejected=true;}
  return {rejected,unchanged:JSON.stringify(window.__eeTuner.snapshot())===JSON.stringify(original)};
 });
 expect(result).toEqual({rejected:true,unchanged:true});
});

test('director preview renders every slot and reset preserves photo identity',async({page})=>{
 await page.goto('http://127.0.0.1:4174/dev-cabin-tuner.html');
 await expect(page.locator('#status')).toContainText('Ready',{timeout:60000});
 expect(await page.evaluate(()=>window.__eeTuner.renderedSlots().sort((a,b)=>a-b))).toEqual(Array.from({length:27},(_,i)=>i));
 await page.locator('#default-plate').click();
 await expect(page.locator('#status')).toContainText('Original registered rear.webp restored');
 await page.locator('#reset').click();
 expect(await page.evaluate(()=>window.__eeTuner.snapshot().plate.source)).toBe('default');
});
