import "server-only";

import { getSignedUrl } from "@aws-sdk/s3-request-presigner";
import { GetObjectCommand, HeadObjectCommand, PutObjectCommand, makeR2Client } from "@/lib/media/r2";
import { APK_CONTENT_TYPE, DOWNLOAD_NAME, LATEST_KEY, assertAppKey, parsePublished, type ApkStore, type PublishedApk } from "./android";

/**
 * The Android app files in the existing Cloudflare R2 bucket, under
 * app/android/ only. Every key goes through assertAppKey, so nothing here can
 * read, write or sign a lecture video.
 */

function bucket(): string {
  const b = process.env.R2_BUCKET_NAME;
  if (!b) throw new Error("R2_BUCKET_NAME is not set.");
  return b;
}

function statusOf(e: unknown): number | undefined {
  return (e as { $metadata?: { httpStatusCode?: number } })?.$metadata?.httpStatusCode;
}

function missing(e: unknown): boolean {
  const name = (e as { name?: string })?.name;
  return statusOf(e) === 404 || name === "NoSuchKey" || name === "NotFound";
}

export const r2ApkStore: ApkStore = {
  async readLatest() {
    try {
      const out = await makeR2Client().send(new GetObjectCommand({ Bucket: bucket(), Key: assertAppKey(LATEST_KEY) }));
      const text = out.Body ? await out.Body.transformToString() : "";
      let parsed: unknown = null;
      try {
        parsed = JSON.parse(text);
      } catch {
        parsed = null;
      }
      return { latest: parsePublished(parsed), etag: out.ETag ?? null };
    } catch (e) {
      if (missing(e)) return { latest: null, etag: null };
      throw e;
    }
  },

  async headApk(key) {
    try {
      const head = await makeR2Client().send(new HeadObjectCommand({ Bucket: bucket(), Key: assertAppKey(key) }));
      return { size: typeof head.ContentLength === "number" ? head.ContentLength : null, sha256: head.Metadata?.sha256 ?? null };
    } catch (e) {
      if (missing(e)) return null;
      throw e;
    }
  },

  async putApk(key, bytes, sha256) {
    await makeR2Client().send(
      new PutObjectCommand({
        Bucket: bucket(),
        Key: assertAppKey(key),
        Body: bytes,
        ContentLength: bytes.byteLength,
        ContentType: APK_CONTENT_TYPE,
        ContentDisposition: `attachment; filename="${DOWNLOAD_NAME}"`,
        CacheControl: "private, max-age=0, no-store",
        Metadata: { sha256 },
      }),
    );
  },

  async putLatest(latest, ifMatch) {
    try {
      await makeR2Client().send(
        new PutObjectCommand({
          Bucket: bucket(),
          Key: assertAppKey(LATEST_KEY),
          Body: JSON.stringify(latest),
          ContentType: "application/json",
          CacheControl: "no-store",
          ...(ifMatch ? { IfMatch: ifMatch } : { IfNoneMatch: "*" }),
        }),
      );
      return "ok";
    } catch (e) {
      if (statusOf(e) === 412 || (e as { name?: string })?.name === "PreconditionFailed") return "conflict";
      throw e;
    }
  },
};

/** The published app, or null when nothing is published or storage is not set up. Never throws. */
export async function readPublishedApk(): Promise<PublishedApk | null> {
  try {
    if (!process.env.R2_BUCKET_NAME) return null;
    return (await r2ApkStore.readLatest()).latest;
  } catch (e) {
    console.warn("android app: latest.json not read:", e instanceof Error ? e.message : e);
    return null;
  }
}

let seen: { at: number; build: number | null } | null = null;

/** The build number on /app, looked up at most every five minutes (every app that opens asks). Null when unknown. Never throws. */
export async function publishedBuild(now = Date.now()): Promise<number | null> {
  if (!seen || now - seen.at >= 5 * 60_000) seen = { at: now, build: (await readPublishedApk())?.versionCode ?? seen?.build ?? null };
  return seen.build;
}

/** A short-lived link to the APK that downloads as vibha-psychology.apk. */
export async function signApkUrl(key: string, expiresIn = 300): Promise<string> {
  return getSignedUrl(
    makeR2Client(),
    new GetObjectCommand({
      Bucket: bucket(),
      Key: assertAppKey(key),
      ResponseContentType: APK_CONTENT_TYPE,
      ResponseContentDisposition: `attachment; filename="${DOWNLOAD_NAME}"`,
    }),
    { expiresIn },
  );
}
