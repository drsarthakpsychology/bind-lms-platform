import { PDFDocument } from "pdf-lib";

/**
 * Photos of a handwritten case paper turned into one PDF, one page per photo,
 * so a student can photograph pages with their phone instead of scanning them.
 * Pure (no React), so it is tested on its own.
 *
 * Each photo is scaled to fit an A4 page and centred; the original pixels stay
 * sharp enough to read handwriting (a phone photo is well over 300 dpi at A4).
 */

const A4 = { width: 595, height: 842 };

export const UNSUPPORTED_IMAGE = "That photo is not a JPG or PNG. Try another photo.";

/** A file the helper can turn into a page: a JPG or a PNG. */
export type PaperImage = Blob & { type?: string; name?: string };

export function isImageFile(f: { type?: string; name?: string }): boolean {
  if (f.type && f.type.startsWith("image/")) return true;
  return /\.(jpe?g|png)$/i.test(f.name ?? "");
}

/** A single photo as one A4 page, fitted and centred. */
async function addPage(doc: PDFDocument, file: PaperImage): Promise<void> {
  const bytes = await file.arrayBuffer();
  const isPng = file.type === "image/png" || (file.name ?? "").toLowerCase().endsWith(".png");
  const image = isPng ? await doc.embedPng(bytes) : await doc.embedJpg(bytes);
  const page = doc.addPage([A4.width, A4.height]);
  const scale = Math.min(A4.width / image.width, A4.height / image.height);
  const w = image.width * scale;
  const h = image.height * scale;
  page.drawImage(image, { x: (A4.width - w) / 2, y: (A4.height - h) / 2, width: w, height: h });
}

/** One PDF from one or more photos. Throws UNSUPPORTED_IMAGE for a non-JPG/PNG. */
export async function imagesToPdf(files: PaperImage[]): Promise<Blob> {
  const doc = await PDFDocument.create();
  for (const f of files) {
    try {
      await addPage(doc, f);
    } catch {
      throw new Error(UNSUPPORTED_IMAGE);
    }
  }
  return new Blob([new Uint8Array(await doc.save())], { type: "application/pdf" });
}
