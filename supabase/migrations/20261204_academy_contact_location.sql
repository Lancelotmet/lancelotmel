begin;
alter table public.lm_enrollments
 add column if not exists country_code text,
 add column if not exists country_name text,
 add column if not exists city text,
 add column if not exists city_listed boolean,
 add column if not exists phone_country text,
 add column if not exists calling_code text;
comment on column public.lm_enrollments.city_listed is 'True if selected from the country catalog; false if explicitly supplied as a missing city; null for legacy registrations.';
notify pgrst, 'reload schema';
commit;
