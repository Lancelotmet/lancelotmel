create role anon nologin;
create role authenticated nologin;
create role service_role nologin bypassrls;
create schema auth;
create table auth.users(id uuid primary key,email text,raw_user_meta_data jsonb default '{}');
create schema storage;
create table storage.buckets(id text primary key,name text,public boolean,file_size_limit bigint);
