/**
 * Uploads this browser has not finished, kept when the page is closed. The browser may not keep the video itself, so
 * the same file is chosen again and only the missing parts are sent. Holds no link and nothing secret: every step is
 * checked on the server again.
 */

import type { PartsSession } from "./upload-client";

export type Unfinished = { name: string; size: number; modified: number; /** From its first and last piece (videoFingerprint). */ print?: string | null; session: PartsSession; loaded: number; at: number };

/** The storage drops an unfinished upload after 7 days. */
const KEEP_MS = 6.5 * 86_400_000;
const MOST = 5;
const keyOf = (courseId: string) => `vibha.lecture-uploads.${courseId}`;

const isOne = (x: unknown): x is Unfinished => {
  const u = x as Unfinished | null;
  return Boolean(u && typeof u.name === "string" && typeof u.size === "number" && typeof u.at === "number" && u.session && typeof u.session.key === "string" && typeof u.session.uploadId === "string" && u.session.partSize > 0 && u.session.partCount > 0);
};

export function unfinishedUploads(courseId: string, now = Date.now()): Unfinished[] {
  try {
    const v: unknown = JSON.parse(window.localStorage.getItem(keyOf(courseId)) ?? "[]");
    return Array.isArray(v) ? v.filter(isOne).filter((u) => now - u.at < KEEP_MS) : [];
  } catch {
    return [];
  }
}

function write(courseId: string, list: Unfinished[]): void {
  try {
    if (list.length) window.localStorage.setItem(keyOf(courseId), JSON.stringify(list.slice(-MOST)));
    else window.localStorage.removeItem(keyOf(courseId));
  } catch {
    /* private window, or full: the upload itself goes on */
  }
}

export function rememberUpload(courseId: string, file: File, session: PartsSession, loaded: number, print: string | null, now = Date.now()): void {
  const list = unfinishedUploads(courseId, now);
  const was = list.find((u) => u.session.key === session.key);
  write(courseId, [...list.filter((u) => u.session.key !== session.key), { name: file.name, size: file.size, modified: file.lastModified, print, session, loaded, at: was?.at ?? now }]);
}

export function forgetUpload(courseId: string, key: string): void {
  write(courseId, unfinishedUploads(courseId).filter((u) => u.session.key !== key));
}

/** The unfinished upload of this very file: same name, size, time of change, and the same first and last piece. Not sure: a new upload. */
export function unfinishedOf(courseId: string, file: File, print: string | null, now = Date.now()): Unfinished | null {
  if (!print) return null;
  return unfinishedUploads(courseId, now).find((u) => u.print === print && u.name === file.name && u.size === file.size && u.modified === file.lastModified) ?? null;
}
