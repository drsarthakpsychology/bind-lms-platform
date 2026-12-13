import { describe, expect, it } from "vitest";
import { normalizeIndianMobile, normalizeMobile, waDigits } from "./phone";
import { mobileDisplay, waLink } from "./crm/views";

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
    expect(normalizeMobile("+971 58 695 3353")).toBe("+971586953353");
    expect(normalizeMobile("971586953353")).toBe("+971586953353");
    expect(normalizeMobile("+44 7700 900123")).toBe("+447700900123");
    expect(normalizeMobile("00971 586953353")).toBe("+971586953353");
  });
  it("rejects a number that isn't 10-digit Indian and has no usable country code", () => {
    expect(normalizeMobile("5876543210")).toBeNull(); // 10 digits, starts 5: not Indian, too short to be international
    expect(normalizeMobile("12345")).toBeNull();
    expect(normalizeMobile("")).toBeNull();
    expect(normalizeMobile("123456789012345678")).toBeNull(); // too long to be a real number
  });
});

/** Finding F1: what a student types, what is stored, and the WhatsApp number it opens. */
const ABROAD: [string, string, string | null, string][] = [
  ["Singapore", "+65 9123 4567", "+6591234567", "6591234567"],
  ["New Zealand", "+64 21 123 456", "+6421123456", "6421123456"],
  ["Denmark", "+45 20 12 34 56", "+4520123456", "4520123456"],
  ["Norway", "+47 412 34 567", "+4741234567", "4741234567"],
  ["UAE", "+971 50 123 4567", "+971501234567", "971501234567"],
  ["US", "+1 (415) 555-2671", "+14155552671", "14155552671"],
  ["UK with code", "+44 7911 123456", "+447911123456", "447911123456"],
  ["Qatar", "+974 3312 3456", "+97433123456", "97433123456"],
  ["Hong Kong", "+852 5123 4567", "+85251234567", "85251234567"],
  ["Oman", "+968 9212 3456", "+96892123456", "96892123456"],
  ["Singapore typed with 00", "0065 9123 4567", "+6591234567", "6591234567"],
];

describe("numbers from abroad (F1)", () => {
  it.each(ABROAD)("%s: %s is stored as %s and opens %s", (_c, typed, stored, wa) => {
    expect(normalizeMobile(typed)).toBe(stored);
    expect(normalizeIndianMobile(typed)).toBeNull();
    expect(waDigits(stored)).toBe(wa);
    expect(waDigits(typed)).toBe(wa);
    expect(waLink(stored)).toBe(`https://wa.me/${wa}`);
    expect(mobileDisplay(stored)).toBe(`+${wa}`);
  });

  it("reads a UK number in its local form as Indian, since it cannot be told apart from 0 and an Indian number", () => {
    expect(normalizeMobile("07911 123456")).toBe("7911123456");
    expect(normalizeMobile("098765 43210")).toBe("9876543210");
  });

  it("keeps India with its code as the plain 10 digits", () => {
    expect(normalizeMobile("+91 98765 43210")).toBe("9876543210");
    expect(normalizeMobile("0091 98765 43210")).toBe("9876543210");
    expect(normalizeMobile("+91 12345 67890")).toBeNull();
    expect(normalizeMobile("911234567890")).toBeNull(); // bare 91 and a number that is not an Indian mobile
    expect(normalizeMobile("91 12345 67890")).toBeNull();
  });

  it("refuses a country code number that is too short or too long", () => {
    expect(normalizeMobile("+65 123")).toBeNull();
    expect(normalizeMobile("+1234567890123456")).toBeNull();
    expect(normalizeMobile("+0 12345678")).toBeNull();
  });

  it("opens old stored values exactly as before", () => {
    expect(waDigits("9876543210")).toBe("919876543210");
    expect(waDigits("6591234567")).toBe("916591234567"); // an old wrong row stays as it was saved
    expect(waDigits("971586953353")).toBe("971586953353");
    expect(mobileDisplay("9876543210")).toBe("+91 9876543210");
    expect(mobileDisplay("971586953353")).toBe("+971586953353");
    expect(waDigits(null)).toBeNull();
    expect(waDigits("123")).toBeNull();
  });
});
