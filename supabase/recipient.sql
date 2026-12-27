-- Run once in the Supabase SQL Editor (after schema.sql)
create table public.care_recipients (
  owner_id uuid primary key references auth.users on delete cascade,
  details jsonb not null default '{}'
);
alter table public.care_recipients enable row level security;
create policy "owner only" on public.care_recipients for all to authenticated
  using ((select auth.uid()) = owner_id) with check ((select auth.uid()) = owner_id);
grant select, insert, update, delete on public.care_recipients to authenticated;
