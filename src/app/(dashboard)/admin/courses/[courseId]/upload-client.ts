"use client";

import { useCallback, useEffect, useRef, useState } from "react";

/**
 * The lecture uploader used by "Add lesson" and "Replace video".
 *
 * The file goes straight from the browser to video storage through a
 * short-lived link the server signs after its Super Admin check. This module
 * only moves bytes and reports progress: it never signs anything, never sees a
 * storage key it was not given, and has nothing to do with playback.
 *
 * Every message here is shown to the owner, so it is plain words: no storage
 * names, no status codes.
 */

export type SignedUpload = { ok: true; url: string; key: string } | { ok: false; error: string };

export type PutResult = { status: number };

/**
 * Send one body to one signed link. Resolves with the HTTP status once the
 * request finishes, rejects with an `AbortError` when cancelled and with any
 * other error when the connection drops.
 */
export type PutFn = (
  url: string,
  body: Blob,
  opts: { signal: AbortSignal; onProgress: (loaded: number) => void },
) => Promise<PutResult>;

export type UploadDeps = {
  /** Server step: checks the Super Admin and signs a short-lived upload link. */
  prepare: (fileName: string) => Promise<SignedUpload>;
  /** Byte sender. Defaults to `xhrPut` (fetch cannot report upload progress). */
  put?: PutFn;
};

export type UploadOutcome =
  | { ok: true; key: string }
  | { ok: false; cancelled: true }
  | { ok: false; cancelled: false; error: string };

export const UPLOAD_MESSAGES = {
  prepare: "Could not start the upload. Check your internet and press Try again.",
  network: "The internet connection dropped. Check it and press Try again.",
  refused: "The upload was refused. Press Try again. If it keeps happening, tell your developer.",
  busy: "Video storage is busy right now. Wait a minute and press Try again.",
  tooBig: "This file is too large to upload. Try a smaller copy of the video.",
} as const;

/** Map an HTTP status from video storage to plain words. */
export function plainStatusError(status: number): string {
  if (status === 413) return UPLOAD_MESSAGES.tooBig;
  if (status >= 500 || status === 429) return UPLOAD_MESSAGES.busy;
  return UPLOAD_MESSAGES.refused;
}

function isAbort(e: unknown): boolean {
  return e instanceof Error ? e.name === "AbortError" : false;
}

function abortError(): Error {
  const e = new Error("Upload cancelled");
  e.name = "AbortError";
  return e;
}

/** Real byte sender: XMLHttpRequest, because only it reports upload progress. */
export const xhrPut: PutFn = (url, body, { signal, onProgress }) =>
  new Promise<PutResult>((resolve, reject) => {
    if (signal.aborted) return reject(abortError());
    const xhr = new XMLHttpRequest();
    const onAbort = () => xhr.abort();
    signal.addEventListener("abort", onAbort, { once: true });
    const done = () => signal.removeEventListener("abort", onAbort);
    xhr.upload.onprogress = (ev) => {
      if (ev.lengthComputable) onProgress(ev.loaded);
    };
    xhr.onload = () => {
      done();
      resolve({ status: xhr.status });
    };
    xhr.onerror = () => {
      done();
      reject(new Error("network"));
    };
    xhr.ontimeout = xhr.onerror;
    xhr.onabort = () => {
      done();
      reject(abortError());
    };
    xhr.open("PUT", url);
    xhr.send(body);
  });

/**
 * Upload one file. Never throws: every way it can end is in the outcome, and
 * the error text is ready to show.
 */
export async function uploadVideo(
  file: File,
  deps: UploadDeps,
  opts: { signal: AbortSignal; onProgress?: (loaded: number, total: number) => void },
): Promise<UploadOutcome> {
  const { signal } = opts;
  const total = file.size;
  const report = (loaded: number) => opts.onProgress?.(Math.min(loaded, total), total);
  const put = deps.put ?? xhrPut;

  let signed: SignedUpload;
  try {
    signed = await deps.prepare(file.name);
  } catch {
    if (signal.aborted) return { ok: false, cancelled: true };
    return { ok: false, cancelled: false, error: UPLOAD_MESSAGES.prepare };
  }
  if (signal.aborted) return { ok: false, cancelled: true };
  if (!signed.ok) return { ok: false, cancelled: false, error: signed.error };

  report(0);
  try {
    const res = await put(signed.url, file, { signal, onProgress: report });
    if (res.status < 200 || res.status >= 300) {
      return { ok: false, cancelled: false, error: plainStatusError(res.status) };
    }
  } catch (e) {
    if (isAbort(e) || signal.aborted) return { ok: false, cancelled: true };
    return { ok: false, cancelled: false, error: UPLOAD_MESSAGES.network };
  }
  report(total);
  return { ok: true, key: signed.key };
}

/** "850 KB", "12.4 MB", "1.25 GB". */
export function formatBytes(bytes: number): string {
  if (!Number.isFinite(bytes) || bytes < 0) return "0 KB";
  const kb = bytes / 1024;
  if (kb < 1024) return `${Math.max(1, Math.round(kb))} KB`;
  const mb = kb / 1024;
  if (mb < 1024) return `${mb < 100 ? mb.toFixed(1) : Math.round(mb)} MB`;
  return `${(mb / 1024).toFixed(2)} GB`;
}

export function percentOf(loaded: number, total: number): number {
  if (total <= 0) return 0;
  return Math.max(0, Math.min(100, Math.floor((loaded / total) * 100)));
}

/** "120 MB of 900 MB uploaded". */
export function progressLabel(loaded: number, total: number): string {
  return `${formatBytes(loaded)} of ${formatBytes(total)} uploaded`;
}

export const LEAVE_WARNING = "A video is still uploading. Leave this page and stop the upload?";

export type UploaderState =
  | { phase: "idle" }
  | { phase: "uploading"; fileName: string; loaded: number; total: number }
  | { phase: "done"; fileName: string; key: string; total: number }
  | { phase: "error"; fileName: string; error: string; loaded: number; total: number }
  | { phase: "cancelled"; fileName: string };

/**
 * React state around `uploadVideo`:
 * - picking a new file stops the earlier upload first, so the last file picked
 *   is always the one that counts;
 * - Cancel stops it; Try again resends the same file;
 * - while it runs, closing the tab or following a link on the page asks first;
 * - leaving the page by other means stops the upload instead of letting it run
 *   on with nobody to save it.
 */
export function useVideoUploader(deps: UploadDeps, onDone?: (key: string, file: File) => void) {
  const [state, setState] = useState<UploaderState>({ phase: "idle" });
  const controller = useRef<AbortController | null>(null);
  const lastFile = useRef<File | null>(null);
  const runId = useRef(0);
  const depsRef = useRef(deps);
  const onDoneRef = useRef(onDone);
  useEffect(() => {
    depsRef.current = deps;
    onDoneRef.current = onDone;
  });

  const start = useCallback(async (file: File) => {
    controller.current?.abort();
    const ac = new AbortController();
    controller.current = ac;
    lastFile.current = file;
    const id = ++runId.current;
    setState({ phase: "uploading", fileName: file.name, loaded: 0, total: file.size });

    let lastPaint = 0;
    const outcome = await uploadVideo(file, depsRef.current, {
      signal: ac.signal,
      onProgress: (loaded, total) => {
        if (id !== runId.current) return;
        // Repaint at most every 100 ms; the final byte count always lands.
        const now = Date.now();
        if (loaded < total && now - lastPaint < 100) return;
        lastPaint = now;
        setState({ phase: "uploading", fileName: file.name, loaded, total });
      },
    });
    if (id !== runId.current) return outcome; // a newer file took over
    controller.current = null;
    if (outcome.ok) {
      setState({ phase: "done", fileName: file.name, key: outcome.key, total: file.size });
      onDoneRef.current?.(outcome.key, file);
    } else if (outcome.cancelled) {
      setState({ phase: "cancelled", fileName: file.name });
    } else {
      setState((s) => ({
        phase: "error",
        fileName: file.name,
        error: outcome.error,
        loaded: s.phase === "uploading" ? s.loaded : 0,
        total: file.size,
      }));
    }
    return outcome;
  }, []);

  const cancel = useCallback(() => {
    controller.current?.abort();
  }, []);

  const retry = useCallback(() => {
    const file = lastFile.current;
    if (file) void start(file);
  }, [start]);

  const reset = useCallback(() => {
    controller.current?.abort();
    controller.current = null;
    lastFile.current = null;
    runId.current++;
    setState({ phase: "idle" });
  }, []);

  const uploading = state.phase === "uploading";

  useEffect(() => {
    if (!uploading) return;
    const onBeforeUnload = (e: BeforeUnloadEvent) => {
      e.preventDefault();
      e.returnValue = "";
    };
    // Links inside the app move without unloading the page, so beforeunload
    // never fires for them. Ask on the click instead.
    const onClick = (e: MouseEvent) => {
      if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
      const a = (e.target as Element | null)?.closest?.("a[href]") as HTMLAnchorElement | null;
      if (!a || a.target === "_blank" || a.hasAttribute("download")) return;
      if (window.confirm(LEAVE_WARNING)) return;
      e.preventDefault();
      e.stopPropagation();
    };
    window.addEventListener("beforeunload", onBeforeUnload);
    document.addEventListener("click", onClick, true);
    return () => {
      window.removeEventListener("beforeunload", onBeforeUnload);
      document.removeEventListener("click", onClick, true);
    };
  }, [uploading]);

  // Unmount (left the page): stop the bytes.
  useEffect(() => () => controller.current?.abort(), []);

  return { state, start, cancel, retry, reset };
}
