import { File, FileMode, Paths } from "expo-file-system";
import { PDFDocument } from "pdf-lib";

/**
 * Photos of a handwritten case paper turned into one PDF (an A4 page per
 * photo), written to the cache. A student photographs pages with the phone
 * camera instead of needing a scanner. Pure (no React), so it is tested alone.
 */

const A4 = { width: 595, height: 842 };

export const UNSUPPORTED_IMAGE = "That photo is not a JPG or PNG. Try another photo.";

/** A picked photo: its file uri and the mime type the picker reported, if any. */
export type PhotoInput = { uri: string; mimeType?: string | null };

function isPng(p: PhotoInput): boolean {
  return (p.mimeType ?? "").toLowerCase() === "image/png" || /\.png$/i.test(p.uri);
}

async function readAll(uri: string): Promise<Uint8Array> {
  const raw = new File(uri);
  const size = raw.size;
  if (size == null) throw new Error(UNSUPPORTED_IMAGE);
  const h = raw.open(FileMode.ReadOnly);
  try {
    return await h.readBytes(size);
  } finally {
    h.close();
  }
}

/** Photos into one PDF, one A4 page each. Returns the written file's uri/name/size. */
export async function photosToPdf(photos: PhotoInput[]): Promise<{ uri: string; name: string; size: number }> {
  const doc = await PDFDocument.create();
  for (const p of photos) {
    let bytes: Uint8Array;
    try {
      bytes = await readAll(p.uri);
    } catch {
      throw new Error(UNSUPPORTED_IMAGE);
    }
    try {
      const img = isPng(p) ? await doc.embedPng(bytes) : await doc.embedJpg(bytes);
      const page = doc.addPage([A4.width, A4.height]);
      const scale = Math.min(A4.width / img.width, A4.height / img.height);
      const w = img.width * scale;
      const h = img.height * scale;
      page.drawImage(img, { x: (A4.width - w) / 2, y: (A4.height - h) / 2, width: w, height: h });
    } catch {
      throw new Error(UNSUPPORTED_IMAGE);
    }
  }
  const pdfBytes = await doc.save();
  const out = new File(Paths.cache, "case-paper.pdf");
  if (out.exists) out.delete();
  out.create();
  await out.write(pdfBytes);
  return { uri: out.uri, name: "case-paper.pdf", size: pdfBytes.byteLength };
}
