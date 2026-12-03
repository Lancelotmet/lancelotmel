-- Additive academy schema. All writes go through authenticated server endpoints.
begin;
create extension if not exists pgcrypto;
create table if not exists public.profiles (
 id uuid primary key references auth.users(id) on delete cascade, full_name text, email text,
 role text not null default 'student' check(role in ('student','instructor','admin','super_admin')),
 created_at timestamptz not null default now(), updated_at timestamptz not null default now()
);
alter table public.profiles enable row level security;
grant all on public.profiles to service_role;
insert into public.profiles(id,email,full_name) select id,email,raw_user_meta_data->>'full_name' from auth.users on conflict(id) do nothing;
create table if not exists public.lm_cohorts (
 id uuid primary key default gen_random_uuid(), name text not null, level text not null check(level in ('A1','B1')),
 starts_on date not null, ends_on date, timezone text not null default 'America/Bogota' check(timezone='America/Bogota'),
 status text not null default 'draft' check(status in ('draft','open','closed')), holidays date[] not null default '{}',
 promotion_threshold numeric check(promotion_threshold between 0 and 100), closed_at timestamptz,
 unique(level,starts_on), check(ends_on is null or ends_on>starts_on)
);
create table if not exists public.lm_periods (
 id uuid primary key default gen_random_uuid(), cohort_id uuid not null references public.lm_cohorts,
 ordinal int not null check(ordinal between 1 and 6), starts_on date not null, ends_on date not null, due_on date not null,
 unique(cohort_id,ordinal), check(ends_on>=starts_on)
);
create table if not exists public.lm_enrollments (
 id uuid primary key default gen_random_uuid(), created_at timestamptz not null default now(), campaign text not null default 'prom2027',
 user_id uuid references auth.users, cohort_id uuid not null references public.lm_cohorts,
 full_name text not null, email text not null, phone text not null, shift text not null check(shift in ('morning','evening')),
 preferences text not null default '', comment text not null default '', source text, utm jsonb not null default '{}',
 registration_status text not null default 'received' check(registration_status in ('received','contacted','closed')),
 status text not null default 'pending' check(status in ('pending','active','completed','cancelled')),
 accepted_at timestamptz not null default now(), terms_version text not null, privacy_path text not null default '/legal/privacy',
 request_key uuid not null unique, access_hash text not null, email_status text not null default 'not_due', email_sent_at timestamptz,
 unique(campaign,email,cohort_id)
);
create table if not exists public.lm_orders (
 id uuid primary key default gen_random_uuid(), enrollment_id uuid not null references public.lm_enrollments,
 period_id uuid not null references public.lm_periods, amount int not null check(amount in (120000,155000)),
 enrollment_fee int not null check(enrollment_fee in (0,35000)), monthly_fee int not null default 120000 check(monthly_fee=120000),
 status text not null default 'pending' check(status in ('pending','approved','rejected','refunded','cancelled','charged_back')),
 preference_id text, checkout_url text, checkout_claimed_at timestamptz, checkout_expires_at timestamptz, created_at timestamptz not null default now(), check(amount=enrollment_fee+monthly_fee),
 unique(enrollment_id,period_id)
);
alter table lm_orders add column if not exists checkout_claimed_at timestamptz;
alter table lm_orders add column if not exists checkout_expires_at timestamptz;
create table if not exists public.lm_payments (
 provider_id text primary key, order_id uuid not null references public.lm_orders, status text not null,
 amount numeric not null, provider_updated_at timestamptz not null, created_at timestamptz not null default now(), incident text
);
create table if not exists public.lm_coverage (
 enrollment_id uuid not null references public.lm_enrollments, period_id uuid not null references public.lm_periods,
 payment_id text not null references public.lm_payments, created_at timestamptz not null default now(), primary key(enrollment_id,period_id)
);
create table if not exists public.lm_subscriptions (
 id uuid primary key default gen_random_uuid(), enrollment_id uuid not null references public.lm_enrollments,
 provider_id text unique, status text not null default 'creating', next_payment_at timestamptz,
 authorized_at timestamptz not null default now(), consent_version text not null, start_period_id uuid references public.lm_periods,
 provider_updated_at timestamptz, checkout_url text
);
alter table lm_subscriptions drop constraint if exists lm_subscriptions_enrollment_id_key;
create unique index if not exists lm_one_subscription on lm_subscriptions(enrollment_id) where status not in ('cancelled','paused');
create table if not exists public.lm_teachers (
 cohort_id uuid references public.lm_cohorts, user_id uuid references auth.users, primary key(cohort_id,user_id)
);
create table if not exists public.lm_templates (
 id uuid primary key default gen_random_uuid(), cohort_id uuid not null references public.lm_cohorts,
 weekday int not null check(weekday between 1 and 6), lesson_number int not null check(lesson_number between 1 and 3),
 starts_at time not null, ends_at time not null, teacher_id uuid references auth.users, unique(cohort_id,weekday,starts_at),
 check(ends_at>starts_at), check(weekday<>6 or starts_at>='12:00')
);
create table if not exists public.lm_lessons (
 id uuid primary key default gen_random_uuid(), cohort_id uuid not null references public.lm_cohorts,
 week_of date not null, number int not null check(number between 1 and 3), title text not null, unit text not null default '',
 unique(cohort_id,week_of,number), unique(id,cohort_id)
);
create table if not exists public.lm_sessions (
 id uuid primary key default gen_random_uuid(), lesson_id uuid not null, cohort_id uuid not null,
 starts_at timestamptz not null, ends_at timestamptz not null, teacher_id uuid references auth.users, meet_url text,
 capacity int not null default 20 check(capacity between 1 and 20), status text not null default 'available' check(status in ('available','cancelled')),
 foreign key(lesson_id,cohort_id) references public.lm_lessons(id,cohort_id), unique(lesson_id,starts_at), check(ends_at>starts_at),
 check(meet_url is null or meet_url ~ '^https://meet\.google\.com/[a-z]{3}-[a-z]{4}-[a-z]{3}$')
);
create table if not exists public.lm_reservations (
 id uuid primary key default gen_random_uuid(), enrollment_id uuid not null references public.lm_enrollments,
 lesson_id uuid not null references public.lm_lessons, session_id uuid not null references public.lm_sessions,
 created_at timestamptz not null default now(), unique(enrollment_id,lesson_id)
);
create index if not exists lm_reservations_session on public.lm_reservations(session_id);
create table if not exists public.lm_attendance (
 enrollment_id uuid not null references public.lm_enrollments, lesson_id uuid not null references public.lm_lessons,
 session_id uuid not null references public.lm_sessions, attended boolean not null, actor uuid references auth.users,
 updated_at timestamptz not null default now(), reason text not null, primary key(enrollment_id,lesson_id)
);
create table if not exists public.lm_unlocks (
 enrollment_id uuid not null references public.lm_enrollments, lesson_id uuid not null references public.lm_lessons,
 actor uuid references auth.users, reason text not null, created_at timestamptz not null default now(), primary key(enrollment_id,lesson_id)
);
create table if not exists public.lm_resources (
 id uuid primary key default gen_random_uuid(), lesson_id uuid not null references public.lm_lessons, title text not null,
 instructions text not null default '', kind text not null check(kind in ('pdf','presentation','image','audio','video','html','file')),
 storage_path text not null unique, mime text not null, size_bytes bigint not null check(size_bytes>0 and size_bytes<=104857600),
 published boolean not null default false, downloadable boolean not null default false, created_at timestamptz not null default now()
);
create table if not exists public.lm_activity_progress (
 enrollment_id uuid references public.lm_enrollments, resource_id uuid references public.lm_resources,
 progress int not null check(progress between 0 and 100), result jsonb, updated_at timestamptz not null default now(), primary key(enrollment_id,resource_id)
);
create table if not exists public.lm_exams (
 id uuid primary key default gen_random_uuid(), cohort_id uuid not null references public.lm_cohorts, title text not null,
 opens_at timestamptz not null, closes_at timestamptz not null, duration_minutes int check(duration_minutes>0),
 pass_score numeric check(pass_score between 0 and 100), version int not null default 1, questions jsonb not null default '[]',
 published boolean not null default false, promotion_required boolean not null default false, check(closes_at>opens_at)
);
create table if not exists public.lm_attempts (
 id uuid primary key default gen_random_uuid(), enrollment_id uuid not null references public.lm_enrollments,
 exam_id uuid not null references public.lm_exams, version int not null, snapshot jsonb not null,
 started_at timestamptz not null default now(), deadline timestamptz not null, submitted_at timestamptz,
 answers jsonb not null default '{}', score numeric, status text not null default 'active' check(status in ('active','submitted','expired'))
);
create unique index if not exists lm_one_active_attempt on public.lm_attempts(enrollment_id,exam_id) where status='active';
create table if not exists public.lm_promotions (
 enrollment_id uuid primary key references public.lm_enrollments, decision text not null check(decision in ('review_pending','promoted','not_promoted')),
 reason text not null, actor uuid references auth.users, updated_at timestamptz not null default now()
);
create table if not exists public.lm_audit (
 id bigint generated always as identity primary key, created_at timestamptz not null default now(), actor uuid,
 action text not null, entity_id text, before_data jsonb, after_data jsonb, reason text
);
create index if not exists lm_enrollment_user on public.lm_enrollments(user_id);
create index if not exists lm_enrollment_created on public.lm_enrollments(created_at);
create index if not exists lm_sessions_cohort on public.lm_sessions(cohort_id,starts_at);

-- API uses service role. No anonymous or browser access, including exam answer keys.
do $$ declare t text; begin
 for t in select tablename from pg_tables where schemaname='public' and tablename like 'lm\_%' escape '\' loop
  execute format('alter table public.%I enable row level security',t);
  execute format('revoke all on public.%I from anon, authenticated',t);
  execute format('grant all on public.%I to service_role',t);
 end loop;
end $$;
insert into storage.buckets(id,name,public,file_size_limit) values('academy-private','academy-private',false,104857600) on conflict(id) do update set public=false;

create or replace function public.lm_staff(p_actor uuid,p_cohort uuid) returns boolean language sql stable set search_path=public as $$
 select exists(select 1 from profiles where id=p_actor and role in ('admin','super_admin')) or exists(select 1 from lm_teachers where user_id=p_actor and cohort_id=p_cohort)
$$;
create or replace function public.lm_admin(p_actor uuid) returns boolean language sql stable set search_path=public as $$
 select exists(select 1 from profiles where id=p_actor and role in ('admin','super_admin'))
$$;

create or replace function public.lm_reserve(p_actor uuid,p_enrollment uuid,p_session uuid,p_exception text default null) returns uuid
language plpgsql set search_path=public as $$
declare e lm_enrollments; s lm_sessions; old_s lm_sessions; r lm_reservations; result uuid; monday timestamptz; privileged boolean;
begin
 select * into e from lm_enrollments where id=p_enrollment for update;
 if not found then raise exception 'Matrícula no encontrada.'; end if;
 privileged := lm_staff(p_actor,e.cohort_id) and length(trim(coalesce(p_exception,'')))>=10;
 if not privileged and (e.user_id is distinct from p_actor or e.status<>'active') then raise exception 'Necesitas una matrícula activa propia.'; end if;
 select * into s from lm_sessions where id=p_session;
 if not found or s.cohort_id<>e.cohort_id or s.status<>'available' or s.starts_at<=now() then raise exception 'Sesión no disponible para tu cohorte.'; end if;
 select * into r from lm_reservations where enrollment_id=e.id and lesson_id=s.lesson_id;
 if r.session_id=s.id then return r.id; end if;
 -- Stable lock order avoids deadlocks between opposite moves.
 perform 1 from lm_sessions where id in(s.id,r.session_id) order by id for update;
 select * into s from lm_sessions where id=p_session;
 if s.status<>'available' then raise exception 'La sesión ya no está disponible.'; end if;
 if exists(select 1 from lm_attendance where enrollment_id=e.id and lesson_id=s.lesson_id and attended) then raise exception 'Ya cursaste esta lección.'; end if;
 if r.id is not null then
  select * into old_s from lm_sessions where id=r.session_id;
  if not privileged and (old_s.starts_at-now()<interval '24 hours' or s.starts_at-now()<interval '24 hours') then raise exception 'Deben faltar al menos 24 horas para ambas sesiones. Tu reserva se conserva.'; end if;
 else
  monday:=date_trunc('week',s.starts_at at time zone 'America/Bogota') at time zone 'America/Bogota';
  if not privileged and not(now()>=monday-interval '7 days' and now()<monday) then raise exception 'Programa durante la semana anterior, de lunes a domingo. Para excepciones contacta al centro.'; end if;
 end if;
 if (select count(*) from lm_reservations where session_id=s.id)>=s.capacity then raise exception 'Esta sesión está completa. Tu reserva anterior se conserva.'; end if;
 insert into lm_reservations(enrollment_id,lesson_id,session_id) values(e.id,s.lesson_id,s.id)
 on conflict(enrollment_id,lesson_id) do update set session_id=excluded.session_id returning id into result;
 insert into lm_audit(actor,action,entity_id,before_data,after_data,reason) values(p_actor,'reservation',result::text,to_jsonb(r),jsonb_build_object('session_id',s.id),p_exception);
 return result;
end $$;

create or replace function public.lm_mark_attendance(p_actor uuid,p_reservation uuid,p_attended boolean,p_reason text) returns void
language plpgsql set search_path=public as $$
declare r lm_reservations; s lm_sessions; previous jsonb;
begin
 select * into r from lm_reservations where id=p_reservation for update;
 select * into s from lm_sessions where id=r.session_id;
 if not lm_staff(p_actor,s.cohort_id) or length(trim(p_reason))<5 then raise exception 'Sin permiso o motivo de asistencia.'; end if;
 if s.starts_at>now() then raise exception 'No puedes confirmar asistencia antes de la clase.'; end if;
 select to_jsonb(a) into previous from lm_attendance a where enrollment_id=r.enrollment_id and lesson_id=r.lesson_id;
 insert into lm_attendance(enrollment_id,lesson_id,session_id,attended,actor,reason) values(r.enrollment_id,r.lesson_id,r.session_id,p_attended,p_actor,p_reason)
 on conflict(enrollment_id,lesson_id) do update set attended=excluded.attended,actor=p_actor,reason=p_reason,updated_at=now(),session_id=r.session_id;
 insert into lm_audit(actor,action,entity_id,before_data,after_data,reason) values(p_actor,'attendance',r.id::text,previous,jsonb_build_object('attended',p_attended),p_reason);
end $$;

create or replace function public.lm_exam_action(p_actor uuid,p_enrollment uuid,p_exam uuid,p_action text,p_answers jsonb default '{}') returns jsonb
language plpgsql set search_path=public as $$
declare e lm_enrollments; x lm_exams; a lm_attempts; points numeric:=0; total numeric:=0; q jsonb; result_score numeric;
begin
 select * into e from lm_enrollments where id=p_enrollment and user_id=p_actor for update;
 if not found or e.status not in ('active','completed') then raise exception 'Matrícula no autorizada.'; end if;
 select * into x from lm_exams where id=p_exam and cohort_id=e.cohort_id and published;
 if not found or now()<x.opens_at or now()>=x.closes_at then raise exception 'La evaluación está fuera de su ventana de presentación.'; end if;
 update lm_attempts set status='expired' where enrollment_id=e.id and exam_id=x.id and status='active' and deadline<=now();
 select * into a from lm_attempts where enrollment_id=e.id and exam_id=x.id and status='active' for update;
 if p_action='start' and a.id is null then
  if jsonb_array_length(x.questions)=0 then raise exception 'La evaluación no tiene preguntas publicadas.'; end if;
  insert into lm_attempts(enrollment_id,exam_id,version,snapshot,deadline) values(e.id,x.id,x.version,x.questions,least(x.closes_at,coalesce(now()+make_interval(mins=>x.duration_minutes),x.closes_at))) returning * into a;
 elsif p_action in ('save','submit') then
  if a.id is null or now()>=least(a.deadline,x.closes_at) then raise exception 'El intento ha finalizado.'; end if;
  if p_action='submit' then
   for q in select value from jsonb_array_elements(a.snapshot) loop
    total:=total+coalesce((q->>'points')::numeric,1);
    if p_answers->>(q->>'id')=q->>'answer' then points:=points+coalesce((q->>'points')::numeric,1); end if;
   end loop;
   result_score:=case when total>0 then round(points*100/total,2) else 0 end;
  end if;
  update lm_attempts set answers=p_answers,status=case when p_action='submit' then 'submitted' else 'active' end,
   score=case when p_action='submit' then result_score else null end,submitted_at=case when p_action='submit' then now() else null end where id=a.id returning * into a;
 elsif p_action<>'start' then raise exception 'Acción no válida.';
 end if;
 return (to_jsonb(a)-'snapshot') || jsonb_build_object('questions',(select jsonb_agg(value-'answer') from jsonb_array_elements(a.snapshot)));
end $$;

create or replace function public.lm_generate_calendar(p_actor uuid,p_cohort uuid) returns int
language plpgsql set search_path=public as $$
declare c lm_cohorts; d date; t lm_templates; l uuid; n int:=0;
begin
 if not lm_admin(p_actor) then raise exception 'Solo administración puede generar el calendario.'; end if;
 select * into c from lm_cohorts where id=p_cohort for update;
 if c.ends_on is null then raise exception 'Configura el fin del semestre primero.'; end if;
 for d in select generate_series(c.starts_on,c.ends_on,interval '1 day')::date loop
  if d=any(c.holidays) then continue; end if;
  for t in select * from lm_templates where cohort_id=c.id and weekday=extract(isodow from d) loop
   insert into lm_lessons(cohort_id,week_of,number,title) values(c.id,date_trunc('week',d)::date,t.lesson_number,'Clase '||t.lesson_number)
   on conflict(cohort_id,week_of,number) do update set number=excluded.number returning id into l;
   insert into lm_sessions(lesson_id,cohort_id,starts_at,ends_at,teacher_id) values(l,c.id,(d+t.starts_at) at time zone c.timezone,(d+t.ends_at) at time zone c.timezone,t.teacher_id)
   on conflict(lesson_id,starts_at) do nothing;
   n:=n+1;
  end loop;
 end loop;
 insert into lm_audit(actor,action,entity_id,reason) values(p_actor,'generate_calendar',c.id::text,'Plantillas y festivos de la cohorte');
 return n;
end $$;

create or replace function public.lm_create_order(p_enrollment uuid) returns jsonb language plpgsql set search_path=public as $$
declare e lm_enrollments; p lm_periods; o lm_orders; fee int;
begin
 select * into e from lm_enrollments where id=p_enrollment for update;
 if not found or e.status not in ('pending','active') then raise exception 'Matrícula no disponible.'; end if;
 if exists(select 1 from lm_subscriptions where enrollment_id=e.id and status not in ('cancelled','paused')) then raise exception 'Hay una suscripción en proceso o activa. Cancélala y concilia sus pagos antes de un pago manual.'; end if;
 select p1.* into p from lm_periods p1 join lm_cohorts c on c.id=p1.cohort_id where p1.cohort_id=e.cohort_id and c.status='open'
 and c.ends_on is not null and not exists(select 1 from lm_coverage where enrollment_id=e.id and period_id=p1.id) order by ordinal limit 1;
 if p.id is null then raise exception 'No hay un período pendiente configurado. Contacta al centro.'; end if;
 fee:=case when exists(select 1 from lm_orders where enrollment_id=e.id and status='approved' and enrollment_fee=35000) then 0 else 35000 end;
 insert into lm_orders(enrollment_id,period_id,amount,enrollment_fee) values(e.id,p.id,120000+fee,fee) on conflict(enrollment_id,period_id) do nothing;
 select * into o from lm_orders where enrollment_id=e.id and period_id=p.id;
 return to_jsonb(o);
end $$;

create or replace function public.lm_apply_payment(p_order uuid,p_payment text,p_status text,p_amount numeric,p_updated timestamptz) returns jsonb
language plpgsql set search_path=public as $$
declare o lm_orders; old lm_payments; covered text;
begin
 select * into o from lm_orders where id=p_order for update;
 if not found or p_amount<>o.amount then raise exception 'El importe no coincide con la orden.'; end if;
 select * into old from lm_payments where provider_id=p_payment;
 if old.order_id is not null and old.order_id<>o.id then raise exception 'Pago vinculado a otra orden.'; end if;
 if old.provider_updated_at>=p_updated then return jsonb_build_object('duplicate',true); end if;
 insert into lm_payments(provider_id,order_id,status,amount,provider_updated_at) values(p_payment,o.id,p_status,p_amount,p_updated)
 on conflict(provider_id) do update set status=p_status,provider_updated_at=p_updated;
 if p_status='approved' then
  select payment_id into covered from lm_coverage where enrollment_id=o.enrollment_id and period_id=o.period_id;
  if covered is not null and covered<>p_payment then
   update lm_payments set incident='duplicate_period_payment' where provider_id=p_payment;
  else
   insert into lm_coverage(enrollment_id,period_id,payment_id) values(o.enrollment_id,o.period_id,p_payment) on conflict do nothing;
   update lm_orders set status='approved' where id=o.id;
   update lm_enrollments set status='active',email_status=case when email_status='not_due' then 'pending' else email_status end where id=o.enrollment_id;
  end if;
 elsif p_status in ('refunded','charged_back') then
  update lm_payments set incident='financial_review_required' where provider_id=p_payment;
  update lm_orders set status=p_status where id=o.id and exists(select 1 from lm_coverage where payment_id=p_payment);
 elsif p_status in ('rejected','cancelled') and o.status<>'approved' then
  update lm_orders set status=p_status where id=o.id;
 end if;
 return jsonb_build_object('enrollment_id',o.enrollment_id,'status',p_status);
end $$;

-- No SECURITY DEFINER public entrypoints: even RPCs are service-only.
create or replace function public.lm_claim_checkout(p_order uuid) returns jsonb language plpgsql set search_path=public as $$
declare o lm_orders;
begin
 select * into o from lm_orders where id=p_order for update;
 if o.status='approved' then raise exception 'Este período ya está pagado.'; end if;
 if o.checkout_url is not null and o.checkout_expires_at>now() then return to_jsonb(o); end if;
 if o.checkout_claimed_at is not null and o.checkout_url is null then raise exception 'El checkout está en conciliación. Tu orden está guardada; contacta al centro.'; end if;
 update lm_orders set checkout_claimed_at=now(),checkout_expires_at=now()+interval '24 hours',checkout_url=null,preference_id=null where id=p_order returning * into o;
 return to_jsonb(o);
end $$;
create or replace function public.lm_occupancy(p_cohorts uuid[]) returns table(session_id uuid,occupied bigint) language sql stable set search_path=public as $$
 select s.id,count(r.id) from lm_sessions s left join lm_reservations r on r.session_id=s.id where s.cohort_id=any(p_cohorts) group by s.id
$$;
create or replace function public.lm_manage(p_actor uuid,p_input jsonb) returns void language plpgsql set search_path=public as $$
declare a text:=p_input->>'action'; ident uuid:=nullif(p_input->>'id','')::uuid; cohort uuid; previous jsonb; x lm_exams; e lm_enrollments; threshold numeric; q jsonb;
begin
 if a in ('cohort','period','template','registration','close','teacher') and not lm_admin(p_actor) then raise exception 'Solo administración puede realizar esta acción.'; end if;
 if a='cohort' then
  select to_jsonb(c) into previous from lm_cohorts c where id=ident for update;
  if (p_input->>'ends_on')::date < (select max(ends_on) from lm_periods where cohort_id=ident) then raise exception 'El fin no puede excluir períodos contratados.'; end if;
  update lm_cohorts set name=p_input->>'name',ends_on=(p_input->>'ends_on')::date,status=p_input->>'status',holidays=array(select jsonb_array_elements_text(p_input->'holidays')::date),promotion_threshold=(p_input->>'promotion_threshold')::numeric where id=ident;
 elsif a='period' then
  select to_jsonb(p),cohort_id into previous,cohort from lm_periods p where id=ident for update;
  if exists(select 1 from lm_orders where period_id=ident) then raise exception 'Un período con órdenes no se puede modificar.'; end if;
  if exists(select 1 from lm_periods where cohort_id=cohort and id<>ident and daterange(starts_on,ends_on,'[]') && daterange((p_input->>'starts_on')::date,(p_input->>'ends_on')::date,'[]')) then raise exception 'Los períodos no pueden superponerse.'; end if;
  if not exists(select 1 from lm_cohorts where id=cohort and starts_on<=(p_input->>'starts_on')::date and ends_on>=(p_input->>'ends_on')::date) then raise exception 'Período fuera del semestre.'; end if;
  update lm_periods set starts_on=(p_input->>'starts_on')::date,ends_on=(p_input->>'ends_on')::date,due_on=(p_input->>'due_on')::date where id=ident;
 elsif a='template' then
  select to_jsonb(t) into previous from lm_templates t where id=ident;
  update lm_templates set weekday=(p_input->>'weekday')::int,lesson_number=(p_input->>'lesson_number')::int,starts_at=(p_input->>'starts_at')::time,ends_at=(p_input->>'ends_at')::time,teacher_id=(p_input->>'teacher_id')::uuid where id=ident;
 elsif a='session' then
  select to_jsonb(s),cohort_id into previous,cohort from lm_sessions s where id=ident for update;
  if not lm_staff(p_actor,cohort) then raise exception 'Sesión fuera de tu alcance.'; end if;
  if (p_input->>'capacity')::int<(select count(*) from lm_reservations where session_id=ident) then raise exception 'La capacidad no puede ser inferior a las reservas actuales.'; end if;
  update lm_sessions set meet_url=p_input->>'meet_url',teacher_id=(p_input->>'teacher_id')::uuid,status=p_input->>'status',capacity=(p_input->>'capacity')::int where id=ident;
 elsif a='lesson' then
  select to_jsonb(l),cohort_id into previous,cohort from lm_lessons l where id=ident;
  if not lm_staff(p_actor,cohort) then raise exception 'Lección fuera de tu alcance.'; end if;
  update lm_lessons set title=p_input->>'title',unit=p_input->>'unit' where id=ident;
 elsif a='registration' then
  select to_jsonb(e1) into previous from lm_enrollments e1 where id=ident;
  update lm_enrollments set registration_status=p_input->>'status' where id=ident;
 elsif a='resource' then
  select l.cohort_id,to_jsonb(r) into cohort,previous from lm_resources r join lm_lessons l on l.id=r.lesson_id where r.id=ident;
  if not lm_staff(p_actor,cohort) then raise exception 'Recurso fuera de tu alcance.'; end if;
  update lm_resources set title=p_input->>'title',instructions=p_input->>'instructions',published=(p_input->>'published')::boolean,downloadable=(p_input->>'downloadable')::boolean where id=ident;
 elsif a='unlock' then
  select * into e from lm_enrollments where id=(p_input->>'enrollmentId')::uuid;
  if not lm_staff(p_actor,e.cohort_id) or not exists(select 1 from lm_lessons where id=(p_input->>'lessonId')::uuid and cohort_id=e.cohort_id) then raise exception 'Autorización fuera de tu alcance.'; end if;
  insert into lm_unlocks(enrollment_id,lesson_id,actor,reason) values(e.id,(p_input->>'lessonId')::uuid,p_actor,p_input->>'reason') on conflict(enrollment_id,lesson_id) do update set actor=p_actor,reason=p_input->>'reason';
 elsif a='exam' then
  cohort:=(p_input->>'cohortId')::uuid;
  if not lm_staff(p_actor,cohort) then raise exception 'Evaluación fuera de tu alcance.'; end if;
  if ident is not null then
   select * into x from lm_exams where id=ident and cohort_id=cohort for update;
   if not found then raise exception 'Evaluación no encontrada.'; end if;
   previous:=to_jsonb(x);
  else ident:=gen_random_uuid(); end if;
  if (select count(*) from jsonb_array_elements(p_input->'questions'))<>(select count(distinct value->>'id') from jsonb_array_elements(p_input->'questions')) then raise exception 'Cada pregunta necesita un identificador único.'; end if;
  for q in select value from jsonb_array_elements(p_input->'questions') loop
   if not (q->'options') ? (q->>'answer') then raise exception 'La respuesta correcta debe existir entre las opciones.'; end if;
  end loop;
  insert into lm_exams(id,cohort_id,title,opens_at,closes_at,duration_minutes,pass_score,questions,published,promotion_required)
  values(ident,cohort,p_input->>'title',(p_input->>'opens_at')::timestamptz,(p_input->>'closes_at')::timestamptz,(p_input->>'duration_minutes')::int,(p_input->>'pass_score')::numeric,p_input->'questions',(p_input->>'published')::boolean,(p_input->>'promotion_required')::boolean)
  on conflict(id) do update set title=excluded.title,opens_at=excluded.opens_at,closes_at=excluded.closes_at,duration_minutes=excluded.duration_minutes,pass_score=excluded.pass_score,questions=excluded.questions,published=excluded.published,promotion_required=excluded.promotion_required,version=lm_exams.version+1;
 elsif a='close' then
  update lm_cohorts set closed_at=now(),status='closed' where id=(p_input->>'cohortId')::uuid and ends_on<(now() at time zone 'America/Bogota')::date;
  if not found then raise exception 'El cierre académico requiere finalizar el semestre.'; end if;
 elsif a='teacher' then
  insert into lm_teachers(cohort_id,user_id) values((p_input->>'cohortId')::uuid,(p_input->>'userId')::uuid) on conflict do nothing;
 elsif a='promotion' then
  select * into e from lm_enrollments where id=(p_input->>'enrollmentId')::uuid;
  if not lm_staff(p_actor,e.cohort_id) then raise exception 'Matrícula fuera de tu alcance.'; end if;
  if p_input->>'decision'='promoted' then
   select promotion_threshold into threshold from lm_cohorts where id=e.cohort_id and closed_at is not null;
   if threshold is null or not exists(select 1 from lm_exams where cohort_id=e.cohort_id and promotion_required) then raise exception 'Revisión pendiente: faltan cierre, criterios o evaluaciones requeridas.'; end if;
   if exists(select 1 from lm_exams ex where cohort_id=e.cohort_id and promotion_required and coalesce((select max(score) from lm_attempts where enrollment_id=e.id and exam_id=ex.id and status='submitted'),-1)<greatest(threshold,coalesce(ex.pass_score,threshold))) then raise exception 'No alcanza el nivel académico requerido. No puede promocionar.'; end if;
  end if;
  insert into lm_promotions(enrollment_id,decision,reason,actor) values(e.id,p_input->>'decision',p_input->>'reason',p_actor) on conflict(enrollment_id) do update set decision=excluded.decision,reason=excluded.reason,actor=p_actor,updated_at=now();
 else raise exception 'Acción no permitida.';
 end if;
 insert into lm_audit(actor,action,entity_id,before_data,after_data,reason) values(p_actor,a,coalesce(ident::text,p_input->>'enrollmentId',p_input->>'cohortId'),previous,p_input,p_input->>'reason');
end $$;
create or replace function public.lm_has_resource(p_user uuid,p_resource uuid) returns boolean language sql stable set search_path=public as $$
 select exists(select 1 from lm_resources r join lm_lessons l on l.id=r.lesson_id where r.id=p_resource and (
 lm_staff(p_user,l.cohort_id) or (r.published and exists(select 1 from lm_enrollments e where e.user_id=p_user and e.cohort_id=l.cohort_id and (
 exists(select 1 from lm_attendance a where a.enrollment_id=e.id and a.lesson_id=l.id and a.attended) or
 exists(select 1 from lm_unlocks u where u.enrollment_id=e.id and u.lesson_id=l.id)
 )))))
$$;
create table if not exists public.lm_rate_limits (key text primary key,window_at timestamptz not null default now(),hits int not null default 1);
alter table lm_rate_limits enable row level security;
revoke all on lm_rate_limits from anon,authenticated;
grant all on lm_rate_limits to service_role;
create or replace function public.lm_rate_limit(p_key text,p_limit int) returns boolean language plpgsql set search_path=public as $$
declare n int; begin
 insert into lm_rate_limits(key) values(p_key) on conflict(key) do update set
 hits=case when lm_rate_limits.window_at<now()-interval '15 minutes' then 1 else lm_rate_limits.hits+1 end,
 window_at=case when lm_rate_limits.window_at<now()-interval '15 minutes' then now() else lm_rate_limits.window_at end returning hits into n;
 return n<=p_limit;
end $$;
create or replace function public.lm_claim_subscription(p_enrollment uuid,p_consent text) returns jsonb language plpgsql set search_path=public as $$
declare e lm_enrollments; p lm_periods; s lm_subscriptions;
begin
 select * into e from lm_enrollments where id=p_enrollment for update;
 if e.status<>'active' then raise exception 'Primero debe acreditarse tu pago inicial.'; end if;
 select * into s from lm_subscriptions where enrollment_id=e.id order by authorized_at desc limit 1;
 if s.id is not null and s.status not in ('cancelled','paused') then
  if s.provider_id is not null then return to_jsonb(s); end if;
  raise exception 'La autorización está en proceso de conciliación. Contacta al centro antes de reintentar.';
 end if;
 if exists(select 1 from lm_orders where enrollment_id=e.id and status='pending') then raise exception 'Hay un pago manual pendiente. Debe resolverse antes de autorizar recurrencia.'; end if;
 select p1.* into p from lm_periods p1 where cohort_id=e.cohort_id and not exists(select 1 from lm_coverage where enrollment_id=e.id and period_id=p1.id) order by ordinal limit 1;
 if p.id is null or p.ordinal=1 or p.starts_on<=(now() at time zone 'America/Bogota')::date then raise exception 'Primero paga el período actual; solo se autoriza recurrencia para períodos futuros no cubiertos.'; end if;
 insert into lm_subscriptions(enrollment_id,consent_version,start_period_id) values(e.id,p_consent,p.id) returning * into s;
 return to_jsonb(s);
end $$;
create or replace function public.lm_recurring_order(p_subscription uuid,p_period uuid) returns uuid language plpgsql set search_path=public as $$
declare s lm_subscriptions; e lm_enrollments; p lm_periods; result uuid;
begin
 select * into s from lm_subscriptions where id=p_subscription;
 select * into e from lm_enrollments where id=s.enrollment_id for update;
 select * into p from lm_periods where id=p_period and cohort_id=e.cohort_id;
 if p.id is null or p.ordinal=1 then raise exception 'Período recurrente inválido.'; end if;
 insert into lm_orders(enrollment_id,period_id,amount,enrollment_fee) values(e.id,p.id,120000,0) on conflict(enrollment_id,period_id) do nothing;
 select id into result from lm_orders where enrollment_id=e.id and period_id=p.id;
 return result;
end $$;
do $$ declare f record; begin
 for f in select oid::regprocedure as signature from pg_proc where pronamespace='public'::regnamespace and proname like 'lm\_%' escape '\' loop
  execute format('revoke all on function %s from public, anon, authenticated',f.signature);
  execute format('grant execute on function %s to service_role',f.signature);
 end loop;
end $$;

insert into lm_cohorts(name,level,starts_on) values('A1 · Semestre 2027','A1','2027-01-05'),('B1 · Semestre 2027','B1','2027-01-05') on conflict do nothing;
-- Initial six-month coverage, visible before checkout and configurable by administration.
update lm_cohorts set ends_on='2027-07-04',status='open' where starts_on='2027-01-05' and ends_on is null;
insert into lm_periods(cohort_id,ordinal,starts_on,ends_on,due_on)
select c.id,n,('2027-01-05'::date+make_interval(months=>n-1))::date,('2027-01-05'::date+make_interval(months=>n)-interval '1 day')::date,('2027-01-05'::date+make_interval(months=>n-1))::date
from lm_cohorts c cross join generate_series(1,6) n where c.starts_on='2027-01-05' on conflict do nothing;
insert into lm_templates(cohort_id,weekday,lesson_number,starts_at,ends_at)
select c.id,d,(d+1)/2,h.start_time,h.start_time+interval '1 hour' from lm_cohorts c cross join generate_series(1,5) d
cross join lateral (values(case when c.level='A1' then time '07:00' else time '08:00' end),(case when c.level='A1' then time '18:00' else time '19:00' end)) h(start_time)
where c.starts_on='2027-01-05' on conflict do nothing;
insert into lm_templates(cohort_id,weekday,lesson_number,starts_at,ends_at)
select id,6,3,case when level='A1' then time '14:00' else time '15:00' end,case when level='A1' then time '15:00' else time '16:00' end from lm_cohorts where starts_on='2027-01-05' on conflict do nothing;
notify pgrst,'reload schema';
commit;
