create table if not exists public.opolab_state (
  user_id uuid primary key references auth.users(id) on delete cascade,
  payload jsonb not null,
  revision bigint not null default 1,
  updated_at timestamptz not null default now()
);
alter table public.opolab_state enable row level security;
create policy "Read own state" on public.opolab_state for select to authenticated using (auth.uid() = user_id);
create policy "Insert own state" on public.opolab_state for insert to authenticated with check (auth.uid() = user_id);
create policy "Update own state" on public.opolab_state for update to authenticated using (auth.uid() = user_id) with check (auth.uid() = user_id);
grant select, insert, update on public.opolab_state to authenticated;
