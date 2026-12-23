/**
 * Sending one case paper (a PDF) straight to storage: check the file here
 * first (a PDF, not too big), ask the server for a short-lived private place,
 * send the bytes with progress, then ask the server to check and hand it in.
 * A retry uses the same clientId, so the server gives the same paper back and
 * never makes a second one. No React here, so it is tested on its own.
 */
import type { ClinicOpdPaperDone, ClinicOpdPaperKind, ClinicOpdPaperUpload } from "@/lib/app-api/contract";
import type { PatientDetail } from "@/lib/privacy/patient-details";

export const NOT_PDF = "This is not a PDF. Scan it to PDF and try again.";
export const tooBig = (maxBytes: number) => `This file is too big. The most is ${Math.round(maxBytes / (1024 * 1024))} MB.`;
export const LOST = "The upload stopped. Check your connection and press Try again.";

type R<T> = { ok: true; data: T } | { ok: false; error: string; code?: string; patient?: PatientDetail[] };

/** Sends the bytes; resolves with the HTTP status. */
export type PutFn = (url: string, file: Blob, headers: Record<string, string>, onProgress: (loaded: number) => void, signal: AbortSignal) => Promise<number>;

/** True when the first bytes hold "%PDF-" (readers allow it within the first 1024 bytes). */
export function startsLikePdf(head: Uint8Array): boolean {
  const s = Array.from(head.slice(0, 1024), (b) => String.fromCharCode(b)).join("");
  return s.includes("%PDF-");
}

/** Check a picked file before sending: a PDF by name or type and by its first bytes, and not too big. */
export async function checkPdf(file: Blob & { name?: string; type?: string }, maxBytes: number): Promise<string | null> {
  if (!file.size) return NOT_PDF;
  if (file.size > maxBytes) return tooBig(maxBytes);
  const named = (file.name ?? "").toLowerCase().endsWith(".pdf") || file.type === "application/pdf";
  if (!named) return NOT_PDF;
  try {
    const head = new Uint8Array(await file.slice(0, 1024).arrayBuffer());
    if (!startsLikePdf(head)) return NOT_PDF;
  } catch {
    // Could not read the start: let the server check it.
  }
  return null;
}

export async function uploadPaper(input: {
  file: Blob & { name?: string };
  caseId: string;
  kind: ClinicOpdPaperKind;
  clientId: string;
  maxBytes: number;
  start: (caseId: string, body: { kind: ClinicOpdPaperKind; clientId: string; bytes: number; name?: string }) => Promise<R<ClinicOpdPaperUpload>>;
  finish: (paperId: string) => Promise<R<ClinicOpdPaperDone>>;
  put: PutFn;
  onProgress: (pct: number) => void;
  signal: AbortSignal;
}): Promise<{ ok: true; done: ClinicOpdPaperDone } | { ok: false; error: string; cancelled?: boolean; /** What in the PDF seems to name a patient. */ patient?: PatientDetail[] }> {
  const bad = await checkPdf(input.file, input.maxBytes);
  if (bad) return { ok: false, error: bad };
  const name = input.file.name && /\.pdf$/i.test(input.file.name) ? input.file.name.slice(-200) : "case-paper.pdf";
  const place = await input.start(input.caseId, { kind: input.kind, clientId: input.clientId, bytes: input.file.size, name });
  if (!place.ok) return { ok: false, error: place.error };
  try {
    const status = await input.put(place.data.uploadUrl, input.file, place.data.headers, (loaded) => input.onProgress(Math.min(99, Math.round((loaded / input.file.size) * 100))), input.signal);
    if (status < 200 || status >= 300) return { ok: false, error: LOST };
  } catch (e) {
    if (input.signal.aborted || (e as { name?: string })?.name === "AbortError") return { ok: false, error: "Upload stopped.", cancelled: true };
    return { ok: false, error: LOST };
  }
  const done = await input.finish(place.data.paperId);
  if (!done.ok) return { ok: false, error: done.error, ...(done.patient ? { patient: done.patient } : {}) };
  input.onProgress(100);
  return { ok: true, done: done.data };
}

/** The real sender: XMLHttpRequest, because only it reports upload progress. */
export const xhrPutWithHeaders: PutFn = (url, file, headers, onProgress, signal) =>
  new Promise<number>((resolve, reject) => {
    if (signal.aborted) return reject(Object.assign(new Error("aborted"), { name: "AbortError" }));
    const xhr = new XMLHttpRequest();
    const stop = () => xhr.abort();
    signal.addEventListener("abort", stop, { once: true });
    xhr.upload.onprogress = (ev) => ev.lengthComputable && onProgress(ev.loaded);
    xhr.onload = () => {
      signal.removeEventListener("abort", stop);
      resolve(xhr.status);
    };
    xhr.onerror = () => {
      signal.removeEventListener("abort", stop);
      reject(new Error("network"));
    };
    xhr.onabort = () => {
      signal.removeEventListener("abort", stop);
      reject(Object.assign(new Error("aborted"), { name: "AbortError" }));
    };
    xhr.open("PUT", url);
    for (const [k, v] of Object.entries(headers)) xhr.setRequestHeader(k, v);
    xhr.send(file);
  });
