-- The signed yes of a parent or guardian for students of 16 and 17: who was under 18 when joining, the yes itself, and a private place for the scan.
-- Safe to run more than once. Changes no existing row. The app and the website work before and after it.
begin;
set local lock_timeout = '5s';

-- "Under 18 when joining": no row means "not asked yet". Only the month of the 18th birthday is kept (its first day), never a birth date.
create table if not exists public.parent_age_answers (
  user_id uuid primary key references public.profiles (id) on delete cascade,
  under_18 boolean not null,
  turns_18 date,
  updated_by uuid references public.profiles (id) on delete set null,
  updated_at timestamptz not null default now(),
  constraint parent_age_answers_month check (under_18 = (turns_18 is not null) and (turns_18 is null or extract(day from turns_18) = 1))
);

-- One row for every yes. The newest row counts; a change adds a row and a withdrawal only marks it, so the history stays.
create table if not exists public.parent_consents (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles (id) on delete cascade,
  parent_name text not null check (char_length(parent_name) between 2 and 120),
  relation text not null check (relation in ('mother', 'father', 'guardian')),
  parent_phone text not null check (char_length(parent_phone) between 8 and 16),
  signed_on date not null,
  came_as text not null check (came_as in ('paper', 'scan', 'whatsapp')),
  -- The scan in the private store "parent-consents": "<user id>/<file>". Null for a paper kept at the clinic.
  file_path text check (file_path is null or file_path like user_id::text || '/%'),
  -- Asked apart: photos and videos on the website and social media.
  photos_ok boolean not null,
  recorded_by uuid references public.profiles (id) on delete set null,
  recorded_at timestamptz not null default now(),
  withdrawn_at timestamptz,
  withdrawn_by uuid references public.profiles (id) on delete set null,
  withdraw_reason text check (char_length(withdraw_reason) <= 500),
  constraint parent_consents_withdrawn check ((withdrawn_at is null) = (withdraw_reason is null))
);
create index if not exists parent_consents_person on public.parent_consents (user_id, recorded_at desc);
create index if not exists parent_consents_recorded_by on public.parent_consents (recorded_by);
create index if not exists parent_consents_withdrawn_by on public.parent_consents (withdrawn_by);
create index if not exists parent_age_answers_updated_by on public.parent_age_answers (updated_by);

-- Only the server reads and writes them, after it has checked for a full admin. No policies on purpose.
alter table public.parent_age_answers enable row level security;
alter table public.parent_consents enable row level security;
revoke all on public.parent_age_answers, public.parent_consents from public, anon, authenticated;
grant all on public.parent_age_answers, public.parent_consents to service_role;

-- The private store for the scans (10 MB, a photo or a PDF). No storage policies: files are only opened through a short link the server makes.
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('parent-consents', 'parent-consents', false, 10485760, array['image/jpeg', 'image/png', 'image/webp', 'application/pdf'])
on conflict (id) do update set public = false, file_size_limit = excluded.file_size_limit, allowed_mime_types = excluded.allowed_mime_types;

do $$
begin
  if to_regclass('public._migrations_applied') is not null then
    insert into public._migrations_applied (name)
    select '2026_12_28_parent_yes.sql'
    where not exists (select 1 from public._migrations_applied where name = '2026_12_28_parent_yes.sql');
  end if;
end $$;
commit;
notify pgrst, 'reload schema';
