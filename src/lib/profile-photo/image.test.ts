// @vitest-environment node
import sharp from "sharp";
import { describe, expect, it, vi } from "vitest";
vi.mock("server-only", () => ({}));
import { cleanPhoto } from "./image";

const picture = (w: number, h: number) => sharp({ create: { width: w, height: h, channels: 3, background: "#aa7755" } });

describe("cleanPhoto", () => {
  it("makes a 512 and a 128 square JPEG with the place data gone", async () => {
    const withGps = await picture(900, 1200).withExif({ IFD0: { Make: "PhoneMaker" }, IFD3: { GPSLatitude: "23/1 1/1 0/1", GPSLatitudeRef: "N" } }).jpeg().toBuffer();
    expect((await sharp(withGps).metadata()).exif).toBeDefined();
    const r = await cleanPhoto(withGps);
    if (!r.ok) throw new Error(r.error);
    const full = await sharp(r.full).metadata();
    expect([full.width, full.height, full.format]).toEqual([512, 512, "jpeg"]);
    expect((await sharp(r.small).metadata()).width).toBe(128);
    for (const b of [r.full, r.small]) {
      expect((await sharp(b).metadata()).exif).toBeUndefined();
      expect(b.includes("PhoneMaker")).toBe(false);
    }
  });
  it("refuses what is not a photo, whatever it is called, and tiny ones, without blaming our side", async () => {
    const svg = Buffer.from('<svg xmlns="http://www.w3.org/2000/svg" width="400" height="400"/>');
    const cutOff = (await picture(800, 800).jpeg().toBuffer()).subarray(0, 60);
    for (const b of [Buffer.from("hello"), svg, cutOff, await picture(100, 100).png().toBuffer()]) {
      const r = await cleanPhoto(b);
      expect(r.ok).toBe(false);
      expect(r).not.toHaveProperty("ours");
    }
  });
});
