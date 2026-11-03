-- =============================================================================
-- Credential public-visibility flag — additive
-- =============================================================================
-- Lets an issuer deliberately mark an issued credential as publicly indexable
-- (included in sitemap.xml). Defaults to false, so no existing or future
-- credential is exposed in the sitemap unless explicitly enabled. This is a
-- discovery control, NOT a security control — the /verify/:id page stays public
-- either way (it is how the credential is independently verified).
-- =============================================================================

alter table public.credentials
  add column if not exists is_public boolean not null default false;
