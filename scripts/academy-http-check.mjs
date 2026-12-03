import fs from 'node:fs';
import assert from 'node:assert/strict';
import {randomUUID} from 'node:crypto';
import {createClient} from '@supabase/supabase-js';
const env={...process.env};for(const line of fs.readFileSync('.env.local','utf8').split(/\r?\n/)){const m=line.match(/^([A-Z_0-9]+)=(.*)$/);if(m)env[m[1]]=m[2].replace(/^['"]|['"]$/g,'');}
const base=process.env.TEST_BASE_URL||'http://127.0.0.1:3017';
const client=createClient(env.NEXT_PUBLIC_SUPABASE_URL,env.SUPABASE_SERVICE_ROLE_KEY||env.SUPABASE_SECRET_KEY,{auth:{persistSession:false}});
const anon=createClient(env.NEXT_PUBLIC_SUPABASE_URL,env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY||env.NEXT_PUBLIC_SUPABASE_ANON_KEY,{auth:{persistSession:false}});
const uuid=randomUUID(),email=`academy-qa-${uuid}@example.com`,password=randomUUID()+'-Qa!';let uid,registration,resource,path,lesson;
const evidence=[];function pass(name){evidence.push(name);console.log('PASS: '+name);}
async function request(route,{body,token,cookie}={}){return fetch(base+route,{method:body?'POST':'GET',headers:{Origin:base,...(body&&!(body instanceof FormData)?{'Content-Type':'application/json'}:{}),...(token?{Authorization:`Bearer ${token}`} :{}),...(cookie?{Cookie:cookie}:{})},body:body?(body instanceof FormData?body:JSON.stringify(body)):undefined});}
try{
 for(const url of ['/prom2027','/matricula','/cuenta/acceso']){const r=await request(url);assert.equal(r.status,200);const html=await r.text();assert.ok(html.includes('LANCELOT'));pass('HTTP 200 '+url);}
 assert.equal((await request('/api/academy/admin')).status,401);assert.equal((await request('/api/academy/admin?export=csv')).status,401);assert.equal((await request('/api/academy/dashboard')).status,401);pass('public access to admin, export and student data denied');
 const bad=await request('/api/academy/register',{body:{name:'x',email:'bad',accepted:false}});assert.equal(bad.status,400);pass('server rejects invalid registration');
 const body={name:'QA FICTICIO — prueba autorizada',email,phone:'+573001234567',phoneCountry:'CO',country:'CO',city:'Medellín',level:'A1',shift:'morning',preferences:'Prueba ficticia, sin comunicación',comment:'Registro QA temporal; no enviar mensajes',accepted:true,requestKey:uuid,utm:{utm_source:'qa'},amount:1,status:'active'};
 const saved=await request('/api/academy/register',{body});const payload=await saved.json();assert.equal(saved.status,201,JSON.stringify(payload));registration=payload.id;const cookie=saved.headers.get('set-cookie').split(';')[0];
 const row=await client.from('lm_enrollments').select('*').eq('id',registration).single();assert.equal(row.data.email,email);assert.equal(row.data.status,'pending');assert.equal(row.data.utm.utm_source,'qa');pass('real Supabase registration saved, pending, consent and UTM persisted');
 const duplicate=await request('/api/academy/register',{body,cookie});assert.equal((await duplicate.json()).id,registration);const count=await client.from('lm_enrollments').select('id',{count:'exact'}).eq('email',email);assert.equal(count.count,1);pass('double submit preserves one registration');
 const recovery=await request('/api/academy/register',{body});assert.equal(recovery.status,200);assert.ok(recovery.headers.get('set-cookie'));pass('response-loss retry restores registration cookie');
 const checkout=await request('/api/academy/checkout',{body:{enrollmentId:registration,amount:1},cookie});assert.equal(checkout.status,503);pass('missing external payment configuration fails closed without fake approval');
 const publicStatus=await request('/api/academy/status?registration='+registration);assert.equal(publicStatus.status,401);pass('reference alone cannot disclose registration');
 const user=await client.auth.admin.createUser({email,password,email_confirm:true});if(user.error)throw user.error;uid=user.data.user.id;
 const profile=await client.from('profiles').upsert({id:uid,email,role:'student'});if(profile.error)throw profile.error;
 const login=await anon.auth.signInWithPassword({email,password});if(login.error)throw login.error;const token=login.data.session.access_token;
 const dashboard=await request('/api/academy/dashboard',{token});assert.equal(dashboard.status,200);const d=await dashboard.json();assert.equal(d.enrollments.length,1);assert.equal(d.enrollments[0].id,registration);assert.equal((await request('/api/academy/admin',{token})).status,403);pass('verified account links uniquely; student denied administrative access');
 await client.from('profiles').update({role:'admin'}).eq('id',uid);
 const admin=await request('/api/academy/admin',{token});assert.equal(admin.status,200);const a=await admin.json();assert.ok(a.enrollments.some(r=>r.id===registration));pass('authorized administrator can consult real saved registration');
 const edit=await request('/api/academy/admin',{token,body:{action:'student',id:registration,full_name:'QA FICTICIO actualizado',phone:'+573001234567',shift:'evening',preferences:'Sábado por la tarde',comment:'Fixture de prueba',reason:'Corrección ficticia autorizada'}});assert.equal(edit.status,200);const edited=await client.from('lm_enrollments').select('full_name,user_id,status,shift').eq('id',registration).single();assert.equal(edited.data.full_name,'QA FICTICIO actualizado');assert.equal(edited.data.user_id,uid);assert.equal(edited.data.status,'pending');pass('admin student edit persists while preserving identity and unpaid enrollment');
 const csv=await request('/api/academy/admin?export=csv',{token});assert.equal(csv.status,200);assert.ok((await csv.text()).includes(email));pass('private CSV exports saved data');
 const l=await client.from('lm_lessons').insert({cohort_id:row.data.cohort_id,week_of:'2099-01-05',number:1,title:'QA TEMPORAL'}).select('id').single();if(l.error)throw l.error;lesson=l.data.id;
 const form=new FormData();form.set('lessonId',lesson);form.set('title','QA actividad HTML');form.set('file',new Blob(['<!doctype html><h1>QA</h1><script>parent.postMessage({type:"lancelot.progress",version:1,progress:100},"*")</script>'],{type:'text/html'}),'qa.html');
 const uploaded=await request('/api/academy/admin/upload',{body:form,token});const u=await uploaded.json();assert.equal(uploaded.status,200,JSON.stringify(u));resource=u.id;
 const rr=await client.from('lm_resources').select('*').eq('id',resource).single();path=rr.data.storage_path;assert.equal(rr.data.published,false);pass('HTML upload persisted privately as draft');
 const preview=await request('/api/academy/resource/'+resource,{token});assert.equal(preview.status,200);assert.ok(preview.headers.get('content-security-policy').includes('sandbox allow-scripts'));assert.ok(preview.headers.get('content-security-policy').includes("connect-src 'none'"));pass('HTML serves with isolated sandbox and no credential/network access');
 await client.from('profiles').update({role:'student'}).eq('id',uid);
 assert.equal((await request('/api/academy/resource/'+resource,{token})).status,403);assert.equal((await request('/api/academy/resource/'+resource)).status,401);pass('direct locked/draft resource access denied to student and anonymous');
 const anonymous=await anon.from('lm_enrollments').select('*');assert.ok(anonymous.error);pass('Supabase RLS/table privileges deny direct personal data reads');
 fs.writeFileSync('tmp/academy-http-evidence.json',JSON.stringify({testedAt:new Date().toISOString(),base,checks:evidence},null,2));
}finally{
 // Delete only the synthetic fixture IDs created in this run; no real accounts or data.
 if(path)await client.storage.from('academy-private').remove([path]);
 if(resource)await client.from('lm_resources').delete().eq('id',resource);
 if(lesson)await client.from('lm_lessons').delete().eq('id',lesson).eq('title','QA TEMPORAL');
 if(registration)await client.from('lm_enrollments').delete().eq('id',registration).eq('email',email);
 if(uid){await client.from('profiles').delete().eq('id',uid).eq('email',email);await client.auth.admin.deleteUser(uid);}
}
