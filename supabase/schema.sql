-- Alexandre HQ: one flexible table holds every list on the site.
-- Paste this whole file into Supabase > SQL Editor > New query, then click Run.

create table if not exists public.items (
  id uuid primary key default gen_random_uuid(),
  owner uuid not null default auth.uid() references auth.users(id) on delete cascade,
  col text not null,                 -- which list: todos, apps, holdings, goals...
  data jsonb not null default '{}',  -- the fields of the item
  pos double precision default 0,    -- order within its list
  source text default 'me',          -- 'me' when you edited it, or the agent's name
  created_at timestamptz default now(),
  updated_at timestamptz default now()
);
create index if not exists items_owner_col on public.items(owner, col);

alter table public.items enable row level security;
drop policy if exists "own rows" on public.items;
create policy "own rows" on public.items for all
  using (owner = auth.uid()) with check (owner = auth.uid());

create or replace function public.touch() returns trigger language plpgsql as $$
begin new.updated_at = now(); return new; end $$;
drop trigger if exists items_touch on public.items;
create trigger items_touch before update on public.items for each row execute function public.touch();

-- Only one account can ever use the site: yours. Change the email below if needed.
create or replace function public.only_me() returns trigger language plpgsql security definer as $$
begin
  if lower(new.email) <> 'adresch6@gmail.com' then raise exception 'Sign-ups are closed'; end if;
  return new;
end $$;
drop trigger if exists only_me on auth.users;
create trigger only_me before insert on auth.users for each row execute function public.only_me();

-- Live updates: the page refreshes on its own when an agent writes.
do $$ begin alter publication supabase_realtime add table public.items; exception when duplicate_object then null; end $$;

-- Hardening (Supabase security advisor)
alter function public.touch() set search_path = '';
alter function public.only_me() set search_path = '';
revoke execute on function public.only_me() from public, anon, authenticated;
revoke execute on function public.touch() from public, anon, authenticated;

-- Newer Supabase projects don't expose new tables automatically: let signed-in users use it (row rules still apply).
grant select, insert, update, delete on public.items to authenticated;
revoke truncate, references, trigger on public.items from anon, authenticated;
