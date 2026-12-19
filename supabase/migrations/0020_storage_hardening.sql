-- Storage hardening.
--
-- 1) The bucket is public, so its files are served by their public URL with
--    no policy at all. The old "uploads public read" SELECT policy only added
--    the ability for anyone to LIST the bucket: enumerate every account folder
--    and every file, including images of drafts never published. Replace it
--    with a read policy limited to the signed-in owner's own folder (the
--    editor's upsert needs it).
drop policy if exists "uploads public read" on storage.objects;
drop policy if exists "uploads owner read" on storage.objects;
create policy "uploads owner read" on storage.objects
  for select to authenticated
  using (bucket_id = 'uploads' and (storage.foldername(name))[1] = auth.uid()::text);

-- 2) Only raster images and web video. "image/*" also allowed SVG, which can
--    carry scripts (stored XSS / phishing pages hosted on our storage domain).
update storage.buckets
set allowed_mime_types = array['image/png', 'image/jpeg', 'image/webp', 'image/gif', 'image/avif', 'video/mp4', 'video/webm']
where id = 'uploads';
