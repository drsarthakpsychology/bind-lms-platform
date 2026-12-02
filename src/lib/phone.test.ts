import { describe, expect, it } from "vitest";
import { normalizeIndianMobile, normalizeMobile } from "./phone";

describe("normalizeIndianMobile", () => {
  it("accepts the shapes people type", () => {
    expect(normalizeIndianMobile("9876543210")).toBe("9876543210");
    expect(normalizeIndianMobile("98765 43210")).toBe("9876543210");
    expect(normalizeIndianMobile("+91 98765 43210")).toBe("9876543210");
    expect(normalizeIndianMobile("0091-98765-43210")).toBe("9876543210");
    expect(normalizeIndianMobile("098765 43210")).toBe("9876543210");
    expect(normalizeIndianMobile("91 98765 43210")).toBe("9876543210");
  });
  it("keeps a real number that starts with 9 then 1 (the old bug)", () => {
    expect(normalizeIndianMobile("9123456789")).toBe("9123456789");
    expect(normalizeIndianMobile("+91 91234 56789")).toBe("9123456789");
  });
  it("rejects what isn't a 10-digit Indian mobile", () => {
    expect(normalizeIndianMobile("12345")).toBeNull();
    expect(normalizeIndianMobile("5876543210")).toBeNull(); // starts 5
    expect(normalizeIndianMobile("")).toBeNull();
  });
});

describe("normalizeMobile", () => {
  it("still accepts a plain Indian mobile, unchanged", () => {
    expect(normalizeMobile("9876543210")).toBe("9876543210");
    expect(normalizeMobile("98765 43210")).toBe("9876543210");
    expect(normalizeMobile("+91 98765 43210")).toBe("9876543210");
  });
  it("accepts an international number typed with its country code", () => {
    expect(normalizeMobile("+971 58 695 3353")).toBe("971586953353");
    expect(normalizeMobile("971586953353")).toBe("971586953353");
    expect(normalizeMobile("+44 7700 900123")).toBe("447700900123");
    expect(normalizeMobile("00971 586953353")).toBe("971586953353");
  });
  it("rejects a number that isn't 10-digit Indian and has no usable country code", () => {
    expect(normalizeMobile("5876543210")).toBeNull(); // 10 digits, starts 5: not Indian, too short to be international
    expect(normalizeMobile("12345")).toBeNull();
    expect(normalizeMobile("")).toBeNull();
    expect(normalizeMobile("123456789012345678")).toBeNull(); // too long to be a real number
  });
});
