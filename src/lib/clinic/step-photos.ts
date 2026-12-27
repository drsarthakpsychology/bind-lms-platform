import "server-only";
import { getSignedUrl } from "@aws-sdk/s3-request-presigner";
import { ApiFail } from "@/lib/app-api/respond";
import { GetObjectCommand, HeadObjectCommand, PutObjectCommand, makeR2Client } from "@/lib/media/r2";

/**
 * Photos of the way to the OPD room: the private R2 bucket, under opd-steps/
 * only. Every key is checked here, so nothing in this file can sign or read a
 * lecture video or a case paper. Uploads and views are short signed links.
 */
const KEY_RE = /^opd-steps\/[0-9a-f-]{36}\.(jpg|png|webp)$/;
export const PHOTO_TYPES = { "image/jpeg": "jpg", "image/png": "png", "image/webp": "webp" } as const;
export const PHOTO_MAX = 10 * 1024 * 1024;

export const photoKey = (id: string, type: keyof typeof PHOTO_TYPES) => `opd-steps/${id}.${PHOTO_TYPES[type]}`;
function safe(key: string): string {
  if (!KEY_RE.test(key)) throw new Error("Not a step photo key.");
  return key;
}
const where = (key: string) => ({ Bucket: process.env.R2_BUCKET_NAME!, Key: safe(key) });

/** What opd-info.ts needs from storage (an in-memory one in tests). */
export type PhotoStore = {
  /** The size is part of the link: a file of another size is refused by storage. */
  signPut(key: string, contentType: string, bytes: number, seconds: number): Promise<string>;
  head(key: string): Promise<{ size: number | null } | null>;
  signGet(key: string, seconds: number): Promise<string>;
};

const r2: PhotoStore = {
  async signPut(key, contentType, bytes, seconds) {
    return getSignedUrl(makeR2Client(), new PutObjectCommand({ ...where(key), ContentType: contentType, ContentLength: bytes, CacheControl: "private, max-age=86400" }), { expiresIn: seconds, signableHeaders: new Set(["content-type", "content-length"]) });
  },
  async head(key) {
    try {
      const h = await makeR2Client().send(new HeadObjectCommand(where(key)));
      return { size: typeof h.ContentLength === "number" ? h.ContentLength : null };
    } catch (e) {
      const x = e as { $metadata?: { httpStatusCode?: number }; name?: string };
      if (x?.$metadata?.httpStatusCode === 404 || x?.name === "NotFound" || x?.name === "NoSuchKey") return null;
      throw e;
    }
  },
  async signGet(key, seconds) {
    return getSignedUrl(makeR2Client(), new GetObjectCommand(where(key)), { expiresIn: seconds });
  },
};

/** The store, or null when storage is not set up on this site. */
export const photoStore = (): PhotoStore | null => (process.env.R2_BUCKET_NAME && process.env.CLOUDFLARE_ACCOUNT_ID ? r2 : null);
export function needPhotoStore(): PhotoStore {
  const s = photoStore();
  if (!s) throw new ApiFail("unavailable", "Photo uploads are not set up on this site yet.");
  return s;
}
