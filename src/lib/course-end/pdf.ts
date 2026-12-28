import "server-only";
import type { CourseRecord } from "@/lib/app-api/contract";
import { ApiFail } from "@/lib/app-api/respond";
import { COLORS, type Layout, type Op } from "@/lib/certificates/layout";
import { longDate } from "@/lib/certificates/kinds";
import { renderCertificatePdf } from "@/lib/certificates/pdf";
import { cleanText, drawable, fitSize, measure, textPath, wrap, type FontKey } from "@/lib/certificates/text";
import { INTERNSHIP_HEADING, letterKind, recordLines } from "./words";

/**
 * The record and the letter as one A4 page, drawn with the certificate's own
 * renderer and letters (src/lib/certificates). Both end in blank lines for a
 * signature: nothing is ever signed by the platform.
 */
const W = 595;
const H = 842;
const X = 56;
const RIGHT = W - 56;
const WIDTH = RIGHT - X;

type Put = { font?: FontKey; size: number; color?: string; x?: number };

function put(ops: Op[], raw: string, y: number, o: Put): void {
  const font = o.font ?? "sans";
  const value = drawable(raw, font);
  if (!value) return;
  const x = o.x ?? X;
  const d = textPath(value, font, o.size, x, y);
  if (d) ops.push({ k: "path", d, fill: o.color ?? COLORS.ink });
  ops.push({ k: "text", x, y, size: o.size, value });
}

/** The letters the PDF cannot print (another script, a symbol), so nothing is dropped in silence. */
export function unprintable(raw: string): string[] {
  const out = new Set<string>();
  for (const ch of cleanText(raw)) if (ch !== " " && !drawable(ch, "sans").length) out.add(ch);
  return [...out];
}

function head(ops: Op[]): void {
  ops.push({ k: "rect", x: 0, y: 0, w: W, h: H, fill: COLORS.paper });
  ops.push({ k: "rect", x: 0, y: 0, w: W, h: 10, fill: COLORS.blue });
  put(ops, "VIBHA", 64, { font: "wordmark", size: 26 });
  put(ops, "School of Psychology", 80, { size: 10, color: COLORS.muted });
}

/** Blank lines to sign by hand. */
function signature(ops: Op[], y: number): void {
  const half = (WIDTH - 32) / 2;
  ops.push({ k: "line", x1: X, y1: y, x2: X + half, y2: y, stroke: COLORS.ink, sw: 0.8 });
  put(ops, "Name and signature", y + 14, { size: 9, color: COLORS.muted });
  ops.push({ k: "line", x1: X + half + 32, y1: y, x2: RIGHT, y2: y, stroke: COLORS.ink, sw: 0.8 });
  put(ops, "Date", y + 14, { size: 9, color: COLORS.muted, x: X + half + 32 });
}

/** Exported for its test. */
export function layoutRecord(r: CourseRecord): Layout {
  const ops: Op[] = [];
  head(ops);
  const name = cleanText(r.name);
  put(ops, "Course record", 134, { size: 13, color: COLORS.muted });
  put(ops, name, 164, { font: "sansBold", size: fitSize(drawable(name, "sansBold"), "sansBold", 27, WIDTH, 13) });
  let y = 206;
  for (const l of recordLines(r)) {
    ops.push({ k: "line", x1: X, y1: y - 18, x2: RIGHT, y2: y - 18, stroke: COLORS.hair, sw: 0.7 });
    put(ops, l.label, y, { size: 11, color: COLORS.muted });
    const value = cleanText(l.value);
    put(ops, value, y, { font: "sansBold", size: fitSize(drawable(value, "sansBold"), "sansBold", 11.5, WIDTH - 160, 7), x: X + 160 });
    y += 30;
  }
  // Long lists step down in size, and stop with a count of the rest, so the page never runs into the signature.
  const list = (title: string, items: string[], bottom: number) => {
    if (!items.length) return;
    y += 10;
    put(ops, title, y, { font: "sansBold", size: 12 });
    y += 19;
    const text = items.map((x) => drawable(cleanText(x), "sans")).join(", ");
    let size = 10.5;
    let lines = wrap(text, "sans", size, WIDTH);
    while (size > 7.5 && y + lines.length * size * 1.45 > bottom) {
      size -= 0.5;
      lines = wrap(text, "sans", size, WIDTH);
    }
    for (const l of lines) {
      if (y > bottom) break;
      put(ops, l, y, { size });
      y += size * 1.45;
    }
    y += 12;
  };
  list("Tests passed", r.tests?.passed ?? [], r.skills.length ? 560 : 680);
  list("Skills practised", r.skills.map((s) => s.name), 690);
  signature(ops, 752);
  put(ops, `Made on ${longDate(r.madeOn)} from the student's saved work.`, 800, { size: 8.5, color: COLORS.muted });
  return { w: W, h: H, ops, title: `Course record, ${name}` };
}

export const LETTER_TOO_LONG = "The letter is longer than one page. Make it shorter.";

/** Exported for its test. */
export function layoutLetter(name: string, body: string): Layout {
  const bad = unprintable(body);
  if (bad.length) throw new ApiFail("bad_request", `The PDF cannot print these letters: ${bad.slice(0, 10).join(" ")}. Write them in English letters.`);
  const bottom = 690;
  for (const size of [11.5, 11, 10.5, 10]) {
    const ops: Op[] = [];
    head(ops);
    let y = 128;
    for (const para of body.replace(/\r\n?/g, "\n").split("\n")) {
      const text = drawable(cleanText(para), "sans");
      if (!text) {
        y += size * 0.8;
        continue;
      }
      if (text === INTERNSHIP_HEADING) {
        put(ops, text, y + 6, { font: "sansBold", size: 20 });
        y += 32;
        continue;
      }
      for (const line of wrap(text, "sans", size, WIDTH)) {
        // A single very long word (a web address) is made smaller, never cut.
        put(ops, line, y, { size: measure(line, "sans", size) > WIDTH ? fitSize(line, "sans", size, WIDTH, 4) : size });
        y += size * 1.5;
      }
    }
    if (y > bottom) continue;
    signature(ops, 752);
    return { w: W, h: H, ops, title: `${letterKind(body) === "internship" ? INTERNSHIP_HEADING : "Letter of recommendation"}, ${cleanText(name)}` };
  }
  throw new ApiFail("bad_request", LETTER_TOO_LONG);
}

export const recordPdf = (r: CourseRecord): Promise<Buffer> => {
  const l = layoutRecord(r);
  return renderCertificatePdf(l, {}, { title: l.title });
};
export const letterPdf = (name: string, body: string): Promise<Buffer> => {
  const l = layoutLetter(name, body);
  return renderCertificatePdf(l, {}, { title: l.title });
};

/** "vibha-record-asha-rao.pdf" */
export function fileName(what: string, name: string, ext: string): string {
  const slug = name.normalize("NFD").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "").slice(0, 40);
  return `vibha-${what}${slug ? `-${slug}` : ""}.${ext}`;
}
