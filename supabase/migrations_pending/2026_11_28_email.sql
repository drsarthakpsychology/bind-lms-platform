-- 2026_11_28_email.sql: a 'sending' state for waiting emails.
--
-- What it does: lets the website mark an email as "being sent right now"
-- (status 'sending' + claimed_at) before it goes out. Then a send that
-- crashes half-way is picked up again 10 minutes later instead of being
-- lost, and two people pressing "Send waiting emails" at once can never
-- send it twice.
--
-- The website already works without this step (it uses a safe fallback);
-- this makes the "being sent" state visible and the recovery exact.
--
-- Safe to run more than once. Changes no existing rows.

-- email_sends ---------------------------------------------------------------
alter table public.email_sends add column if not exists claimed_at timestamptz;

do $$
declare c record;
begin
  -- Drop whichever CHECK on email_sends.status exists (its name may differ).
  for c in
    select con.conname
    from pg_constraint con
    join pg_class rel on rel.oid = con.conrelid
    join pg_namespace ns on ns.oid = rel.relnamespace
    where ns.nspname = 'public' and rel.relname = 'email_sends' and con.contype = 'c'
      and pg_get_constraintdef(con.oid) ilike '%status%'
  loop
    execute format('alter table public.email_sends drop constraint %I', c.conname);
  end loop;
  alter table public.email_sends add constraint email_sends_status_check
    check (status in ('pending', 'sending', 'sent', 'delivered', 'bounced', 'complained', 'failed')) not valid;
end $$;

create index if not exists email_sends_sending_idx on public.email_sends (claimed_at) where status = 'sending';
-- The "same email to the same person in the last 24 hours" check.
create index if not exists email_sends_template_recipient_idx on public.email_sends (template_id, recipient, created_at desc);
-- Bounce / spam-complaint lookups before sending.
create index if not exists email_sends_bounced_idx on public.email_sends (recipient) where bounced_at is not null or complained_at is not null;

-- certificate_email_queue ---------------------------------------------------
alter table public.certificate_email_queue add column if not exists claimed_at timestamptz;

do $$
declare c record;
begin
  for c in
    select con.conname
    from pg_constraint con
    join pg_class rel on rel.oid = con.conrelid
    join pg_namespace ns on ns.oid = rel.relnamespace
    where ns.nspname = 'public' and rel.relname = 'certificate_email_queue' and con.contype = 'c'
      and pg_get_constraintdef(con.oid) ilike '%status%'
  loop
    execute format('alter table public.certificate_email_queue drop constraint %I', c.conname);
  end loop;
  alter table public.certificate_email_queue add constraint certificate_email_queue_status_check
    check (status in ('queued', 'sending', 'sent', 'failed', 'cancelled')) not valid;
end $$;

create index if not exists certificate_email_queue_sending_idx on public.certificate_email_queue (claimed_at) where status = 'sending';
