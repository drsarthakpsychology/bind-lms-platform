import { describe, expect, it, vi } from "vitest";
import { UPLOAD_MESSAGES, PART_ATTEMPTS, uploadVideo, type PartsDeps, type PutFn, type UploadDeps } from "./upload-client";

const KEY = "lessons/c1/source/u-big.mp4";
const big = (size: number) => new File([new Uint8Array(size)], "big.mp4", { type: "video/mp4" });
const noSleep = async (_ms: number, signal: AbortSignal) => {
  if (signal.aborted) {
    const e = new Error("stop");
    e.name = "AbortError";
    throw e;
  }
};

/** A fake store: remembers which parts arrived, signs links with a counter. */
function fakeStore(partSize: number, partCount: number) {
  const stored = new Set<number>();
  let signed = 0;
  const api: PartsDeps & { calls: Record<string, number> } = {
    calls: { start: 0, sign: 0, list: 0, finish: 0, cancel: 0 },
    start: vi.fn(async () => {
      api.calls.start++;
      return { ok: true as const, mode: "parts" as const, key: KEY, uploadId: "up1", partSize, partCount };
    }),
    signParts: vi.fn(async (_k, _u, nums: number[]) => {
      api.calls.sign++;
      const urls: Record<number, string> = {};
      for (const n of nums) urls[n] = `https://store/p${n}?s=${++signed}`;
      return { ok: true as const, urls };
    }),
    listParts: vi.fn(async () => {
      api.calls.list++;
      return { ok: true as const, parts: [...stored] };
    }),
    finish: vi.fn(async (_k, _u, count: number) => {
      api.calls.finish++;
      for (let n = 1; n <= count; n++) if (!stored.has(n)) return { ok: false as const, error: "missing" };
      return { ok: true as const };
    }),
    cancel: vi.fn(async () => {
      api.calls.cancel++;
    }),
  };
  return { api, stored };
}

const partOf = (url: string) => Number(/\/p(\d+)\?/.exec(url)![1]);

describe("upload in parts", () => {
  it("sends every part once, joins them, and reports bytes up to the full size", async () => {
    const { api, stored } = fakeStore(10, 5);
    const sizes: number[] = [];
    const put: PutFn = async (url, body, { onProgress }) => {
      sizes.push(body.size);
      onProgress(body.size);
      stored.add(partOf(url));
      return { status: 200 };
    };
    const seen: number[] = [];
    const out = await uploadVideo(big(45), { prepare: vi.fn(), parts: api, put, sleep: noSleep }, {
      signal: new AbortController().signal,
      onProgress: (l) => seen.push(l),
    });
    expect(out).toEqual({ ok: true, key: KEY });
    expect(sizes.sort((a, b) => a - b)).toEqual([5, 10, 10, 10, 10]);
    expect(seen.at(-1)).toBe(45);
    expect(Math.max(...seen)).toBe(45);
    expect(api.calls.finish).toBe(1);
    expect(api.calls.cancel).toBe(0);
  });

  it("a brief drop is retried by itself with a freshly signed link", async () => {
    const { api, stored } = fakeStore(10, 3);
    const tries = new Map<number, string[]>();
    const put: PutFn = async (url) => {
      const n = partOf(url);
      tries.set(n, [...(tries.get(n) ?? []), url]);
      if (n === 2 && tries.get(2)!.length < 3) throw new Error("network");
      stored.add(n);
      return { status: 200 };
    };
    const out = await uploadVideo(big(30), { prepare: vi.fn(), parts: api, put, sleep: noSleep }, { signal: new AbortController().signal });
    expect(out.ok).toBe(true);
    const urls2 = tries.get(2)!;
    expect(urls2).toHaveLength(3);
    expect(new Set(urls2).size).toBe(3); // never reuses a link that failed
  });

  it("a long drop stops with a resume session, and Try again sends only what is missing", async () => {
    const { api, stored } = fakeStore(10, 6);
    let online = true;
    const sent: number[] = [];
    const put: PutFn = async (url, body, { onProgress }) => {
      const n = partOf(url);
      if (!online || n === 4) {
        online = false; // the line goes down at part 4 and stays down
        throw new Error("network");
      }
      sent.push(n);
      onProgress(body.size);
      stored.add(n);
      return { status: 200 };
    };
    const deps: UploadDeps = { prepare: vi.fn(), parts: api, put, sleep: noSleep };
    const first = await uploadVideo(big(60), deps, { signal: new AbortController().signal });
    expect(first.ok).toBe(false);
    if (first.ok || first.cancelled) throw new Error("expected an error");
    expect(first.error).toBe(UPLOAD_MESSAGES.dropped);
    expect(first.resume).toEqual({ key: KEY, uploadId: "up1", partSize: 10, partCount: 6 });
    expect(first.loaded).toBe(stored.size * 10);
    expect(api.calls.cancel).toBe(0); // stored parts are kept for the retry
    const before = new Set(stored);

    online = true;
    sent.length = 0;
    const retryPut: PutFn = async (url, body, opts) => {
      const n = partOf(url);
      sent.push(n);
      opts.onProgress(body.size);
      stored.add(n);
      return { status: 200 };
    };
    const seen: number[] = [];
    const second = await uploadVideo(big(60), { ...deps, put: retryPut }, {
      signal: new AbortController().signal,
      resume: first.resume,
      onProgress: (l) => seen.push(l),
    });
    expect(second).toEqual({ ok: true, key: KEY });
    expect(api.calls.start).toBe(1); // no new upload was started
    for (const n of sent) expect(before.has(n)).toBe(false);
    expect(sent.sort()).toEqual([1, 2, 3, 4, 5, 6].filter((n) => !before.has(n)));
    expect(seen[0]).toBe(before.size * 10); // the bar starts where it stopped
  });

  it(`gives up on a part after ${PART_ATTEMPTS} tries`, async () => {
    const { api } = fakeStore(10, 2);
    const put = vi.fn<PutFn>(async () => {
      throw new Error("network");
    });
    const out = await uploadVideo(big(20), { prepare: vi.fn(), parts: api, put, sleep: noSleep }, { signal: new AbortController().signal });
    expect(out.ok).toBe(false);
    // Two parts start together; each stops after its tries (or when the other gives up).
    expect(put.mock.calls.length).toBeLessThanOrEqual(PART_ATTEMPTS * 2);
    expect(put.mock.calls.length).toBeGreaterThanOrEqual(PART_ATTEMPTS);
  });

  it("Cancel stops every part and frees the stored parts", async () => {
    const { api } = fakeStore(10, 4);
    const ac = new AbortController();
    const put: PutFn = (_url, _b, { signal }) =>
      new Promise((_, reject) =>
        signal.addEventListener("abort", () => {
          const e = new Error("stop");
          e.name = "AbortError";
          reject(e);
        }),
      );
    const p = uploadVideo(big(40), { prepare: vi.fn(), parts: api, put, sleep: noSleep }, { signal: ac.signal });
    await new Promise((r) => setTimeout(r, 0));
    ac.abort();
    expect(await p).toEqual({ ok: false, cancelled: true });
    await new Promise((r) => setTimeout(r, 0));
    expect(api.calls.cancel).toBe(1);
    expect(api.calls.finish).toBe(0);
  });

  it("storage refusing the first parts outright falls back to the single upload", async () => {
    const { api } = fakeStore(10, 3);
    const prepare = vi.fn(async () => ({ ok: true as const, url: "https://store/single", key: "lessons/c1/source/s-big.mp4" }));
    const put: PutFn = async (url) => ({ status: url === "https://store/single" ? 200 : 403 });
    const out = await uploadVideo(big(30), { prepare, parts: api, put, sleep: noSleep }, { signal: new AbortController().signal });
    expect(out).toEqual({ ok: true, key: "lessons/c1/source/s-big.mp4" });
    expect(prepare).toHaveBeenCalledTimes(1);
    expect(api.calls.cancel).toBe(1);
  });

  it("a small file the server sends as one request uploads in one PUT", async () => {
    const { api } = fakeStore(10, 1);
    api.start = vi.fn(async () => ({ ok: true as const, mode: "single" as const, url: "https://store/one", key: "k1" }));
    const put = vi.fn<PutFn>(async () => ({ status: 200 }));
    const out = await uploadVideo(big(5), { prepare: vi.fn(), parts: api, put, sleep: noSleep }, { signal: new AbortController().signal });
    expect(out).toEqual({ ok: true, key: "k1" });
    expect(put).toHaveBeenCalledTimes(1);
    expect(put.mock.calls[0][0]).toBe("https://store/one");
  });

  it("a finish that fails keeps the session so Try again can finish", async () => {
    const { api, stored } = fakeStore(10, 2);
    api.finish = vi.fn(async () => ({ ok: false as const, error: "The video uploaded, but it could not be put together. Press Try again." }));
    const put: PutFn = async (url) => {
      stored.add(partOf(url));
      return { status: 200 };
    };
    const out = await uploadVideo(big(20), { prepare: vi.fn(), parts: api, put, sleep: noSleep }, { signal: new AbortController().signal });
    expect(out.ok).toBe(false);
    if (!out.ok && !out.cancelled) {
      expect(out.resume?.uploadId).toBe("up1");
      expect(out.error).toMatch(/put together/);
    }
  });
});

describe("Try again never gets stuck", () => {
  const resume = { key: KEY, uploadId: "up1", partSize: 10, partCount: 3 };
  it("parts list gone but the joined file exists: treated as complete", async () => {
    const { api } = fakeStore(10, 3);
    api.listParts = vi.fn(async () => ({ ok: false as const, error: "Could not get the next part ready." }));
    api.exists = vi.fn(async () => ({ ok: true as const, exists: true }));
    const put = vi.fn<PutFn>(async () => ({ status: 200 }));
    const seen: number[] = [];
    const out = await uploadVideo(big(30), { prepare: vi.fn(), parts: api, put, sleep: noSleep }, {
      signal: new AbortController().signal,
      resume,
      onProgress: (l) => seen.push(l),
    });
    expect(out).toEqual({ ok: true, key: KEY });
    expect(put).not.toHaveBeenCalled();
    expect(api.calls.start).toBe(0);
    expect(seen.at(-1)).toBe(30);
  });

  it("parts list gone and no file: quietly starts the same file afresh", async () => {
    const { api, stored } = fakeStore(10, 3);
    api.listParts = vi.fn(async () => {
      throw new Error("NoSuchUpload");
    });
    api.exists = vi.fn(async () => ({ ok: true as const, exists: false }));
    const put: PutFn = async (url) => {
      stored.add(partOf(url));
      return { status: 200 };
    };
    const out = await uploadVideo(big(30), { prepare: vi.fn(), parts: api, put, sleep: noSleep }, { signal: new AbortController().signal, resume });
    expect(out).toEqual({ ok: true, key: KEY });
    expect(api.calls.start).toBe(1); // a fresh upload was started
    expect(api.calls.cancel).toBe(1); // the old one is let go
    expect(api.calls.finish).toBe(1);
  });

  it("still offline when asking: keeps the session for later", async () => {
    const { api } = fakeStore(10, 3);
    api.listParts = vi.fn(async () => {
      throw new Error("network");
    });
    api.exists = vi.fn(async () => {
      throw new Error("network");
    });
    const out = await uploadVideo(big(30), { prepare: vi.fn(), parts: api, put: vi.fn(), sleep: noSleep }, { signal: new AbortController().signal, resume });
    expect(out).toMatchObject({ ok: false, cancelled: false, error: UPLOAD_MESSAGES.dropped, resume });
    expect(api.calls.start).toBe(0);
  });
});
