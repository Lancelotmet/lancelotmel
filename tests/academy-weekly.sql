\set ON_ERROR_STOP on
begin;
create or replace function pg_temp.ok(value boolean,label text) returns void language plpgsql as $$ begin if not coalesce(value,false) then raise exception 'FAIL: %',label; end if; raise notice 'PASS: %',label; end $$;
do $$
declare u uuid:=gen_random_uuid(); other_user uuid:=gen_random_uuid(); c uuid:=gen_random_uuid(); e uuid:=gen_random_uuid();
 w date:=(date_trunc('week',now() at time zone 'America/Bogota')+interval '7 days')::date;
 lessons uuid[]:='{}'; targets uuid[]:='{}'; alternatives uuid[]:='{}'; lid uuid; sid uuid; i int; saved jsonb; count_before int;
begin
 insert into auth.users(id,email) values(u,'weekly-test@example.invalid'),(other_user,'weekly-other@example.invalid');
 insert into profiles(id,role) values(u,'student'),(other_user,'student');
 insert into lm_cohorts(id,name,level,starts_on) values(c,'Weekly test','A1','2096-01-01');
 insert into lm_enrollments(id,user_id,cohort_id,full_name,email,phone,shift,terms_version,request_key,access_hash,status)
 values(e,u,c,'Weekly fixture','weekly-test@example.invalid','+573001234567','morning','test',gen_random_uuid(),'test','active');
 for i in 1..3 loop
  insert into lm_lessons(cohort_id,week_of,number,title) values(c,w,i,'Weekly class '||i) returning id into lid;
  lessons:=array_append(lessons,lid);
  insert into lm_sessions(lesson_id,cohort_id,starts_at,ends_at) values(lid,c,(w+(i-1)*2+time '07:00') at time zone 'America/Bogota',(w+(i-1)*2+time '08:00') at time zone 'America/Bogota') returning id into sid;
  targets:=array_append(targets,sid);
  insert into lm_sessions(lesson_id,cohort_id,starts_at,ends_at) values(lid,c,(w+(i-1)*2+time '18:00') at time zone 'America/Bogota',(w+(i-1)*2+time '19:00') at time zone 'America/Bogota') returning id into sid;
  alternatives:=array_append(alternatives,sid);
 end loop;
 saved:=lm_reserve_week(u,e,w,targets);
 perform pg_temp.ok((saved->>'count')::int=3 and (select count(*)=3 from lm_reservations where enrollment_id=e),'three lessons saved together');
 select count(*) into count_before from lm_audit where actor=u;
 perform lm_reserve_week(u,e,w,targets);
 perform pg_temp.ok((select count(*)=3 from lm_reservations where enrollment_id=e) and (select count(*)=count_before from lm_audit where actor=u),'retry is idempotent with no extra bookings or audit');
 begin perform lm_reserve_week(other_user,e,w,targets); raise exception 'FAIL foreign'; exception when raise_exception then if sqlerrm='FAIL foreign' then raise; end if; end;
 perform pg_temp.ok((select count(*)=3 from lm_reservations where enrollment_id=e),'foreign enrollment rejected');
 update lm_enrollments set status='pending' where id=e;
 begin perform lm_reserve_week(u,e,w,targets); raise exception 'FAIL pending'; exception when raise_exception then if sqlerrm='FAIL pending' then raise; end if; end;
 update lm_enrollments set status='active' where id=e;
 begin perform lm_reserve_week(u,e,w,array[targets[1],alternatives[1]]); raise exception 'FAIL duplicate lesson'; exception when raise_exception then if sqlerrm='FAIL duplicate lesson' then raise; end if; end;
 begin perform lm_reserve_week(u,e,w+7,targets); raise exception 'FAIL week'; exception when raise_exception then if sqlerrm='FAIL week' then raise; end if; end;
 begin perform lm_reserve_week(u,e,w,array[targets[1],targets[1]]); raise exception 'FAIL duplicate session'; exception when raise_exception then if sqlerrm='FAIL duplicate session' then raise; end if; end;
 perform pg_temp.ok(true,'pending enrollment, duplicate lesson/session and wrong week rejected');
 -- Sort UUIDs to make the failed choice LAST: earlier changes must roll back.
 select id into sid from lm_sessions where id=any(alternatives) order by id desc limit 1;
 update lm_sessions set status='cancelled' where id=sid;
 begin perform lm_reserve_week(u,e,w,alternatives); raise exception 'FAIL cancelled'; exception when raise_exception then if sqlerrm='FAIL cancelled' then raise; end if; end;
 perform pg_temp.ok((select count(*)=3 from lm_reservations where enrollment_id=e and session_id=any(targets)) and (select count(*)=count_before from lm_audit where actor=u),'late failure rolls back all changes and audit');
 update lm_sessions set status='available' where id=sid;
 -- Exactly 24 hours is allowed; one millisecond less fails for either end.
 update lm_sessions set starts_at=now()+interval '24 hours',ends_at=now()+interval '25 hours' where id=any(targets);
 update lm_sessions set starts_at=now()+interval '25 hours',ends_at=now()+interval '26 hours' where id=any(alternatives);
 perform lm_reserve_week(u,e,w,alternatives);
 perform pg_temp.ok((select count(*)=3 from lm_reservations where enrollment_id=e and session_id=any(alternatives)),'exactly 24 hours accepted for original and destination');
 update lm_sessions set starts_at=now()+interval '24 hours'-interval '1 millisecond' where id=targets[1];
 begin perform lm_reserve_week(u,e,w,targets); raise exception 'FAIL destination'; exception when raise_exception then if sqlerrm='FAIL destination' then raise; end if; end;
 update lm_sessions set starts_at=now()+interval '24 hours' where id=targets[1];
 update lm_sessions set starts_at=now()+interval '24 hours'-interval '1 millisecond' where id=alternatives[1];
 begin perform lm_reserve_week(u,e,w,targets); raise exception 'FAIL origin'; exception when raise_exception then if sqlerrm='FAIL origin' then raise; end if; end;
 perform pg_temp.ok((select count(*)=3 from lm_reservations where enrollment_id=e and session_id=any(alternatives)),'less than 24 hours at either end keeps the entire previous plan');
 -- A full session must also roll back other choices in the batch.
 update lm_sessions set starts_at=now()+interval '25 hours',ends_at=now()+interval '26 hours' where id=alternatives[1];
 update lm_sessions set capacity=1 where id=targets[3];
 insert into lm_enrollments(user_id,cohort_id,full_name,email,phone,shift,terms_version,request_key,access_hash,status)
 values(other_user,c,'Other fixture','weekly-other@example.invalid','+573001234568','morning','test',gen_random_uuid(),'test','active') returning id into lid;
 insert into lm_reservations(enrollment_id,lesson_id,session_id) values(lid,lessons[3],targets[3]);
 begin perform lm_reserve_week(u,e,w,targets); raise exception 'FAIL full'; exception when raise_exception then if sqlerrm='FAIL full' then raise; end if; end;
 perform pg_temp.ok((select count(*)=3 from lm_reservations where enrollment_id=e and session_id=any(alternatives)),'full session preserves every original reservation');
 delete from lm_reservations where enrollment_id=e;
 begin perform lm_reserve_week(u,e,w,targets); raise exception 'FAIL initial full'; exception when raise_exception then if sqlerrm='FAIL initial full' then raise; end if; end;
 perform pg_temp.ok(not exists(select 1 from lm_reservations where enrollment_id=e),'failed initial week leaves no partial bookings');
 update lm_sessions set starts_at=now()+interval '1 hour',ends_at=now()+interval '2 hours' where id=targets[1];
 begin perform lm_reserve_week(u,e,w,array[targets[1]]); raise exception 'FAIL initial window'; exception when raise_exception then if sqlerrm='FAIL initial window' then raise; end if; end;
 perform pg_temp.ok(not exists(select 1 from lm_reservations where enrollment_id=e),'new booking outside prior-week window denied');
 begin update lm_sessions set capacity=21 where id=targets[3]; raise exception 'FAIL 21'; exception when check_violation then null; end;
 perform pg_temp.ok(not has_function_privilege('authenticated','lm_reserve_week(uuid,uuid,date,uuid[])','EXECUTE'),'direct browser RPC access denied');
end $$;
rollback;
