import "server-only";
import { ApiFail } from "@/lib/app-api/respond";
import type { Db } from "../data";
import { NOT_PDF, UPLOAD_EXPIRED, looksLikePdf } from "./docs";
import { needStep, tooBigText, type CasePaperRow } from "./records";
import { PART_BYTES } from "./relay-sign";
import { PAPER_CONTENT_TYPE, type RelayStore } from "./storage";

/** Puts a PDF together that came through this website in pieces (why: relay-sign.ts). */
const MOST_PARTS = 7;

/** One piece (`part` of `of`, from 0). The last one puts the file together. Sending a piece again is safe. */
export async function takePart(db: Db, store: RelayStore, paperId: string, part: number, of: number, bytes: Uint8Array, maxBytes: number): Promise<{ done: boolean }> {
  if (!Number.isInteger(part) || !Number.isInteger(of) || of < 1 || of > MOST_PARTS || part < 0 || part >= of || !bytes.length || bytes.length > PART_BYTES) throw new ApiFail("bad_request");
  const p = needStep((await db.from("clinic_case_papers").select("*").eq("id", paperId).maybeSingle()) as { data: CasePaperRow | null; error: null }, null as CasePaperRow | null);
  if (!p || p.status !== "uploading") throw new ApiFail("conflict", UPLOAD_EXPIRED);
  if (part === 0 && !looksLikePdf(bytes)) throw new ApiFail("bad_request", NOT_PDF);
  if (of === 1) {
    await store.write(p.r2_key, bytes, PAPER_CONTENT_TYPE);
    return { done: true };
  }
  const place = (n: number) => `${p.r2_key}.part${n}`;
  await store.write(place(part), bytes, "application/octet-stream");
  if (part !== of - 1) return { done: false };
  const all: Uint8Array[] = [];
  for (let n = 0; n < of; n++) {
    const one = await store.read(place(n), PART_BYTES);
    if (!one) throw new ApiFail("conflict", "A piece of the file did not arrive. Send it again.");
    all.push(one);
  }
  const file = Buffer.concat(all);
  if (file.length > maxBytes) throw new ApiFail("too_large", tooBigText(maxBytes));
  await store.write(p.r2_key, file, PAPER_CONTENT_TYPE);
  await Promise.all(all.map((_, n) => store.remove(place(n)).catch(() => undefined)));
  return { done: true };
}
