import "server-only";
import { findPatientDetailsBy, type PatientDetail } from "@/lib/privacy/patient-details";
import type { Db } from "../data";
import { softAll } from "./records";

/**
 * Looks inside a case PDF for patient details, in its typed text only. Pages
 * that are pictures (scans, photos) hold no text: those are marked `scan`, and
 * the admin is asked to look. Nothing leaves the server, the words are never
 * kept or logged, and a file that cannot be read is marked, never refused.
 */
export type PaperCheck = { found: PatientDetail[]; scan: boolean };

const MAX_PAGES = 60;
const MAX_MS = 8000;
/** Fewer letters than this on a page: it is a picture (or only a page number). */
const PAGE_LETTERS = 20;

type Item = { str?: string; hasEOL?: boolean };

/** The text of each page, or null when the file cannot be read. `all`: every page was read. */
async function pagesOf(bytes: Uint8Array): Promise<{ pages: string[]; all: boolean } | null> {
  // pdf.js wants these browser classes only for drawing. Text needs none of them.
  const g = globalThis as unknown as Record<string, unknown>;
  for (const k of ["DOMMatrix", "Path2D", "ImageData"]) g[k] ??= class {};
  // Handed over by hand, so nothing has to find a worker file on the server.
  g.pdfjsWorker ??= await import("pdfjs-dist/legacy/build/pdf.worker.mjs" as string);
  const { getDocument } = await import("pdfjs-dist/legacy/build/pdf.mjs");
  // A copy: pdf.js takes the bytes over.
  const task = getDocument({ data: bytes.slice(), disableFontFace: true, useSystemFonts: false, stopAtErrors: false, verbosity: 0 });
  const until = Date.now() + MAX_MS;
  let timer: ReturnType<typeof setTimeout> | undefined;
  const late = new Promise<null>((r) => (timer = setTimeout(() => r(null), MAX_MS)));
  const pages: string[] = [];
  const read = async () => {
    const doc = await task.promise;
    for (let i = 1; i <= Math.min(doc.numPages, MAX_PAGES) && Date.now() < until; i++) {
      const page = await doc.getPage(i);
      const { items } = await page.getTextContent();
      pages.push((items as Item[]).map((x) => `${x.str ?? ""}${x.hasEOL ? "\n" : ""}`).join(""));
      page.cleanup();
    }
    return doc.numPages;
  };
  try {
    const total = await Promise.race([read(), late]);
    return { pages: [...pages], all: total !== null && pages.length === total };
  } catch {
    return pages.length ? { pages: [...pages], all: false } : null;
  } finally {
    clearTimeout(timer);
    await task.destroy().catch(() => undefined);
  }
}

export async function lookInside(bytes: Uint8Array, own: string | null): Promise<PaperCheck> {
  const got = await pagesOf(bytes).catch(() => null);
  if (!got) return { found: [], scan: true };
  const blank = got.pages.some((p) => p.replace(/[^\p{L}\p{N}]/gu, "").length < PAGE_LETTERS);
  return { found: findPatientDetailsBy(own, ...got.pages), scan: !got.all || blank };
}

/** What was seen in each PDF when it came in (kept with its history row). PDFs from before this check have none. Never fails a list. */
export async function paperChecks(db: Db, paperIds: readonly string[]): Promise<Map<string, PaperCheck>> {
  const out = new Map<string, PaperCheck>();
  try {
    for (let i = 0; i < paperIds.length; i += 100) {
      const part = paperIds.slice(i, i + 100);
      const rows = await softAll<{ entity_id: string; facts: { check?: PaperCheck } | null }>(() => db.from("clinic_opd_events").select("entity_id, facts").eq("action", "paper_uploaded").in("entity_id", part).order("id"));
      for (const r of rows ?? []) {
        const c = r.facts?.check;
        if (c) out.set(r.entity_id, { found: Array.isArray(c.found) ? c.found : [], scan: Boolean(c.scan) });
      }
    }
  } catch {
    /* the list still opens, without marks */
  }
  return out;
}
