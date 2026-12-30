-- Run once in the Supabase SQL Editor, after circle.sql
create table public.messages (
  id bigint generated always as identity primary key,
  circle_id uuid not null default public.my_circle() references public.circles on delete cascade,
  sender uuid not null default auth.uid(),
  body text not null check (char_length(trim(body)) between 1 and 2000),
  created_at timestamptz not null default now()
);
alter table public.messages enable row level security;
create policy "circle reads" on public.messages for select to authenticated using (circle_id = public.my_circle());
create policy "send as yourself" on public.messages for insert to authenticated
  with check (circle_id = public.my_circle() and sender = auth.uid());
grant select, insert on public.messages to authenticated;
-- Send new messages to open phones straight away
alter publication supabase_realtime add table public.messages;
notify pgrst, 'reload schema';
