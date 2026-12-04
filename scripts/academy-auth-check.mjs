// Generates links only for disposable QA accounts; sends no email and takes no payment.
import fs from 'node:fs';
import assert from 'node:assert/strict';
import {randomUUID} from 'node:crypto';
import {createClient} from '@supabase/supabase-js';
const env={...process.env};
for(const line of fs.readFileSync('.env.local','utf8').split(/\r?\n/)){const m=line.match(/^([A-Z_0-9]+)=(.*)$/);if(m)env[m[1]]=m[2].trim().replace(/^['"]|['"]$/g,'');}
const base=process.env.TEST_BASE_URL||'http://127.0.0.1:3017';
const db=createClient(env.NEXT_PUBLIC_SUPABASE_URL,env.SUPABASE_SERVICE_ROLE_KEY||env.SUPABASE_SECRET_KEY,{auth:{persistSession:false}});
let uid;
const checks=[];
async function request(path,cookie=''){return fetch(base+path,{redirect:'manual',headers:cookie?{Cookie:cookie}:{},signal:AbortSignal.timeout(30000)});}
try {
 const email=`auth-qa-${randomUUID()}@example.com`;
 for(const expected of ['signup','magiclink']){
  const link=await db.auth.admin.generateLink({type:'magiclink',email});assert.ifError(link.error);uid=link.data.user.id;
  assert.equal(link.data.properties.verification_type,expected);
  const path='/auth/confirm?token_hash='+encodeURIComponent(link.data.properties.hashed_token);
  const response=await request(path);
  assert.equal(new URL(response.headers.get('location'),base).pathname,'/portal/academico',`${expected} must open portal`);
  const cookie=response.headers.getSetCookie().map(x=>x.split(';')[0]).join('; ');
  assert.ok(cookie.includes('-auth-token'),'verified link must establish session');
  assert.equal((await request('/portal/academico',cookie)).status,200);
  const dashboard=await request('/api/academy/dashboard',cookie);assert.equal(dashboard.status,200);
  assert.equal((await dashboard.json()).user.id,uid);
  const replay=await request(path);assert.equal(new URL(replay.headers.get('location'),base).pathname,'/login');
  checks.push(`${expected}: verified session, own portal and single-use link`);
 }
 const invalid=await request('/auth/confirm?token_hash=invalid-token&status=approved');
 assert.equal(new URL(invalid.headers.get('location'),base).pathname,'/login');
 checks.push('invalid token and payment return parameters never establish a session');
 fs.mkdirSync('tmp',{recursive:true});
 fs.writeFileSync('tmp/academy-auth-evidence.json',JSON.stringify({base,checkedAt:new Date().toISOString(),checks,noEmails:true,noPayments:true},null,2));
 console.log(JSON.stringify({base,checks}));
} finally {
 if(uid){assert.ifError((await db.from('profiles').delete().eq('id',uid)).error);assert.ifError((await db.auth.admin.deleteUser(uid)).error);}
}
