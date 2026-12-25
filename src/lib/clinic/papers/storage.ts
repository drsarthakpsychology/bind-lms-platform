import "server-only";

import { getSignedUrl } from "@aws-sdk/s3-request-presigner";
import { ApiFail } from "@/lib/app-api/respond";
import { DeleteObjectCommand, GetObjectCommand, HeadObjectCommand, PutObjectCommand, makeR2Client } from "@/lib/media/r2";

/**
 * Case papers on Cloudflare R2: the existing private bucket, under opd-papers/ only.
 * Every key goes through assertPaperKey, so nothing here can read, write, sign or
 * remove a lecture video or any other file. Nothing is public: uploads and reads
 * are short-lived signed links made by the server after its own checks (docs.ts).
 */

export const PAPER_CONTENT_TYPE = "application/pdf";
const KEY_RE = /^opd-papers\/[0-9a-f-]{36}\/[0-9a-f-]{36}\/[0-9a-f-]{36}\/[0-9a-f-]{36}\.pdf(\.part[0-6])?$/;

/** Refuses any key outside opd-papers/<cohort>/<user>/<case>/<paper>.pdf (and its pieces while it comes in through the website). */
export function assertPaperKey(key: string): string {
  if (!KEY_RE.test(key) || key.includes("..")) throw new Error("Not a case paper key.");
  return key;
}

/** What docs.ts needs from storage (an in-memory one in tests). */
export type PaperStore = {
  /** A PUT link that only accepts this content type. */
  signPut(key: string, contentType: string, expiresIn: number): Promise<string>;
  /** Size and content type of a stored file, or null when it is not there. */
  head(key: string): Promise<{ size: number | null; contentType: string | null } | null>;
  /** The whole file (the server checks the start and the hash). */
  read(key: string, maxBytes: number): Promise<Uint8Array | null>;
  remove(key: string): Promise<void>;
  /** A GET link that opens (or downloads) the PDF under a plain name. */
  signGet(key: string, fileName: string, download: boolean, expiresIn: number): Promise<string>;
};

/** The store that can also take a file the website received itself (relay.ts). */
export type RelayStore = PaperStore & { write(key: string, bytes: Uint8Array, contentType: string): Promise<void> };

function bucket(): string {
  const b = process.env.R2_BUCKET_NAME;
  if (!b) throw new Error("R2_BUCKET_NAME is not set.");
  return b;
}

function missing(e: unknown): boolean {
  const status = (e as { $metadata?: { httpStatusCode?: number } })?.$metadata?.httpStatusCode;
  const name = (e as { name?: string })?.name;
  return status === 404 || name === "NoSuchKey" || name === "NotFound";
}

const safeName = (n: string) => n.replace(/[^A-Za-z0-9 ._-]/g, "").slice(0, 80) || "case-paper.pdf";

export const r2PaperStore: RelayStore = {
  async signPut(key, contentType, expiresIn) {
    return getSignedUrl(makeR2Client(), new PutObjectCommand({ Bucket: bucket(), Key: assertPaperKey(key), ContentType: contentType, CacheControl: "private, no-store" }), {
      expiresIn,
      // The content type is part of the signature: a PUT with another type is refused by storage.
      signableHeaders: new Set(["content-type"]),
    });
  },
  async head(key) {
    try {
      const h = await makeR2Client().send(new HeadObjectCommand({ Bucket: bucket(), Key: assertPaperKey(key) }));
      return { size: typeof h.ContentLength === "number" ? h.ContentLength : null, contentType: h.ContentType ?? null };
    } catch (e) {
      if (missing(e)) return null;
      throw e;
    }
  },
  async read(key, maxBytes) {
    try {
      const out = await makeR2Client().send(new GetObjectCommand({ Bucket: bucket(), Key: assertPaperKey(key), Range: `bytes=0-${maxBytes}` }));
      return out.Body ? await out.Body.transformToByteArray() : null;
    } catch (e) {
      if (missing(e)) return null;
      throw e;
    }
  },
  async write(key, bytes, contentType) {
    await makeR2Client().send(new PutObjectCommand({ Bucket: bucket(), Key: assertPaperKey(key), Body: bytes, ContentType: contentType, CacheControl: "private, no-store" }));
  },
  async remove(key) {
    await makeR2Client().send(new DeleteObjectCommand({ Bucket: bucket(), Key: assertPaperKey(key) }));
  },
  async signGet(key, fileName, download, expiresIn) {
    return getSignedUrl(
      makeR2Client(),
      new GetObjectCommand({
        Bucket: bucket(),
        Key: assertPaperKey(key),
        ResponseContentType: PAPER_CONTENT_TYPE,
        ResponseContentDisposition: `${download ? "attachment" : "inline"}; filename="${safeName(fileName)}"`,
        ResponseCacheControl: "private, no-store",
      }),
      { expiresIn },
    );
  },
};

/** The R2 store, or 503 with plain words when storage is not set up on this site. */
export function paperStore(): RelayStore {
  if (!process.env.R2_BUCKET_NAME || !process.env.CLOUDFLARE_ACCOUNT_ID) throw new ApiFail("unavailable", "Paper uploads are not set up on this site yet.");
  return r2PaperStore;
}
