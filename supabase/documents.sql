-- Run once in the Supabase SQL Editor, after circle.sql
create table public.uploads (
  path text primary key,
  circle_id uuid not null default public.my_circle() references public.circles on delete cascade,
  kind text not null check (kind in ('document','image')),
  uploaded_by uuid not null default auth.uid(),
  data jsonb not null,
  created_at timestamptz not null default now()
);
alter table public.uploads enable row level security;
-- Caregivers see photos but not documents
create policy "read" on public.uploads for select to authenticated
  using (circle_id = public.my_circle() and (kind = 'image' or public.my_role() <> 'Caregiver'));
create policy "add" on public.uploads for insert to authenticated
  with check (circle_id = public.my_circle() and uploaded_by = auth.uid() and (kind = 'image' or public.my_role() <> 'Caregiver'));
create policy "remove own or admin" on public.uploads for delete to authenticated
  using (circle_id = public.my_circle() and (uploaded_by = auth.uid() or public.my_role() = 'Admin'));
grant select, insert, delete on public.uploads to authenticated;

-- Private files, stored as circle id / kind / file name
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('files', 'files', false, 26214400, array['application/pdf','image/jpeg','image/png']);

create policy "circle files read" on storage.objects for select to authenticated
  using (bucket_id = 'files' and (storage.foldername(name))[1] = public.my_circle()::text
    and ((storage.foldername(name))[2] = 'image' or public.my_role() <> 'Caregiver'));
create policy "circle files add" on storage.objects for insert to authenticated
  with check (bucket_id = 'files' and (storage.foldername(name))[1] = public.my_circle()::text
    and ((storage.foldername(name))[2] = 'image' or public.my_role() <> 'Caregiver'));
create policy "circle files remove" on storage.objects for delete to authenticated
  using (bucket_id = 'files' and (storage.foldername(name))[1] = public.my_circle()::text
    and (owner_id = auth.uid()::text or public.my_role() = 'Admin'));
notify pgrst, 'reload schema';
