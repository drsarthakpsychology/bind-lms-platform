import { describe, expect, it } from "vitest";
import { LEGAL, hasUnresolvedPlaceholders, policyVersion } from "./legal-constants";

describe("legal constants — the single source of truth for policy pages", () => {
  it("holds the fixed identity values from the brief", () => {
    expect(LEGAL.operatingName).toBe("VIBHA School of Psychology");
    expect(LEGAL.entityType).toBe("sole proprietorship");
    expect(LEGAL.contactEmail).toBe("kavya@vibhapsychology.com");
    expect(LEGAL.phone).toBe("+91 78770 49920");
    expect(LEGAL.grievanceOfficer).toBe("Kavya Bothra, Chief Operating Officer (COO)");
    expect(LEGAL.minimumAge).toBe(16);
    expect(LEGAL.guardianConsentUnder).toBe(18);
    expect(LEGAL.gstRegistered).toBe(true);
    // The number itself is typed by the owner (fact "gstin"), never written in code.
    expect(JSON.stringify(LEGAL)).not.toMatch(/\d{2}[A-Z]{5}\d{4}[A-Z]/);
    expect(LEGAL.courseDuration).toBe("from a few weeks to three months or more, depending on the track");
    expect(LEGAL.liveAttendanceRequirement).toBe("50%");
  });

  it("holds the owner's registered address and the go-live date; nothing left unresolved", () => {
    expect(LEGAL.registeredAddress).toBe("VIBHA School of Psychology, M2, Mahakant Complex, Ellisbridge, Paldi, Ahmedabad, Gujarat 380007, India");
    expect(LEGAL.effectiveDate).toBe("2026-08-26");
    expect(hasUnresolvedPlaceholders()).toBe(false);
  });

  it("reports the real policy version once the effective date is set", () => {
    expect(policyVersion()).toBe("2026-08-26");
  });
});
