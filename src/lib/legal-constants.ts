/**
 * Legal identity: single source of truth for every value the policy pages
 * render. A move, a new phone number, or a new grievance officer is a one-file
 * edit. Mirrors the `src/lib/brand.ts` pattern (frozen const + helpers).
 *
 * Owner decisions of 15 Dec 2026: contact email (kavya@ since 28 December 2026, before that admin@),
 * grievance officer Kavya Bothra (COO), the registered address below, open to
 * people aged 16 and over (under 18 with a parent or guardian's consent).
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
  contactEmail: "kavya@vibhapsychology.com",
  phone: "+91 78770 49920",
  /** Grievance Officer and data-protection contact. */
  grievanceOfficer: "Kavya Bothra, Chief Operating Officer (COO)",
  /** Youngest age we enrol (Play target audience: 16 to 17, and 18 and over). */
  minimumAge: 16,
  /** Below this age a parent or legal guardian must consent. */
  guardianConsentUnder: 18,
  /** VIBHA is registered for GST (Kavya, 27 December 2026) and the fees include it. He writes the GSTIN himself in the app or on "Your website" (fact "gstin"): never put one here. */
  gstRegistered: true,
  /** Course duration used across policies. */
  courseDuration: "from a few weeks to three months or more, depending on the track",
  /** Live-attendance requirement for certification. */
  liveAttendanceRequirement: "50%",
  /**
   * Registered address (Consumer Protection (E-Commerce) Rules, 2020), exactly
   * as the owner gave it on 15 Dec 2026. It starts with the business name.
   */
  registeredAddress: "VIBHA School of Psychology, M2, Mahakant Complex, Ellisbridge, Paldi, Ahmedabad, Gujarat 380007, India",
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
