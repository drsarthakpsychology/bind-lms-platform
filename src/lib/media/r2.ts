import "server-only";

import { S3Client, GetObjectCommand, PutObjectCommand, DeleteObjectCommand, HeadObjectCommand } from "@aws-sdk/client-s3";
import {
  CreateMultipartUploadCommand,
  UploadPartCommand,
  ListPartsCommand,
  CompleteMultipartUploadCommand,
  AbortMultipartUploadCommand,
  DeleteObjectsCommand,
  ListObjectsV2Command,
} from "@aws-sdk/client-s3";
import { getSignedUrl } from "@aws-sdk/s3-request-presigner";
import type { MediaProvider, SignedPlaybackResult, UploadResult } from "./provider";
import { R2_CONNECT_TIMEOUT_MS, R2_REQUEST_TIMEOUT_MS } from "@/lib/supabase/timeout-fetch";

/**
 * Cloudflare R2 media provider. R2 exposes an S3-compatible API, so we use
 * the AWS SDK pointed at R2's endpoint. Short-lived signed URLs are minted
 * server-side per request; the raw keys are never sent to the browser.
 *
 * Env: CLOUDFLARE_ACCOUNT_ID, R2_ACCESS_KEY_ID, R2_SECRET_ACCESS_KEY,
 *      R2_BUCKET_NAME (see .env.example).
 */
export class R2MediaProvider implements MediaProvider {
  private client: S3Client;
  private bucket: string;

  constructor() {
    const bucket = process.env.R2_BUCKET_NAME;
    if (!bucket) {
      throw new Error("R2_BUCKET_NAME is not set (see .env.example).");
    }
    // Shared module-level singleton: one S3 client for the whole process,
    // so the stream hot path never allocates a new client per request.
    this.client = makeR2Client();
    this.bucket = bucket;
  }

  async getPlaybackUrl(key: string, expiresSeconds = 3600): Promise<SignedPlaybackResult> {
    return this.getPlaybackUrlFromBucket(this.bucket, key, expiresSeconds);
  }

  async getPlaybackUrlFromBucket(
    bucket: string,
    key: string,
    expiresSeconds = 3600,
  ): Promise<SignedPlaybackResult> {
    try {
      const cmd = new GetObjectCommand({ Bucket: bucket, Key: key });
      const url = await getSignedUrl(this.client, cmd, { expiresIn: expiresSeconds });
      return { ok: true, url };
    } catch (e) {
      return { ok: false, error: e instanceof Error ? e.message : "Could not sign R2 URL." };
    }
  }

  async prepareUpload(key: string): Promise<UploadResult> {
    // For simplicity we return the key; the publish script uploads directly
    // with its own credentials. This interface method exists so the API can
    // later add signed-upload support without changing the player.
    return { ok: true, key };
  }

  async health(): Promise<boolean> {
    try {
      await this.client.send(
        new HeadObjectCommand({ Bucket: this.bucket, Key: "_health_check" }),
      );
      return true;
    } catch (e) {
      // R2 returns 404 (NotFound) for a missing key: that still proves the
      // endpoint + credentials work, so connectivity is healthy. Anything else
      // (timeout, DNS, 403, missing env) is a REAL failure: the old code
      // swallowed every error and reported healthy even when R2 was down.
      const status = (e as { $metadata?: { httpStatusCode?: number } })?.$metadata?.httpStatusCode;
      if (status === 404) return true;
      console.error("R2 health check failed:", e);
      return false;
    }
  }
}

/** Fetch an R2 object's full text (used by the stream proxy for playlists). */
export async function getObjectTextR2(
  bucket: string,
  key: string,
): Promise<string | null> {
  const client = makeR2Client();
  const obj = await client.send(new GetObjectCommand({ Bucket: bucket, Key: key }));
  if (!obj.Body) return null;
  return await obj.Body.transformToString();
}

/** Fetch an R2 object's full bytes (used by the stream proxy to encrypt segments). */
export async function getObjectBufferR2(
  bucket: string,
  key: string,
): Promise<Buffer | null> {
  const client = makeR2Client();
  const obj = await client.send(new GetObjectCommand({ Bucket: bucket, Key: key }));
  if (!obj.Body) return null;
  const bytes = await obj.Body.transformToByteArray();
  return Buffer.from(bytes);
}

// Module-level singleton so the stream hot path (one segment fetch per 6s)
// reuses a single client instead of allocating a new S3Client per request.
let r2Client: S3Client | null = null;

function makeR2Client(): S3Client {
  if (r2Client) return r2Client;
  const accountId = process.env.CLOUDFLARE_ACCOUNT_ID;
  const accessKeyId = process.env.R2_ACCESS_KEY_ID;
  const secretAccessKey = process.env.R2_SECRET_ACCESS_KEY;
  if (!accountId || !accessKeyId || !secretAccessKey) {
    throw new Error("R2 env vars not set.");
  }
  r2Client = new S3Client({
    region: "auto",
    endpoint: `https://${accountId}.r2.cloudflarestorage.com`,
    credentials: { accessKeyId, secretAccessKey },
    // A store that never answers must not hold a request for 300 seconds.
    // requestTimeout is the idle limit per socket, so a long segment stream
    // that keeps sending bytes is not cut.
    requestHandler: { connectionTimeout: R2_CONNECT_TIMEOUT_MS, requestTimeout: R2_REQUEST_TIMEOUT_MS },
  });
  return r2Client;
}

// Re-exported for the publish/upload scripts and the stream proxy.
export { S3Client, GetObjectCommand, PutObjectCommand, DeleteObjectCommand, HeadObjectCommand };
export { makeR2Client };

/**
 * Pre-signed PUT URL so the browser can upload a file DIRECTLY to R2: this is
 * how the admin builder uploads source videos without any byte touching Supabase
 * Storage (whose Free-plan global file-size cap is 50MB and unraiseable).
 * ContentType is deliberately NOT signed so the browser's File type rides along
 * as an unsigned header.
 */
export async function signR2UploadUrl(bucket: string, key: string, expiresIn = 900): Promise<string> {
  return getSignedUrl(
    makeR2Client(),
    new PutObjectCommand({ Bucket: bucket, Key: key }),
    { expiresIn },
  );
}

/** A small piece of an object. Throws when it could not be read. */
export async function readR2Piece(bucket: string, key: string, offset: number, length: number): Promise<Uint8Array> {
  const obj = await makeR2Client().send(new GetObjectCommand({ Bucket: bucket, Key: key, Range: `bytes=${offset}-${offset + length - 1}` }));
  if (!obj.Body) throw new Error("empty piece");
  return obj.Body.transformToByteArray();
}

/** HEAD an R2 object; returns its ContentLength in bytes, or null if missing. */
export async function headR2Object(bucket: string, key: string): Promise<number | null> {
  try {
    const head = await makeR2Client().send(new HeadObjectCommand({ Bucket: bucket, Key: key }));
    return typeof head.ContentLength === "number" ? head.ContentLength : null;
  } catch {
    return null;
  }
}

/*
 * Upload in parts (multipart), for large lecture files. Upload signing only:
 * nothing here reads, signs or serves playback. The server creates the upload,
 * signs one short-lived PUT link per part just before the browser needs it,
 * and finishes or abandons it. Part receipts (ETags) are read back here with
 * ListParts, so the browser never needs to see them.
 */

/** Start an upload in parts; returns its upload id. */
export async function createR2MultipartUpload(bucket: string, key: string, contentType?: string): Promise<string> {
  const out = await makeR2Client().send(
    new CreateMultipartUploadCommand({ Bucket: bucket, Key: key, ...(contentType ? { ContentType: contentType } : {}) }),
  );
  if (!out.UploadId) throw new Error("No upload id returned.");
  return out.UploadId;
}

/** Short-lived PUT link for one part (default 10 minutes). */
export async function signR2UploadPartUrl(
  bucket: string,
  key: string,
  uploadId: string,
  partNumber: number,
  expiresIn = 600,
): Promise<string> {
  return getSignedUrl(
    makeR2Client(),
    new UploadPartCommand({ Bucket: bucket, Key: key, UploadId: uploadId, PartNumber: partNumber }),
    { expiresIn },
  );
}

export type R2UploadedPart = { partNumber: number; etag: string; size: number };

/** Every part already stored for an upload, in order (follows pagination). */
export async function listR2UploadedParts(bucket: string, key: string, uploadId: string): Promise<R2UploadedPart[]> {
  const parts: R2UploadedPart[] = [];
  let marker: string | undefined;
  for (let page = 0; page < 20; page++) {
    const out = await makeR2Client().send(
      new ListPartsCommand({ Bucket: bucket, Key: key, UploadId: uploadId, ...(marker ? { PartNumberMarker: marker } : {}) }),
    );
    for (const p of out.Parts ?? []) {
      if (typeof p.PartNumber === "number" && p.ETag) parts.push({ partNumber: p.PartNumber, etag: p.ETag, size: p.Size ?? 0 });
    }
    if (!out.IsTruncated || !out.NextPartNumberMarker) break;
    marker = String(out.NextPartNumberMarker);
  }
  return parts.sort((a, b) => a.partNumber - b.partNumber);
}

/** Join the stored parts into the final object. */
export async function completeR2MultipartUpload(
  bucket: string,
  key: string,
  uploadId: string,
  parts: { partNumber: number; etag: string }[],
): Promise<void> {
  await makeR2Client().send(
    new CompleteMultipartUploadCommand({
      Bucket: bucket,
      Key: key,
      UploadId: uploadId,
      MultipartUpload: { Parts: parts.map((p) => ({ PartNumber: p.partNumber, ETag: p.etag })) },
    }),
  );
}

/** Abandon an upload in parts and free its stored parts. */
export async function abortR2MultipartUpload(bucket: string, key: string, uploadId: string): Promise<void> {
  await makeR2Client().send(new AbortMultipartUploadCommand({ Bucket: bucket, Key: key, UploadId: uploadId }));
}

/** Remove one object. A missing one is fine. */
export async function deleteR2Object(bucket: string, key: string): Promise<void> {
  await makeR2Client().send(new DeleteObjectCommand({ Bucket: bucket, Key: key }));
}

/** One lecture's folder of quality copies, as scripts/publish-lecture.ts makes it. Nothing else is ever removed as a folder. */
export const QUALITY_FOLDER = /^lessons\/[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}\/hls(-\d+)?\/$/i;

/** Remove every object in one quality folder (a long lecture has thousands of small pieces). Throws when some stay behind. */
export async function deleteR2Folder(bucket: string, folder: string): Promise<number> {
  if (!QUALITY_FOLDER.test(folder)) throw new Error("Not a lecture folder.");
  let gone = 0;
  for (let page = 0; page < 60; page++) {
    // Always the first page: the ones already removed are not listed again.
    const list = await makeR2Client().send(new ListObjectsV2Command({ Bucket: bucket, Prefix: folder, MaxKeys: 1000 }));
    const keys = (list.Contents ?? []).map((o) => o.Key).filter((k): k is string => typeof k === "string" && k.startsWith(folder));
    if (!keys.length) return gone;
    const out = await makeR2Client().send(new DeleteObjectsCommand({ Bucket: bucket, Delete: { Objects: keys.map((Key) => ({ Key })), Quiet: true } }));
    if (out.Errors?.length) throw new Error("Some pieces were not removed.");
    gone += keys.length;
  }
  throw new Error("The folder is not empty yet.");
}
