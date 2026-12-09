create schema if not exists private;
revoke all on schema private from public, anon, authenticated;
create table public.profiles (
 id uuid primary key references auth.users(id) on delete cascade,
 display_name text not null default '',
 tier text not null default 'free' check (tier in ('free','pro')),
 usage_credits integer not null default 100 check (usage_credits >= 0),
 billing_customer_id text,
 created_at timestamptz not null default now()
);
create table public.scraping_jobs (
 id uuid primary key default gen_random_uuid(),
 user_id uuid not null references auth.users(id) on delete cascade,
 url text not null check (length(url) <= 2048),
 prompt text not null check (length(prompt) between 5 and 1000),
 schema jsonb not null,
 template text not null default 'products',
 redact boolean not null default true,
 status text not null default 'saved',
 credits_used integer not null default 0,
 worker_job_id text,
 created_at timestamptz not null default now()
);
create index scraping_jobs_user_created_idx on public.scraping_jobs(user_id,created_at desc);
create table public.saved_schemas (
 id uuid primary key default gen_random_uuid(),
 user_id uuid not null references auth.users(id) on delete cascade,
 name text not null check(length(name) between 1 and 100),
 schema jsonb not null,
 created_at timestamptz not null default now()
);
create index saved_schemas_user_idx on public.saved_schemas(user_id);
alter table public.profiles enable row level security;
alter table public.scraping_jobs enable row level security;
alter table public.saved_schemas enable row level security;
revoke all on public.profiles, public.scraping_jobs, public.saved_schemas from anon, authenticated;
grant select on public.profiles to authenticated;
grant update(display_name) on public.profiles to authenticated;
grant select,insert,update,delete on public.scraping_jobs,public.saved_schemas to authenticated;
create policy profiles_read on public.profiles for select to authenticated using ((select auth.uid())=id);
create policy profiles_update on public.profiles for update to authenticated using ((select auth.uid())=id) with check ((select auth.uid())=id);
create policy jobs_owned on public.scraping_jobs for all to authenticated using ((select auth.uid())=user_id) with check ((select auth.uid())=user_id);
create policy schemas_owned on public.saved_schemas for all to authenticated using ((select auth.uid())=user_id) with check ((select auth.uid())=user_id);
create table private.host_limits(host text primary key,next_after timestamptz not null);
create table private.daily_usage(user_id uuid not null references auth.users(id) on delete cascade,day date not null,requests integer not null default 0,primary key(user_id,day));
alter table private.host_limits enable row level security;
alter table private.daily_usage enable row level security;
-- This narrow definer intentionally mediates a shared host budget. No direct table access.
-- It validates identity, pins search_path, limits inputs, and grants execution only to signed-in users.
create or replace function public.reserve_extraction(target_host text,delay_seconds double precision default 2)
returns boolean language plpgsql security definer set search_path='' as $$
declare uid uuid:=auth.uid(); today date:=(now() at time zone 'UTC')::date; allowed_at timestamptz; used integer;
begin
 if uid is null or target_host !~ '^[a-zA-Z0-9.-]{1,253}$' or delay_seconds < 2 or delay_seconds > 10 or delay_seconds is null then return false; end if;
 perform pg_advisory_xact_lock(hashtextextended('coscina:'||uid::text,0));
 perform pg_advisory_xact_lock(hashtextextended('coscina-host:'||lower(target_host),0));
 select requests into used from private.daily_usage where user_id=uid and day=today;
 if coalesce(used,0)>=50 then return false; end if;
 select next_after into allowed_at from private.host_limits where host=lower(target_host);
 if allowed_at is not null and allowed_at>clock_timestamp() then return false; end if;
 insert into private.host_limits(host,next_after) values(lower(target_host),clock_timestamp()+make_interval(secs=>delay_seconds)) on conflict(host) do update set next_after=excluded.next_after;
 insert into private.daily_usage(user_id,day,requests) values(uid,today,1) on conflict(user_id,day) do update set requests=private.daily_usage.requests+1;
 return true;
end; $$;
revoke all on function public.reserve_extraction(text,double precision) from public,anon;
grant execute on function public.reserve_extraction(text,double precision) to authenticated;
