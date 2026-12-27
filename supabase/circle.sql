-- Run once in the Supabase SQL Editor, after schema.sql, recipient.sql and photos.sql
create table public.circles (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid not null unique references auth.users on delete cascade,
  recipient jsonb not null default '{}'
);
create table public.circle_members (
  circle_id uuid not null references public.circles on delete cascade,
  user_id uuid not null unique references auth.users on delete cascade,  -- one circle per person for now
  role text not null check (role in ('Admin','Family','Primary caregiver','Caregiver')),
  primary key (circle_id, user_id)
);
create table public.invites (
  code text primary key,
  circle_id uuid not null references public.circles on delete cascade,
  name text not null,
  role text not null check (role in ('Family','Primary caregiver','Caregiver')),
  expires_at timestamptz not null default now() + interval '7 days'
);
create table public.invite_attempts (user_id uuid not null, at timestamptz not null default now());

create function public.my_circle() returns uuid language sql stable security definer set search_path = '' as
$$ select circle_id from public.circle_members where user_id = auth.uid() $$;
create function public.my_role() returns text language sql stable security definer set search_path = '' as
$$ select role from public.circle_members where user_id = auth.uid() $$;

alter table public.circles enable row level security;
alter table public.circle_members enable row level security;
alter table public.invites enable row level security;
alter table public.invite_attempts enable row level security;  -- no policies: functions only

create policy "members read circle" on public.circles for select to authenticated using (id = public.my_circle());
create policy "members read members" on public.circle_members for select to authenticated using (circle_id = public.my_circle());
create policy "admin removes members" on public.circle_members for delete to authenticated
  using (circle_id = public.my_circle() and public.my_role() = 'Admin' and user_id <> auth.uid());
create policy "admin reads invites" on public.invites for select to authenticated
  using (circle_id = public.my_circle() and public.my_role() = 'Admin');
create policy "admin deletes invites" on public.invites for delete to authenticated
  using (circle_id = public.my_circle() and public.my_role() = 'Admin');
grant select on public.circles, public.circle_members, public.invites to authenticated;
grant delete on public.circle_members, public.invites to authenticated;

-- Members can read each other's names
create policy "read circle profiles" on public.profiles for select to authenticated
  using (id in (select user_id from public.circle_members where circle_id = public.my_circle()));
-- and see each other's photos (the recipient photo sits in the admin's folder)
create policy "circle reads photos" on storage.objects for select to authenticated
  using (bucket_id = 'photos' and (storage.foldername(name))[1] in
    (select user_id::text from public.circle_members where circle_id = public.my_circle()));

-- Saves the care recipient, creating your circle the first time
create function public.save_recipient(details jsonb) returns void language plpgsql security definer set search_path = '' as $$
declare c uuid := public.my_circle();
begin
  if auth.uid() is null then raise exception 'Sign in first'; end if;
  if c is null then
    insert into public.circles (owner_id, recipient) values (auth.uid(), details) returning id into c;
    insert into public.circle_members values (c, auth.uid(), 'Admin');
  elsif public.my_role() = 'Admin' then
    update public.circles set recipient = details where id = c;
  else raise exception 'Only the admin can change these details';
  end if;
end $$;

create function public.create_invite(invitee text, invite_role text) returns text language plpgsql security definer set search_path = '' as $$
declare new_code text;
begin
  if public.my_role() is distinct from 'Admin' then raise exception 'Only the admin can invite. Save the care recipient first.'; end if;
  new_code := lpad((('x' || substr(replace(gen_random_uuid()::text, '-', ''), 1, 8))::bit(32)::bigint % 100000000)::text, 8, '0');
  insert into public.invites (code, circle_id, name, role) values (new_code, public.my_circle(), invitee, invite_role);
  return new_code;
end $$;

-- join = false only previews. Returns nothing for a wrong or expired code.
create function public.use_invite(invite_code text, join_circle boolean) returns jsonb language plpgsql security definer set search_path = '' as $$
declare i public.invites;
begin
  if auth.uid() is null then raise exception 'Sign in first'; end if;
  if (select count(*) from public.invite_attempts where user_id = auth.uid() and at > now() - interval '1 hour') >= 10 then
    raise exception 'Too many tries. Wait an hour.';
  end if;
  select * into i from public.invites where code = invite_code and expires_at > now();
  if not found then
    insert into public.invite_attempts (user_id) values (auth.uid());
    return null;
  end if;
  if join_circle then
    if public.my_circle() is not null then raise exception 'You are already in a care circle'; end if;
    insert into public.circle_members values (i.circle_id, auth.uid(), i.role);
    delete from public.invites where code = i.code;
  end if;
  return jsonb_build_object('role', i.role,
    'recipient', (select recipient ->> 'Full name' from public.circles where id = i.circle_id),
    'inviter', (select p.full_name from public.circles c join public.profiles p on p.id = c.owner_id where c.id = i.circle_id));
end $$;

-- Only signed-in people can call these
revoke execute on function public.save_recipient, public.create_invite, public.use_invite from public, anon;
grant execute on function public.save_recipient, public.create_invite, public.use_invite to authenticated;

-- Move recipients you already saved into circles
insert into public.circles (owner_id, recipient) select owner_id, details from public.care_recipients;
insert into public.circle_members select id, owner_id, 'Admin' from public.circles;
notify pgrst, 'reload schema';
