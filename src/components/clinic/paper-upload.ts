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

export const EMPTY_FILE = "This file came through empty. Save it to your phone first, then pick it again.";

/**
 * Check a picked file before sending: not empty, not too big, and a PDF by its first bytes. The bytes
 * decide, never the name: some phones hand over a real PDF with no ".pdf" and no type (26 Dec 2026).
 */
export async function checkPdf(file: Blob & { name?: string; type?: string }, maxBytes: number): Promise<string | null> {
  if (!file.size) return EMPTY_FILE;
  if (file.size > maxBytes) return tooBig(maxBytes);
  try {
    const head = new Uint8Array(await file.slice(0, 1024).arrayBuffer());
    if (!startsLikePdf(head)) return NOT_PDF;
  } catch {
    // Could not read the start: let the server check it.
  }
  return null;
}

/** The direct road is given up when no byte moves for this long (ms). */
export const roads = { stallMs: 12_000, answerMs: 45_000 };
/** The storage could not be reached from here: the next files go through the website at once. */
let blocked = false;
export const forgetRoad = () => void (blocked = false);

/**
 * Sends a PDF to the place the server gave. When the storage cannot be reached
 * from this network, the same file goes through our own website in pieces.
 * Resolves true when it arrived.
 */
export async function sendBytes(place: Pick<ClinicOpdPaperUpload, "uploadUrl" | "headers" | "backup">, file: Blob, put: PutFn, onProgress: (loaded: number) => void, signal: AbortSignal): Promise<boolean> {
  const good = (s: number) => s >= 200 && s < 300;
  if (!blocked || !place.backup) {
    const ctl = new AbortController();
    const stop = () => ctl.abort();
    signal.addEventListener("abort", stop, { once: true });
    let timer = setTimeout(stop, roads.stallMs);
    try {
      const status = await put(place.uploadUrl, file, place.headers, (loaded) => {
        clearTimeout(timer);
        // Everything is out: the storage gets longer to answer.
        timer = setTimeout(stop, loaded >= file.size ? roads.answerMs : roads.stallMs);
        onProgress(loaded);
      }, ctl.signal);
      if (good(status)) return true;
    } catch (e) {
      if (signal.aborted) throw e;
    } finally {
      clearTimeout(timer);
      signal.removeEventListener("abort", stop);
    }
    if (!place.backup) return false;
  }
  const { path, partBytes } = place.backup;
  const of = Math.max(1, Math.ceil(file.size / partBytes));
  for (let part = 0; part < of; part++) {
    const piece = file.slice(part * partBytes, (part + 1) * partBytes);
    let ok = false;
    for (let n = 0; n < 3 && !ok; n++) {
      ok = await put(`${path}&part=${part}&of=${of}`, piece, { "Content-Type": "application/octet-stream" }, (loaded) => onProgress(part * partBytes + loaded), signal).then(good, (e) => {
        if (signal.aborted) throw e;
        return false;
      });
    }
    if (!ok) return false;
  }
  blocked = true;
  return true;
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
    if (!(await sendBytes(place.data, input.file, input.put, (loaded) => input.onProgress(Math.min(99, Math.round((loaded / input.file.size) * 100))), input.signal))) return { ok: false, error: LOST };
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
