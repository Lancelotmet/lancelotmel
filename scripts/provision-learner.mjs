// Operator-only account provisioning. Password is supplied through the environment,
// never committed, printed, or included in the audit record. No email is sent.
import fs from 'node:fs';
import assert from 'node:assert/strict';
import {createClient} from '@supabase/supabase-js';
const env={...process.env};
for(const line of fs.readFileSync('.env.local','utf8').split(/\r?\n/)){const m=line.match(/^([A-Z_0-9]+)=(.*)$/);if(m)env[m[1]]=m[2].trim().replace(/^['"]|['"]$/g,'');}
const email=process.env.LANCELOT_ACCOUNT_EMAIL?.trim().toLowerCase(),password=process.env.LANCELOT_ACCOUNT_PASSWORD;
assert.ok(email&&email.endsWith('@lancelotmet.com'),'Provide the authorized LANCELOT account email.');
assert.ok(password&&password.length>=12,'Provide the authorized password in the environment.');
const db=createClient(env.NEXT_PUBLIC_SUPABASE_URL,env.SUPABASE_SERVICE_ROLE_KEY||env.SUPABASE_SECRET_KEY,{auth:{persistSession:false,autoRefreshToken:false}});
let user;
for(let page=1;;page++){const result=await db.auth.admin.listUsers({page,perPage:100});assert.ifError(result.error);user=result.data.users.find(u=>u.email?.toLowerCase()===email);if(user||result.data.users.length<100)break;}
const existed=!!user;
const result=user?await db.auth.admin.updateUserById(user.id,{password,email_confirm:true}):await db.auth.admin.createUser({email,password,email_confirm:true,user_metadata:{full_name:email.split('@')[0]}});
assert.ifError(result.error);user=result.data.user;
const profile=await db.from('profiles').select('role').eq('id',user.id).maybeSingle();assert.ifError(profile.error);
if(!profile.data){assert.ifError((await db.from('profiles').insert({id:user.id,email,full_name:email.split('@')[0],role:'student'})).error);}
assert.ifError((await db.from('lm_audit').insert({actor:user.id,action:'requested_learner_account_setup',entity_id:user.id,reason:'Account and password explicitly requested by site owner; no enrollment or payment fabricated.'})).error);
const auth=createClient(env.NEXT_PUBLIC_SUPABASE_URL,env.NEXT_PUBLIC_SUPABASE_ANON_KEY||env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY,{auth:{persistSession:false,autoRefreshToken:false}});
const check=await auth.auth.signInWithPassword({email,password});assert.ifError(check.error);assert.equal(check.data.user.id,user.id);await auth.auth.signOut();
console.log(JSON.stringify({email,action:existed?'existing_account_updated':'created',role:profile.data?.role||'student',passwordLoginVerified:true,emailSent:false}));
