/** The cookie that remembers which cohort an admin last opened (read on the server, written by the cohort switcher). */
export const COHORT_COOKIE = "vibha_admin_cohort";

/** A cohort id from the address first, then the remembered one; anything that is not an id is ignored. */
export function pickCohort(fromUrl: string | null | undefined, remembered: string | null | undefined): string | undefined {
  const ok = (v: string | null | undefined) => (v && /^[0-9a-f-]{36}$/i.test(v) ? v : undefined);
  return ok(fromUrl) ?? ok(remembered);
}
