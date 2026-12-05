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
