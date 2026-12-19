import { File, UploadTask, UploadType } from "expo-file-system";

import type { PrepareUploadResult, SubmitResult } from "@/api/contract";
import { newWriteKey } from "@/api/client";
import { ApiFailure } from "@/api/errors";
import { api } from "@/auth";

/**
 * Handing in an assignment as files or as a recording, the contract's way
 * (docs/app/API_CONTRACT.md, section 2.6): ask for an upload place per file
 * (POST .../uploads), PUT the raw bytes there with the headers given, then
 * hand in every path in one call (POST .../files, or .../audio for a
 * recording). Only paths the server made for this student are accepted.
 */

/** File-type groups the admin can allow, as the phone's file picker understands them. */
const MIME: Record<string, string[]> = {
  pdf: ["application/pdf"],
  docx: ["application/vnd.openxmlformats-officedocument.wordprocessingml.document"],
  doc: ["application/msword"],
  word: ["application/msword", "application/vnd.openxmlformats-officedocument.wordprocessingml.document"],
  pptx: ["application/vnd.openxmlformats-officedocument.presentationml.presentation"],
  xlsx: ["application/vnd.openxmlformats-officedocument.spreadsheetml.sheet"],
  image: ["image/*"],
  audio: ["audio/*"],
  video: ["video/*"],
  txt: ["text/plain"],
};

export function mimeTypesFor(accepted: string[]): string[] {
  if (!accepted.length) return ["*/*"];
  const out = accepted.flatMap((a) => MIME[a.toLowerCase()] ?? []);
  return out.length ? [...new Set(out)] : ["*/*"];
}

const EXT: Record<string, string[]> = { pdf: ["pdf"], docx: ["docx"], doc: ["doc"], word: ["doc", "docx"], pptx: ["pptx"], xlsx: ["xlsx"], image: ["png", "jpg", "jpeg", "heic", "webp"], audio: ["m4a", "mp3", "aac", "wav", "ogg"], video: ["mp4", "mov"], txt: ["txt"] };

export type Picked = { uri: string; name: string; size: number | null };

/** Checks a picked file against the assignment's rules; a sentence to show, or null when fine. */
export function checkFile(f: Picked, rules: { maxFileMb: number; acceptedFormats: string[] }): string | null {
  if (f.size !== null && f.size > rules.maxFileMb * 1024 * 1024) return `${f.name} is bigger than ${rules.maxFileMb} MB.`;
  if (rules.acceptedFormats.length) {
    const ext = (f.name.split(".").pop() ?? "").toLowerCase();
    const ok = rules.acceptedFormats.some((a) => (EXT[a.toLowerCase()] ?? [a.toLowerCase()]).includes(ext));
    if (!ok) return `${f.name} is not a file type this assignment takes (${rules.acceptedFormats.join(", ")}).`;
  }
  return null;
}

/** How often one file (or the last step) is tried before the hand-in stops and offers Try again. */
export const UPLOAD_TRIES = 3;
/** The waits between tries (ms). Tests set them to 0. */
export const handInTiming = { waits: [1_000, 3_000], /** The least time one file gets. */ minMs: 2 * 60_000, /** More time for each MB of the file. */ perMbMs: 12_000, maxMs: 10 * 60_000 };

/** The time limit for one file: two minutes, and more for a big one (a slow phone connection sends about 1 MB in 12 s). */
export function uploadLimitMs(size: number | null): number {
  const mb = size && size > 0 ? size / (1024 * 1024) : 0;
  return Math.min(handInTiming.maxMs, Math.round(handInTiming.minMs + mb * handInTiming.perMbMs));
}

/**
 * One hand-in from the first press of Send to the moment it is in: the files already sent (so a
 * "Try again" carries on from the one that failed and never sends a finished file twice), and
 * the key of the last step, the same on every try of it. Make one with `newHandIn()`, keep it
 * while the person is on the screen, and start a new one after it has gone through.
 */
export type HandIn = { sent: Map<string, { path: string; name: string }>; last: { sig: string; key: string } | null };
export const newHandIn = (): HandIn => ({ sent: new Map(), last: null });
const fileId = (f: Picked) => `${f.uri}|${f.name}|${f.size ?? ""}`;

/** Worth another try by itself: the connection, the time limit, or our server stumbling. A refusal (wrong type, closed) is not. */
function passing(e: unknown): boolean {
  return !(e instanceof ApiFailure) || e.code === "network" || e.code === "server_error" || e.code === "unavailable" || e.code === "rate_limited";
}
const pause = (ms: number) => (ms > 0 ? new Promise<void>((r) => setTimeout(r, ms)) : Promise.resolve());

/** Run `step` up to UPLOAD_TRIES times, waiting a little longer each time; a refusal stops at once. */
async function withTries<T>(step: () => Promise<T>): Promise<T> {
  for (let n = 0; ; n++) {
    try {
      return await step();
    } catch (e) {
      if (n + 1 >= UPLOAD_TRIES || !passing(e)) throw e;
      await pause(handInTiming.waits[Math.min(n, handInTiming.waits.length - 1)] ?? 0);
    }
  }
}

/** Sends one file's bytes to the place the server gave, within `limitMs`; `onShare` hears how much of this file is sent (0 to 1). */
async function put(uri: string, prep: PrepareUploadResult, onShare?: (share: number) => void, limitMs = handInTiming.maxMs): Promise<void> {
  if (prep.uploadUrl.startsWith("mock://")) return; // the app's mock server: nothing to send
  const task = new UploadTask(new File(uri), prep.uploadUrl, {
    httpMethod: "PUT",
    uploadType: UploadType.BINARY_CONTENT,
    headers: prep.headers,
    onProgress: onShare ? (p) => (p.totalBytes > 0 ? onShare(Math.min(1, p.bytesSent / p.totalBytes)) : undefined) : undefined,
  });
  let timer: ReturnType<typeof setTimeout> | null = null;
  const tooLong = new Promise<never>((_r, reject) => {
    timer = setTimeout(() => {
      try {
        (task as { cancel?: () => void }).cancel?.();
      } catch {
        /* the task is over either way */
      }
      reject(new ApiFailure("network", "That took too long. Try again.", 0, { timeout: true }));
    }, limitMs);
  });
  try {
    const res = await Promise.race([task.uploadAsync(), tooLong]);
    if (res.status < 200 || res.status >= 300) throw new ApiFailure(res.status >= 400 && res.status < 500 && res.status !== 408 && res.status !== 429 ? "bad_request" : "server_error", "A file could not be sent. Try again.", res.status);
  } catch (e) {
    // The phone's own upload error (connection lost mid-file) is a passing failure like any other.
    throw e instanceof ApiFailure ? e : new ApiFailure("network", "A file could not be sent. Check your internet and try again.");
  } finally {
    if (timer) clearTimeout(timer);
  }
}

/**
 * `onProgress(done, total)`: files sent so far, counting the bytes of the one
 * on its way (2.4 of 3 means the third file is 40% sent), so the bar moves
 * with the upload instead of jumping per file. It never goes backwards, also
 * when a file is tried again.
 *
 * Each file gets up to UPLOAD_TRIES tries with a short wait between them and
 * its own time limit. A file that is in stays in: with the same `job`, a later
 * call (the person's Try again) skips it and carries on from the one that
 * failed. The last step (`/files`) is sent with one key for this exact list,
 * and sent again as it is when the server could not check the files just now
 * (503 `unavailable`): nothing is uploaded twice and nothing is handed in twice.
 */
export async function handInFiles(assignmentId: string, files: Picked[], note: string, onProgress?: (done: number, total: number) => void, job: HandIn = newHandIn()): Promise<SubmitResult> {
  const id = encodeURIComponent(assignmentId);
  let top = 0;
  const tell = onProgress
    ? (done: number) => {
        top = Math.max(top, done);
        onProgress(top, files.length);
      }
    : undefined;
  for (const [i, f] of files.entries()) {
    tell?.(i);
    if (job.sent.has(fileId(f))) continue;
    const path = await withTries(async () => {
      // A new place for each try: the one from a failed try may hold half a file.
      const prep = await api.post<PrepareUploadResult>(`/assignments/${id}/uploads`, { fileName: f.name });
      await put(f.uri, prep, tell ? (share) => tell(i + share) : undefined, uploadLimitMs(f.size));
      return prep.path;
    });
    job.sent.set(fileId(f), { path, name: f.name });
  }
  tell?.(files.length);
  const body = { note: note.trim() || undefined, files: files.map((f) => job.sent.get(fileId(f))!) };
  // One key for this exact hand-in; a changed list or note is a different one.
  const sig = JSON.stringify(body);
  if (!job.last || job.last.sig !== sig) job.last = { sig, key: newWriteKey() };
  const key = job.last.key;
  return withTries(() => api.post<SubmitResult>(`/assignments/${id}/files`, body, { key }));
}

/** `onProgress` hears how much of the recording is sent, 0 to 1. Tried again like a file; with the same `job` a sent recording is not sent twice. */
export async function handInRecording(assignmentId: string, uri: string, onProgress?: (share: number) => void, job: HandIn = newHandIn()): Promise<SubmitResult> {
  const id = encodeURIComponent(assignmentId);
  const name = `recording-${new Date().toISOString().slice(0, 10)}.${uri.split(".").pop() || "m4a"}`;
  let top = 0;
  const tell = onProgress
    ? (share: number) => {
        top = Math.max(top, share);
        onProgress(top);
      }
    : undefined;
  let done = job.sent.get(uri);
  if (!done) {
    const path = await withTries(async () => {
      const prep = await api.post<PrepareUploadResult>(`/assignments/${id}/uploads`, { fileName: name });
      await put(uri, prep, tell);
      return prep.path;
    });
    done = { path, name };
    job.sent.set(uri, done);
  }
  const body = { path: done.path };
  const sig = JSON.stringify(body);
  if (!job.last || job.last.sig !== sig) job.last = { sig, key: newWriteKey() };
  const key = job.last.key;
  return withTries(() => api.post<SubmitResult>(`/assignments/${id}/audio`, body, { key }));
}
