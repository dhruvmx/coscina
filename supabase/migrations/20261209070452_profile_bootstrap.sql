create function private.bootstrap_profile() returns trigger language plpgsql security definer set search_path='' as $$
begin
 insert into public.profiles(id) values(new.id) on conflict(id) do nothing;
 return new;
end; $$;
revoke all on function private.bootstrap_profile() from public,anon,authenticated;
create trigger coscina_profile_created after insert on auth.users for each row execute function private.bootstrap_profile();
insert into public.profiles(id) select id from auth.users on conflict(id) do nothing;
