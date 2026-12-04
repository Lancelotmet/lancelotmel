begin;
create or replace view public.lm_support_published with(security_invoker=true) as
select r.id,v.version,v.document from public.lm_support_resources r
join public.lm_support_versions v on v.resource_id=r.id and v.version=r.published_version
where v.status='published';
revoke all on public.lm_support_published from public,anon,authenticated;
grant select on public.lm_support_published to service_role;
notify pgrst,'reload schema';
commit;
