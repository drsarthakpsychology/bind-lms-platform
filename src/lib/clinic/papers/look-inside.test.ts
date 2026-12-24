// @vitest-environment node
import { PDFDocument, StandardFonts } from "pdf-lib";
import { describe, expect, it, vi } from "vitest";

vi.mock("server-only", () => ({}));

import { lookInside } from "./look-inside";

/** A PDF with one page for each list of lines; an empty list is a page with no text, like a scan. */
async function pdf(...pages: string[][]): Promise<Uint8Array> {
  const d = await PDFDocument.create();
  const font = await d.embedFont(StandardFonts.Helvetica);
  for (const lines of pages) {
    const p = d.addPage();
    lines.forEach((l, i) => p.drawText(l, { x: 50, y: 700 - i * 20, size: 12, font }));
  }
  return d.save();
}

describe("looking inside a case PDF", () => {
  it("finds a name, a phone and an email in typed text, on any page", async () => {
    const b = await pdf(["Case 1. A 24 year old man with low mood."], ["Name: Asha Patel     Age: 24", "Phone 98765 43210", "asha@example.com"]);
    expect(await lookInside(b, "Riya Shah")).toEqual({ found: ["name", "phone", "email"], scan: false });
    // The caller still needs its bytes.
    expect(b.length).toBeGreaterThan(0);
  });

  it("lets clean typed work and the student's own name through", async () => {
    const b = await pdf(["Name: Riya Shah", "A 24 year old man with low mood for 6 months. HAM-D 18, BP 120/80."]);
    expect(await lookInside(b, "Riya Shah")).toEqual({ found: [], scan: false });
  });

  it("marks pages without text, and files that cannot be read, for the admin", async () => {
    expect(await lookInside(await pdf(["A 24 year old man with low mood for 6 months."], []), null)).toEqual({ found: [], scan: true });
    expect(await lookInside(new Uint8Array(Buffer.from("%PDF-1.7\nbroken")), null)).toEqual({ found: [], scan: true });
  });
});
