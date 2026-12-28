-- The pictures of the public website, changed from the dashboard: a public place for the shown ones, a private place for the hidden ones, and one row per picture.
-- Only adds. Safe to run more than once. The website works before it and after it: until pictures are sent it simply shows none.
begin;
set local lock_timeout = '5s';

-- One row per picture. "people" holds codes such as S07, never a name.
create table if not exists public.site_photos (
  id text primary key check (id ~ '^[a-z0-9]{1,20}(-[a-z0-9]{1,20})?$'),
  people text[] not null default '{}',
  shown boolean not null default true,
  hidden_at timestamptz,
  hidden_by uuid references public.profiles (id) on delete set null,
  -- Why it is hidden: "only" for this one picture, or the code of a hidden person. It comes back when the last reason is gone.
  hidden_for text[] not null default '{}',
  constraint site_photos_hidden check (shown = (hidden_at is null) and shown = (cardinality(hidden_for) = 0))
);
create index if not exists site_photos_hidden_by on public.site_photos (hidden_by);

-- Only the server reads and writes it, after it has checked for a full admin. No policies on purpose.
alter table public.site_photos enable row level security;
revoke all on public.site_photos from public, anon, authenticated;
grant all on public.site_photos to service_role;

-- The public place: small pictures only. The private place: hidden pictures, and the zip file on its way in. No storage policies: only the server writes.
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values
  ('site-photos', 'site-photos', true, 2097152, array['image/webp', 'image/jpeg']),
  ('site-photos-private', 'site-photos-private', false, 41943040, array['image/webp', 'image/jpeg', 'application/zip'])
on conflict (id) do update set public = excluded.public, file_size_limit = excluded.file_size_limit, allowed_mime_types = excluded.allowed_mime_types;

do $$
begin
  if to_regclass('public._migrations_applied') is not null then
    insert into public._migrations_applied (name)
    select '2026_12_28_site_photos.sql'
    where not exists (select 1 from public._migrations_applied where name = '2026_12_28_site_photos.sql');
  end if;
end $$;
commit;
notify pgrst, 'reload schema';
