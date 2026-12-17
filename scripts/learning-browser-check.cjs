const fs=require('node:fs');const assert=require('node:assert/strict');const crypto=require('node:crypto');
const {createClient}=require('@supabase/supabase-js');const {createServerClient}=require('@supabase/ssr');
const {chromium}=require('C:/Users/cbote/.cache/codex-runtimes/codex-primary-runtime/dependencies/node/node_modules/playwright');
process.loadEnvFile('.env.local');const base=process.env.LEARNING_QA_BASE||'http://127.0.0.1:3034',bucket='learner-progress';
assert.ok(['http://127.0.0.1:3034','https://lancelotmet.com'].includes(base),'Unexpected QA target');
const reportDir=process.env.LEARNING_QA_REPORT==='english-priority'?'deliverables/english-priority/full-journey-'+(base.startsWith('https:')?'production':'local'):process.env.LEARNING_QA_REPORT==='materials'?'deliverables/material-review/full-journey-'+(base.startsWith('https:')?'production':'local'):base.startsWith('https:')?'deliverables/english-learning/production':'deliverables/english-learning';
const db=createClient(process.env.NEXT_PUBLIC_SUPABASE_URL,process.env.SUPABASE_SERVICE_ROLE_KEY,{auth:{persistSession:false,autoRefreshToken:false}});
const users=[],results=[];let browser;
const {load}=require('./load-learning-modules.cjs');
async function saved(page){await page.getByText('Tu avance está guardado en tu cuenta',{exact:true}).waitFor({timeout:60000});}
async function completeReference(page,id='A1-06',startIndex=1){
 const unit=(await load('lib/stream/learning-registry.ts').loadUnit(id));
 for(const step of unit.steps.slice(startIndex)){
  if(step.kind!=='activity'){
   if('options'in step&&step.options.length&&step.kind!=='reflection'){await page.getByRole('button',{name:step.options[0],exact:true}).click();}if(step.kind==='pattern-check'&&unit.kind==='capsule')await page.getByLabel('Señala qué cambió y por qué (o escribe qué necesitas que expliquemos)').fill('Comparé el ejemplo con mi intento.');
   await page.getByRole('button',{name:step.kind==='next-step'?'Guardar cierre del recorrido':unit.kind==='english'&&step.kind==='reflection'?'Continuar con la comprobación de inglés':'Continuar →',exact:true}).click();await saved(page);continue;
  }
  const activity=unit.activities.find(a=>a.id===step.activityId);console.log('Browser activity '+id+' '+activity.slot);
  for(let i=0;i<activity.items.length;i++){
   const q=activity.items[i];await page.getByRole('heading',{name:q.prompt,exact:true}).waitFor();
   if(q.payload.kind==='lab'){
    await page.getByLabel('Predice qué cambiará y por qué').fill('El auxiliar cambia con la persona; compararé la forma base.');await page.getByRole('button',{name:'Registrar predicción',exact:true}).click();await saved(page);
    const c=q.payload.cases[0];for(const v of q.payload.variables)await page.getByLabel(v.label,{exact:true}).selectOption(c.values[v.id]);await page.getByRole('button',{name:'Probar el cambio',exact:true}).click();await saved(page);
   }
   if(q.payload.kind==='timeline'){
    await page.getByLabel('Predice qué cambiará y por qué').fill('El hecho y la perspectiva pueden tener marcos distintos.');await page.getByRole('button',{name:'Registrar predicción',exact:true}).click();await saved(page);const c=q.payload.cases[0];
    if(q.payload.events)await page.getByLabel('Momento del hecho',{exact:true}).selectOption(c.event);await page.locator('label').filter({hasText:'Marco temporal'}).locator('select').selectOption(c.frame);await page.locator('label').filter({hasText:'Qué quieres comunicar'}).locator('select').selectOption(c.perspective);await page.getByRole('button',{name:'Comparar perspectiva',exact:true}).click();await saved(page);
   }
   if(activity.slot==='S1'&&i===0){fs.mkdirSync(reportDir,{recursive:true});await page.screenshot({path:reportDir+'/'+id+'-interaction.png',fullPage:true});}
   if(q.payload.kind==='audio'){await page.getByRole('button',{name:'Leer transcripción / alternativa sin audio',exact:true}).click();await saved(page);}
   if(activity.slot==='S6'&&i===0){await page.getByRole('button',{name:'Pista 1 de 4',exact:true}).click();await saved(page);}
   const answer=q.evaluation.kind==='closed'?q.evaluation.accepted[0]:q.evaluation.model;
   if(q.payload.kind==='text'&&q.payload.tokens&&activity.slot==='S2'&&i===0){
    const field=page.locator('[id="'+q.id+'-response"]');await field.fill('');const token=q.payload.tokens[0];
    await page.getByRole('button',{name:'Añadir '+token,exact:true}).first().click();assert.equal(await field.inputValue(),token);
    await page.getByRole('button',{name:'Deshacer pieza',exact:true}).click();assert.equal(await field.inputValue(),'');
    await page.getByRole('button',{name:'Añadir '+token,exact:true}).first().click();await page.getByRole('button',{name:'Quitar '+token+' de la posición 1',exact:true}).click();assert.equal(await field.inputValue(),'');
   }

   if(q.payload.kind==='scenario'){
    let state=q.payload.states.find(s=>s.id===q.payload.initial);for(const id of answer.split('>')){const action=state.actions.find(a=>a.id===id);await page.getByRole('button',{name:action.label,exact:true}).click();await saved(page);state=q.payload.states.find(s=>s.id===action.next);}
   }else if(q.payload.kind==='choice'||q.payload.kind==='evidence'||q.payload.kind==='audio'&&q.payload.options){
    const opts=q.payload.kind==='evidence'?q.payload.fragments:q.payload.options;for(const id of answer.split('|'))await page.getByRole('button',{name:opts.find(o=>o.id===id).label,exact:true}).click();
   }else await page.locator('[id="'+q.id+'-response"]').fill(answer);
   if(q.rationale)await page.getByRole('button',{name:q.rationale.options.find(o=>o.id===q.rationale.accepted).label,exact:true}).click();
   await page.getByRole('button',{name:q.evaluation.kind==='open'?'Guardar para autoevaluación':'Comprobar respuesta',exact:true}).click();await saved(page);
   await page.getByRole('button',{name:i===activity.items.length-1?'Terminar actividad →':'Siguiente caso →',exact:true}).click();if(i===activity.items.length-1)await saved(page);
  }
 }
 await page.getByRole('heading',{name:'Recorrido trabajado',exact:true}).waitFor();await page.getByText('Conseguiste al menos 5 de 6, incluyendo las dos transferencias independientes. Puedes continuar.',{exact:true}).waitFor();
}
async function fixture(){const email=`learning-qa-${crypto.randomUUID()}@example.com`,password=crypto.randomBytes(24).toString('hex');const made=await db.auth.admin.createUser({email,password,email_confirm:true,user_metadata:{purpose:'temporary learning acceptance QA'}});assert.ifError(made.error);users.push(made.data.user.id);const jar=new Map();const client=createServerClient(process.env.NEXT_PUBLIC_SUPABASE_URL,process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY,{cookies:{getAll:()=>[...jar].map(([name,value])=>({name,value})),setAll:c=>c.forEach(v=>jar.set(v.name,v.value))}});const auth=await client.auth.signInWithPassword({email,password});assert.ifError(auth.error);return {id:made.data.user.id,token:auth.data.session.access_token,cookies:[...jar].map(([name,value])=>({name,value,url:base}))};}
async function api(user,body){return fetch(base+'/api/learning-events',{method:body?'POST':'GET',headers:{authorization:'Bearer '+user.token,origin:base,'content-type':'application/json'},body:body?JSON.stringify(body):undefined,signal:AbortSignal.timeout(60000)});}
(async()=>{try{
 const a=await fixture(),b=await fixture();const attemptId=crypto.randomUUID();const start={eventId:crypto.randomUUID(),attemptId,unitId:'AA01',contentVersion:1,kind:'start'};
 assert.equal((await api(a,start)).status,200);assert.equal((await api(a,start)).status,200);const state=await(await api(a)).json();assert.equal(state.projection.events.filter(e=>e.eventId===start.eventId).length,1);assert.equal((await(await api(b)).json()).projection.events.length,0);assert.equal((await api(b,{...start,kind:'answer',itemId:'AA01-S1-01',response:'correct'})).status,409);assert.equal((await api(a,{...start,eventId:crypto.randomUUID(),correct:true,userId:b.id})).status,400);results.push('idempotency, independent accounts and forged result rejected');
 browser=await chromium.launch({headless:true,channel:'msedge'});const context=await browser.newContext({viewport:{width:1280,height:900},reducedMotion:'reduce'});await context.addCookies(a.cookies);const page=await context.newPage();const errors=[];page.on('pageerror',e=>errors.push(e.message));await page.goto(base+'/portal/academico?modo=libre&unidad=A1-06',{waitUntil:'networkidle',timeout:120000});await page.getByRole('button',{name:'Comenzar recorrido',exact:true}).click();await page.getByRole('button',{name:'Continuar →',exact:true}).waitFor();await page.getByRole('button',{name:'Continuar →',exact:true}).click();await page.getByText('Tu ubicación',{exact:true}).waitFor();await page.waitForTimeout(1000);await page.getByRole('button',{name:'Mi ruta',exact:true}).click();assert.ok(page.url().includes('unidad=A1-06'));await page.reload({waitUntil:'networkidle'});assert.ok(await page.getByRole('heading',{name:'¿Ella trabaja aquí?',exact:true}).count());results.push('deep link, start, step save, mode switch and reload');
 await completeReference(page);results.push('A1-06 full browser journey: 26 responses, lab predictions, written audio alternative, open draft, 5/6 checkpoint including both transfers');
 fs.mkdirSync(reportDir,{recursive:true});await page.screenshot({path:reportDir+'/desktop.png',fullPage:true});
 await page.setViewportSize({width:360,height:800});await page.screenshot({path:reportDir+'/mobile.png',fullPage:true});assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1));results.push('360px: no horizontal overflow');
 await page.setViewportSize({width:768,height:1024});assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1));await page.screenshot({path:reportDir+'/tablet.png',fullPage:true});results.push('768px: no horizontal overflow');
 await page.getByText('Apoyos opcionales',{exact:true}).click();await page.getByRole('button',{name:'Aprender a aprender',exact:true}).click();await page.getByRole('heading',{name:'Aprender a aprender',exact:true}).waitFor();assert.equal(await page.locator('main article').count(),24);assert.deepEqual(errors,[]);results.push('24 capsule cards, no browser runtime errors');
 await page.goto(base+'/portal/academico?modo=libre&unidad=C1-03',{waitUntil:'networkidle'});await page.getByRole('button',{name:'Comenzar recorrido',exact:true}).waitFor();results.push('C1 direct access without completing earlier collections');
 let aborted=false;await page.route('**/api/learning-events',async route=>{if(route.request().method()==='POST'&&!aborted){aborted=true;await route.abort('failed');}else await route.continue();});await page.getByRole('button',{name:'Comenzar recorrido',exact:true}).click();await page.getByText('Guardado en este dispositivo · pendiente de sincronización',{exact:true}).waitFor();await page.getByRole('button',{name:'Reintentar guardado',exact:true}).click();await saved(page);await page.unroute('**/api/learning-events');assert.equal(aborted,true);await page.reload({waitUntil:'networkidle'});await page.getByRole('button',{name:'Continuar →',exact:true}).waitFor();results.push('failed network keeps local event, real retry confirms storage, reload resumes');
 await completeReference(page,'C1-03',0);results.push('C1-03 full browser journey: evidence selection, claim lab, open revisions, scenario and bounded checkpoint');
 await page.goto(base+'/portal/academico?modo=dirigido&unidad=B1-01',{waitUntil:'networkidle'});await page.getByRole('button',{name:'Comenzar recorrido',exact:true}).click();await saved(page);await completeReference(page,'B1-01',0);results.push('B1-01 full browser journey: event time and perspective, dictation fallback, writing and checkpoint');
 fs.writeFileSync(reportDir+'/browser-check.json',JSON.stringify({at:new Date().toISOString(),base,results,limitations:['Does not constitute full 60-unit editorial review','No microphone or external-video playback validation']},null,2));console.log(JSON.stringify({ok:true,results}));
}finally{await browser?.close();for(const id of users){const folder=id+'/english-learning/events';const listed=await db.storage.from(bucket).list(folder,{limit:1000});if(listed.data?.length){const removed=await db.storage.from(bucket).remove(listed.data.map(f=>folder+'/'+f.name));assert.ifError(removed.error);}assert.ifError((await db.auth.admin.deleteUser(id)).error);}console.log('Temporary QA accounts and their learning events removed.');}})().catch(e=>{console.error(e.name+': '+e.message);process.exitCode=1;});
