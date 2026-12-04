// Isolated, clearly named synthetic records. No payment-provider or email calls.
import fs from 'node:fs';
import {randomUUID} from 'node:crypto';
import assert from 'node:assert/strict';
import {createClient} from '@supabase/supabase-js';
import {createServerClient} from '@supabase/ssr';
import {createRequire} from 'node:module';
const require=createRequire(import.meta.url),{chromium}=require(process.env.PLAYWRIGHT_MODULE||'playwright');
const env={...process.env};for(const line of fs.readFileSync('.env.local','utf8').split(/\r?\n/)){const m=line.match(/^([A-Z_0-9]+)=(.*)$/);if(m)env[m[1]]=m[2].replace(/^['"]|['"]$/g,'');}
const base=process.env.TEST_BASE_URL||'http://127.0.0.1:3018',origin=new URL(base).origin;
const db=createClient(env.NEXT_PUBLIC_SUPABASE_URL,env.SUPABASE_SERVICE_ROLE_KEY),key=env.NEXT_PUBLIC_SUPABASE_ANON_KEY||env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;
const check=r=>{if(r.error)throw Error(r.error.message);return r.data;};
const ids={cohort:randomUUID(),period:randomUUID(),enrollment:randomUUID(),order:randomUUID(),lesson:randomUUID(),material:randomUUID(),payment:'QA-support-'+randomUUID(),resource:'qa-support-'+randomUUID(),users:[],sessions:[],lessons:[]};
const results=[],files=[];let browser;const out=process.env.REVIEW_OUT||'deliverables/support-review';fs.mkdirSync(out,{recursive:true});
const docs=JSON.parse(fs.readFileSync('content/support/catalog.json','utf8'));
async function account(role){const email=`qa-support-${randomUUID()}@example.invalid`,password=randomUUID()+'aA!9';const user=check(await db.auth.admin.createUser({email,password,email_confirm:true,user_metadata:{full_name:'QA Biblioteca - eliminar'}})).user;ids.users.push(user.id);check(await db.from('profiles').upsert({id:user.id,email,role,full_name:'QA Biblioteca - eliminar'}));let cookies=[];const auth=createServerClient(env.NEXT_PUBLIC_SUPABASE_URL,key,{cookies:{getAll:()=>cookies,setAll:cs=>{cookies=cs;}}});const {session}=check(await auth.auth.signInWithPassword({email,password}));return {id:user.id,email,token:session.access_token,cookies};}
async function request(user,path='',body,status=200){const response=await fetch(base+'/api/academy/support'+path,{method:body?'POST':'GET',headers:{...(user?{Authorization:'Bearer '+user.token}:{}),...(body?{'Content-Type':'application/json',Origin:origin}:{})},...(body?{body:JSON.stringify(body)}:{})});const data=await response.json();assert.equal(response.status,status,JSON.stringify(data));return data;}
try{
 const student=await account('student'),admin=await account('admin');
 await request(null,'',undefined,401);await request(student,'',undefined,403);await request(student,'/admin',undefined,403);results.push('anonymous and uncredited account denied; student denied admin');
 check(await db.from('lm_cohorts').insert({id:ids.cohort,name:'QA SUPPORT ONLY - DELETE',level:'A1',starts_on:'2098-11-03',ends_on:'2099-04-30',status:'closed'}));
 check(await db.from('lm_periods').insert({id:ids.period,cohort_id:ids.cohort,ordinal:1,starts_on:'2098-11-03',ends_on:'2098-11-30',due_on:'2098-11-03'}));
 check(await db.from('lm_enrollments').insert({id:ids.enrollment,user_id:student.id,cohort_id:ids.cohort,full_name:'QA SUPPORT ONLY - DELETE',email:student.email,phone:'+573001234567',shift:'morning',terms_version:'QA-NO-TRANSACTION',request_key:randomUUID(),access_hash:randomUUID(),status:'active',email_status:'sent',comment:'Synthetic fixture. No provider payment. No email.'}));
 await request(student,'',undefined,403);results.push('active enrollment without credited evidence denied');
 check(await db.from('lm_orders').insert({id:ids.order,enrollment_id:ids.enrollment,period_id:ids.period,amount:155000,enrollment_fee:35000,status:'approved',preference_id:'QA-NO-PROVIDER'}));
 check(await db.from('lm_payments').insert({provider_id:ids.payment,order_id:ids.order,status:'approved',amount:155000,provider_updated_at:new Date().toISOString(),incident:'qa_synthetic_no_provider_transaction'}));
 check(await db.from('lm_coverage').insert({enrollment_id:ids.enrollment,period_id:ids.period,payment_id:ids.payment}));
 const catalog=await request(student);assert.equal(catalog.catalog.length,93);results.push('credited evidence enables all 93 published resources');
 check(await db.from('lm_lessons').insert({id:ids.lesson,cohort_id:ids.cohort,week_of:'2098-11-03',number:1,title:'QA curricular access'}));
 check(await db.from('lm_resources').insert({id:ids.material,lesson_id:ids.lesson,title:'QA private curriculum',kind:'pdf',storage_path:'qa-do-not-open.pdf',mime:'application/pdf',size_bytes:1,published:true}));
 assert.equal(check(await db.rpc('lm_has_resource',{p_user:student.id,p_resource:ids.material})),false);results.push('curricular material still denied without attendance');
 for(const id of ['guide-03','conversation-meet-neighbours','game-runner']){
  const r=await request(student,'?id='+id);let start=await request(student,'',{action:'start',resourceId:id,version:r.resource.contentVersion,restart:true});const common={resourceId:id,version:r.resource.contentVersion,runId:start.run.id};
  await request(student,'',{action:'finish',...common},409);
  for(const [i,q] of r.questions.entries()){
   if(i===0){await request(student,'',{action:'answer',...common,questionId:q.id,requestId:randomUUID(),answer:'unrelated-answer'});await request(student,'',{action:'hint',...common,questionId:q.id});}
   const requestId=randomUUID(),answer=await request(student,'',{action:'answer',...common,questionId:q.id,requestId,answer:q.answers[0]});assert.equal(answer.correct,true);if(i===0)assert.equal(answer.assistance,'hinted');
   const retry=await request(student,'',{action:'answer',...common,questionId:q.id,requestId,answer:'wrong'});assert.equal(retry.correct,true);
  }
  await request(student,'',{action:'position',...common,position:{index:1,...(r.resource.body.kind==='conversation'?{lineId:r.resource.body.lines[2].id}:{})}});
  start=await request(student,'',{action:'start',resourceId:id,version:r.resource.contentVersion});assert.equal(start.position.index,1);assert.equal(start.run.id,common.runId);
  await request(student,'',{action:'finish',...common});results.push('real server attempts, hints, retry, resume, completion '+id);
 }
 await request(student,'',{action:'favorite',resourceId:'reference-verbs',entryId:'verb-go',favorite:true});await request(student,'',{action:'preferences',preferences:{rate:.75,spanish:false,reducedMotion:true,sound:false}});
 const saved=await request(student);assert.ok(saved.state.favorites.some(f=>f.entry_id==='verb-go'));assert.equal(saved.state.preferences.rate,.75);assert.ok(saved.state.progress.filter(p=>p.completed_at).length===3);results.push('favorites and preferences persist on server');
 const counted=check(await db.from('lm_support_attempts').select('correct,assistance').eq('user_id',student.id));for(const group of ['independent','hinted','revealed'])assert.equal(saved.state.attemptSummary[group],counted.filter(a=>a.correct&&a.assistance===group).length);assert.equal('attempts' in saved.state,false);assert.ok(saved.state.progress.every(p=>!('position' in p)&&!('user_id' in p)));results.push('catalog sends exact practice counters without answer history or resume payloads');
 const local=new Date(Date.now()-5*3600000),day=local.getUTCDay()||7,monday=new Date(Date.UTC(local.getUTCFullYear(),local.getUTCMonth(),local.getUTCDate()+8-day)),week=monday.toISOString().slice(0,10);
 for(let i=0;i<3;i++){const lesson=randomUUID(),session=randomUUID();ids.lessons.push(lesson);ids.sessions.push(session);const date=new Date(monday.getTime()+i*2*86400000).toISOString().slice(0,10);check(await db.from('lm_lessons').insert({id:lesson,cohort_id:ids.cohort,week_of:week,number:i+1,title:'QA · Clase '+(i+1)}));check(await db.from('lm_sessions').insert({id:session,lesson_id:lesson,cohort_id:ids.cohort,starts_at:date+'T07:00:00-05:00',ends_at:date+'T08:00:00-05:00',capacity:20}));}
 async function agenda(sessionIds,status=200){const response=await fetch(base+'/api/academy/action',{method:'POST',headers:{Authorization:'Bearer '+student.token,Origin:origin,'Content-Type':'application/json'},body:JSON.stringify({action:'reserveWeek',enrollmentId:ids.enrollment,weekOf:week,sessionIds})});const data=await response.json();assert.equal(response.status,status,JSON.stringify(data));return data;}
 await agenda(ids.sessions);await agenda(ids.sessions);assert.equal(check(await db.from('lm_reservations').select('id').eq('enrollment_id',ids.enrollment)).length,3);await agenda([ids.sessions[0],ids.sessions[0]],400);
 const alternative=randomUUID();ids.sessions.push(alternative);check(await db.from('lm_sessions').insert({id:alternative,lesson_id:ids.lessons[0],cohort_id:ids.cohort,starts_at:week+'T09:00:00-05:00',ends_at:week+'T10:00:00-05:00',capacity:20}));check(await db.from('lm_sessions').update({starts_at:new Date(Date.now()+23*3600000).toISOString()}).eq('id',ids.sessions[0]));await agenda([alternative,ids.sessions[1],ids.sessions[2]],409);assert.ok(check(await db.from('lm_reservations').select('session_id').eq('enrollment_id',ids.enrollment)).some(r=>r.session_id===ids.sessions[0]));results.push('real weekly API: three bookings, idempotent retry, duplicate rejection, under-24h change preserves reservations');
 for(const id of ['pdf-be','fm-nico','study']){const denied=await fetch(base+'/api/academy/support/media/'+id);assert.equal(denied.status,401);const response=await fetch(base+'/api/academy/support/media/'+id,{headers:{Authorization:'Bearer '+student.token}});assert.equal(response.status,200);assert.ok((await response.arrayBuffer()).byteLength>1000);assert.match(response.headers.get('cache-control'),/private/);}results.push('authenticated private PDF, game sprite and scene bytes; anonymous denied');
 // Repeat bytes are revalidated without downloading the PDF again; revocation stays live.
 const mediaUrl=base+'/api/academy/support/media/pdf-be',auth={Authorization:'Bearer '+student.token};
 const firstMedia=await fetch(mediaUrl,{headers:auth}),etag=firstMedia.headers.get('etag');assert.ok(etag);await firstMedia.arrayBuffer();
 const unchanged=await fetch(mediaUrl,{headers:{...auth,'If-None-Match':etag}});assert.equal(unchanged.status,304);assert.equal((await unchanged.arrayBuffer()).byteLength,0);
 check(await db.from('lm_enrollments').update({status:'cancelled'}).eq('id',ids.enrollment));
 assert.equal((await fetch(mediaUrl,{headers:{...auth,'If-None-Match':etag}})).status,403);
 check(await db.from('lm_enrollments').update({status:'active'}).eq('id',ids.enrollment));
 results.push('private media 304 without bytes; cached ETag cannot bypass revoked enrollment');
 for(const [scope,present,absent] of [['agenda','sessions','orders'],['payments','orders','sessions'],['exams','attempts','sessions']]){const response=await fetch(base+'/api/academy/dashboard?scope='+scope,{headers:auth});assert.equal(response.status,200);const d=await response.json();assert.ok(Array.isArray(d[present]));assert.equal(d[absent],undefined);assert.ok(d.enrollments.some(e=>e.id===ids.enrollment));}
 results.push('dashboard scope queries return only agenda, payments or exam data with owned enrollments');
 const adminData=await request(admin,'/admin');assert.equal(adminData.resources.length,93);
 const guide=structuredClone(docs.find(r=>r.id==='guide-03'));guide.id=ids.resource;guide.slug=ids.resource;guide.title='QA: comprobación aislada del editor';guide.status='draft';
 await request(admin,'/admin',{action:'save',documents:guide});await request(student,'?id='+guide.id,undefined,404);
 guide.status='review';await request(admin,'/admin',{action:'save',documents:guide});guide.status='published';await request(admin,'/admin',{action:'save',documents:guide});const published=await request(student,'?id='+guide.id);assert.equal(published.resource.contentVersion,3);
 const again=await request(admin,'/admin',{action:'save',documents:guide});assert.equal(again.result[0].unchanged,true);results.push('admin draft, review, publish, stable version and idempotent import');
 const invalid={...guide,title:''};await request(admin,'/admin',{action:'validate',documents:invalid},400);
 browser=await chromium.launch({channel:'chrome',headless:true});const context=await browser.newContext();await context.addCookies(student.cookies.map(c=>({name:c.name,value:c.value,url:origin,httpOnly:false,secure:origin.startsWith('https'),sameSite:'Lax'})));const page=await context.newPage();const errors=[];page.on('pageerror',e=>errors.push(e.message));
 for(const width of [360,768,1440]){await page.setViewportSize({width,height:1000});await page.goto(base+'/portal/apoyo');await page.getByRole('heading',{name:'¿Qué quieres poder hacer hoy?'}).waitFor();assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));await page.waitForFunction(()=>Array.from(document.querySelectorAll('main img')).every(i=>i.complete&&i.naturalWidth>0));await page.screenshot({path:`${out}/auth-library-${width}.png`,fullPage:false});}
 await page.goto(base+'/portal/apoyo/guide-03');await page.getByRole('heading',{name:'Am, is, are: quién soy y cómo estoy.'}).waitFor();await page.waitForFunction(()=>Array.from(document.querySelectorAll('main img')).every(i=>i.complete&&i.naturalWidth>0));await page.screenshot({path:out+'/auth-guide-1440.png',fullPage:true});assert.deepEqual(errors,[]);results.push('real cookie session, server page guard and responsive catalog');
 const adminContext=await browser.newContext();await adminContext.addCookies(admin.cookies.map(c=>({name:c.name,value:c.value,url:origin,httpOnly:false,secure:origin.startsWith('https'),sameSite:'Lax'})));const adminPage=await adminContext.newPage();await adminPage.goto(base+'/admin/academia/apoyo');await adminPage.getByRole('button',{name:/Am, is, are:/}).waitFor();await adminPage.getByRole('button',{name:/Am, is, are:/}).first().click();await adminPage.getByRole('button',{name:'Validar',exact:true}).click();await adminPage.getByText('1 recursos válidos.',{exact:false}).waitFor();await adminPage.screenshot({path:out+'/admin-1440.png',fullPage:true});results.push('real admin editor validation');
 console.log(JSON.stringify({checks:results,scope:'Synthetic approved evidence, no Mercado Pago transaction or email; fixtures removed in finally.'},null,2));
 fs.writeFileSync(out+'/api-results.json',JSON.stringify({checks:results,base,scope:'Synthetic approved evidence. No provider transaction or email. Cleanup below.'},null,2));
}finally{
 if(browser)await browser.close();
 const clean=[];for(const [table,col,id] of [['lm_support_resources','id',ids.resource],['lm_resources','id',ids.material],['lm_reservations','enrollment_id',ids.enrollment],...ids.sessions.map(id=>['lm_sessions','id',id]),...ids.lessons.map(id=>['lm_lessons','id',id]),['lm_lessons','id',ids.lesson],['lm_coverage','enrollment_id',ids.enrollment],['lm_payments','provider_id',ids.payment],['lm_orders','id',ids.order],['lm_enrollments','id',ids.enrollment],['lm_periods','id',ids.period],['lm_cohorts','id',ids.cohort],...ids.users.map(id=>['lm_audit','actor',id])]){const r=await db.from(table).delete().eq(col,id);if(r.error)clean.push(table+': '+r.error.message);}
 for(const id of ids.users){const r=await db.auth.admin.deleteUser(id);if(r.error)clean.push('user: '+r.error.message);}fs.writeFileSync(out+'/api-cleanup.json',JSON.stringify({fixtureIds:ids,errors:clean},null,2));if(clean.length)throw Error('Cleanup errors: '+clean.join('; '));console.log('Synthetic fixture cleanup complete.');
}
