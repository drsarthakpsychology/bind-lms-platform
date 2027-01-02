-- People who want to join, and the colleges: where somebody came from, why somebody was lost, the step "Visit or trial",
-- and a list of colleges with a short history.
-- Only adds: three columns, one more allowed word for the stage, and two tables. Changes and deletes no row. Safe to run twice.
-- The website and the app work without it: then the new parts say "Not switched on yet".
-- Run 2026_11_platform_rebuild.sql first if it is not in yet.

begin;

alter table public.crm_contacts add column if not exists came_from text
  check (came_from in ('website', 'whatsapp', 'college', 'ambassador', 'google_ads', 'instagram', 'linkedin', 'past_student', 'event', 'other'));
alter table public.crm_contacts add column if not exists lost_reason text
  check (lost_reason in ('price', 'time', 'distance', 'college', 'no_answer', 'other'));
alter table public.crm_contacts add column if not exists lost_at timestamptz;

-- The same stages as before, and "visit".
alter table public.crm_contacts drop constraint if exists crm_contacts_stage_check;
alter table public.crm_contacts add constraint crm_contacts_stage_check
  check (stage in ('new', 'contacted', 'call_done', 'visit', 'fee_shared', 'joined', 'not_interested', 'no_reply'));

create table if not exists public.crm_colleges (
  id uuid primary key default gen_random_uuid(),
  name text not null check (char_length(name) between 1 and 200),
  city text not null default '' check (char_length(city) <= 100),
  -- Name and city in small letters without signs: the same college never stands here twice.
  same_key text not null unique,
  kind text check (kind in ('private_high', 'private_middle', 'government', 'university', 'distance', 'school')),
  stage text not null default 'to_call'
    check (stage in ('to_call', 'called', 'mail_sent', 'meeting', 'free_session', 'agreement', 'signed', 'resting', 'no')),
  need smallint check (need between 0 and 2),
  door smallint check (door between 0 and 2),
  students smallint check (students between 0 and 2),
  distance smallint check (distance between 0 and 2),
  money smallint check (money between 0 and 2),
  contact_name text not null default '' check (char_length(contact_name) <= 120),
  contact_role text not null default '' check (char_length(contact_role) <= 120),
  phone text not null default '' check (char_length(phone) <= 40),
  email text not null default '' check (char_length(email) <= 200),
  next_on date,
  created_by uuid references auth.users (id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index if not exists crm_colleges_next_idx on public.crm_colleges (next_on);

-- What happened with a college. Deleting the college deletes this too.
create table if not exists public.crm_college_notes (
  id uuid primary key default gen_random_uuid(),
  college_id uuid not null references public.crm_colleges (id) on delete cascade,
  kind text not null check (kind in ('note', 'call', 'no_answer', 'stage')),
  stage text,
  body text check (char_length(body) <= 2000),
  created_by uuid references auth.users (id) on delete set null,
  created_at timestamptz not null default now()
);
create index if not exists crm_college_notes_of on public.crm_college_notes (college_id, created_at desc);
create index if not exists crm_college_notes_at on public.crm_college_notes (created_at);

-- Row rules. The server reads and writes after its own check that an admin asks; nobody signed in may touch these directly.
alter table public.crm_colleges enable row level security;
alter table public.crm_college_notes enable row level security;
revoke all on public.crm_colleges, public.crm_college_notes from anon, authenticated;
grant select, insert, update, delete on public.crm_colleges, public.crm_college_notes to service_role;

commit;
notify pgrst, 'reload schema';
