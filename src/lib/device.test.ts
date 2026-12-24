import { describe, expect, it } from "vitest";
import { homeSteps } from "@/components/permissions/add-to-home";
import { turnOnWords } from "@/components/permissions/turn-on";
import { deviceFrom } from "./device";

const IPHONE = "Mozilla/5.0 (iPhone; CPU iPhone OS 18_1 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.1 Mobile/15E148 Safari/604.1";
const CHROME = "Mozilla/5.0 (Linux; Android 14; Pixel 7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/130.0.0.0 Mobile Safari/537.36";

describe("which phone", () => {
  it("tells the phones and a computer apart", () => {
    expect(deviceFrom(IPHONE, 5, false)).toEqual({ kind: "iphone", installed: false, inApp: false });
    expect(deviceFrom(CHROME, 5, false)).toEqual({ kind: "android", installed: false, inApp: false });
    const mac = "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.1 Safari/605.1.15";
    expect(deviceFrom(mac, 0, false).kind).toBe("computer");
    expect(deviceFrom(mac, 5, false).kind).toBe("iphone"); // an iPad
  });
  it("sees a page opened inside another app, but not one opened from the Home Screen", () => {
    const inside = IPHONE.replace(" Version/18.1", "").replace(" Safari/604.1", "");
    expect(deviceFrom(inside + " Instagram 350.0", 5, false).inApp).toBe(true);
    expect(deviceFrom(inside, 5, false).inApp).toBe(true);
    expect(deviceFrom(inside, 5, true)).toEqual({ kind: "iphone", installed: true, inApp: false });
    expect(deviceFrom(CHROME.replace("Pixel 7", "Pixel 7; wv"), 5, false).inApp).toBe(true);
  });
  it("never sends a Home Screen page to a web address it does not have", () => {
    for (const kind of ["iphone", "android"] as const) {
      expect(turnOnWords("camera", { kind, installed: true, inApp: false })).not.toMatch(/web address/);
      expect(turnOnWords("camera", { kind, installed: false, inApp: false })).toMatch(/web address/);
    }
    expect(turnOnWords("camera", { kind: "iphone", installed: false, inApp: true })).toMatch(/Safari/);
    expect(turnOnWords("microphone", { kind: "android", installed: false, inApp: true })).toMatch(/Chrome/);
    expect(homeSteps("iphone", true)[0]).toBe("Open this page in Safari first.");
  });
});
