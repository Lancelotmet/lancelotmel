-- One transaction for a student's weekly plan. Reuse the canonical reservation
-- checks; never allow the browser to call these functions directly.
create or replace function public.lm_reserve_week(p_actor uuid,p_enrollment uuid,p_week date,p_sessions uuid[])
returns jsonb language plpgsql set search_path=public as $$
declare e lm_enrollments; ident uuid; result jsonb:='[]'::jsonb; total int;
begin
 select * into e from lm_enrollments where id=p_enrollment for update;
 if not found or e.user_id is distinct from p_actor or e.status<>'active' then
  raise exception 'Necesitas una matrícula activa propia.';
 end if;
 total:=cardinality(p_sessions);
 if p_week is null or total is null or total not between 1 and 3
    or (select count(distinct s) from unnest(p_sessions) s)<>total then
  raise exception 'Elige entre una y tres clases diferentes de la misma semana.';
 end if;
 if (select count(distinct l.id) from lm_sessions s join lm_lessons l on l.id=s.lesson_id
     where s.id=any(p_sessions) and s.cohort_id=e.cohort_id and l.cohort_id=e.cohort_id and l.week_of=p_week)<>total then
  raise exception 'Selecciona un solo horario por clase, de tu nivel y de la misma semana.';
 end if;
 -- Lock both destinations and existing reservations in the same global order
 -- used by lm_reserve. Different students cannot take the last seat together.
 perform 1 from lm_sessions where id=any(p_sessions) or id in (
  select r.session_id from lm_reservations r join lm_sessions s on s.lesson_id=r.lesson_id
  where r.enrollment_id=e.id and s.id=any(p_sessions)
 ) order by id for update;
 for ident in select id from lm_sessions where id=any(p_sessions) order by id loop
  result:=result||jsonb_build_array(lm_reserve(p_actor,p_enrollment,ident));
 end loop;
 -- Any failure above rolls back every new booking/change and its audit entry.
 return jsonb_build_object('reservations',result,'count',total,'week',p_week);
end $$;
revoke all on function public.lm_reserve_week(uuid,uuid,date,uuid[]) from public,anon,authenticated;
grant execute on function public.lm_reserve_week(uuid,uuid,date,uuid[]) to service_role;
notify pgrst, 'reload schema';
