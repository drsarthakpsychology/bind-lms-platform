import { describe, expect, it, vi } from "vitest";

// policies.ts reads the filesystem via a server-only module — the guard throws
// outside React server; intercept it (the content access is what we test).
vi.mock("server-only", () => ({}));

import { LEGAL } from "./legal-constants";
import { cleanHeadingText, getPolicies, getPolicy, headingSlug } from "./policies";

const ROUTE_SLUGS = [
  "terms",
  "refund",
  "fees",
  "examination",
  "certificate",
  "privacy",
  "cookies",
  "delivery",
  "code-of-conduct",
  "confidentiality",
  "attendance",
  "grievance",
  "disclaimer",
  "terms-of-use",
];

describe("headingSlug — the anchor rule (`/policies/refund#2-3-the-only-exception`)", () => {
  it("turns a dotted clause number into a hyphenated id", () => {
    expect(headingSlug("2.3 The only exception")).toBe("2-3-the-only-exception");
  });

  it("strips em-dashes and punctuation, collapses whitespace", () => {
    expect(headingSlug("What the certificate is — and what it is not")).toBe(
      "what-the-certificate-is-and-what-it-is-not",
    );
    expect(headingSlug("Why we process your data, and on what basis")).toBe(
      "why-we-process-your-data-and-on-what-basis",
    );
  });

  it("cleans inline markdown before slugging", () => {
    expect(cleanHeadingText("**1.7 Intellectual property**")).toBe("1.7 Intellectual property");
    expect(cleanHeadingText("[Terms](/policies/terms)")).toBe("Terms");
  });
});

describe("policies content access", () => {
  it("loads all 14 policies with the brief's slugs, sorted by order", () => {
    const all = getPolicies();
    expect(all.map((p) => p.meta.slug)).toEqual(ROUTE_SLUGS);
    expect(all.map((p) => p.meta.order)).toEqual([1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14]);
  });

  it("returns null for an unknown slug (caller notFound())", () => {
    expect(getPolicy("nope")).toBeNull();
  });

  it("preserves the verbatim clause heading and substitutes placeholders", () => {
    const refund = getPolicy("refund");
    expect(refund).not.toBeNull();
    expect(refund!.body).toContain("## 2.3 The only exception");
    // A policy that was never changed takes its day from legal-constants; a changed one names its own day.
    expect(getPolicy("cookies")!.meta.lastUpdated).toBe(LEGAL.effectiveDate);
    expect(refund!.meta.lastUpdated >= LEGAL.effectiveDate).toBe(true);
  });

  it("resolves the address placeholder where the copy carries it", () => {
    // terms (1.1 + 1.17) and grievance (12.4) both name the registered address.
    expect(getPolicy("terms")!.body).toContain(LEGAL.registeredAddress);
    expect(getPolicy("grievance")!.body).toContain(LEGAL.registeredAddress);
    expect(getPolicy("terms")!.body).not.toContain("Available on request");
  });

  it("says what the owner decided on 27 December: GST included, in parts only through the bank, everybody can try again", () => {
    const fees = getPolicy("fees")!.body;
    expect(fees).toContain("**includes GST**");
    expect(fees).toContain("VIBHA does not offer instalments itself");
    expect(getPolicy("examination")!.body).toContain("**can try again**");
    expect(getPolicy("certificate")!.body).toContain("It states that they joined online.");
  });

  it("leaves no raw placeholder and no old contact on any policy page", () => {
    for (const p of getPolicies()) {
      expect(p.body).not.toMatch(/\[(REGISTERED_ADDRESS|CONTACT_EMAIL|GRIEVANCE_OFFICER|PHONE|EFFECTIVE_DATE)\]/);
      expect(p.body).not.toContain("drsarthakpsychology@gmail.com");
      expect(p.body).not.toContain("Program Manager");
    }
    expect(getPolicy("grievance")!.body).toContain(LEGAL.grievanceOfficer);
    expect(getPolicy("privacy")!.body).toContain(LEGAL.contactEmail);
  });

  it("says the service is open from 16, with a parent or guardian's consent under 18", () => {
    const privacy = getPolicy("privacy")!.body;
    const terms = getPolicy("terms")!.body;
    expect(privacy).toContain("16 years or older");
    expect(terms).toContain("16 years of age or older");
    expect(privacy).toMatch(/parent or legal guardian/);
    expect(terms).toMatch(/parent or legal guardian/);
    expect(privacy).not.toMatch(/18 years of age or older/);
  });

  it("prints the registered address once in the terms contact, with no clinic name", () => {
    const terms = getPolicy("terms")!.body;
    expect(terms.split(LEGAL.registeredAddress).length - 1).toBe(1);
    expect(terms).not.toMatch(/V\.S\. Hospital|clinic,? Mahakant/i);
  });

  it("extracts the on-this-page headings with matching anchor ids", () => {
    const terms = getPolicy("terms");
    const twoDotThree = terms!.headings.find((h) => h.id === "2-3-the-only-exception");
    // The first three headings are 1.1/1.2/1.3; the rest follow in order.
    expect(terms!.headings[0]).toMatchObject({ id: "1-1-about-these-terms", level: 2 });
    expect(twoDotThree).toBeUndefined(); // refund has 2.3, terms does not
    const refund = getPolicy("refund");
    expect(refund!.headings.some((h) => h.id === "2-3-the-only-exception")).toBe(true);
  });

  it("privacy and cookie policies carry their tables into the body", () => {
    expect(getPolicy("privacy")!.body).toContain("| Purpose | Examples |");
    expect(getPolicy("cookies")!.body).toContain("| Strictly necessary |");
  });
});
