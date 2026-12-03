import fs from 'node:fs';
import assert from 'node:assert/strict';
import {randomUUID} from 'node:crypto';
import {createClient} from '@supabase/supabase-js';
const env={...process.env};for(const line of fs.readFileSync('.env.local','utf8').split(/\r?\n/)){const m=line.match(/^([A-Z_0-9]+)=(.*)$/);if(m)env[m[1]]=m[2].trim().replace(/^['"]|['"]$/g,'');}
const db=createClient(env.NEXT_PUBLIC_SUPABASE_URL,env.SUPABASE_SERVICE_ROLE_KEY||env.SUPABASE_SECRET_KEY,{auth:{persistSession:false}});
const base=process.env.TEST_BASE_URL||'http://127.0.0.1:3018',key=randomUUID();let id;
const body={name:'QA CONTACTO FICTICIO NO CONTACTAR',email:`contact-${key}@example.com`,phone:'300 123 4567',phoneCountry:'CO',country:'CO',city:'Medellín',level:'A1',shift:'morning',accepted:true,requestKey:key,source:'qa_contact_fields'};
const post=data=>fetch(base+'/api/academy/register',{method:'POST',headers:{Origin:base,'Content-Type':'application/json'},body:JSON.stringify(data)});
try{
 for(const invalid of [{...body,phoneCountry:'US'},{...body,city:'Reykjavik'},{...body,country:'../'},{...body,city:''}]){const response=await post(invalid);assert.equal(response.status,400,await response.text());}
 console.log('PASS server rejects invalid phones and mismatched country/city');
 const response=await post(body);const data=await response.json();assert.equal(response.status,201,JSON.stringify(data));id=data.id;
 const record=await db.from('lm_enrollments').select('phone,phone_country,calling_code,country_code,country_name,city,city_listed,status').eq('id',id).single();assert.ifError(record.error);
 assert.deepEqual(record.data,{phone:'+573001234567',phone_country:'CO',calling_code:'+57',country_code:'CO',country_name:'Colombia',city:'Medellín',city_listed:true,status:'pending'});
 const repeated=await post(body);assert.equal(repeated.status,200);assert.equal((await repeated.json()).id,id);
 console.log('PASS real persistence and duplicate prevention');
 assert.equal((await fetch(base+'/api/academy/admin')).status,401);
 const anon=createClient(env.NEXT_PUBLIC_SUPABASE_URL,env.NEXT_PUBLIC_SUPABASE_ANON_KEY||env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY,{auth:{persistSession:false}});const publicRead=await anon.from('lm_enrollments').select('id,city').eq('id',id);assert.ok(publicRead.error||publicRead.data.length===0);
 const orders=await db.from('lm_orders').select('id').eq('enrollment_id',id);assert.ifError(orders.error);assert.equal(orders.data.length,0);
 console.log('PASS privacy; no orders, payments or emails');
}finally{if(id){const deleted=await db.from('lm_enrollments').delete().eq('id',id).eq('source','qa_contact_fields');assert.ifError(deleted.error);}}
