import fs from 'node:fs';
import assert from 'node:assert/strict';
import {randomUUID} from 'node:crypto';
import {createRequire} from 'node:module';
import {loadSupport} from './support-modules.mjs';
const require=createRequire(import.meta.url),{chromium}=require(process.env.PLAYWRIGHT_MODULE||'playwright');
const base=process.env.TEST_BASE_URL||'http://127.0.0.1:3021';if(!['localhost','127.0.0.1'].includes(new URL(base).hostname))throw Error('Local UI fixtures only');
const dir='app/portal/traffic-review',files=[dir+'/page.tsx',dir+'/Client.tsx'];if(files.some(f=>fs.existsSync(f)))throw Error('Review route exists');fs.mkdirSync(dir,{recursive:true});
fs.writeFileSync(files[0],`import {notFound} from 'next/navigation';import Client from './Client';export default function Page(){if(process.env.NODE_ENV!=='development')notFound();return <Client/>;}`);
fs.writeFileSync(files[1],`'use client';import {useState} from 'react';import {SupportSession} from '@/components/support/SupportSession';import {SupportLibrary} from '@/components/support/SupportLibrary';import {StudentPortal} from '@/components/academy/StudentPortal';export default function Client(){const [id,setId]=useState<string>(),[portal,setPortal]=useState(false);return <div className="academy"><nav><button onClick={()=>{setPortal(false);setId(undefined);}}>QA Catálogo</button><button onClick={()=>{setPortal(false);setId('reference-verbs');}}>QA Verbos</button><button onClick={()=>{setPortal(false);setId('conversation-meet-neighbours');}}>QA Conversación</button><button onClick={()=>setPortal(true)}>QA Portal</button></nav>{portal?<StudentPortal/>:<SupportSession><SupportLibrary resourceId={id}/></SupportSession>}</div>;}`);
const docs=JSON.parse(fs.readFileSync('content/support/catalog.json','utf8')),media=JSON.parse(fs.readFileSync('content/support/media-manifest.json','utf8')),{taxonomy}=loadSupport('schema');
const state={progress:[],favorites:[],attempts:[],preferences:{},recommendedLevels:['A1']},runs=new Map(),requests=[],checks=[],errors=[];
const dashboard={user:{role:'student'},enrollments:[{id:'e',cohort_id:'c',full_name:'Prueba de tráfico',status:'active',email:'test@example.invalid',phone:'+573001234567'}],cohorts:[{id:'c',level:'A1',name:'A1',starts_on:'2027-01-05'}],lessons:[],sessions:[],reservations:[],attendance:[],unlocks:[],resources:[],periods:[],orders:[],coverage:[],subscriptions:[],exams:[],attempts:[],promotions:[],progress:[],serverNow:new Date().toISOString()};
const browser=await chromium.launch({channel:'chrome',headless:true});
try{
 const context=await browser.newContext();await context.route('**/api/academy/**',async route=>{
  const req=route.request(),url=new URL(req.url()),body=req.method()==='POST'?req.postDataJSON():null;requests.push({method:req.method(),path:url.pathname+url.search,action:body?.action});
  const send=async d=>{if(req.method()==='GET'&&url.pathname==='/api/academy/support'&&!url.search)await new Promise(resolve=>setTimeout(resolve,200));return route.fulfill({json:d});};
  if(url.pathname.includes('/media/')){const m=media.find(m=>m.id===url.pathname.split('/').pop());return route.fulfill({body:fs.readFileSync('content/support/media/'+m.path),contentType:m.mime});}
  if(url.pathname.endsWith('/dashboard'))return send(dashboard);
  if(url.pathname.endsWith('/action')){if(body.action==='profile')dashboard.enrollments[0].phone=body.phone;return send({saved:true});}
  if(req.method()==='GET'){const id=url.searchParams.get('id');if(id){const r=docs.find(r=>r.id===id);return send({resource:r,questions:r.body.questions||[]});}return send({catalog:docs.map(({body,...r})=>({...r,kind:body.kind,searchText:JSON.stringify(body)})),state,taxonomy});}
  if(body.action==='favorite'){state.favorites=state.favorites.filter(f=>!(f.resource_id===body.resourceId&&f.entry_id===(body.entryId||'')));if(body.favorite)state.favorites.push({resource_id:body.resourceId,entry_id:body.entryId||''});return send({saved:true});}
  if(body.action==='start'){let run=runs.get(body.resourceId);if(!run){run={id:randomUUID(),help:{}};runs.set(body.resourceId,run);}return send({run,position:{index:0},attempts:[]});}
  if(body.action==='preferences')state.preferences=body.preferences;
  return send({saved:true});
 });
 const page=await context.newPage();page.on('pageerror',e=>errors.push(e.message));await page.goto(base+'/portal/traffic-review');await page.getByRole('heading',{name:'¿Qué quieres poder hacer hoy?'}).waitFor();
 const catalogReads=()=>requests.filter(r=>r.method==='GET'&&r.path==='/api/academy/support').length;
 assert.equal(catalogReads(),1);
 await page.getByRole('button',{name:'Actualizar biblioteca',exact:true}).evaluate(button=>{for(let i=0;i<8;i++)button.click();});
 await page.waitForResponse(r=>r.request().method()==='GET'&&new URL(r.url()).pathname==='/api/academy/support'&&!new URL(r.url()).search);
 await page.waitForFunction(()=>!Array.from(document.querySelectorAll('button')).find(b=>b.textContent==='Actualizar biblioteca')?.disabled);
 assert.equal(catalogReads(),2);checks.push('eight refresh clicks: only one extra catalog request');const initial=requests.length;
 await page.getByRole('searchbox').fill('help');await page.getByRole('combobox',{name:/^Nivel/}).selectOption('A1');await page.getByRole('button',{name:'Limpiar filtros'}).click();assert.equal(requests.length,initial);checks.push('search and combined filters: zero additional requests');
 const favorite=page.getByRole('button',{name:/Guardar favorito:/}).first();await favorite.click();await page.getByRole('button',{name:/Quitar favorito:/}).first().waitFor();assert.equal(catalogReads(),2);checks.push('favorite: one write, zero catalog reloads');
 await page.getByRole('button',{name:'QA Verbos'}).click();await page.getByRole('searchbox',{name:'Buscar una entrada'}).fill('went');await page.getByRole('button',{name:'Tarjetas de repaso'}).click();await page.getByRole('button',{name:'Consultar explicación'}).click();await page.getByRole('button',{name:'☆ Guardar entrada'}).click();await page.getByRole('button',{name:'★ Guardado'}).waitFor();assert.equal(catalogReads(),2);
 await page.getByRole('button',{name:'QA Catálogo'}).click();await page.getByRole('heading',{name:'¿Qué quieres poder hacer hoy?'}).waitFor();await page.getByRole('button',{name:'QA Verbos'}).click();await page.getByRole('searchbox',{name:'Buscar una entrada'}).waitFor();assert.equal(requests.filter(r=>r.path==='/api/academy/support?id=reference-verbs'&&r.method==='GET').length,1);assert.equal(catalogReads(),2);checks.push('back and reopen: cached catalog and resource, fresh practice start only');
 await page.getByRole('button',{name:'QA Conversación'}).click();await page.getByRole('button',{name:'Ir a intervención 1',exact:true}).waitFor();
 for(const i of [1,2,3,4,5,6])await page.getByRole('button',{name:'Ir a intervención '+i,exact:true}).click();
 await page.getByRole('combobox',{name:/^Velocidad/}).selectOption('0.75');await page.getByRole('combobox',{name:/^Velocidad/}).selectOption('1');await page.getByRole('checkbox',{name:'Ver ambos idiomas'}).uncheck();
 await page.getByRole('button',{name:'QA Catálogo'}).click();await page.waitForResponse(r=>r.request().method()==='POST'&&r.request().postDataJSON()?.action==='preferences').catch(()=>{});
 assert.equal(requests.filter(r=>r.action==='position').length,1);assert.equal(requests.filter(r=>r.action==='preferences').length,1);assert.equal(state.preferences.rate,1);assert.equal(state.preferences.spanish,false);checks.push('six audio jumps and three preferences: two grouped writes flushed on exit');
 await page.getByRole('button',{name:'QA Portal'}).click();await page.getByRole('button',{name:'Perfil',exact:true}).waitFor();const dashboardReads=()=>requests.filter(r=>r.path.startsWith('/api/academy/dashboard')).length;assert.equal(dashboardReads(),1);
 for(const tab of ['Mi agenda','Mis clases','Mi material','Actividades','Exámenes','Mi matrícula y pagos','Perfil'])await page.getByRole('button',{name:tab,exact:true}).click();assert.equal(dashboardReads(),1);
 await page.getByRole('textbox',{name:'Teléfono / WhatsApp'}).fill('+573001234568');await page.getByRole('button',{name:'Guardar teléfono'}).click();await page.getByText('Cambio guardado.',{exact:true}).waitFor();assert.equal(dashboardReads(),1);checks.push('seven portal tabs and profile save: zero full dashboard reloads');
 await page.clock.install();await page.clock.fastForward(125000);assert.equal(dashboardReads(),1);checks.push('two idle minutes: zero polling requests');
 await page.getByRole('button',{name:'Actualizar portal'}).click();await page.waitForResponse(r=>r.url().includes('/api/academy/dashboard'));assert.equal(dashboardReads(),2);checks.push('explicit refresh still fetches current server data');
 assert.deepEqual(errors,[]);fs.mkdirSync('deliverables/traffic-review',{recursive:true});fs.writeFileSync('deliverables/traffic-review/ui-results.json',JSON.stringify({checks,requests,errors,scope:'Real React components with local network fixtures; no production traffic or accounts'},null,2));console.log(JSON.stringify({checks,errors},null,2));
}finally{await browser.close();for(const file of files)fs.unlinkSync(file);fs.rmdirSync(dir);}
