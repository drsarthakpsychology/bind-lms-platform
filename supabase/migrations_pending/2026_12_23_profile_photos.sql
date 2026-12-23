-- Profile photos: one private photo for each student, and a private place to keep the pictures. Until this is run nobody is asked for a photo. Safe to run twice.
create table if not exists public.profile_photos (
  user_id uuid primary key references public.profiles (id) on delete cascade,
  -- Folder and version of the stored pictures ("<user id>/<version>"); null until there is a photo.
  path text,
  version text,
  updated_at timestamptz,
  updated_by uuid references public.profiles (id) on delete set null,
  -- Set when the admin asks for a clearer photo; cleared by the next upload.
  ask_again_at timestamptz,
  -- A failed upload lets the student carry on for this one day (India date).
  later_on date,
  later_count integer not null default 0
);
alter table public.profile_photos enable row level security;
-- No policies on purpose: only the server reads and writes this table.
revoke all on public.profile_photos from anon, authenticated;

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('profile-photos', 'profile-photos', false, 2097152, array['image/jpeg'])
on conflict (id) do update set public = false, file_size_limit = excluded.file_size_limit, allowed_mime_types = excluded.allowed_mime_types;
-- No storage policies either: the pictures are only handed out by the website after it checks who is asking.
