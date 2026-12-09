-- ============================================================================
-- DEER STORIES — SUPABASE REAL-TIME DATABASE, IMAGE STORAGE & 2FA RLS SETUP
-- Paste this entire script into: Supabase Dashboard -> SQL Editor -> Run
-- ============================================================================

-- 1. Create the live studio content table
create table if not exists public.studio_content (
  id text primary key,
  hero jsonb not null,
  services jsonb not null,
  gallery jsonb not null,
  updated_at timestamptz not null default now()
);

-- 2. Enable Row Level Security (locks down writes at the database layer)
alter table public.studio_content enable row level security;

-- Helper function: verifies the signed-in user is the Deer Stories owner
-- AND has verified their Authenticator App 2FA code (aal2)
create or replace function public.is_verified_studio_admin()
returns boolean
language sql
stable
set search_path = ''
as $$
  select
    auth.role() = 'authenticated'
    and lower(coalesce(auth.jwt() ->> 'email', '')) = 'harikrishnan7m@gmail.com'
    and coalesce(auth.jwt() ->> 'aal', '') = 'aal2';
$$;

-- 3. Table Policies: Everyone can view portfolio; ONLY 2FA-verified admin can write
drop policy if exists "Public can view studio content" on public.studio_content;
create policy "Public can view studio content"
  on public.studio_content
  for select
  to anon, authenticated
  using (id = 'main');

drop policy if exists "Verified admin can insert studio content" on public.studio_content;
create policy "Verified admin can insert studio content"
  on public.studio_content
  for insert
  to authenticated
  with check (id = 'main' and public.is_verified_studio_admin());

drop policy if exists "Verified admin can update studio content" on public.studio_content;
create policy "Verified admin can update studio content"
  on public.studio_content
  for update
  to authenticated
  using (id = 'main' and public.is_verified_studio_admin())
  with check (id = 'main' and public.is_verified_studio_admin());

drop policy if exists "Verified admin can delete studio content" on public.studio_content;
create policy "Verified admin can delete studio content"
  on public.studio_content
  for delete
  to authenticated
  using (id = 'main' and public.is_verified_studio_admin());

-- 4. Enable Supabase Realtime so phone/desktop edits appear live on all devices
do $$
begin
  if not exists (
    select 1
    from pg_publication_tables
    where pubname = 'supabase_realtime'
      and schemaname = 'public'
      and tablename = 'studio_content'
  ) then
    alter publication supabase_realtime add table public.studio_content;
  end if;
end $$;

-- 5. Create public-read Storage bucket for wedding & portfolio photography
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values (
  'studio-media',
  'studio-media',
  true,
  10485760,
  array['image/jpeg', 'image/png', 'image/webp']
)
on conflict (id) do update
set
  public = excluded.public,
  file_size_limit = excluded.file_size_limit,
  allowed_mime_types = excluded.allowed_mime_types;

-- 6. Storage Policies: Everyone can view photos; ONLY 2FA-verified admin can upload/delete
drop policy if exists "Public can view studio media" on storage.objects;
create policy "Public can view studio media"
  on storage.objects
  for select
  to anon, authenticated
  using (bucket_id = 'studio-media');

drop policy if exists "Verified admin can upload studio media" on storage.objects;
create policy "Verified admin can upload studio media"
  on storage.objects
  for insert
  to authenticated
  with check (
    bucket_id = 'studio-media'
    and public.is_verified_studio_admin()
  );

drop policy if exists "Verified admin can update studio media" on storage.objects;
create policy "Verified admin can update studio media"
  on storage.objects
  for update
  to authenticated
  using (
    bucket_id = 'studio-media'
    and public.is_verified_studio_admin()
  )
  with check (
    bucket_id = 'studio-media'
    and public.is_verified_studio_admin()
  );

drop policy if exists "Verified admin can delete studio media" on storage.objects;
create policy "Verified admin can delete studio media"
  on storage.objects
  for delete
  to authenticated
  using (
    bucket_id = 'studio-media'
    and public.is_verified_studio_admin()
  );
