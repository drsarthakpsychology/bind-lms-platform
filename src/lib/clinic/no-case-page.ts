import "server-only";
import { createHmac, timingSafeEqual } from "node:crypto";
import type { ClinicOpdFileLink } from "@/lib/app-api/contract";
import { ApiFail } from "@/lib/app-api/respond";
import { appUrl } from "@/lib/app-url";
import { namesOf, type Db } from "./data";
import { NO_CASE_WORDS } from "./opd-day";
import { noCaseOn } from "./no-case-read";
import { fmtDay } from "./opd-day-memory";

/**
 * Apps from before "I didn't get a case" know only papers: they open a PDF before they can accept. For them the day has
 * one page that says what the student sent. The address is signed after the admin check, is for one day and runs out.
 */
const TTL_MS = 5 * 60_000;
const sign = (id: string, exp: number): Buffer | null => {
  const key = process.env.SESSION_SECRET;
  return key ? createHmac("sha256", createHmac("sha256", "plms-no-case-page-v1").update(key).digest()).update(`${id}.${exp}`).digest() : null;
};

export function noCasePageLink(id: string, now: number): ClinicOpdFileLink {
  const exp = now + TTL_MS;
  const sig = sign(id, exp);
  if (!sig) throw new ApiFail("unavailable", "The student went to the OPD and got no case, so there is no PDF.");
  return { url: `${appUrl()}/api/papers/no-case?day=${id}&exp=${exp}&sig=${sig.toString("base64url")}`, expiresAt: new Date(exp).toISOString() };
}

export function pageAllowed(id: string, exp: number, sig: string, now: number): boolean {
  if (!Number.isSafeInteger(exp) || exp <= now || exp > now + TTL_MS + 60_000) return false;
  const want = sign(id, exp);
  const got = Buffer.from(sig, "base64url");
  return Boolean(want && got.length === want.length && timingSafeEqual(got, want));
}

/** The built-in letters of a PDF are Latin only. */
const plain = (s: string) => s.replace(/[‘’]/g, "'").replace(/[“”]/g, '"').replace(/[\u2013\u2014]/g, ", ").replace(/…/g, "...").replace(/\s+/g, " ").replace(/[^\x20-\x7E\xA0-\xFF]/g, "");

export async function noCasePage(db: Db, id: string): Promise<Uint8Array | null> {
  const c = await noCaseOn(db, id);
  if (!c || c.state === "gone") return null;
  const name = (await namesOf(db, [c.userId])).get(c.userId)?.name?.trim() || "The student";
  const { PDFDocument, StandardFonts, rgb } = await import("pdf-lib");
  const doc = await PDFDocument.create();
  const page = doc.addPage([420, 595]);
  const [font, bold] = [await doc.embedFont(StandardFonts.Helvetica), await doc.embedFont(StandardFonts.HelveticaBold)];
  let y = 530;
  const write = (text: string, size: number, f = font) => {
    let line = "";
    const put = () => {
      if (line && y > 30) page.drawText(line, { x: 36, y, size, font: f, color: rgb(0.07, 0.07, 0.07) });
      line = "";
      y -= size * 1.45;
    };
    for (const w of plain(text).split(" ")) {
      if (line && f.widthOfTextAtSize(`${line} ${w}`, size) > 348) put();
      line = line ? `${line} ${w}` : w;
    }
    put();
    y -= 8;
  };
  write(NO_CASE_WORDS.admin, 24, bold);
  write(name, 16, bold);
  write(`OPD, ${fmtDay(c.date)}`, 14);
  if (c.note) write(c.note, 14);
  write("There is no case PDF for this day. Accept counts it as present with 0 cases.", 12);
  return doc.save();
}
