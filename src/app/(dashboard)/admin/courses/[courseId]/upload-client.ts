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

export type StartedUpload =
  | { ok: true; mode: "single"; url: string; key: string }
  | { ok: true; mode: "parts"; key: string; uploadId: string; partSize: number; partCount: number }
  | { ok: false; error: string };

type Plain<T> = Promise<({ ok: true } & T) | { ok: false; error: string }>;

/**
 * Server steps for an upload in parts. Every one checks the Super Admin and
 * the key on the server; the browser only ever holds short-lived part links.
 */
export type PartsDeps = {
  start: (file: File) => Promise<StartedUpload>;
  signParts: (key: string, uploadId: string, partNumbers: number[]) => Plain<{ urls: Record<number, string> }>;
  listParts: (key: string, uploadId: string) => Plain<{ parts: number[] }>;
  finish: (key: string, uploadId: string, partCount: number) => Plain<object>;
  cancel: (key: string, uploadId: string) => Promise<unknown>;
  /**
   * Whether the finished file is already in storage. Asked when a retry cannot
   * list the stored parts: the join may have worked with its reply lost, or
   * storage may have dropped the unfinished upload.
   */
  exists?: (key: string) => Plain<{ exists: boolean }>;
};

export type UploadDeps = {
  /** Server step: checks the Super Admin and signs a short-lived upload link. */
  prepare: (fileName: string) => Promise<SignedUpload>;
  /** Large files go in parts when these are given; small ones still use `prepare`. */
  parts?: PartsDeps;
  /** Byte sender. Defaults to `xhrPut` (fetch cannot report upload progress). */
  put?: PutFn;
  /** Wait between automatic retries of one part (tests pass a fast one). */
  sleep?: (ms: number, signal: AbortSignal) => Promise<void>;
};

/** An upload in parts that stopped on an error and can carry on. */
export type PartsSession = { key: string; uploadId: string; partSize: number; partCount: number };

export type UploadOutcome =
  | { ok: true; key: string }
  | { ok: false; cancelled: true }
  | { ok: false; cancelled: false; error: string; resume?: PartsSession; loaded?: number };

export const UPLOAD_MESSAGES = {
  prepare: "Could not start the upload. Check your internet and press Try again.",
  network: "The internet connection dropped. Check it and press Try again.",
  refused: "The upload was refused. Press Try again. If it keeps happening, tell your developer.",
  busy: "Video storage is busy right now. Wait a minute and press Try again.",
  tooBig: "This file is too large to upload. Try a smaller copy of the video.",
  dropped: "The internet connection dropped. Press Try again to carry on from where it stopped.",
} as const;

/** Each part is tried this many times, waiting longer each time, before asking. */
export const PART_ATTEMPTS = 5;
const PARALLEL_PARTS = 3;
const SIGN_AHEAD = 6;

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

/** A request that sends nothing new for this long is treated as a dropped line. */
export const STALL_MS = 60_000;

/**
 * Byte sender on XMLHttpRequest, because only it reports upload progress.
 * If no progress arrives for `stallMs`, the request is stopped and fails like
 * a dropped connection, so the retry logic takes over instead of the bar
 * freezing silently.
 */
export function makeXhrPut(stallMs = STALL_MS): PutFn {
  return (url, body, { signal, onProgress }) =>
    new Promise<PutResult>((resolve, reject) => {
      if (signal.aborted) return reject(abortError());
      const xhr = new XMLHttpRequest();
      let stalled = false;
      let timer: ReturnType<typeof setTimeout> | null = null;
      const arm = () => {
        if (timer) clearTimeout(timer);
        timer = setTimeout(() => {
          stalled = true;
          xhr.abort();
        }, stallMs);
      };
      const onAbort = () => xhr.abort();
      signal.addEventListener("abort", onAbort, { once: true });
      const done = () => {
        if (timer) clearTimeout(timer);
        signal.removeEventListener("abort", onAbort);
      };
      xhr.upload.onprogress = (ev) => {
        arm();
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
        // A stall is a dropped line (retried); only the owner's Cancel is a cancel.
        reject(stalled && !signal.aborted ? new Error("stalled") : abortError());
      };
      xhr.open("PUT", url);
      xhr.send(body);
      arm();
    });
}

export const xhrPut: PutFn = makeXhrPut();

class PlainError extends Error {
  constructor(
    message: string,
    readonly refusedStatus: number | null = null,
  ) {
    super(message);
  }
}

const defaultSleep = (ms: number, signal: AbortSignal) =>
  new Promise<void>((resolve, reject) => {
    if (signal.aborted) return reject(abortError());
    const t = setTimeout(done, ms);
    function done() {
      signal.removeEventListener("abort", stop);
      window.removeEventListener("online", done);
      clearTimeout(t);
      resolve();
    }
    function stop() {
      clearTimeout(t);
      window.removeEventListener("online", done);
      reject(abortError());
    }
    signal.addEventListener("abort", stop, { once: true });
    // Back online: try at once instead of sitting out the wait.
    if (typeof window !== "undefined") window.addEventListener("online", done, { once: true });
  });

/**
 * Upload one file. Never throws: every way it can end is in the outcome, and
 * the error text is ready to show.
 *
 * With `deps.parts`, a large file goes in parts: each part is retried by
 * itself on a dropped connection, and if it still fails the outcome carries a
 * `resume` session, so Try again carries on from the last finished part.
 */
export async function uploadVideo(
  file: File,
  deps: UploadDeps,
  opts: { signal: AbortSignal; onProgress?: (loaded: number, total: number) => void; resume?: PartsSession },
): Promise<UploadOutcome> {
  const { signal } = opts;
  const total = file.size;
  const report = (loaded: number) => opts.onProgress?.(Math.min(loaded, total), total);

  if (deps.parts) {
    let session = opts.resume ?? null;
    if (!session) {
      let started: StartedUpload;
      try {
        started = await deps.parts.start(file);
      } catch {
        if (signal.aborted) return { ok: false, cancelled: true };
        return { ok: false, cancelled: false, error: UPLOAD_MESSAGES.prepare };
      }
      if (signal.aborted) {
        if (started.ok && started.mode === "parts") void deps.parts.cancel(started.key, started.uploadId).catch(() => undefined);
        return { ok: false, cancelled: true };
      }
      if (!started.ok) return { ok: false, cancelled: false, error: started.error };
      if (started.mode === "single") {
        const { url, key } = started;
        return uploadSingle(file, { ...deps, prepare: async () => ({ ok: true, url, key }) }, signal, report);
      }
      session = { key: started.key, uploadId: started.uploadId, partSize: started.partSize, partCount: started.partCount };
    }
    const out = await uploadParts(file, deps, deps.parts, session, Boolean(opts.resume), signal, report);
    if (out === "fallback") return uploadSingle(file, deps, signal, report);
    // The stopped upload is gone and its file never arrived: start the same
    // file afresh instead of repeating an error Try again can never clear.
    if (out === "restart") return uploadVideo(file, deps, { ...opts, resume: undefined });
    return out;
  }
  return uploadSingle(file, deps, signal, report);
}

async function uploadSingle(
  file: File,
  deps: UploadDeps,
  signal: AbortSignal,
  report: (loaded: number) => void,
): Promise<UploadOutcome> {
  const total = file.size;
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

async function uploadParts(
  file: File,
  deps: UploadDeps,
  api: PartsDeps,
  session: PartsSession,
  resumed: boolean,
  signal: AbortSignal,
  report: (loaded: number) => void,
): Promise<UploadOutcome | "fallback" | "restart"> {
  const put = deps.put ?? xhrPut;
  const sleep = deps.sleep ?? defaultSleep;
  const { key, uploadId, partSize, partCount } = session;
  const sizeOf = (n: number) => Math.max(0, Math.min(partSize, file.size - (n - 1) * partSize));
  const done = new Set<number>();
  const inflight = new Map<number, number>();
  let completed = 0;
  const paint = () => {
    let moving = 0;
    for (const v of inflight.values()) moving += v;
    report(completed + moving);
  };
  const abandon = () => void api.cancel(key, uploadId).catch(() => undefined);

  // Our own stop switch: the owner's Cancel, or one part giving up.
  const inner = new AbortController();
  const onOuterAbort = () => inner.abort();
  if (signal.aborted) inner.abort();
  else signal.addEventListener("abort", onOuterAbort, { once: true });

  const failed = (error: string): UploadOutcome => ({ ok: false, cancelled: false, error, resume: session, loaded: completed });

  try {
    if (resumed) {
      let listed: Awaited<ReturnType<PartsDeps["listParts"]>> | null = null;
      try {
        listed = await api.listParts(key, uploadId);
      } catch {
        listed = null;
      }
      if (signal.aborted) throw abortError();
      if (!listed || !listed.ok) {
        const listError = listed && !listed.ok ? listed.error : UPLOAD_MESSAGES.dropped;
        if (!api.exists) return failed(listError);
        let found: Awaited<ReturnType<NonNullable<PartsDeps["exists"]>>>;
        try {
          found = await api.exists(key);
        } catch {
          if (signal.aborted) throw abortError();
          return failed(UPLOAD_MESSAGES.dropped); // still offline: keep the session
        }
        if (signal.aborted) throw abortError();
        if (!found.ok) return failed(found.error);
        if (found.exists) {
          // The join worked earlier; only its reply was lost.
          report(file.size);
          return { ok: true, key };
        }
        abandon();
        return "restart";
      }
      for (const n of listed.parts) {
        if (n >= 1 && n <= partCount && !done.has(n)) {
          done.add(n);
          completed += sizeOf(n);
        }
      }
    }
    paint();

    const queue: number[] = [];
    for (let n = 1; n <= partCount; n++) if (!done.has(n)) queue.push(n);
    const urls = new Map<number, string>();
    let signing: Promise<void> | null = null;

    const urlFor = async (n: number): Promise<string> => {
      while (!urls.has(n)) {
        if (!signing) {
          const batch = [n, ...queue.filter((m) => m !== n && !urls.has(m)).slice(0, SIGN_AHEAD - 1)];
          signing = (async () => {
            const r = await api.signParts(key, uploadId, batch);
            if (!r.ok) throw new PlainError(r.error);
            for (const [k, v] of Object.entries(r.urls)) urls.set(Number(k), v);
            if (!urls.has(n)) throw new PlainError(UPLOAD_MESSAGES.refused);
          })().finally(() => {
            signing = null;
          });
        }
        await signing;
      }
      if (inner.signal.aborted) throw abortError();
      return urls.get(n)!;
    };

    const sendPart = async (n: number) => {
      const start = (n - 1) * partSize;
      const blob = file.slice(start, start + sizeOf(n));
      let last: PlainError = new PlainError(UPLOAD_MESSAGES.dropped);
      for (let attempt = 0; attempt < PART_ATTEMPTS; attempt++) {
        if (attempt > 0) await sleep(Math.min(16_000, 1000 * 2 ** (attempt - 1)), inner.signal);
        try {
          const url = await urlFor(n);
          const res = await put(url, blob, {
            signal: inner.signal,
            onProgress: (loaded) => {
              inflight.set(n, Math.min(loaded, blob.size));
              paint();
            },
          });
          if (res.status >= 200 && res.status < 300) return;
          urls.delete(n); // an expired link is signed again on the next try
          last = new PlainError(plainStatusError(res.status), res.status);
        } catch (e) {
          if (isAbort(e) || inner.signal.aborted) throw abortError();
          urls.delete(n);
          last = e instanceof PlainError ? e : new PlainError(UPLOAD_MESSAGES.dropped);
        }
        inflight.delete(n);
        paint();
      }
      throw last;
    };

    let firstError: unknown = null;
    const worker = async () => {
      while (queue.length && !inner.signal.aborted) {
        const n = queue.shift()!;
        try {
          await sendPart(n);
        } catch (e) {
          if (!firstError) firstError = e;
          inner.abort(); // stop the other parts; Try again picks up from here
          return;
        }
        inflight.delete(n);
        done.add(n);
        completed += sizeOf(n);
        paint();
      }
    };
    await Promise.all(Array.from({ length: Math.min(PARALLEL_PARTS, partCount) }, worker));

    if (signal.aborted) throw abortError();
    if (firstError) {
      const err = firstError instanceof PlainError ? firstError : new PlainError(UPLOAD_MESSAGES.dropped);
      // Storage refused the very first parts outright (not a dropped line):
      // the old single upload still works, so use it rather than give up.
      if (!resumed && done.size === 0 && err.refusedStatus !== null && err.refusedStatus < 500 && err.refusedStatus !== 429) {
        abandon();
        return "fallback";
      }
      return failed(err.message);
    }

    let finished: Awaited<ReturnType<PartsDeps["finish"]>>;
    try {
      finished = await api.finish(key, uploadId, partCount);
    } catch {
      if (signal.aborted) throw abortError();
      return failed(UPLOAD_MESSAGES.dropped);
    }
    if (!finished.ok) return failed(finished.error);
    report(file.size);
    return { ok: true, key };
  } catch (e) {
    if (isAbort(e) || signal.aborted) {
      abandon(); // Cancel frees the stored parts
      return { ok: false, cancelled: true };
    }
    return failed(e instanceof PlainError ? e.message : UPLOAD_MESSAGES.dropped);
  } finally {
    signal.removeEventListener("abort", onOuterAbort);
  }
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
  const session = useRef<PartsSession | null>(null);
  const runId = useRef(0);
  const depsRef = useRef(deps);
  const onDoneRef = useRef(onDone);
  useEffect(() => {
    depsRef.current = deps;
    onDoneRef.current = onDone;
  });

  /** Drop a stopped upload in parts nobody will carry on, freeing its parts. */
  const forget = useCallback(() => {
    const s = session.current;
    session.current = null;
    if (s) void depsRef.current.parts?.cancel(s.key, s.uploadId).catch(() => undefined);
  }, []);

  const run = useCallback(async (file: File, resume: PartsSession | null) => {
    controller.current?.abort();
    if (!resume) forget();
    session.current = null;
    const ac = new AbortController();
    controller.current = ac;
    lastFile.current = file;
    const id = ++runId.current;
    setState((s) => ({
      phase: "uploading",
      fileName: file.name,
      loaded: resume && s.phase === "error" ? s.loaded : 0,
      total: file.size,
    }));

    let lastPaint = 0;
    const outcome = await uploadVideo(file, depsRef.current, {
      signal: ac.signal,
      resume: resume ?? undefined,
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
      session.current = outcome.resume ?? null;
      setState({
        phase: "error",
        fileName: file.name,
        error: outcome.error,
        loaded: outcome.loaded ?? 0,
        total: file.size,
      });
    }
    return outcome;
  }, [forget]);

  const start = useCallback((file: File) => run(file, null), [run]);

  const cancel = useCallback(() => {
    if (controller.current) controller.current.abort();
    else forget(); // stopped on an error: Cancel still frees its parts
  }, [forget]);

  const retry = useCallback(() => {
    const file = lastFile.current;
    if (file) void run(file, session.current);
  }, [run]);

  const reset = useCallback(() => {
    controller.current?.abort();
    controller.current = null;
    forget();
    lastFile.current = null;
    runId.current++;
    setState({ phase: "idle" });
  }, [forget]);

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
