// Local UI fixtures only. Database invariants are exercised in academy-weekly.sql.
import fs from 'node:fs';
import assert from 'node:assert/strict';
import {createRequire} from 'node:module';
const require=createRequire(import.meta.url);
const {chromium}=require(process.env.PLAYWRIGHT_MODULE||'playwright');
const base=process.env.TEST_BASE_URL||'http://127.0.0.1:3018';
if(!['127.0.0.1','localhost'].includes(new URL(base).hostname))throw new Error('Only local previews are allowed.');
const out='deliverables/scheduler-review';fs.mkdirSync(out,{recursive:true});
const reviewDirectory='app/portal/agenda-review';
const reviewFile=reviewDirectory+'/page.tsx';
if(fs.existsSync(reviewFile))throw new Error('Refusing to overwrite an existing review route.');
fs.mkdirSync(reviewDirectory,{recursive:true});
fs.writeFileSync(reviewFile,`import {notFound} from 'next/navigation';
import {StudentPortal} from '@/components/academy/StudentPortal';
import {AcademyHeader,AcademyFooter} from '@/components/academy/AcademyShell';
export default function Review(){if(process.env.NODE_ENV!=='development')notFound();return <div className="academy"><AcademyHeader portal/><StudentPortal initialTab="Mi agenda"/><AcademyFooter/></div>;}`);
const browser=await chromium.launch({channel:'chrome',headless:true});
const checks=[],errors=[];
function fixture(){
 const data={user:{role:'student'},enrollments:[{id:'enrollment',cohort_id:'cohort',full_name:'Estudiante de prueba',status:'active',email:'fixture@example.invalid'}],cohorts:[{id:'cohort',level:'A1',name:'A1 · Enero 2027',starts_on:'2027-01-05',ends_on:'2027-07-04'}],serverNow:'2027-01-10T06:00:00-05:00',lessons:[],sessions:[],reservations:[],attendance:[],unlocks:[],resources:[],periods:[],coverage:[],subscriptions:[],promotions:[],exams:[],attempts:[],progress:[],orders:[]};
 for(let n=1;n<=3;n++){
  const id='lesson'+n;data.lessons.push({id,cohort_id:'cohort',week_of:'2027-01-11',number:n,title:'Clase '+n});
  for(let option=0;option<4;option++){
   if(n===3&&option===3)continue;
   const date=11+(n-1)*2+(option>1?1:0),hour=n===3&&option===2?14:option%2?18:7;
   data.sessions.push({id:`session${n}-${option}`,cohort_id:'cohort',lesson_id:id,starts_at:`2027-01-${date}T${String(hour).padStart(2,'0')}:00:00-05:00`,ends_at:`2027-01-${date}T${String(hour+1).padStart(2,'0')}:00:00-05:00`,capacity:20,occupied:option===3||n===3&&option===2?20:option===0?19:8,status:'available'});
  }
 }
 return data;
}
try{
 for(const width of [360,768,1440]){
  let data=fixture(),requests=[],failNext=false;
  const page=await browser.newPage({viewport:{width,height:1000},reducedMotion:'reduce'});
  page.on('pageerror',e=>errors.push(e.message));
  await page.route('**/api/academy/dashboard*',route=>route.fulfill({json:data}));
  await page.route('**/api/academy/action',async route=>{
   const body=route.request().postDataJSON();requests.push(body);
   if(failNext){failNext=false;data.sessions.find(s=>s.id===body.sessionIds[0]).occupied=20;return route.fulfill({status:409,json:{error:'Esta sesión está completa. Tu reserva anterior se conserva.'}});}
   for(const id of body.sessionIds){
    const s=data.sessions.find(s=>s.id===id),old=data.reservations.find(r=>r.lesson_id===s.lesson_id);
    if(old)data.sessions.find(s=>s.id===old.session_id).occupied--;
    data.reservations=data.reservations.filter(r=>r.lesson_id!==s.lesson_id);
    data.reservations.push({id:'reservation'+s.lesson_id,enrollment_id:'enrollment',lesson_id:s.lesson_id,session_id:id});s.occupied++;
   }
   await route.fulfill({json:{message:'Tu agenda quedó guardada.',count:body.sessionIds.length}});
  });
  await page.goto(base+'/portal/agenda-review');
  await page.getByRole('heading',{name:'Hazle espacio a tu inglés.'}).waitFor();
  assert.equal(await page.getByLabel('Semana de clases').inputValue(),'2027-01-11');
  assert.equal(await page.locator('input[type=radio]:disabled').count(),3);
  // Real browser keyboard radio selection, followed by complete week confirmation.
  for(let n=1;n<=3;n++){const radio=page.locator(`input[value="session${n}-0"]`);await radio.focus();await page.keyboard.press('Space');assert.ok(await radio.isChecked());}
  assert.equal(requests.length,0,'selection does not book');
  assert.ok(await page.getByRole('button',{name:'Confirmar mi semana',exact:true}).isEnabled());
  await page.getByRole('heading',{name:'Hazle espacio a tu inglés.'}).scrollIntoViewIfNeeded();
  await page.screenshot({path:`${out}/agenda-${width}.png`,fullPage:true});
  await page.getByRole('button',{name:'Confirmar mi semana',exact:true}).click();
  await page.getByText('Agenda guardada. Tus horarios aparecen como reservas confirmadas.').waitFor();
  assert.equal(requests.length,1);assert.deepEqual(requests[0],{action:'reserveWeek',enrollmentId:'enrollment',weekOf:'2027-01-11',sessionIds:['session1-0','session2-0','session3-0']});
  assert.equal(await page.getByText('Tu reserva confirmada',{exact:true}).count(),3);
  assert.equal(await page.locator('input[type=radio]:checked').count(),3);
  checks.push(`${width}px: complete week, keyboard selection, one request, confirmed reservations`);
  // Concurrent last-seat conflict refreshes occupancy, preserves confirmed plan.
  await page.locator('input[value="session1-1"]').check();failNext=true;
  await page.getByRole('button',{name:'Confirmar mi semana',exact:true}).click();
  await page.getByText('No pudimos confirmar la selección.',{exact:false}).waitFor();
  assert.equal(await page.getByText('Tu reserva confirmada',{exact:true}).count(),3);
  assert.ok(await page.locator('input[value="session1-1"]').isDisabled());
  assert.ok(await page.getByRole('button',{name:'Confirmar mi semana',exact:true}).isDisabled());
  await page.getByRole('button',{name:'Descartar selección',exact:true}).click();
  assert.ok(await page.locator('input[value="session1-0"]').isChecked());
  checks.push(`${width}px: stale capacity failure preserves original plan and refreshes seats`);
  // Under 24 hours at origin and at destination independently block alternatives.
  data.serverNow='2027-01-10T18:00:00-05:00';
  await page.getByRole('button',{name:'Actualizar cupos'}).click();
  await page.waitForFunction(()=>document.querySelector('input[value="session1-2"]').disabled);
  assert.ok(await page.locator('input[value="session2-1"]').isEnabled());
  data.reservations[0].session_id='session1-2';
  await page.getByRole('button',{name:'Actualizar cupos'}).click();
  await page.waitForFunction(()=>document.querySelector('input[value="session1-2"]').checked);
  assert.ok(await page.locator('input[value="session1-0"]').isDisabled());
  checks.push(`${width}px: 24-hour restriction at origin and destination`);
  assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth>innerWidth),false);
  await page.screenshot({path:`${out}/agenda-confirmada-${width}.png`,fullPage:true});
  // Empty and inactive states remain usable, never offer a reservation.
  data.enrollments[0].status='completed';await page.getByRole('button',{name:'Actualizar cupos'}).click();
  await page.getByText('Tu matrícula debe estar activa para reservar o cambiar horarios.').waitFor();
  assert.equal(await page.locator('input[type=radio]:not(:disabled)').count(),0);
  data.lessons=[];data.sessions=[];await page.getByRole('button',{name:'Actualizar cupos'}).click();
  await page.getByRole('heading',{name:'Tu calendario está por llegar.'}).waitFor();
  await page.close();
 }
 assert.deepEqual(errors,[]);
 fs.writeFileSync(`${out}/checks.json`,JSON.stringify({checkedAt:new Date().toISOString(),scope:'Local UI with synthetic HTTP fixtures; SQL tested separately',checks,errors},null,2));
 console.log(JSON.stringify({checks,errors},null,2));
}finally{await browser.close();fs.unlinkSync(reviewFile);fs.rmdirSync(reviewDirectory);}
