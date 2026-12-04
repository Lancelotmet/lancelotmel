import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import {createRequire} from 'node:module';
const require=createRequire(import.meta.url);
const {chromium}=require(process.env.PLAYWRIGHT_MODULE||'playwright');
const base=process.env.TEST_BASE_URL||'http://127.0.0.1:3017';
if(!['localhost','127.0.0.1'].includes(new URL(base).hostname))throw new Error('This review runs only against a local preview.');
const data=JSON.parse(fs.readFileSync('content/academy/curriculo-2027.json','utf8'));
const out='deliverables/curriculum-review';fs.mkdirSync(out,{recursive:true});
const browser=await chromium.launch({channel:'chrome',headless:true});
const checks=[];const errors=[];
const normalize=s=>s.replace(/\s+/g,' ').trim();
try{
 for(const width of [360,390,768,1440]){
  const page=await browser.newPage({viewport:{width,height:width>700?1000:900},deviceScaleFactor:1,reducedMotion:'reduce'});
  page.on('pageerror',error=>errors.push(error.message));
  await page.goto(base+'/prom2027?utm_source=curriculum-review&utm_campaign=prom2027&shift=evening');
  await page.locator('#programa').waitFor();
  await page.getByRole('button',{name:'A1 Inicial'}).waitFor();
  assert.ok(await page.getByRole('link',{name:'Tu recorrido',exact:true}).isVisible());
  // Screenshot the original brand/navigation in context too.
  if([360,1440].includes(width))await page.screenshot({path:path.join(out,`landing-${width}.png`)});
  for(const course of data.courses){
   const levelButton=page.getByRole('button',{name:course.level==='A1'?'A1 Inicial':'B1 Intermedio',exact:true});
   await levelButton.scrollIntoViewIfNeeded();
   const beforeSwitch=await page.evaluate(()=>scrollY);
   await levelButton.click();
   await page.locator(`[data-level="${course.level}"]`).waitFor();
   assert.ok(Math.abs((await page.evaluate(()=>scrollY))-beforeSwitch)<4,'level selector keeps the reading position');
   assert.equal(await page.locator('#programa [data-unit]').count(),24);
   assert.deepEqual(await page.locator('#programa [data-unit]').evaluateAll(nodes=>nodes.map(n=>n.dataset.unit)),course.modules.flatMap(m=>m.units.map(u=>u.code)));
   assert.equal(normalize(await page.locator('#mision-final-title').innerText()),course.final_title);
   const programText=normalize(await page.locator('#programa').innerText());
   for(const text of [course.exit,course.entry,course.practice,course.final_story,course.final_outputs,...course.final_steps.flat()])assert.ok(programText.includes(normalize(text)),`${course.level}: complete level and final mission content`);
   for(const module of course.modules){
    const id=`${course.level}-M${String(module.number).padStart(2,'0')}`;
    const button=page.locator(`#${id}-button`);
    if(await button.getAttribute('aria-expanded')!=='true')await button.click();
    const region=page.locator(`#${id}`);assert.ok(await region.isVisible());
    const text=normalize(await region.innerText());
    for(const key of ['title','mindset','transfer','checkpoint','badge'])assert.ok(text.includes(normalize(module[key])),`${width}/${id}/${key}`);
    for(const unit of module.units){
     const card=page.locator(`[data-unit="${unit.code}"]`);
     if(width<=700)await card.locator('summary').click();
     const visible=normalize(await card.innerText());
     for(const key of ['title','can','game','evidence'])assert.ok(visible.includes(normalize(unit[key])),`${width}/${unit.code}/${key}`);
     if(width<=700)await card.locator('summary').click();
    }
   }
   for(const link of await page.locator('a[href^="/matricula"]').all()){
    const url=new URL(await link.getAttribute('href'),base);
    assert.equal(url.searchParams.get('level'),course.level);assert.equal(url.searchParams.get('utm_source'),'curriculum-review');assert.equal(url.searchParams.get('shift'),'evening');assert.equal(url.searchParams.get('utm_campaign'),'prom2027');
   }
   const download=await page.request.get(`${base}/programas/LANCELOT_Programa_Curricular_${course.level}_2027.docx`);assert.equal(download.status(),200);assert.deepEqual(await download.body(),fs.readFileSync(`public/programas/LANCELOT_Programa_Curricular_${course.level}_2027.docx`));
   const supports=page.locator('#programa details').filter({has:page.locator('summary', {hasText:'Tu punto de partida'})});
   await supports.locator('summary').click();
   for(const text of [course.support,course.baseline,course.progression,...course.dimensions.flat()])assert.ok(normalize(await supports.innerText()).includes(normalize(text)));
   await supports.locator('summary').click();
   const overflow=await page.evaluate(()=>document.documentElement.scrollWidth>innerWidth);
   assert.equal(overflow,false,`horizontal overflow ${width}/${course.level}`);
   checks.push(`${width}px ${course.level}: six modules, 24 units with all fields, mindsets, supports, final mission, downloads and all CTAs`);
  }
  // Exercise actual keyboard activation and visible focus.
  await page.getByRole('button',{name:'A1 Inicial',exact:true}).focus();await page.keyboard.press('Enter');
  assert.equal(await page.getByRole('button',{name:'A1 Inicial',exact:true}).getAttribute('aria-pressed'),'true');
  assert.equal(await page.getByRole('button',{name:'A1 Inicial',exact:true}).evaluate(el=>getComputedStyle(el).outlineStyle),'solid');
  await page.keyboard.press('Tab');await page.keyboard.press('Space');
  assert.equal(await page.getByRole('button',{name:'B1 Intermedio',exact:true}).getAttribute('aria-pressed'),'true');
  await page.locator('#B1-M01-button').focus();await page.keyboard.press('Enter');
  if(width>700)assert.equal(await page.locator('#B1-M01-button').getAttribute('aria-expanded'),'true');
  checks.push(`${width}px: keyboard activation and visible focus`);
  // Reset just the explorer for concise review captures.
  await page.goto(base+'/prom2027?level=A1&utm_source=curriculum-review&utm_campaign=prom2027&shift=evening');
  await page.locator('[data-level="A1"]').waitFor();
  await page.locator('#programa').evaluate(el=>el.scrollIntoView({block:'start'}));
  await page.screenshot({path:path.join(out,`programa-A1-${width}.png`)});
  await page.locator('#A1-M01-button').evaluate(el=>el.scrollIntoView({block:'start'}));
  await page.screenshot({path:path.join(out,`mapa-A1-${width}.png`)});
  await page.locator('#A1-M01').evaluate(el=>el.scrollIntoView({block:'start'}));
  await page.screenshot({path:path.join(out,`unidades-A1-${width}.png`)});
  if(width<=700){
   await page.locator('#A1-U01 summary').click();
   await page.locator('#A1-U01').evaluate(el=>el.scrollIntoView({block:'start'}));
   await page.screenshot({path:path.join(out,`unidad-abierta-A1-${width}.png`)});
  }
  await page.getByRole('button',{name:'B1 Intermedio',exact:true}).click();
  await page.locator('#mision-final-title').evaluate(el=>el.closest('section').scrollIntoView({block:'start'}));
  await page.screenshot({path:path.join(out,`mision-B1-${width}.png`)});
  // Follow the real CTA; never submit the registration or open checkout.
  await page.getByRole('link',{name:'Quiero empezar B1'}).click();await page.waitForURL('**/matricula?**');
  assert.equal(await page.locator('label').filter({hasText:/^Nivel/}).locator('select').inputValue(),'B1');
  assert.equal(new URL(page.url()).searchParams.get('utm_source'),'curriculum-review');
  checks.push(`${width}px: real enrollment form receives B1 and attribution`);
  await page.close();
 }
 assert.deepEqual(errors,[],'browser errors');
 fs.writeFileSync(path.join(out,'checks.json'),JSON.stringify({base,checkedAt:new Date().toISOString(),checks,errors},null,2));
 console.log(JSON.stringify({checks,errors},null,2));
}finally{await browser.close();}
