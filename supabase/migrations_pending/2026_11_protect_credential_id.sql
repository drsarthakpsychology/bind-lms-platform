-- =============================================================================
-- Credential ID immutability — additive
-- =============================================================================
-- The credential_id is the credential's permanent public identity (the link a
-- student shares and the URL the public verification page resolves). It must
-- never change once issued, even when the certificate's assets (PDF/PNG/badge)
-- or wording are regenerated. This trigger blocks any UPDATE of credential_id.
-- =============================================================================

create or replace function public.protect_credential_id()
returns trigger language plpgsql security definer set search_path = public as $$
begin
  if old.credential_id is distinct from new.credential_id then
    raise exception 'Credential ID is immutable.';
  end if;
  return new;
end;
$$;

drop trigger if exists protect_credential_id_trigger on public.credentials;
create trigger protect_credential_id_trigger
  before update of credential_id on public.credentials
  for each row execute function public.protect_credential_id();
