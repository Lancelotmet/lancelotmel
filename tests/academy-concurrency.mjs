import {spawn,spawnSync} from 'node:child_process';
import {randomUUID} from 'node:crypto';
import assert from 'node:assert/strict';
const bin='C:/Program Files/PostgreSQL/18/bin/psql.exe';const args=['-h','127.0.0.1','-p','55437','-U','academy_test','-d','postgres','-v','ON_ERROR_STOP=1','-Atq'];
function run(sql){const r=spawnSync(bin,args,{input:sql,encoding:'utf8'});if(r.status!==0)throw new Error(r.stderr);return r.stdout.trim();}
const admin=randomUUID(),lesson=randomUUID(),session=randomUUID(),cohort=randomUUID();
const learners=Array.from({length:21},()=>({user:randomUUID(),enrollment:randomUUID()}));
run(`begin; insert into auth.users(id,email) values('${admin}','race-admin-${admin}@example.invalid'); insert into profiles(id,role) values('${admin}','admin');
insert into lm_cohorts(id,name,level,starts_on) values('${cohort}','Concurrency fixture','A1',(select coalesce(max(starts_on),'2100-01-01'::date)+1 from lm_cohorts));
insert into lm_lessons(id,cohort_id,week_of,number,title) values('${lesson}','${cohort}','2097-01-07',1,'Concurrency test');
insert into lm_sessions(id,lesson_id,cohort_id,starts_at,ends_at) values('${session}','${lesson}','${cohort}',(date_trunc('week',now() at time zone 'America/Bogota')+interval '7 days 7 hours') at time zone 'America/Bogota',(date_trunc('week',now() at time zone 'America/Bogota')+interval '7 days 8 hours') at time zone 'America/Bogota');
${learners.map((l,i)=>`insert into auth.users(id,email) values('${l.user}','race-${l.user}@example.invalid');insert into profiles(id,role) values('${l.user}','student');insert into lm_enrollments(id,user_id,cohort_id,full_name,email,phone,shift,terms_version,request_key,access_hash,status) values('${l.enrollment}','${l.user}','${cohort}','Race ${i}','race-${l.user}@example.invalid','+573001234567','morning','test','${randomUUID()}','test','active');${i<19?`select lm_reserve('${admin}','${l.enrollment}','${session}','Test concurrency exception');`:''}`).join('\n')}
commit;`);
function contend(l){return new Promise(resolve=>{const p=spawn(bin,args);let output='';p.stderr.on('data',d=>output+=d);p.on('exit',code=>resolve({code,output}));const reserve=process.argv.includes('--weekly')?`lm_reserve_week('${l.user}','${l.enrollment}','2097-01-07',array['${session}'::uuid])`:`lm_reserve('${l.user}','${l.enrollment}','${session}')`;p.stdin.end(`begin;select ${reserve};select pg_sleep(0.3);commit;`);});}
try {
const results=await Promise.all(learners.slice(19).map(contend));
assert.equal(results.filter(r=>r.code===0).length,1);
assert.equal(Number(run(`select count(*) from lm_reservations where session_id='${session}';`)),20);
console.log('PASS: two concurrent requests compete for final place; exactly one succeeds; occupancy remains 20.');
} finally {
run(`begin; delete from lm_reservations where session_id='${session}';delete from lm_sessions where id='${session}';delete from lm_lessons where id='${lesson}';delete from lm_enrollments where cohort_id='${cohort}';delete from lm_cohorts where id='${cohort}';delete from lm_audit where actor in('${admin}',${learners.map(l=>`'${l.user}'`).join(',')});delete from profiles where id in('${admin}',${learners.map(l=>`'${l.user}'`).join(',')});delete from auth.users where id in('${admin}',${learners.map(l=>`'${l.user}'`).join(',')});commit;`);
}
