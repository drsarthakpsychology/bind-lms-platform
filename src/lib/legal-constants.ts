/**
 * Legal identity: single source of truth for every value the policy pages
 * render. A move, a new phone number, or a new grievance officer is a one-file
 * edit. Mirrors the `src/lib/brand.ts` pattern (frozen const + helpers).
 *
 * Owner decisions of 15 Dec 2026: contact email admin@vibhapsychology.com,
 * grievance officer Kavya Bothra (COO), registered address the Ahmedabad
 * clinic at Mahakant Complex, service for adults 18 and over.
 * EFFECTIVE_DATE was resolved to the go-live date (2026-08-26). It binds the
 * policy version recorded at enrolment. Change it here if the publish date
 * differs.
 */
export const LEGAL = {
  /** Operating name on all policies. */
  operatingName: "VIBHA School of Psychology",
  /** Entity structure (per Kavya: sole proprietorship, unregistered). */
  entityType: "sole proprietorship",
  /**
   * Official contact / help / grievance / data-protection email shown to people.
   * Not a sender address: the email system's From addresses live elsewhere.
   */
  contactEmail: "admin@vibhapsychology.com",
  phone: "+91 78770 49920",
  /** Grievance Officer and data-protection contact. */
  grievanceOfficer: "Kavya Bothra, Chief Operating Officer (COO)",
  /** Who may use the service: adults only (Play target audience matches). */
  minimumAge: 18,
  /** GST: not registered, GSTIN deliberately absent everywhere. */
  gstin: null as string | null,
  /** Course duration used across policies. */
  courseDuration: "from a few weeks to three months or more, depending on the track",
  /** Live-attendance requirement for certification. */
  liveAttendanceRequirement: "50%",
  /**
   * Registered address (Consumer Protection (E-Commerce) Rules, 2020). Given
   * by the owner on 15 Dec 2026; PIN from public listings of the clinic.
   */
  registeredAddress: "M2, Mahakant Complex, Opp. V.S. Hospital, Ellisbridge, Paldi, Ahmedabad, Gujarat 380007, India",
  /**
   * The date the policies took effect: set to the go-live date (2026-08-26).
   * Binds the policy version shown in enrolment records. ISO form so it is
   * valid in JSON-LD (dateModified) and as a version string.
   */
  effectiveDate: "2026-08-26",
} as const;

/** True while any policy placeholder is still unresolved (drives flags/tests). */
export function hasUnresolvedPlaceholders(): boolean {
  return (
    LEGAL.registeredAddress.startsWith("[") ||
    LEGAL.effectiveDate.startsWith("[")
  );
}

/**
 * A single stable version string for the accepted-terms record. Uses the
 * effective date when set, else an explicit "draft" marker, never a fake date.
 */
export function policyVersion(): string {
  return LEGAL.effectiveDate.startsWith("[")
    ? "draft"
    : LEGAL.effectiveDate;
}
