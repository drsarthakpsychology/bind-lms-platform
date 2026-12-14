import { callLink, mobileDisplay, waNumber, whatsapp } from "@/admin/format";
import { validateRequest } from "@/screens/visitor/request";

const ok = { name: "Asha", email: "asha@example.com", agreed: true };

describe("numbers with a country code", () => {
  it("treats 10 digits as Indian", () => {
    expect(waNumber("98765 43210")).toBe("919876543210");
    expect(whatsapp("9876543210")).toBe("https://wa.me/919876543210");
    expect(mobileDisplay("9876543210")).toBe("+91 9876543210");
    expect(callLink("9876543210")).toBe("tel:+919876543210");
  });
  it("keeps a Dubai number as it is", () => {
    expect(waNumber("+971 58 695 3353")).toBe("971586953353");
    expect(whatsapp("971586953353")).toBe("https://wa.me/971586953353");
    expect(mobileDisplay("971586953353")).toBe("+971586953353");
    expect(callLink("971586953353")).toBe("tel:+971586953353");
  });
  it("accepts both in the request form", () => {
    expect(validateRequest({ ...ok, phone: "+91 98765 43210" })).toEqual({});
    expect(validateRequest({ ...ok, phone: "+971 58 695 3353" })).toEqual({});
    expect(validateRequest({ ...ok, phone: "12345" }).phone).toEqual(expect.any(String));
    expect(validateRequest({ ...ok, phone: "" })).toEqual({});
  });
});

/** Finding F1, the same table as the website's `src/lib/phone.test.ts`. */
const ABROAD: [string, string, string][] = [
  ["Singapore", "+65 9123 4567", "6591234567"],
  ["New Zealand", "+64 21 123 456", "6421123456"],
  ["Denmark", "+45 20 12 34 56", "4520123456"],
  ["Norway", "+47 412 34 567", "4741234567"],
  ["UAE", "+971 50 123 4567", "971501234567"],
  ["US", "+1 (415) 555-2671", "14155552671"],
  ["UK with code", "+44 7911 123456", "447911123456"],
  ["Qatar", "+974 3312 3456", "97433123456"],
  ["Hong Kong", "+852 5123 4567", "85251234567"],
  ["Oman", "+968 9212 3456", "96892123456"],
  ["Singapore typed with 00", "0065 9123 4567", "6591234567"],
];

describe("numbers from abroad (F1)", () => {
  it.each(ABROAD)("%s: %s opens %s", (_c, typed, wa) => {
    const stored = `+${wa}`;
    expect(waNumber(typed)).toBe(wa);
    expect(waNumber(stored)).toBe(wa);
    expect(whatsapp(stored)).toBe(`https://wa.me/${wa}`);
    expect(mobileDisplay(stored)).toBe(`+${wa}`);
    expect(callLink(stored)).toBe(`tel:+${wa}`);
    expect(validateRequest({ ...ok, phone: typed })).toEqual({});
  });

  it("keeps old stored values and bare 10 digits Indian", () => {
    expect(waNumber("9876543210")).toBe("919876543210");
    expect(waNumber("6591234567")).toBe("916591234567");
    expect(waNumber("07911 123456")).toBe("917911123456");
    expect(waNumber("971586953353")).toBe("971586953353");
    expect(mobileDisplay("+91 98765 43210")).toBe("+91 9876543210");
  });

  it("refuses a country code number that is too short, too long, or a wrong +91", () => {
    expect(validateRequest({ ...ok, phone: "+65 123" }).phone).toEqual(expect.any(String));
    expect(validateRequest({ ...ok, phone: "+1234567890123456" }).phone).toEqual(expect.any(String));
    expect(validateRequest({ ...ok, phone: "+91 12345 67890" }).phone).toEqual(expect.any(String));
    expect(validateRequest({ ...ok, phone: "911234567890" }).phone).toEqual(expect.any(String)); // same rule as the website's normalizeMobile
    expect(waNumber("+65 123")).toBeNull();
  });
});
