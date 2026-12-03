-- Student contact corrections do not change identity, enrollment or payment state.
begin;
create or replace function public.lm_update_student(p_actor uuid,p_input jsonb)
returns void language plpgsql set search_path=public as $$
declare previous lm_enrollments; updated lm_enrollments;
begin
 if not lm_admin(p_actor) then raise exception 'Solo administración puede corregir los datos del estudiante.'; end if;
 if length(trim(coalesce(p_input->>'reason','')))<10 then raise exception 'Escribe el motivo de la corrección.'; end if;
 select * into previous from lm_enrollments where id=(p_input->>'id')::uuid for update;
 if not found then raise exception 'Estudiante no encontrado.'; end if;
 update lm_enrollments set full_name=p_input->>'full_name',phone=p_input->>'phone',shift=p_input->>'shift',
  preferences=p_input->>'preferences',comment=p_input->>'comment' where id=previous.id returning * into updated;
 insert into lm_audit(actor,action,entity_id,before_data,after_data,reason)
 values(p_actor,'student_contact_correction',previous.id::text,
  jsonb_build_object('full_name',previous.full_name,'phone',previous.phone,'shift',previous.shift,'preferences',previous.preferences,'comment',previous.comment),
  jsonb_build_object('full_name',updated.full_name,'phone',updated.phone,'shift',updated.shift,'preferences',updated.preferences,'comment',updated.comment),p_input->>'reason');
end $$;
revoke all on function public.lm_update_student(uuid,jsonb) from public,anon,authenticated;
grant execute on function public.lm_update_student(uuid,jsonb) to service_role;
notify pgrst,'reload schema';
commit;
