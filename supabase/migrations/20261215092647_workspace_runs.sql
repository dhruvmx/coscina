-- Extraction outputs are opt-in and visible only to their owner.
create table public.extraction_runs (
 id uuid primary key default gen_random_uuid(),
 user_id uuid not null references auth.users(id) on delete cascade default auth.uid(),
 source text not null check (length(source) between 1 and 2048),
 records integer not null check (records between 0 and 50),
 config jsonb not null check (octet_length(config::text)<=24000),
 output jsonb not null check (octet_length(output::text)<=512000),
 created_at timestamptz not null default now()
);
create index runs_owner on public.extraction_runs(user_id,created_at desc);
alter table public.extraction_runs enable row level security;
revoke all on public.extraction_runs from public,anon,authenticated;
grant select,insert,delete on public.extraction_runs to authenticated;
create policy own_runs on public.extraction_runs for all to authenticated
using ((select auth.uid())=user_id) with check ((select auth.uid())=user_id);
create function private.limit_run_storage() returns trigger language plpgsql set search_path='' as $$
begin
 perform pg_advisory_xact_lock(hashtextextended('runs:'||new.user_id::text,0));
 if (select count(*) from public.extraction_runs where user_id=new.user_id)>=50 then
 raise exception 'Run archive full' using errcode='P0001';
 end if;
 return new;
end $$;
create trigger limit_runs before insert on public.extraction_runs for each row execute function private.limit_run_storage();
-- Rate counters and one-way recovery digests are only available to the account service.
create table public.workspace_accounts (
 handle text primary key, owner_id uuid unique not null references auth.users(id) on delete cascade,
 recovery_hash text not null, created_at timestamptz not null default now()
);
create table public.workspace_limits (
 bucket text primary key, attempts integer not null, expires timestamptz not null
);
alter table public.workspace_accounts enable row level security;
alter table public.workspace_limits enable row level security;
revoke all on public.workspace_accounts, public.workspace_limits from public, anon, authenticated;
grant select,insert,update,delete on public.workspace_accounts, public.workspace_limits to service_role;
create function public.workspace_attempt(bucket_key text, cap integer) returns boolean language plpgsql set search_path='' as $$
declare n int;
begin
 delete from public.workspace_limits where expires < now();
 insert into public.workspace_limits as l values(bucket_key,1,now()+interval '1 hour')
 on conflict(bucket) do update set attempts=l.attempts+1 returning attempts into n;
 return n<=cap;
end $$;
revoke all on function public.workspace_attempt(text,integer) from public,anon,authenticated;
grant execute on function public.workspace_attempt(text,integer) to service_role;
