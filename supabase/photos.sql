-- Run once in the Supabase SQL Editor
insert into storage.buckets (id, name, public) values ('photos', 'photos', false);

-- Each person can only use the folder named after their own user id
create policy "own photos" on storage.objects for all to authenticated
  using (bucket_id = 'photos' and (storage.foldername(name))[1] = (select auth.uid())::text)
  with check (bucket_id = 'photos' and (storage.foldername(name))[1] = (select auth.uid())::text);
