/**
 * The picture and nothing else. A camera writes the place, the time, the phone
 * and sometimes a name into a file (EXIF, XMP, IPTC, comments); all of that, and
 * whatever hangs behind the end, is left out. The picture data is copied as it
 * is, so nothing gets less sharp. Colours (ICC) stay. Null: not a whole picture.
 */
export function onlyPicture(b: Buffer, type: "image/webp" | "image/jpeg"): Buffer | null {
  return type === "image/webp" ? webp(b) : jpeg(b);
}

const KEPT = new Set(["VP8X", "ICCP", "ALPH", "VP8 ", "VP8L"]);
/** The marks in VP8X for EXIF (8) and XMP (4). */
const NOTES = 0x0c;
function webp(b: Buffer): Buffer | null {
  if (b.length < 20) return null;
  const end = 8 + b.readUInt32LE(4);
  if (end > b.length) return null;
  const parts: Buffer[] = [];
  let drawn = false;
  for (let at = 12; at + 8 <= end; ) {
    const name = b.toString("latin1", at, at + 4);
    const size = b.readUInt32LE(at + 4);
    const next = at + 8 + size + (size % 2);
    // Some programs leave out the last filling byte.
    if (at + 8 + size > end) return null;
    if (KEPT.has(name)) {
      const part = Buffer.alloc(next - at);
      b.copy(part, 0, at, Math.min(next, end));
      if (name === "VP8X") {
        if (size < 10) return null;
        part[8]! &= ~NOTES;
      }
      drawn ||= name === "VP8 " || name === "VP8L";
      parts.push(part);
    }
    at = next;
  }
  // No picture data of its own: broken, or a moving one, which these pages never use.
  if (!drawn) return null;
  const body = Buffer.concat(parts);
  const head = Buffer.from("RIFF\0\0\0\0WEBP", "latin1");
  head.writeUInt32LE(body.length + 4, 4);
  return Buffer.concat([head, body]);
}

function jpeg(b: Buffer): Buffer | null {
  const parts: Buffer[] = [b.subarray(0, 2)];
  let drawn = false;
  for (let at = 2; at + 2 <= b.length; ) {
    if (b[at] !== 0xff) return null;
    const mark = b[at + 1]!;
    if (mark === 0xff) {
      at++;
      continue;
    }
    if (mark === 0xd9) return drawn ? Buffer.concat([...parts, b.subarray(at, at + 2)]) : null;
    if (at + 4 > b.length) return null;
    const size = b.readUInt16BE(at + 2);
    let next = at + 2 + size;
    if (size < 2 || next > b.length) return null;
    if (mark === 0xda) {
      drawn = true;
      // The picture data runs to the next mark; FF 00 and FF D0 to D7 belong to it.
      while (next + 1 < b.length && !(b[next] === 0xff && b[next + 1] !== 0 && !(b[next + 1]! >= 0xd0 && b[next + 1]! <= 0xd7))) next++;
      if (next + 1 >= b.length) return null;
    }
    // E0 to EF and FE hold notes. Of these only JFIF (E0), the colours (E2) and Adobe's colour mark (EE) are needed.
    const notes = (mark >= 0xe0 && mark <= 0xef) || mark === 0xfe;
    const word = b.toString("latin1", at + 4, Math.min(at + 16, next));
    const needed = (mark === 0xe0 && word.startsWith("JFIF\0")) || (mark === 0xe2 && word.startsWith("ICC_PROFILE\0")) || (mark === 0xee && word.startsWith("Adobe"));
    if (!notes || needed) parts.push(b.subarray(at, next));
    at = next;
  }
  return null;
}
