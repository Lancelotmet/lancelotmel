// Updates checkout preferences only. Does not create, charge, refund or cancel payments.
import fs from 'node:fs';
import assert from 'node:assert/strict';
import {createClient} from '@supabase/supabase-js';
const env={...process.env};for(const line of fs.readFileSync('.env.local','utf8').split(/\r?\n/)){const m=line.match(/^([A-Z_0-9]+)=(.*)$/);if(m)env[m[1]]=m[2].trim().replace(/^['"]|['"]$/g,'');}
const db=createClient(env.NEXT_PUBLIC_SUPABASE_URL,env.SUPABASE_SERVICE_ROLE_KEY||env.SUPABASE_SECRET_KEY,{auth:{persistSession:false}});
async function mp(path,body){const r=await fetch('https://api.mercadopago.com'+path,{method:body?'PUT':'GET',headers:{Authorization:`Bearer ${env.MERCADO_PAGO_ACCESS_TOKEN}`,'Content-Type':'application/json'},body:body?JSON.stringify(body):undefined,signal:AbortSignal.timeout(20000)});if(!r.ok)throw Object.assign(Error('Mercado Pago response '+r.status),{status:r.status});return r.json();}
const seller=await mp('/users/me');
const apply=process.argv.includes('--apply');let checked=0,updated=0,inaccessible=0;
for(let offset=0;;offset+=500){
 const {data,error}=await db.from('lm_orders').select('preference_id').eq('status','pending').not('preference_id','is',null).gt('checkout_expires_at',new Date().toISOString()).order('id').range(offset,offset+499);assert.ifError(error);
 for(const order of data){
  const url='/checkout/preferences/'+encodeURIComponent(order.preference_id);let preference;
  try{preference=await mp(url);}catch(error){if([401,403,404].includes(error.status)){inaccessible++;continue;}throw error;}
  assert.equal(String(preference.collector_id),String(seller.id));checked++;
  if(preference.payment_methods?.excluded_payment_methods?.some(m=>m.id==='efecty'))continue;
  if(apply){const payment_methods={...preference.payment_methods,excluded_payment_methods:[...(preference.payment_methods?.excluded_payment_methods||[]).filter(m=>m.id),{id:'efecty'}]};await mp(url,{payment_methods});const verified=await mp(url);assert.ok(verified.payment_methods.excluded_payment_methods.some(m=>m.id==='efecty'));updated++;}
 }
 if(data.length<500)break;
}
console.log(JSON.stringify({checked,updated,inaccessible,apply,noCharges:true}));
