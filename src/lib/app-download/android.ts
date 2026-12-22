import { createHash } from "node:crypto";

/**
 * The Android app download (until the Play Store listing is live).
 *
 * GitHub builds the app and publishes it as a release (tag android-<run>) with
 * two files: the APK and android-latest.json. This module copies the newest
 * such release into our private Cloudflare storage under app/android/, so the
 * website can hand students a short-lived link to it.
 *
 * Pure: GitHub is reached through the `fetch` given, storage through the
 * `store` given, so tests run with fakes. The real storage is ./r2-store.ts.
 *
 * Safety rules kept here:
 * - Only keys under app/android/ are ever written (assertAppKey). Lecture
 *   video lives elsewhere in the same bucket and is never read or touched.
 * - Downloads go over https to GitHub's own hosts only, every redirect is
 *   checked, sizes are capped, and the file must match the size and sha256
 *   the release says.
 * - Writing latest.json is a conditional write, so two runs at once cannot
 *   put an older version back.
 */

export const APP_PREFIX = "app/android/";
export const LATEST_KEY = `${APP_PREFIX}latest.json`;
export const MANIFEST_ASSET = "android-latest.json";
export const DOWNLOAD_NAME = "vibha-psychology.apk";
export const APK_CONTENT_TYPE = "application/vnd.android.package-archive";
/** No APK of ours is near this; a bigger file is refused (and never held in memory). */
export const MAX_APK_BYTES = 200 * 1024 * 1024;
const MAX_JSON_BYTES = 64 * 1024;
export const DEFAULT_REPO = "drsarthakpsychology/bind-lms-platform";
const REPO_RE = /^[A-Za-z0-9_.-]{1,100}\/[A-Za-z0-9_.-]{1,100}$/;
const TAG_RE = /^android-(\d{1,9})$/;
const SHA_RE = /^[0-9a-f]{64}$/;
const VERSION_NAME_RE = /^[0-9A-Za-z.+_-]{1,32}$/;

/** Hosts a download may go to (GitHub's API, its pages, and where it keeps release files). */
export const ALLOWED_HOSTS = new Set(["api.github.com", "github.com", "objects.githubusercontent.com", "release-assets.githubusercontent.com"]);

export type ApkManifest = {
  versionName: string;
  versionCode: number;
  runNumber: number;
  size: number;
  sha256: string;
  builtAt: string;
};

/** What app/android/latest.json holds. */
export type PublishedApk = ApkManifest & { tag: string; key: string; copiedAt: string };

export type StoredApk = { size: number | null; sha256: string | null };

export interface ApkStore {
  /** latest.json and its ETag, or null when nothing is published yet. */
  readLatest(): Promise<{ latest: PublishedApk | null; etag: string | null }>;
  headApk(key: string): Promise<StoredApk | null>;
  putApk(key: string, bytes: Uint8Array, sha256: string): Promise<void>;
  /** Conditional write: ifMatch = the ETag read, or null for "only if none exists". */
  putLatest(latest: PublishedApk, ifMatch: string | null): Promise<"ok" | "conflict">;
}

export type SyncReport = {
  action: "copied" | "up-to-date" | "none-published" | "skipped";
  tag?: string;
  versionCode?: number;
  uploaded?: boolean;
  note?: string;
  errors: string[];
};

/** Size in MB for people: one decimal under 10 MB. */
export function sizeText(bytes: number): string {
  const mb = bytes / (1024 * 1024);
  return `${mb < 10 ? mb.toFixed(1) : Math.round(mb)} MB`;
}

export function apkKey(versionCode: number): string {
  return assertAppKey(`${APP_PREFIX}vibha-${versionCode}.apk`);
}

/** Throws unless the key is one of ours under app/android/. Guards every write. */
export function assertAppKey(key: string): string {
  if (key !== LATEST_KEY && !/^app\/android\/vibha-\d{1,9}\.apk$/.test(key)) {
    throw new Error(`refusing to touch storage key outside app/android/: ${key}`);
  }
  return key;
}

export function releasesRepo(env: string | undefined = process.env.APP_RELEASES_REPO): string {
  const r = (env ?? "").trim();
  return REPO_RE.test(r) ? r : DEFAULT_REPO;
}

/**
 * The GitHub token for reading releases from a PRIVATE repository. Read from
 * the server env (never the browser). Without it the sync works only while the
 * repo is public; set GITHUB_TOKEN (or GH_TOKEN) with read:contents before the
 * repo goes private.
 */
export function githubAuthHeaders(env: NodeJS.ProcessEnv = process.env): Record<string, string> {
  const token = (env.GITHUB_TOKEN ?? env.GH_TOKEN ?? "").trim();
  return token ? { authorization: `Bearer ${token}` } : {};
}

function isSafeInt(n: unknown, max = 999_999_999): n is number {
  return typeof n === "number" && Number.isInteger(n) && n > 0 && n <= max;
}

/** Checks a manifest (from GitHub or from storage). Returns null when anything is off. */
export function parseManifest(raw: unknown): ApkManifest | null {
  if (!raw || typeof raw !== "object") return null;
  const m = raw as Record<string, unknown>;
  if (typeof m.versionName !== "string" || !VERSION_NAME_RE.test(m.versionName)) return null;
  if (!isSafeInt(m.versionCode) || !isSafeInt(m.runNumber) || !isSafeInt(m.size, MAX_APK_BYTES)) return null;
  if (typeof m.sha256 !== "string" || !SHA_RE.test(m.sha256)) return null;
  if (typeof m.builtAt !== "string" || Number.isNaN(Date.parse(m.builtAt))) return null;
  return { versionName: m.versionName, versionCode: m.versionCode, runNumber: m.runNumber, size: m.size, sha256: m.sha256, builtAt: m.builtAt };
}

export function parsePublished(raw: unknown): PublishedApk | null {
  const m = parseManifest(raw);
  if (!m) return null;
  const r = raw as Record<string, unknown>;
  if (typeof r.tag !== "string" || !TAG_RE.test(r.tag) || typeof r.key !== "string") return null;
  if (r.key !== apkKey(m.versionCode)) return null;
  return { ...m, tag: r.tag, key: r.key, copiedAt: typeof r.copiedAt === "string" ? r.copiedAt : m.builtAt };
}

export function sha256Hex(bytes: Uint8Array): string {
  return createHash("sha256").update(bytes).digest("hex");
}

type FetchLike = (url: string, init?: RequestInit) => Promise<Response>;

/** True when the URL is https to one of GitHub's own hosts. */
export function allowedUrl(url: string): boolean {
  try {
    const u = new URL(url);
    return u.protocol === "https:" && ALLOWED_HOSTS.has(u.hostname) && !u.username && !u.password && (u.port === "" || u.port === "443");
  } catch {
    return false;
  }
}

/** fetch that follows redirects by hand and refuses any hop off the allow list. */
export async function fetchAllowed(fetchImpl: FetchLike, url: string, init: RequestInit = {}, maxHops = 5): Promise<Response> {
  let at = url;
  for (let hop = 0; hop <= maxHops; hop++) {
    if (!allowedUrl(at)) throw new Error(`download address not allowed: ${safeHost(at)}`);
    const res = await fetchImpl(at, { ...init, redirect: "manual" });
    if (res.status >= 300 && res.status < 400) {
      const loc = res.headers.get("location");
      if (!loc) throw new Error(`redirect without an address (${res.status})`);
      at = new URL(loc, at).href;
      continue;
    }
    return res;
  }
  throw new Error("too many redirects");
}

function safeHost(url: string): string {
  try {
    return new URL(url).hostname || "(none)";
  } catch {
    return "(bad address)";
  }
}

/** Reads a body, stopping as soon as it passes `cap` bytes (never buffers more). */
export async function readCapped(res: Response, cap: number): Promise<Uint8Array> {
  const declared = Number(res.headers.get("content-length") ?? "");
  if (Number.isFinite(declared) && declared > cap) throw new Error(`file too big (${declared} bytes, limit ${cap})`);
  if (!res.body) return new Uint8Array(0);
  const reader = res.body.getReader();
  const parts: Uint8Array[] = [];
  let total = 0;
  for (;;) {
    const { done, value } = await reader.read();
    if (done) break;
    total += value.byteLength;
    if (total > cap) {
      await reader.cancel().catch(() => {});
      throw new Error(`file too big (over ${cap} bytes)`);
    }
    parts.push(value);
  }
  const out = new Uint8Array(total);
  let off = 0;
  for (const p of parts) {
    out.set(p, off);
    off += p.byteLength;
  }
  return out;
}

type GhAsset = { name?: unknown; size?: unknown; browser_download_url?: unknown };
type GhRelease = { tag_name?: unknown; draft?: unknown; prerelease?: unknown; assets?: unknown };
type Candidate = { tag: string; run: number; apk: { name: string; size: number; url: string }; manifestUrl: string };

/** Android releases that can be published, newest (highest run number) first. */
export function androidCandidates(releases: unknown, repo: string): Candidate[] {
  if (!Array.isArray(releases)) return [];
  const base = `https://github.com/${repo}/releases/download/`;
  const out: Candidate[] = [];
  for (const r of releases as GhRelease[]) {
    if (!r || typeof r.tag_name !== "string" || r.draft === true || r.prerelease === true) continue;
    const m = TAG_RE.exec(r.tag_name);
    if (!m || !Array.isArray(r.assets)) continue;
    const assets = r.assets as GhAsset[];
    const manifest = assets.find((a) => a?.name === MANIFEST_ASSET);
    const apk = assets.find((a) => typeof a?.name === "string" && /\.apk$/.test(a.name));
    const ok = (a: GhAsset | undefined): a is { name: string; size: number; browser_download_url: string } =>
      !!a && typeof a.name === "string" && typeof a.size === "number" && typeof a.browser_download_url === "string" && a.browser_download_url.startsWith(base);
    if (!ok(manifest) || !ok(apk)) continue;
    out.push({ tag: r.tag_name, run: Number(m[1]), apk: { name: apk.name, size: apk.size, url: apk.browser_download_url }, manifestUrl: manifest.browser_download_url });
  }
  return out.sort((a, b) => b.run - a.run);
}

const UA = "vibha-lms-apk-sync";

/**
 * One sync: copy the newest Android release to storage if storage does not
 * have it. Safe to run any number of times, and two at once.
 */
export async function syncAndroidApk(deps: { fetch: FetchLike; store: ApkStore; repo?: string; now?: () => Date }): Promise<SyncReport> {
  try {
    return await syncOnce(deps);
  } catch (e) {
    // A refused address, a file over the limit, a timeout: reported, nothing published.
    return { action: "skipped", errors: [e instanceof Error ? e.message : String(e)] };
  }
}

async function syncOnce(deps: { fetch: FetchLike; store: ApkStore; repo?: string; now?: () => Date }): Promise<SyncReport> {
  const repo = deps.repo ?? releasesRepo();
  const now = deps.now ?? (() => new Date());
  const { latest: current, etag } = await deps.store.readLatest();

  const api = `https://api.github.com/repos/${repo}/releases?per_page=100`;
  const res = await fetchAllowed(deps.fetch, api, { headers: { accept: "application/vnd.github+json", "user-agent": UA, ...githubAuthHeaders() }, signal: AbortSignal.timeout(20_000) });
  if (res.status === 403 || res.status === 429) {
    // GitHub's limit for calls without a key. Not a failure: the next run tries again.
    return { action: "skipped", note: `GitHub said ${res.status} (busy); next run tries again`, errors: [] };
  }
  if (!res.ok) return { action: "skipped", errors: [`GitHub releases list answered ${res.status}`] };
  const list = JSON.parse(new TextDecoder().decode(await readCapped(res, 8 * 1024 * 1024))) as unknown;
  const candidates = androidCandidates(list, repo);
  if (candidates.length === 0) return { action: "none-published", errors: [] };

  const target = candidates[0];
  if (current) {
    const stillListed = candidates.some((c) => c.tag === current.tag);
    // Up to date: storage has this release or a newer one that still exists.
    // A newer one that was deleted on GitHub (withdrawn) is replaced by the newest that remains.
    if (current.runNumber === target.run || (current.runNumber > target.run && stillListed)) {
      return { action: "up-to-date", tag: current.tag, versionCode: current.versionCode, errors: [] };
    }
  }

  // The manifest of the release.
  const mRes = await fetchAllowed(deps.fetch, target.manifestUrl, { headers: { "user-agent": UA, ...githubAuthHeaders() }, signal: AbortSignal.timeout(20_000) });
  if (!mRes.ok) return { action: "skipped", tag: target.tag, errors: [`${MANIFEST_ASSET} answered ${mRes.status}`] };
  let manifest: ApkManifest | null = null;
  try {
    manifest = parseManifest(JSON.parse(new TextDecoder().decode(await readCapped(mRes, MAX_JSON_BYTES))));
  } catch {
    manifest = null;
  }
  if (!manifest) return { action: "skipped", tag: target.tag, errors: [`${target.tag}: ${MANIFEST_ASSET} is not valid`] };
  if (manifest.runNumber !== target.run) return { action: "skipped", tag: target.tag, errors: [`${target.tag}: manifest run number ${manifest.runNumber} does not match`] };
  if (manifest.size !== target.apk.size) return { action: "skipped", tag: target.tag, errors: [`${target.tag}: manifest size ${manifest.size} does not match the file (${target.apk.size})`] };
  if (manifest.size > MAX_APK_BYTES) return { action: "skipped", tag: target.tag, errors: [`${target.tag}: file too big (${manifest.size} bytes)`] };

  const key = apkKey(manifest.versionCode);
  const stored = await deps.store.headApk(key);
  let uploaded = false;
  if (!(stored && stored.size === manifest.size && stored.sha256 === manifest.sha256)) {
    const aRes = await fetchAllowed(deps.fetch, target.apk.url, { headers: { "user-agent": UA, accept: "application/octet-stream", ...githubAuthHeaders() }, signal: AbortSignal.timeout(180_000) });
    if (!aRes.ok) return { action: "skipped", tag: target.tag, errors: [`${target.tag}: APK download answered ${aRes.status}`] };
    const bytes = await readCapped(aRes, Math.min(MAX_APK_BYTES, manifest.size));
    if (bytes.byteLength !== manifest.size) return { action: "skipped", tag: target.tag, errors: [`${target.tag}: APK is ${bytes.byteLength} bytes, expected ${manifest.size}`] };
    const sha = sha256Hex(bytes);
    if (sha !== manifest.sha256) return { action: "skipped", tag: target.tag, errors: [`${target.tag}: APK sha256 does not match; not published`] };
    await deps.store.putApk(key, bytes, sha);
    uploaded = true;
  }

  const next: PublishedApk = { ...manifest, tag: target.tag, key, copiedAt: now().toISOString() };
  const wrote = await deps.store.putLatest(next, etag);
  if (wrote === "conflict") {
    // Another run wrote latest.json between our read and our write. Its answer stands; the next run checks again.
    return { action: "skipped", tag: target.tag, versionCode: manifest.versionCode, uploaded, note: "another run updated it at the same time", errors: [] };
  }
  return { action: "copied", tag: target.tag, versionCode: manifest.versionCode, uploaded, errors: [] };
}
