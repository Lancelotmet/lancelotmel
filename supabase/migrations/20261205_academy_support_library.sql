begin;
create table if not exists public.lm_support_resources(id text primary key,slug text not null unique,published_version int,created_at timestamptz not null default now());
create table if not exists public.lm_support_versions(resource_id text references lm_support_resources on delete cascade,version int not null check(version>0),status text not null check(status in('draft','review','published')),document jsonb not null,created_by uuid references auth.users,created_at timestamptz not null default now(),primary key(resource_id,version));
create table if not exists public.lm_support_favorites(user_id uuid references auth.users on delete cascade,resource_id text references lm_support_resources on delete cascade,entry_id text not null default '',created_at timestamptz not null default now(),primary key(user_id,resource_id,entry_id));
create table if not exists public.lm_support_progress(user_id uuid references auth.users on delete cascade,resource_id text references lm_support_resources on delete cascade,version int not null,started_at timestamptz not null default now(),updated_at timestamptz not null default now(),completed_at timestamptz,position jsonb not null default '{}',primary key(user_id,resource_id,version));
create table if not exists public.lm_support_runs(id uuid primary key default gen_random_uuid(),user_id uuid not null references auth.users on delete cascade,resource_id text not null,version int not null,help jsonb not null default '{}',created_at timestamptz not null default now(),foreign key(resource_id,version) references lm_support_versions);
create table if not exists public.lm_support_attempts(id uuid primary key,user_id uuid not null references auth.users on delete cascade,run_id uuid not null references lm_support_runs on delete cascade,question_id text not null,answer text not null,correct boolean not null,assistance text not null check(assistance in('independent','hinted','revealed')),help_count int not null default 0,created_at timestamptz not null default now());
create table if not exists public.lm_support_preferences(user_id uuid primary key references auth.users on delete cascade,settings jsonb not null default '{}',updated_at timestamptz not null default now());
create table if not exists public.lm_support_taxonomy(id text primary key,axis text not null,label text not null,active boolean not null default true);
create table if not exists public.lm_support_media(id text primary key,path text not null,mime text not null,alt text not null,source text not null,sha256 text,created_at timestamptz not null default now());
do $$ declare t text; begin foreach t in array array['lm_support_resources','lm_support_versions','lm_support_favorites','lm_support_progress','lm_support_runs','lm_support_attempts','lm_support_preferences','lm_support_taxonomy','lm_support_media'] loop execute format('alter table %I enable row level security',t);execute format('revoke all on %I from anon, authenticated',t);execute format('grant all on %I to service_role',t);end loop;end $$;
create index if not exists lm_support_attempts_run on lm_support_attempts(run_id,question_id);
create or replace function public.lm_support_access(p_user uuid) returns boolean language sql stable set search_path=public as $$
 select exists(select 1 from lm_enrollments e join lm_coverage c on c.enrollment_id=e.id join lm_payments p on p.provider_id=c.payment_id join lm_orders o on o.id=p.order_id
 where e.user_id=p_user and e.status in('active','completed') and o.enrollment_id=e.id and p.status='approved' and o.status='approved')
$$;
create or replace function public.lm_support_record(p_user uuid,p_run uuid,p_action text,p_question text default null,p_payload jsonb default '{}') returns jsonb language plpgsql set search_path=public as $$
declare r lm_support_runs; hints int; row lm_support_attempts; aid text;
begin
 if not lm_support_access(p_user) then raise exception 'La biblioteca requiere una matrícula con pago acreditado.';end if;
 select * into r from lm_support_runs where id=p_run and user_id=p_user for update;
 if not found then raise exception 'Práctica no encontrada. Vuelve a abrir el recurso.';end if;
 hints:=coalesce((r.help->>p_question)::int,0);
 if p_action='hint' then hints:=least(5,hints+1);update lm_support_runs set help=jsonb_set(help,array[p_question],to_jsonb(hints),true) where id=r.id;return jsonb_build_object('helpCount',hints);end if;
 if p_action='reveal' then update lm_support_runs set help=jsonb_set(help,array[p_question],'5'::jsonb,true) where id=r.id;return jsonb_build_object('helpCount',5);end if;
 if p_action<>'answer' then raise exception 'Acción de práctica no válida.';end if;
 aid:=case when hints>=5 then 'revealed' when hints>0 then 'hinted' else 'independent' end;
 insert into lm_support_attempts(id,user_id,run_id,question_id,answer,correct,assistance,help_count) values((p_payload->>'requestId')::uuid,p_user,r.id,p_question,p_payload->>'answer',(p_payload->>'correct')::boolean,aid,hints) on conflict(id) do nothing;
 select * into row from lm_support_attempts where id=(p_payload->>'requestId')::uuid and user_id=p_user and run_id=r.id and question_id=p_question;
 if not found then raise exception 'Identificador de intento no válido.';end if;
 update lm_support_progress set updated_at=now() where user_id=p_user and resource_id=r.resource_id and version=r.version;
 return jsonb_build_object('correct',row.correct,'assistance',row.assistance,'helpCount',row.help_count);
end $$;
revoke all on function public.lm_support_access(uuid) from public,anon,authenticated;
revoke all on function public.lm_support_record(uuid,uuid,text,text,jsonb) from public,anon,authenticated;
grant execute on function public.lm_support_access(uuid) to service_role;
grant execute on function public.lm_support_record(uuid,uuid,text,text,jsonb) to service_role;
create or replace function public.lm_support_save(p_user uuid,p_documents jsonb) returns jsonb language plpgsql set search_path=public as $$
declare doc jsonb; current_doc jsonb; rid text; ver int; result jsonb:='[]';
begin
 if not exists(select 1 from profiles where id=p_user and role in('admin','super_admin')) then raise exception 'Solo administración puede publicar.';end if;
 perform pg_advisory_xact_lock(hashtext('lm_support_catalog'));
 for doc in select value from jsonb_array_elements(p_documents) loop
  rid:=doc->>'id';
  insert into lm_support_resources(id,slug) values(rid,doc->>'slug') on conflict(id) do update set slug=excluded.slug;
  select version,document into ver,current_doc from lm_support_versions where resource_id=rid order by version desc limit 1;
  if (current_doc-'contentVersion')=(doc-'contentVersion') then result:=result||jsonb_build_object('id',rid,'version',ver,'unchanged',true);continue;end if;
  ver:=coalesce(ver,0)+1;doc:=jsonb_set(doc,'{contentVersion}',to_jsonb(ver));
  insert into lm_support_versions(resource_id,version,status,document,created_by) values(rid,ver,doc->>'status',doc,p_user);
  if doc->>'status'='published' then update lm_support_resources set published_version=ver where id=rid;end if;
  result:=result||jsonb_build_object('id',rid,'version',ver,'status',doc->>'status');
 end loop;
 return result;
end $$;
revoke all on function public.lm_support_save(uuid,jsonb) from public,anon,authenticated;
grant execute on function public.lm_support_save(uuid,jsonb) to service_role;
notify pgrst,'reload schema';
commit;
