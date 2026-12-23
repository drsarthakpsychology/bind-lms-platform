import "server-only";
import type Sharp from "sharp";
import { PHOTO_MAX_BYTES } from "./rules";

export type CleanPhoto = { ok: true; full: Buffer; small: Buffer } | { ok: false; error: string; /** Our fault, not the picture's. */ ours?: boolean };

const BAD = "That file could not be read as a photo. Try another one.";
/** Widest side a phone camera makes; anything over is refused before it is opened up in memory. */
const MAX_PIXELS = 60_000_000;
const MIN_SIDE = 200;

/** What the first bytes say the file is, whatever its name claims. */
export function photoKind(b: Uint8Array): "jpeg" | "png" | "webp" | null {
  if (b.length < 12) return null;
  if (b[0] === 0xff && b[1] === 0xd8 && b[2] === 0xff) return "jpeg";
  if (b[0] === 0x89 && b[1] === 0x50 && b[2] === 0x4e && b[3] === 0x47) return "png";
  const s = (from: number) => String.fromCharCode(...b.slice(from, from + 4));
  return s(0) === "RIFF" && s(8) === "WEBP" ? "webp" : null;
}

/**
 * Checks a picture and makes the two we keep: 512 and 128 wide squares, as
 * new JPEGs. Turned the right way up first; everything hidden in the file
 * (place, phone, time) is left behind because only the pixels are written.
 */
export async function cleanPhoto(input: Buffer): Promise<CleanPhoto> {
  if (input.length > PHOTO_MAX_BYTES) return { ok: false, error: "That photo is too large. Try another one." };
  if (!photoKind(input)) return { ok: false, error: BAD };
  let sharp: typeof Sharp;
  try {
    sharp = (await import("sharp")).default;
  } catch (e) {
    console.error("profile photo: the picture tool did not load:", e instanceof Error ? e.message : e);
    return { ok: false, error: "We could not save photos just now.", ours: true };
  }
  try {
    const open = () => sharp(input, { limitInputPixels: MAX_PIXELS, failOn: "error" });
    const m = await open().metadata();
    if (Math.min(m.width ?? 0, m.height ?? 0) < MIN_SIDE) return { ok: false, error: "That photo is too small. Choose a bigger one." };
    const square = (side: number) => open().rotate().resize(side, side, { fit: "cover" }).flatten({ background: "#ffffff" }).jpeg({ quality: 82 }).toBuffer();
    const [full, small] = await Promise.all([square(512), square(128)]);
    return { ok: true, full, small };
  } catch {
    return { ok: false, error: BAD };
  }
}
