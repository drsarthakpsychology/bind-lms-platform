import { describe, expect, it } from "vitest";
import { PDFDocument } from "pdf-lib";
import { imagesToPdf, isImageFile, UNSUPPORTED_IMAGE } from "./images-to-pdf";

// A 1x1 transparent PNG. embedPng accepts it and reports a 1x1 image.
const PNG_1x1 = "iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg==";

function pngBlob(): Blob {
  const bytes = Uint8Array.from(atob(PNG_1x1), (c) => c.charCodeAt(0));
  return new Blob([bytes], { type: "image/png" });
}

describe("imagesToPdf", () => {
  it("turns photos into one PDF with a page per photo", async () => {
    const pdf = await imagesToPdf([pngBlob(), pngBlob()]);
    expect(pdf.type).toBe("application/pdf");
    const bytes = new Uint8Array(await pdf.arrayBuffer());
    expect(String.fromCharCode(...bytes.slice(0, 5))).toBe("%PDF-");
    const doc = await PDFDocument.load(bytes);
    expect(doc.getPageCount()).toBe(2);
  });

  it("rejects a non-image with the plain message", async () => {
    const notImage = new Blob(["hello"], { type: "text/plain" });
    await expect(imagesToPdf([notImage])).rejects.toThrow(UNSUPPORTED_IMAGE);
  });
});

describe("isImageFile", () => {
  it("accepts image mime types and jpg/png names", () => {
    expect(isImageFile({ type: "image/jpeg" })).toBe(true);
    expect(isImageFile({ type: "image/png" })).toBe(true);
    expect(isImageFile({ name: "page1.jpg" })).toBe(true);
    expect(isImageFile({ name: "page2.PNG" })).toBe(true);
    expect(isImageFile({ type: "application/pdf", name: "x.pdf" })).toBe(false);
    expect(isImageFile({ type: "text/plain", name: "x.txt" })).toBe(false);
  });
});
