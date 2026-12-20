/**
 * LinkedIn "Add to profile" link for a certificate. Opens the person's
 * LinkedIn with the Licenses & certifications form already filled in.
 * Pure (no server imports) so it can be tested and used anywhere.
 */

// ---- shared rules: keep identical in both copies ----
// (src/lib/achievements/linkedin.ts and apps/mobile/src/share/linkedin.ts; the website's test fails when they differ)

export const ISSUING_ORG = "VIBHA School of Psychology";

export type LinkedInCertInput = {
  /** Certificate title, e.g. "Volunteer, Cohort 1 launch". */
  title: string;
  /** Issue date: yyyy-mm-dd (taken as written) or a full timestamp (read as India's date). Empty or unreadable: no date is sent. */
  issuedOn: string | null;
  /** Public verify page URL. */
  verifyUrl: string;
  credentialId: string;
};

/** Year and month of an issue date, in India's time for a full timestamp; null when it cannot be read. */
export function linkedInIssueMonth(issuedOn: string | null | undefined): { year: number; month: number } | null {
  const s = (issuedOn ?? "").trim();
  const day = /^(\d{4})-(\d{2})(?:-\d{2})?$/.exec(s);
  if (day) return { year: Number(day[1]), month: Number(day[2]) };
  const t = Date.parse(s);
  if (!s || Number.isNaN(t)) return null;
  const ist = new Date(t + 330 * 60 * 1000);
  return { year: ist.getUTCFullYear(), month: ist.getUTCMonth() + 1 };
}

export function linkedInAddToProfileUrl(input: LinkedInCertInput): string {
  const when = linkedInIssueMonth(input.issuedOn);
  const q = [
    "startTask=CERTIFICATION_NAME",
    `name=${encodeURIComponent(input.title)}`,
    `organizationName=${encodeURIComponent(ISSUING_ORG)}`,
    ...(when ? [`issueYear=${when.year}`, `issueMonth=${when.month}`] : []),
    `certUrl=${encodeURIComponent(input.verifyUrl)}`,
    `certId=${encodeURIComponent(input.credentialId)}`,
  ].join("&");
  return `https://www.linkedin.com/profile/add?${q}`;
}

// ---- end of shared rules ----

/** Signatory printed on every custom certificate (owner decision 57). */
export const CUSTOM_SIGNATORY = { name: "Kavya Bothra", role: "COO" } as const;

/** Lower-case + trim an email; null when it doesn't look like one. */
export function cleanEmail(raw: string | null | undefined): string | null {
  const e = (raw ?? "").trim().toLowerCase();
  return /^[^\s@,()"]+@[^\s@,()"]+\.[^\s@,()"]+$/.test(e) ? e : null;
}

/** Keep digits, spaces, + - ( ); null when there are fewer than 7 digits. */
export function cleanPhone(raw: string | null | undefined): string | null {
  const p = (raw ?? "").replace(/[^\d+\-() ]/g, "").replace(/\s+/g, " ").trim().slice(0, 24);
  return (p.match(/\d/g)?.length ?? 0) >= 7 ? p : null;
}
