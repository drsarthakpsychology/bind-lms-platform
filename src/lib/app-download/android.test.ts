import { describe, expect, it } from "vitest";
import {
  APP_PREFIX,
  LATEST_KEY,
  MAX_APK_BYTES,
  allowedUrl,
  apkKey,
  assertAppKey,
  parsePublished,
  sha256Hex,
  sizeText,
  syncAndroidApk,
  type ApkStore,
  type PublishedApk,
} from "./android";

const REPO = "drsarthakpsychology/bind-lms-platform";
const DL = `https://github.com/${REPO}/releases/download`;

const apkBytes = (n: number, fill = 7) => new Uint8Array(n).fill(fill);

function manifestFor(run: number, bytes: Uint8Array, over: Partial<Record<string, unknown>> = {}) {
  return { versionName: "1.0.0", versionCode: run, runNumber: run, size: bytes.byteLength, sha256: sha256Hex(bytes), builtAt: "2026-12-20T06:00:00Z", ...over };
}

type Rel = { run: number; bytes: Uint8Array; manifest?: Record<string, unknown>; assetSize?: number; apkUrl?: string };

/** A fake GitHub: the releases list, the manifest and APK files (each via one redirect). */
function fakeGitHub(rels: Rel[], opts: { listStatus?: number; redirectTo?: string } = {}) {
  const calls: string[] = [];
  const files = new Map<string, { body: Uint8Array | string }>();
  const list = rels.map((r) => {
    const m = r.manifest ?? manifestFor(r.run, r.bytes);
    const apkName = `vibha-psychology-live-${r.run}.apk`;
    files.set(`https://release-assets.githubusercontent.com/m-${r.run}`, { body: JSON.stringify(m) });
    files.set(`https://release-assets.githubusercontent.com/a-${r.run}`, { body: r.bytes });
    return {
      tag_name: `android-${r.run}`,
      draft: false,
      prerelease: false,
      assets: [
        { name: apkName, size: r.assetSize ?? r.bytes.byteLength, browser_download_url: r.apkUrl ?? `${DL}/android-${r.run}/${apkName}` },
        { name: "android-latest.json", size: 200, browser_download_url: `${DL}/android-${r.run}/android-latest.json` },
      ],
    };
  });
  const fetch = async (url: string, init?: RequestInit): Promise<Response> => {
    calls.push(url);
    expect(init?.redirect).toBe("manual");
    if (url.startsWith("https://api.github.com/")) {
      if (opts.listStatus) return new Response("no", { status: opts.listStatus });
      return Response.json([{ tag_name: "v-web-1", assets: [] }, ...list]);
    }
    const m = /\/releases\/download\/android-(\d+)\/(.+)$/.exec(url);
    if (m) {
      const which = m[2] === "android-latest.json" ? "m" : "a";
      const to = opts.redirectTo ?? `https://release-assets.githubusercontent.com/${which}-${m[1]}`;
      return new Response(null, { status: 302, headers: { location: to } });
    }
    const f = files.get(url);
    if (!f) return new Response("missing", { status: 404 });
    return new Response(f.body as BodyInit, { status: 200 });
  };
  return { fetch, calls };
}

/** A fake R2 holding only what this feature writes; records every key touched. */
function fakeStore(initial: PublishedApk | null = null) {
  let latest = initial;
  let etag: string | null = initial ? "e0" : null;
  let n = 0;
  const objects = new Map<string, { size: number; sha256: string }>();
  const touched: string[] = [];
  const store: ApkStore & { beforePutLatest?: () => void } = {
    async readLatest() {
      touched.push(LATEST_KEY);
      return { latest, etag };
    },
    async headApk(key) {
      touched.push(assertAppKey(key));
      return objects.get(key) ?? null;
    },
    async putApk(key, bytes, sha) {
      touched.push(assertAppKey(key));
      objects.set(key, { size: bytes.byteLength, sha256: sha });
    },
    async putLatest(next, ifMatch) {
      touched.push(LATEST_KEY);
      store.beforePutLatest?.();
      if ((ifMatch ?? null) !== etag) return "conflict";
      latest = next;
      etag = `e${++n}`;
      return "ok";
    },
  };
  return {
    store,
    objects,
    touched,
    get latest() {
      return latest;
    },
    bump(next: PublishedApk) {
      latest = next;
      etag = `x${++n}`;
    },
  };
}

const now = () => new Date("2026-12-20T07:00:00Z");

describe("syncAndroidApk", () => {
  it("copies a new release once, then skips it", async () => {
    const bytes = apkBytes(4096);
    const gh = fakeGitHub([{ run: 12, bytes }]);
    const s = fakeStore();
    const first = await syncAndroidApk({ fetch: gh.fetch, store: s.store, repo: REPO, now });
    expect(first).toMatchObject({ action: "copied", tag: "android-12", versionCode: 12, uploaded: true, errors: [] });
    expect(s.objects.get("app/android/vibha-12.apk")).toEqual({ size: 4096, sha256: sha256Hex(bytes) });
    expect(s.latest).toMatchObject({ tag: "android-12", key: "app/android/vibha-12.apk", size: 4096, versionName: "1.0.0" });

    const apkCalls = gh.calls.length;
    const second = await syncAndroidApk({ fetch: gh.fetch, store: s.store, repo: REPO, now });
    expect(second).toMatchObject({ action: "up-to-date", tag: "android-12", errors: [] });
    // Only the releases list was asked for; nothing downloaded again.
    expect(gh.calls.length).toBe(apkCalls + 1);
    // Every key ever touched is under app/android/.
    expect(s.touched.every((k) => k.startsWith(APP_PREFIX))).toBe(true);
  });

  it("moves to a newer release and ignores older ones", async () => {
    const gh = fakeGitHub([{ run: 13, bytes: apkBytes(100, 1) }, { run: 12, bytes: apkBytes(100, 2) }]);
    const s = fakeStore();
    await syncAndroidApk({ fetch: gh.fetch, store: s.store, repo: REPO, now });
    expect(s.latest?.tag).toBe("android-13");
  });

  it("goes back to the newest remaining release when the current one was deleted on GitHub", async () => {
    const s = fakeStore({ ...(manifestFor(14, apkBytes(10)) as unknown as PublishedApk), tag: "android-14", key: apkKey(14), copiedAt: "x" });
    const gh = fakeGitHub([{ run: 13, bytes: apkBytes(100, 1) }]);
    const r = await syncAndroidApk({ fetch: gh.fetch, store: s.store, repo: REPO, now });
    expect(r).toMatchObject({ action: "copied", tag: "android-13" });
  });

  it("leaves storage alone when there is no Android release", async () => {
    const gh = fakeGitHub([]);
    const s = fakeStore();
    expect(await syncAndroidApk({ fetch: gh.fetch, store: s.store, repo: REPO, now })).toMatchObject({ action: "none-published", errors: [] });
    expect(s.objects.size).toBe(0);
  });

  it("refuses a file whose sha256 does not match", async () => {
    const bytes = apkBytes(500);
    const gh = fakeGitHub([{ run: 15, bytes, manifest: manifestFor(15, bytes, { sha256: "0".repeat(64) }) }]);
    const s = fakeStore();
    const r = await syncAndroidApk({ fetch: gh.fetch, store: s.store, repo: REPO, now });
    expect(r.action).toBe("skipped");
    expect(r.errors[0]).toMatch(/sha256/);
    expect(s.objects.size).toBe(0);
    expect(s.latest).toBeNull();
  });

  it("refuses a file over the size limit without downloading it", async () => {
    const big = MAX_APK_BYTES + 1;
    const bytes = apkBytes(10);
    const gh = fakeGitHub([{ run: 16, bytes, assetSize: big, manifest: manifestFor(16, bytes, { size: big }) }]);
    const s = fakeStore();
    const r = await syncAndroidApk({ fetch: gh.fetch, store: s.store, repo: REPO, now });
    expect(r.action).toBe("skipped");
    expect(r.errors.join(" ")).toMatch(/not valid|too big/);
    expect(gh.calls.some((u) => u.includes("/a-16"))).toBe(false);
    expect(s.objects.size).toBe(0);
  });

  it("refuses a file longer than the release says", async () => {
    const real = apkBytes(900);
    const claimed = apkBytes(300);
    const gh = fakeGitHub([{ run: 17, bytes: real, assetSize: 300, manifest: manifestFor(17, claimed) }]);
    const s = fakeStore();
    const r = await syncAndroidApk({ fetch: gh.fetch, store: s.store, repo: REPO, now });
    expect(r.errors.join(" ")).toMatch(/too big/);
    expect(s.objects.size).toBe(0);
  });

  it("refuses a redirect to a host that is not GitHub's", async () => {
    const gh = fakeGitHub([{ run: 18, bytes: apkBytes(10) }], { redirectTo: "https://evil.example.com/file" });
    const s = fakeStore();
    const r = await syncAndroidApk({ fetch: gh.fetch, store: s.store, repo: REPO, now });
    expect(r.action).toBe("skipped");
    expect(r.errors[0]).toMatch(/not allowed: evil\.example\.com/);
    expect(gh.calls.some((u) => u.includes("evil"))).toBe(false);
    expect(s.objects.size).toBe(0);
  });

  it("ignores releases whose files are not on this repository's release pages", async () => {
    const gh = fakeGitHub([{ run: 19, bytes: apkBytes(10), apkUrl: "https://github.com/someone/else/releases/download/android-19/x.apk" }]);
    const s = fakeStore();
    expect((await syncAndroidApk({ fetch: gh.fetch, store: s.store, repo: REPO, now })).action).toBe("none-published");
  });

  it("treats GitHub's busy answer as a quiet skip", async () => {
    const gh = fakeGitHub([], { listStatus: 403 });
    const r = await syncAndroidApk({ fetch: gh.fetch, store: fakeStore().store, repo: REPO, now });
    expect(r).toMatchObject({ action: "skipped", errors: [] });
  });

  it("does not put an older version back when another run wrote first", async () => {
    const gh = fakeGitHub([{ run: 20, bytes: apkBytes(64) }]);
    const s = fakeStore();
    const newer = { ...(manifestFor(21, apkBytes(64)) as unknown as PublishedApk), tag: "android-21", key: apkKey(21), copiedAt: "y" };
    s.store.beforePutLatest = () => {
      s.store.beforePutLatest = undefined;
      s.bump(newer);
    };
    const r = await syncAndroidApk({ fetch: gh.fetch, store: s.store, repo: REPO, now });
    expect(r).toMatchObject({ action: "skipped", errors: [] });
    expect(s.latest?.tag).toBe("android-21");
  });

  it("does not upload again when the same file is already stored", async () => {
    const bytes = apkBytes(64);
    const gh = fakeGitHub([{ run: 22, bytes }]);
    const s = fakeStore();
    s.objects.set(apkKey(22), { size: 64, sha256: sha256Hex(bytes) });
    const r = await syncAndroidApk({ fetch: gh.fetch, store: s.store, repo: REPO, now });
    expect(r).toMatchObject({ action: "copied", uploaded: false });
  });
});

describe("guards", () => {
  it("never allows a key outside app/android/", () => {
    expect(() => assertAppKey("videos/lecture-1/index.m3u8")).toThrow();
    expect(() => assertAppKey("app/android/../videos/x")).toThrow();
    expect(() => assertAppKey("app/android/vibha-12.apk")).not.toThrow();
    expect(() => assertAppKey(LATEST_KEY)).not.toThrow();
  });

  it("allows only https to GitHub's hosts", () => {
    expect(allowedUrl("https://api.github.com/repos/a/b/releases")).toBe(true);
    expect(allowedUrl("https://objects.githubusercontent.com/x")).toBe(true);
    expect(allowedUrl("http://github.com/x")).toBe(false);
    expect(allowedUrl("https://github.com.evil.com/x")).toBe(false);
    expect(allowedUrl("https://user:pw@github.com/x")).toBe(false);
  });

  it("reads back only a well formed latest.json", () => {
    const good = { ...manifestFor(5, apkBytes(5)), tag: "android-5", key: "app/android/vibha-5.apk", copiedAt: "z" };
    expect(parsePublished(good)?.key).toBe("app/android/vibha-5.apk");
    expect(parsePublished({ ...good, key: "videos/x.mp4" })).toBeNull();
    expect(parsePublished({ ...good, sha256: "nope" })).toBeNull();
  });

  it("writes sizes plainly", () => {
    expect(sizeText(5 * 1024 * 1024)).toBe("5.0 MB");
    expect(sizeText(82.4 * 1024 * 1024)).toBe("82 MB");
  });
});
