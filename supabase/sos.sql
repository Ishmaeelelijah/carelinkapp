-- Run once in the Supabase SQL Editor, after circle.sql
alter table public.circle_members drop constraint circle_members_role_check;
alter table public.circle_members add check (role in ('Admin','Family','Primary caregiver','Caregiver','Care recipient'));
alter table public.invites drop constraint invites_role_check;
alter table public.invites add check (role in ('Family','Primary caregiver','Caregiver','Care recipient'));

create table public.sos_alerts (
  id bigint generated always as identity primary key,
  circle_id uuid not null default public.my_circle() references public.circles on delete cascade,
  raised_by uuid not null default auth.uid(),
  kind text not null,
  lat double precision,
  lng double precision,
  created_at timestamptz not null default now(),
  responder text
);
alter table public.sos_alerts enable row level security;
create policy "circle reads" on public.sos_alerts for select to authenticated using (circle_id = public.my_circle());
create policy "raise as yourself" on public.sos_alerts for insert to authenticated
  with check (circle_id = public.my_circle() and raised_by = auth.uid());
-- The person who raised it can add their location
create policy "add location" on public.sos_alerts for update to authenticated
  using (raised_by = auth.uid()) with check (raised_by = auth.uid() and circle_id = public.my_circle());
grant select, insert, update on public.sos_alerts to authenticated;

create function public.respond_sos(alert_id bigint) returns void language sql security definer set search_path = '' as $$
  update public.sos_alerts set responder =
    coalesce((select full_name from public.profiles where id = auth.uid()), 'Someone')
  where id = alert_id and circle_id = public.my_circle() and responder is null;
$$;
revoke execute on function public.respond_sos from public, anon;
grant execute on function public.respond_sos to authenticated;
alter publication supabase_realtime add table public.sos_alerts;
notify pgrst, 'reload schema';
