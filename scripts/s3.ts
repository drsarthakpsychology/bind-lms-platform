/**
 * Minimal R2/S3 CLI for GitHub Actions (runners no longer ship Docker, so the
 * old `docker run amazon/aws-cli` calls in uptime.yml / backup.yml fail).
 *
 * Uses the same @aws-sdk/client-s3 the app already depends on. Runs via tsx.
 *
 * Commands:
 *   get   <bucket> <key>              print object to stdout (exit 3 if missing, 1 on error)
 *   put   <bucket> <key> <file|-|->   upload a file, or stdin with `-`
 *   list  <bucket> [prefix]           print keys, one per line
 *   rm    <bucket> <key>              delete one key
 *   size  <bucket> <key>              print the object's size in bytes (exit 1 if missing)
 *   prune <bucket>                    delete old db/ backups (keep 30 dailies + 12 monthlies)
 *
 * Env (all required): R2_ACCOUNT_ID, R2_ACCESS_KEY_ID, R2_SECRET_ACCESS_KEY
 */
import { S3Client, GetObjectCommand, PutObjectCommand, ListObjectsV2Command, DeleteObjectCommand, HeadObjectCommand } from "@aws-sdk/client-s3";
import { backupsToDelete } from "../src/lib/ops/backup-check";

function client() {
  const accountId = process.env.R2_ACCOUNT_ID;
  const accessKeyId = process.env.R2_ACCESS_KEY_ID;
  const secretAccessKey = process.env.R2_SECRET_ACCESS_KEY;
  const missing = Object.entries({ R2_ACCOUNT_ID: accountId, R2_ACCESS_KEY_ID: accessKeyId, R2_SECRET_ACCESS_KEY: secretAccessKey })
    .filter(([, v]) => !v)
    .map(([k]) => k);
  if (missing.length) {
    console.error(`Missing ${missing.join(", ")} (add them as GitHub secrets).`);
    process.exit(2);
  }
  return new S3Client({
    region: "auto",
    // Stray spaces from copy-paste would break the address.
    endpoint: `https://${accountId!.trim()}.r2.cloudflarestorage.com`,
    credentials: { accessKeyId: accessKeyId!, secretAccessKey: secretAccessKey! },
  });
}

async function get(bucket: string, key: string) {
  const s3 = client();
  try {
    const { Body } = await s3.send(new GetObjectCommand({ Bucket: bucket, Key: key }));
    const text = await Body?.transformToString();
    if (text !== undefined) process.stdout.write(text);
  } catch (e: unknown) {
    // Exit 3 = "not there" (a first run), so callers can tell it from a real error (exit 1).
    if ((e as { name?: string }).name === "NoSuchKey") process.exit(3);
    throw e;
  }
}

async function put(bucket: string, key: string, source: string) {
  const s3 = client();
  let body: Uint8Array;
  if (source === "-") {
    const chunks: Buffer[] = [];
    for await (const chunk of process.stdin) chunks.push(chunk as Buffer);
    body = Buffer.concat(chunks);
  } else {
    const { readFile } = await import("node:fs/promises");
    body = await readFile(source);
  }
  await s3.send(new PutObjectCommand({ Bucket: bucket, Key: key, Body: body }));
}

async function list(bucket: string, prefix: string) {
  const s3 = client();
  let token: string | undefined;
  do {
    const res = await s3.send(new ListObjectsV2Command({
      Bucket: bucket,
      Prefix: prefix || undefined,
      ContinuationToken: token,
    }));
    for (const obj of res.Contents ?? []) if (obj.Key) console.log(obj.Key);
    token = res.IsTruncated ? res.NextContinuationToken : undefined;
  } while (token);
}

async function rm(bucket: string, key: string) {
  const s3 = client();
  await s3.send(new DeleteObjectCommand({ Bucket: bucket, Key: key }));
}

async function size(bucket: string, key: string) {
  const s3 = client();
  try {
    const r = await s3.send(new HeadObjectCommand({ Bucket: bucket, Key: key }));
    console.log(String(r.ContentLength ?? 0));
  } catch (e: unknown) {
    const n = (e as { name?: string }).name;
    if (n === "NotFound" || n === "NoSuchKey") {
      console.error(`${key} is not in ${bucket}.`);
      process.exit(1);
    }
    throw e;
  }
}

async function prune(bucket: string) {
  const s3 = client();
  const keys: string[] = [];
  let token: string | undefined;
  do {
    const res = await s3.send(new ListObjectsV2Command({ Bucket: bucket, Prefix: "db/", ContinuationToken: token }));
    for (const obj of res.Contents ?? []) if (obj.Key) keys.push(obj.Key);
    token = res.IsTruncated ? res.NextContinuationToken : undefined;
  } while (token);
  const gone = backupsToDelete(keys);
  for (const k of gone) await s3.send(new DeleteObjectCommand({ Bucket: bucket, Key: k }));
  console.log(`pruned ${gone.length} old backups; keeping ${keys.length - gone.length}`);
}

const [, , cmd, ...args] = process.argv;
const main = {
  get,
  put,
  list,
  rm,
  size,
  prune,
}[cmd] as ((...a: string[]) => Promise<void>) | undefined;

if (!main) {
  console.error("usage: s3.ts <get|put|list|rm|size|prune> [args...]");
  process.exit(2);
}

main(...args).catch((e) => {
  console.error(e instanceof Error ? e.message : e);
  process.exit(1);
});
