// @vitest-environment jsdom
import { afterEach, describe, expect, it, vi } from "vitest";
import { act, renderHook } from "@testing-library/react";
import {
  makeXhrPut,
  UPLOAD_MESSAGES,
  formatBytes,
  percentOf,
  plainStatusError,
  progressLabel,
  uploadVideo,
  useVideoUploader,
  type PutFn,
} from "./upload-client";

const file = (size = 1000, name = "lecture.mp4") => new File([new Uint8Array(size)], name, { type: "video/mp4" });
const signedOk = async () => ({ ok: true as const, url: "https://store.example/put?sig=1", key: "lessons/c1/source/u-lecture.mp4" });

function abortErr() {
  const e = new Error("stop");
  e.name = "AbortError";
  return e;
}

/** A fake byte sender that reports progress in steps and can hang until aborted. */
function fakePut(opts: { status?: number; fail?: boolean; hang?: boolean } = {}): PutFn & { calls: string[] } {
  const calls: string[] = [];
  const fn = (async (url, body, { signal, onProgress }) => {
    calls.push(url);
    if (opts.hang) {
      onProgress(body.size / 2);
      await new Promise((_, reject) => signal.addEventListener("abort", () => reject(abortErr())));
    }
    onProgress(body.size / 2);
    if (opts.fail) throw new Error("network");
    onProgress(body.size);
    return { status: opts.status ?? 200 };
  }) as PutFn & { calls: string[] };
  fn.calls = calls;
  return fn;
}

describe("uploadVideo", () => {
  it("uploads, reports bytes, and returns the key", async () => {
    const seen: number[] = [];
    const out = await uploadVideo(file(1000), { prepare: signedOk, put: fakePut() }, {
      signal: new AbortController().signal,
      onProgress: (loaded) => seen.push(loaded),
    });
    expect(out).toEqual({ ok: true, key: "lessons/c1/source/u-lecture.mp4" });
    expect(seen[0]).toBe(0);
    expect(seen).toContain(500);
    expect(seen.at(-1)).toBe(1000);
  });

  it("a refused upload says so in plain words, never a status code", async () => {
    const out = await uploadVideo(file(), { prepare: signedOk, put: fakePut({ status: 403 }) }, { signal: new AbortController().signal });
    expect(out).toEqual({ ok: false, cancelled: false, error: UPLOAD_MESSAGES.refused });
    expect(JSON.stringify(out)).not.toMatch(/403|R2/);
  });

  it("a dropped connection asks to try again", async () => {
    const out = await uploadVideo(file(), { prepare: signedOk, put: fakePut({ fail: true }) }, { signal: new AbortController().signal });
    expect(out).toEqual({ ok: false, cancelled: false, error: UPLOAD_MESSAGES.network });
  });

  it("a failed start is plain words", async () => {
    const out = await uploadVideo(file(), { prepare: async () => { throw new Error("fetch failed ECONNRESET"); }, put: fakePut() }, { signal: new AbortController().signal });
    expect(out).toEqual({ ok: false, cancelled: false, error: UPLOAD_MESSAGES.prepare });
  });

  it("passes on the server's own plain refusal", async () => {
    const out = await uploadVideo(file(), { prepare: async () => ({ ok: false as const, error: "Not authorized." }), put: fakePut() }, { signal: new AbortController().signal });
    expect(out).toEqual({ ok: false, cancelled: false, error: "Not authorized." });
  });

  it("cancel ends as cancelled, not as an error", async () => {
    const ac = new AbortController();
    const p = uploadVideo(file(), { prepare: signedOk, put: fakePut({ hang: true }) }, { signal: ac.signal });
    await new Promise((r) => setTimeout(r, 0));
    ac.abort();
    expect(await p).toEqual({ ok: false, cancelled: true });
  });

  it("status words", () => {
    expect(plainStatusError(503)).toBe(UPLOAD_MESSAGES.busy);
    expect(plainStatusError(413)).toBe(UPLOAD_MESSAGES.tooBig);
    expect(plainStatusError(400)).toBe(UPLOAD_MESSAGES.refused);
    for (const m of Object.values(UPLOAD_MESSAGES)) expect(m).not.toMatch(/R2|[–—]|\d{3}/);
  });
});

describe("byte labels", () => {
  it("formats sizes and percent", () => {
    expect(formatBytes(500)).toBe("1 KB");
    expect(formatBytes(12.4 * 1024 * 1024)).toBe("12.4 MB");
    expect(formatBytes(900 * 1024 * 1024)).toBe("900 MB");
    expect(formatBytes(1.25 * 1024 ** 3)).toBe("1.25 GB");
    expect(percentOf(1, 3)).toBe(33);
    expect(percentOf(5, 0)).toBe(0);
    expect(progressLabel(120 * 1024 * 1024, 900 * 1024 * 1024)).toBe("120 MB of 900 MB uploaded");
  });
});

describe("useVideoUploader", () => {
  it("picking a second file stops the first, and only the second counts", async () => {
    const signals: AbortSignal[] = [];
    let release: (() => void) | null = null;
    const put: PutFn = (_url, body, { signal }) => {
      signals.push(signal);
      if (signals.length === 1) {
        return new Promise((_, reject) => signal.addEventListener("abort", () => reject(abortErr())));
      }
      return new Promise((resolve) => {
        release = () => resolve({ status: 200 });
      });
    };
    let n = 0;
    const prepare = async (name: string) => ({ ok: true as const, url: `https://x/${++n}`, key: `k-${name}` });
    const onDone = vi.fn();
    const { result } = renderHook(() => useVideoUploader({ prepare, put }, onDone));

    await act(async () => {
      void result.current.start(file(10, "first.mp4"));
      await new Promise((r) => setTimeout(r, 0));
    });
    await act(async () => {
      void result.current.start(file(10, "second.mp4"));
      await new Promise((r) => setTimeout(r, 0));
    });
    expect(signals[0].aborted).toBe(true);
    await act(async () => {
      release?.();
      await new Promise((r) => setTimeout(r, 0));
    });
    expect(result.current.state).toMatchObject({ phase: "done", key: "k-second.mp4" });
    expect(onDone).toHaveBeenCalledTimes(1);
    expect(onDone.mock.calls[0][0]).toBe("k-second.mp4");
  });

  it("warns before leaving while uploading, cancel stops it, retry sends the same file", async () => {
    const put = fakePut({ hang: true });
    const { result } = renderHook(() => useVideoUploader({ prepare: signedOk, put }));
    await act(async () => {
      void result.current.start(file(10, "a.mp4"));
      await new Promise((r) => setTimeout(r, 0));
    });
    expect(result.current.state.phase).toBe("uploading");
    const ev = new Event("beforeunload", { cancelable: true });
    window.dispatchEvent(ev);
    expect(ev.defaultPrevented).toBe(true);

    // A link on the page asks first; saying no keeps the page.
    const confirm = vi.spyOn(window, "confirm").mockReturnValue(false);
    const a = document.createElement("a");
    a.href = "/admin";
    document.body.appendChild(a);
    const click = new MouseEvent("click", { bubbles: true, cancelable: true, button: 0 });
    a.dispatchEvent(click);
    expect(confirm).toHaveBeenCalled();
    expect(click.defaultPrevented).toBe(true);
    confirm.mockRestore();
    a.remove();

    await act(async () => {
      result.current.cancel();
      await new Promise((r) => setTimeout(r, 0));
    });
    expect(result.current.state).toEqual({ phase: "cancelled", fileName: "a.mp4" });
    const after = new Event("beforeunload", { cancelable: true });
    window.dispatchEvent(after);
    expect(after.defaultPrevented).toBe(false);

    await act(async () => {
      result.current.retry();
      await new Promise((r) => setTimeout(r, 0));
    });
    expect(put.calls).toHaveLength(2);
    expect(result.current.state).toMatchObject({ phase: "uploading", fileName: "a.mp4" });
  });
});

/** Minimal XMLHttpRequest stand-in: progress and finish are driven by the test. */
class FakeXhr {
  static last: FakeXhr | null = null;
  upload: { onprogress: ((ev: { lengthComputable: boolean; loaded: number }) => void) | null } = { onprogress: null };
  status = 0;
  onload: (() => void) | null = null;
  onerror: (() => void) | null = null;
  ontimeout: (() => void) | null = null;
  onabort: (() => void) | null = null;
  aborted = false;
  constructor() {
    FakeXhr.last = this;
  }
  open() {}
  send() {}
  abort() {
    this.aborted = true;
    this.onabort?.();
  }
}

describe("stall detection", () => {
  const realXhr = globalThis.XMLHttpRequest;
  afterEach(() => {
    globalThis.XMLHttpRequest = realXhr;
    vi.useRealTimers();
  });

  it("a request with no progress for the stall time fails like a dropped line, not a cancel", async () => {
    vi.useFakeTimers();
    globalThis.XMLHttpRequest = FakeXhr as unknown as typeof XMLHttpRequest;
    const put = makeXhrPut(60_000);
    const p = put("https://x", new Blob(["abc"]), { signal: new AbortController().signal, onProgress: () => undefined });
    const caught = p.catch((e: Error) => e);
    const xhr = FakeXhr.last!;
    vi.advanceTimersByTime(50_000);
    xhr.upload.onprogress?.({ lengthComputable: true, loaded: 1 }); // progress resets the clock
    vi.advanceTimersByTime(50_000);
    expect(xhr.aborted).toBe(false);
    vi.advanceTimersByTime(10_001);
    expect(xhr.aborted).toBe(true);
    const err = await caught;
    expect(err).toBeInstanceOf(Error);
    expect((err as Error).name).not.toBe("AbortError");
  });

  it("a stalled single upload reports the dropped-line message", async () => {
    vi.useFakeTimers();
    globalThis.XMLHttpRequest = FakeXhr as unknown as typeof XMLHttpRequest;
    const out = uploadVideo(file(), { prepare: signedOk, put: makeXhrPut(1000) }, { signal: new AbortController().signal });
    await vi.advanceTimersByTimeAsync(1001);
    expect(await out).toEqual({ ok: false, cancelled: false, error: UPLOAD_MESSAGES.network });
  });

  it("the owner's Cancel is still a cancel, and finishing clears the clock", async () => {
    vi.useFakeTimers();
    globalThis.XMLHttpRequest = FakeXhr as unknown as typeof XMLHttpRequest;
    const ac = new AbortController();
    const p = makeXhrPut(1000)("https://x", new Blob(["a"]), { signal: ac.signal, onProgress: () => undefined });
    const caught = p.catch((e: Error) => e);
    ac.abort();
    expect(((await caught) as Error).name).toBe("AbortError");

    const q = makeXhrPut(1000)("https://x", new Blob(["a"]), { signal: new AbortController().signal, onProgress: () => undefined });
    const xhr = FakeXhr.last!;
    xhr.status = 200;
    xhr.onload?.();
    expect(await q).toEqual({ status: 200 });
    vi.advanceTimersByTime(5000);
    expect(xhr.aborted).toBe(false);
  });
});
