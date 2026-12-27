-- Run once in the Supabase SQL Editor, after circle.sql
create table public.medications (
  id bigint generated always as identity primary key,
  circle_id uuid not null default public.my_circle() references public.circles on delete cascade,
  data jsonb not null
);
create table public.dose_logs (
  medication_id bigint not null references public.medications on delete cascade,
  day date not null,
  taken_by uuid not null default auth.uid(),
  taken_at timestamptz not null default now(),
  primary key (medication_id, day)
);
create table public.appointments (like public.medications including all);
create table public.tasks (like public.medications including all);
create table public.notes (like public.medications including all);
alter table public.appointments add foreign key (circle_id) references public.circles on delete cascade;
alter table public.tasks add foreign key (circle_id) references public.circles on delete cascade;
alter table public.notes add foreign key (circle_id) references public.circles on delete cascade;

alter table public.medications enable row level security;
alter table public.dose_logs enable row level security;
alter table public.appointments enable row level security;
alter table public.tasks enable row level security;
alter table public.notes enable row level security;

-- Everyone in the circle can read
create policy "read" on public.medications for select to authenticated using (circle_id = public.my_circle());
create policy "read" on public.appointments for select to authenticated using (circle_id = public.my_circle());
create policy "read" on public.tasks for select to authenticated using (circle_id = public.my_circle());
create policy "read" on public.notes for select to authenticated using (circle_id = public.my_circle());
create policy "read" on public.dose_logs for select to authenticated
  using (medication_id in (select id from public.medications));

-- What each role can change
create policy "admin writes" on public.medications for all to authenticated
  using (circle_id = public.my_circle() and public.my_role() = 'Admin')
  with check (circle_id = public.my_circle() and public.my_role() = 'Admin');
create policy "carers log doses" on public.dose_logs for insert to authenticated
  with check (public.my_role() <> 'Family' and taken_by = auth.uid()
    and medication_id in (select id from public.medications));
create policy "editors write" on public.appointments for all to authenticated
  using (circle_id = public.my_circle() and public.my_role() in ('Admin','Family'))
  with check (circle_id = public.my_circle() and public.my_role() in ('Admin','Family'));
create policy "editors add" on public.tasks for insert to authenticated
  with check (circle_id = public.my_circle() and public.my_role() in ('Admin','Family'));
create policy "members complete" on public.tasks for update to authenticated
  using (circle_id = public.my_circle()) with check (circle_id = public.my_circle());
create policy "members add" on public.notes for insert to authenticated with check (circle_id = public.my_circle());

grant select, insert, update, delete on public.medications, public.appointments to authenticated;
grant select, insert, update on public.tasks to authenticated;
grant select, insert on public.dose_logs, public.notes to authenticated;
notify pgrst, 'reload schema';
