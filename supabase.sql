-- Run once in Supabase > SQL Editor. Each signed-in person can reach only their own row.
create table if not exists public.progress (
  user_id uuid primary key references auth.users (id) on delete cascade,
  data jsonb not null check (pg_column_size(data) < 300000)
);
alter table public.progress enable row level security;
create policy "own progress" on public.progress for all to authenticated
  using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id);
grant select, insert, update, delete on public.progress to authenticated;
