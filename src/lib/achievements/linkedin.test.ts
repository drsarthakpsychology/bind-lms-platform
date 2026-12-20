import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { cleanEmail, cleanPhone, linkedInAddToProfileUrl } from "./linkedin";

describe("linkedInAddToProfileUrl", () => {
  it("builds the add-certification link with every field encoded", () => {
    const url = linkedInAddToProfileUrl({
      title: "Volunteer & Helper",
      issuedOn: "2026-11-06",
      verifyUrl: "https://example.org/verify/abc123",
      credentialId: "abc123",
    });
    expect(url.startsWith("https://www.linkedin.com/profile/add?startTask=CERTIFICATION_NAME&")).toBe(true);
    const p = new URL(url).searchParams;
    expect(p.get("name")).toBe("Volunteer & Helper");
    expect(p.get("organizationName")).toBe("VIBHA School of Psychology");
    expect(p.get("issueYear")).toBe("2026");
    expect(p.get("issueMonth")).toBe("11");
    expect(p.get("certUrl")).toBe("https://example.org/verify/abc123");
    expect(p.get("certId")).toBe("abc123");
    expect(url).toContain("organizationName=VIBHA%20School%20of%20Psychology");
  });
});

describe("cleanEmail / cleanPhone", () => {
  it("normalises emails and rejects junk", () => {
    expect(cleanEmail("  Asha@Example.COM ")).toBe("asha@example.com");
    expect(cleanEmail("not an email")).toBeNull();
    expect(cleanEmail("a,b@x.com")).toBeNull();
  });
  it("keeps real phone numbers only", () => {
    expect(cleanPhone("+91 98765 43210")).toBe("+91 98765 43210");
    expect(cleanPhone("call me")).toBeNull();
  });
});

describe("linkedInAddToProfileUrl dates", () => {
  const base = { title: "T", verifyUrl: "https://example.org/verify/x", credentialId: "x" };
  it("reads a full timestamp in India's time (late on 31 Dec UTC is January in India)", () => {
    const p = new URL(linkedInAddToProfileUrl({ ...base, issuedOn: "2026-12-31T20:00:00.000Z" })).searchParams;
    expect(p.get("issueYear")).toBe("2027");
    expect(p.get("issueMonth")).toBe("1");
  });
  it("leaves the date out when there is none or it cannot be read (never NaN)", () => {
    for (const issuedOn of [null, "", "not a date"]) {
      const url = linkedInAddToProfileUrl({ ...base, issuedOn });
      expect(url).not.toContain("issueYear");
      expect(url).not.toContain("NaN");
    }
  });
});

describe("the app's copy", () => {
  const START = "// ---- shared rules: keep identical in both copies ----";
  const END = "// ---- end of shared rules ----";
  const shared = (path: string) => {
    const text = readFileSync(join(process.cwd(), path), "utf8");
    expect(text.split(START).length, `${path} has the start line once`).toBe(2);
    expect(text.split(END).length, `${path} has the end line once`).toBe(2);
    return text.slice(text.indexOf(START), text.indexOf(END));
  };
  it("is the same builder, word for word", () => {
    expect(shared("apps/mobile/src/share/linkedin.ts")).toBe(shared("src/lib/achievements/linkedin.ts"));
  });
  it("the builder imports nothing, so it runs on a phone", () => {
    expect(shared("src/lib/achievements/linkedin.ts")).not.toMatch(/\bimport\b|\brequire\(|new URL\(|URLSearchParams/);
  });
});
