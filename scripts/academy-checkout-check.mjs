// Creates and expires a disposable checkout; never submits or simulates payment.
import fs from 'node:fs';
import assert from 'node:assert/strict';
import {randomUUID} from 'node:crypto';
import {createClient} from '@supabase/supabase-js';
const env={...process.env};
for(const line of fs.readFileSync('.env.local','utf8').split(/\r?\n/)){const m=line.match(/^([A-Z_0-9]+)=(.*)$/);if(m)env[m[1]]=m[2].trim().replace(/^['"]|['"]$/g,'');}
const base=process.env.TEST_BASE_URL||'https://lancelotmet.com';
const db=createClient(env.NEXT_PUBLIC_SUPABASE_URL,env.SUPABASE_SERVICE_ROLE_KEY||env.SUPABASE_SECRET_KEY,{auth:{persistSession:false}});
const checks=[];let enrollmentId,preferenceId,orderId;
async function provider(path,body){const r=await fetch('https://api.mercadopago.com'+path,{method:body?'PUT':'GET',headers:{Authorization:`Bearer ${env.MERCADO_PAGO_ACCESS_TOKEN}`,'Content-Type':'application/json'},body:body?JSON.stringify(body):undefined,signal:AbortSignal.timeout(20000)});assert.equal(r.status,200,'Provider request failed');return r.json();}
async function post(path,body,cookie){const r=await fetch(base+path,{method:'POST',headers:{Origin:base,'Content-Type':'application/json',...(cookie?{Cookie:cookie}:{})},body:JSON.stringify(body),signal:AbortSignal.timeout(45000)});const data=await r.json();assert.ok(r.ok,`${path}: HTTP ${r.status}: ${data.error||''}`);return {r,data};}
try{
 const seller=await provider('/users/me');assert.ok(!seller.tags.includes('test_user'));assert.equal(seller.country_id,'CO');
 const key=randomUUID();
 const saved=await post('/api/academy/register',{name:'QA CHECKOUT TEMPORAL - NO CONTACTAR',email:`checkout-audit-${key}@example.com`,phone:'+573001234567',phoneCountry:'CO',country:'CO',city:'Medellín',level:'A1',shift:'morning',accepted:true,requestKey:key,source:'qa_checkout_audit',comment:'Prueba temporal sin pagos ni correos'});
 enrollmentId=saved.data.id;const cookie=saved.r.headers.getSetCookie().map(x=>x.split(';')[0]).join('; ');
 const checkout=await post('/api/academy/checkout',{enrollmentId,amount:1},cookie);orderId=checkout.data.id;
 const order=await db.from('lm_orders').select('*').eq('id',orderId).single();assert.ifError(order.error);preferenceId=order.data.preference_id;
 const p=await provider('/checkout/preferences/'+encodeURIComponent(preferenceId));
 assert.equal(checkout.data.checkoutUrl,p.init_point);assert.notEqual(checkout.data.checkoutUrl,p.sandbox_init_point);assert.equal(String(p.collector_id),String(seller.id));
 assert.equal(order.data.amount,155000);assert.equal(order.data.enrollment_fee,35000);assert.equal(order.data.monthly_fee,120000);assert.equal(p.external_reference,orderId);
 assert.equal(p.items.reduce((n,i)=>n+i.quantity*i.unit_price,0),155000);assert.ok(p.items.every(i=>i.currency_id==='COP'));
 assert.ok(p.payment_methods.excluded_payment_methods.some(x=>x.id==='efecty'));
 assert.equal(p.notification_url,base+'/api/academy/webhook');
 checks.push('real Colombian seller, production checkout, COP 155000, Efecty excluded and academy webhook');
 const repeat=await post('/api/academy/checkout',{enrollmentId},cookie);assert.equal(repeat.data.id,orderId);assert.equal(repeat.data.checkoutUrl,checkout.data.checkoutUrl);
 checks.push('repeated checkout reuses the same order and preference');
 const status=await fetch(`${base}/api/academy/status?registration=${enrollmentId}&status=approved&collection_status=approved`,{headers:{Cookie:cookie},signal:AbortSignal.timeout(30000)});assert.equal(status.status,200);const data=await status.json();assert.equal(data.registration.status,'pending');
 assert.ok(!JSON.stringify(data).includes('token_hash'));
 const e=await db.from('lm_enrollments').select('user_id,email_status').eq('id',enrollmentId).single();assert.ifError(e.error);assert.equal(e.data.user_id,null);assert.equal(e.data.email_status,'not_due');
 assert.equal((await provider('/v1/payments/search?external_reference='+orderId)).results.length,0);
 checks.push('return parameters cannot activate enrollment; no account, email or payment created');
 fs.mkdirSync('tmp',{recursive:true});fs.writeFileSync('tmp/academy-checkout-audit.json',JSON.stringify({base,checkedAt:new Date().toISOString(),checks,noPaymentSubmitted:true},null,2));
 console.log(JSON.stringify({base,checks}));
}finally{
 if(enrollmentId){
  const orders=await db.from('lm_orders').select('id,preference_id').eq('enrollment_id',enrollmentId);assert.ifError(orders.error);
  for(const o of orders.data){
   const payments=await provider('/v1/payments/search?external_reference='+o.id);assert.equal(payments.results.length,0,'Never remove a fixture with a payment');
   if(o.preference_id){const expired=await provider('/checkout/preferences/'+encodeURIComponent(o.preference_id),{expires:true,expiration_date_to:new Date(Date.now()-60000).toISOString()});assert.ok(Date.parse(expired.expiration_date_to)<Date.now());}
   assert.ifError((await db.from('lm_orders').delete().eq('id',o.id).eq('status','pending')).error);
  }
  assert.ifError((await db.from('lm_enrollments').delete().eq('id',enrollmentId).eq('source','qa_checkout_audit').eq('status','pending')).error);
  console.log('QA registration removed; checkout expired; no payment submitted.');
 }
}
