import fs from 'node:fs';
import assert from 'node:assert/strict';
import {randomUUID} from 'node:crypto';
import {createClient} from '@supabase/supabase-js';
import {createServerClient} from '@supabase/ssr';
const env={...process.env};for(const line of fs.readFileSync('.env.local','utf8').split(/\r?\n/)){const m=line.match(/^([A-Z_0-9]+)=(.*)$/);if(m)env[m[1]]=m[2].trim().replace(/^['"]|['"]$/g,'');}
const base=process.env.TEST_BASE_URL||'http://127.0.0.1:3017';
const db=createClient(env.NEXT_PUBLIC_SUPABASE_URL,env.SUPABASE_SERVICE_ROLE_KEY||env.SUPABASE_SECRET_KEY,{auth:{persistSession:false}});
const jar=new Map();
const auth=createServerClient(env.NEXT_PUBLIC_SUPABASE_URL,env.NEXT_PUBLIC_SUPABASE_ANON_KEY||env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY,{cookies:{getAll:()=>[...jar].map(([name,value])=>({name,value})),setAll:values=>values.forEach(({name,value})=>jar.set(name,value))}});
const key=randomUUID(),email=`portal-qa-${key}@example.com`,password=randomUUID()+'-Qa!';let uid,registration,other;
const checks=[];const pass=name=>{checks.push(name);console.log('PASS: '+name);};
async function request(path,{body,cookie='',token='',redirect='manual'}={}){return fetch(base+path,{method:body?'POST':'GET',headers:{Origin:base,...(body?{'Content-Type':'application/json'}:{}),...(cookie?{Cookie:cookie}:{}),...(token?{Authorization:`Bearer ${token}`}:{})},body:body?JSON.stringify(body):undefined,redirect,signal:AbortSignal.timeout(30000)});}
try{
 const home=await request('/');assert.equal(home.status,200);const html=await home.text();assert.equal((html.match(/href="\/portal\/academico"/g)||[]).length,5);assert.ok(!html.includes('href="/login?next=/portal"'));pass('all five home portal links use academic portal');
 const legacy=await request('/portal');assert.equal(legacy.status,307);assert.equal(new URL(legacy.headers.get('location'),base).pathname,'/portal/academico');pass('legacy portal redirects to academic portal');
 const anonymous=await request('/portal/academico');assert.equal(anonymous.status,307);assert.equal(new URL(anonymous.headers.get('location'),base).searchParams.get('next'),'/portal/academico');
 const payLogin=await request('/portal/academico?section=payments');assert.equal(new URL(payLogin.headers.get('location'),base).searchParams.get('next'),'/portal/academico?section=payments');pass('private portal requires login and preserves payment destination');
 const login=await request('/login?next=%2Fportal');assert.equal(login.status,200);assert.ok((await login.text()).includes('Tu inglés continúa aquí.'));pass('old login URL shows enrollment-oriented access');
 const user=await db.auth.admin.createUser({email,password,email_confirm:true});assert.ifError(user.error);uid=user.data.user.id;
 const signed=await auth.auth.signInWithPassword({email,password});assert.ifError(signed.error);const token=signed.data.session.access_token,cookie=[...jar].map(([k,v])=>`${k}=${v}`).join('; ');
 const empty=await request('/api/academy/dashboard',{token});assert.equal(empty.status,200);assert.equal((await empty.json()).enrollments.length,0);pass('account without enrollment gets an empty dashboard');
 const form={name:'QA PORTAL FICTICIO - NO CONTACTAR',email,phone:'+573001234567',phoneCountry:'CO',country:'CO',city:'Medellín',level:'A1',shift:'morning',accepted:true,requestKey:key,source:'qa_portal_navigation',comment:'Fixture temporal sin pagos ni correos'};
 const saved=await request('/api/academy/register',{body:form});assert.equal(saved.status,201);registration=(await saved.json()).id;
 const another=await request('/api/academy/register',{body:{...form,email:`other-${key}@example.com`,requestKey:randomUUID()}});assert.equal(another.status,201);other=(await another.json()).id;
 const dashboard=await request('/api/academy/dashboard',{token});assert.equal(dashboard.status,200);const data=await dashboard.json();assert.equal(data.enrollments.length,1);assert.equal(data.enrollments[0].id,registration);assert.equal(data.enrollments[0].status,'pending');pass('verified identity links only its own pending registration');
 const page=await request('/portal/academico',{cookie});assert.equal(page.status,200);assert.ok((await page.text()).includes('MI PORTAL'));pass('authenticated server page loads with session cookies');
 assert.equal((await request('/api/academy/admin',{token})).status,403);assert.equal((await request('/api/academy/status?registration='+other,{token})).status,404);assert.equal((await request('/api/academy/dashboard')).status,401);pass('student cannot read admin, another registration or anonymous academic data');
 const orders=await db.from('lm_orders').select('id').eq('enrollment_id',registration);assert.ifError(orders.error);assert.equal(orders.data.length,0);pass('login and portal access create no payments or orders');
 fs.mkdirSync('tmp',{recursive:true});fs.writeFileSync('tmp/academy-portal-evidence.json',JSON.stringify({base,testedAt:new Date().toISOString(),checks,noPayments:true,noEmails:true},null,2));
}finally{
 for(const id of [registration,other].filter(Boolean)){const r=await db.from('lm_enrollments').delete().eq('id',id).eq('source','qa_portal_navigation');assert.ifError(r.error);}
 if(uid){const r=await db.from('profiles').delete().eq('id',uid);assert.ifError(r.error);const d=await db.auth.admin.deleteUser(uid);assert.ifError(d.error);}
}
