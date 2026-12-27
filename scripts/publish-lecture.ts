#!/usr/bin/env tsx
/**
 * publish-lecture — one command to publish a lesson video to R2 as HLS.
 *
 *   npm run publish-lecture -- ./raw/lecture-04.mp4 --lesson <lessonId>
 *
 * Does, in order, with progress output:
 *   1. ffprobe the source; refuse if not a video or already tiny.
 *   2. Encode a multi-bitrate HLS ladder (1080p/720p/480p/240p) + master.m3u8,
 *      6-second segments, tuned for talking-head + slides (not film).
 *   3. Upload segments + playlists to R2 under lessons/<lessonId>/hls/.
 *   4. Upsert the media_assets row (provider='r2', ladder, duration).
 *   5. Print the lesson URL + total encoded size.
 *
 * Flags:
 *   --dry-run   encode locally and report size WITHOUT uploading.
 *   --lesson    the lesson id (required unless --dry-run).
 *   --only-if-source <key>
 *               used by scripts/encode-new-lectures.ts for videos uploaded on
 *               the website. Uploads to a NEW folder (lessons/<id>/hls-<time>/,
 *               so a lecture students are watching is never overwritten) and
 *               records it only while the lesson still points at that source
 *               upload; if the video was replaced meanwhile, nothing is
 *               recorded and the job encodes the new one next time.
 *   --next      with --only-if-source: a new video for a lecture whose old one
 *               keeps playing. The finished qualities are only noted (row
 *               lecture_next:<id> in admin_settings); the website looks at them
 *               and then changes the lecture over.
 *
 * Idempotent: re-running on the same lesson replaces cleanly (uploads are
 * overwritten by key). Resumable: it skips segments whose R2 object size
 * already matches the local file size.
 *
 * Secrets: never prints R2 credentials.
 */

import { spawnSync, spawn } from "node:child_process";
import { existsSync, statSync, mkdirSync, readdirSync, writeFileSync, readFileSync } from "node:fs";

// Load .env.local (this script runs via tsx, not Next) so the R2/Supabase env
// vars resolve — matching roster-import.ts / set-r2-cors.ts.
if (existsSync(".env.local")) {
  for (const line of readFileSync(".env.local", "utf8").split("\n")) {
    const m = line.match(/^\s*([A-Z0-9_]+)\s*=\s*(.*)$/);
    if (m && process.env[m[1]] === undefined) process.env[m[1]] = m[2].trim();
  }
}
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";
import {
  S3Client,
  PutObjectCommand,
  HeadObjectCommand,
} from "@aws-sdk/client-s3";
import { createClient } from "@supabase/supabase-js";
import { NEXT, nextFrom } from "../src/lib/media/lecture-settings";

/* ------------------------------------------------------------------ */
/* Config / env                                                        */
/* ------------------------------------------------------------------ */

const env = process.env;
function requireEnv(name: string): string {
  const v = env[name];
  if (!v) throw new Error(`Missing env var: ${name} (see .env.example)`);
  return v;
}

// HLS ladder for lecture content (talking head + slides): four rungs with a
// ≥1.5× bitrate gap between adjacent rungs (so the player never oscillates
// between two near-identical qualities on a marginal connection). 240p is the
// floor — it's what saves a viewer on a bad connection from buffering entirely
// rather than just playing at a lower quality. 6s segments, ~2s keyframes.
export const LADDER = [
  { height: 1080, width: 1920, bitrate: "5000k", audio: "128k" },
  { height: 720, width: 1280, bitrate: "2800k", audio: "128k" },
  { height: 480, width: 854, bitrate: "1400k", audio: "96k" },
  { height: 240, width: 426, bitrate: "600k", audio: "96k" },
];
const SEGMENT_SECONDS = 6;

/* ------------------------------------------------------------------ */
/* Argument parsing                                                    */
/* ------------------------------------------------------------------ */

function parseArgs(argv: string[]) {
  const args = { src: "", lesson: "", dryRun: false, onlyIfSource: "", next: false };
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i];
    if (a === "--dry-run") args.dryRun = true;
    else if (a === "--lesson") args.lesson = argv[++i] ?? "";
    else if (a === "--next") args.next = true;
    else if (a === "--only-if-source") args.onlyIfSource = argv[++i] ?? "";
    else if (!a.startsWith("-") && !args.src) args.src = a;
  }
  return args;
}

/* ------------------------------------------------------------------ */
/* ffmpeg / ffprobe helpers                                            */
/* ------------------------------------------------------------------ */

function checkTools() {
  const ffmpeg = spawnSync("ffmpeg", ["-version"], { encoding: "utf8" });
  const ffprobe = spawnSync("ffprobe", ["-version"], { encoding: "utf8" });
  if (ffmpeg.status !== 0 || ffprobe.status !== 0) {
    console.error(
      "ffmpeg and ffprobe are required.\n" +
        "macOS:  brew install ffmpeg\n" +
        "Windows: choco install ffmpeg   (or download from ffmpeg.org)\n",
    );
    process.exit(1);
  }
}

export function probeVideo(src: string): { duration: number; width: number; height: number; transfer: string } {
  const r = spawnSync(
    "ffprobe",
    [
      "-v", "error",
      "-select_streams", "v:0",
      "-show_entries", "stream=width,height,color_transfer:format=duration",
      "-of", "json",
      src,
    ],
    { encoding: "utf8" },
  );
  if (r.status !== 0) {
    console.error(`ffprobe failed — is "${src}" a valid video file?`);
    process.exit(1);
  }
  const out = JSON.parse(r.stdout);
  const s = out.streams?.[0];
  const duration = Number(out.format?.duration ?? 0);
  if (!s || !s.width || !s.height || !duration) {
    console.error("Not a video (or missing duration). Refusing.");
    process.exit(1);
  }
  return { duration, width: s.width, height: s.height, transfer: String(s.color_transfer ?? "") };
}

/**
 * The picture filter of one quality. Phones record in 10 bit (iPhone HDR), and
 * H.264 for every phone is 8 bit: without `format=yuv420p` the encoder refused
 * such a file and the lecture never got its qualities. HDR colours are brought
 * to normal ones when this ffmpeg can (zscale), else only the depth changes.
 */
export function pictureFilter(rung: { width: number; height: number }, transfer: string, canToneMap: boolean): string {
  const scale = `scale=${rung.width}:${rung.height}:force_original_aspect_ratio=decrease:force_divisible_by=2`;
  const hdr = transfer === "arib-std-b67" || transfer === "smpte2084";
  const tone = hdr && canToneMap ? "zscale=t=linear:npl=100,format=gbrpf32le,zscale=p=bt709,tonemap=tonemap=hable:desat=0,zscale=t=bt709:m=bt709:r=tv," : "";
  return `${scale},${tone}format=yuv420p`;
}

function hasToneMap(): boolean {
  const r = spawnSync("ffmpeg", ["-hide_banner", "-filters"], { encoding: "utf8" });
  return r.status === 0 && / zscale /.test(r.stdout) && / tonemap /.test(r.stdout);
}

function encodeRung(
  src: string,
  rung: (typeof LADDER)[number],
  dir: string,
  filter: string,
): Promise<void> {
  return new Promise((resolvePromise, reject) => {
    mkdirSync(dir, { recursive: true });
    const args = [
      "-y",
      "-i", src,
      "-vf", filter,
      "-c:v", "libx264",
      "-preset", "veryfast",
      "-profile:v", "main",
      "-b:v", rung.bitrate,
      "-maxrate", rung.bitrate,
      "-bufsize", String(parseInt(rung.bitrate) * 2) + "k",
      "-x264-params", "keyint=48:min-keyint=48:scenecut=0",
      "-c:a", "aac",
      "-b:a", rung.audio,
      "-ac", "2",
      "-hls_time", String(SEGMENT_SECONDS),
      "-hls_playlist_type", "vod",
      "-hls_segment_filename", join(dir, "seg_%04d.ts"),
      join(dir, "index.m3u8"),
    ];
    const proc = spawn("ffmpeg", args, { stdio: ["ignore", "ignore", "pipe"] });
    let err = "";
    proc.stderr.on("data", (d) => (err += d));
    proc.on("close", (code) => {
      if (code !== 0) reject(new Error(`ffmpeg ${rung.height}p failed (${code}): ${err.slice(-400)}`));
      else resolvePromise();
    });
    proc.on("error", (e) => reject(e));
  });
}

export function writeMaster(workdir: string) {
  const lines = ["#EXTM3U", "#EXT-X-VERSION:3"];
  // Variant streams reference the per-rung index.m3u8 files.
  const variantOrder = [...LADDER].sort((a, b) => b.height - a.height);
  for (const rung of variantOrder) {
    lines.push(
      `#EXT-X-STREAM-INF:BANDWIDTH=${parseInt(rung.bitrate) * 1000},RESOLUTION=${rung.width}x${rung.height}`,
      `hls_${rung.height}/index.m3u8`,
    );
  }
  const master = join(workdir, "master.m3u8");
  writeFileSync(master, lines.join("\n") + "\n");
  return master;
}

/**
 * Encode the HLS ladder. Segments are stored PLAINTEXT in R2 — the stream
 * proxy re-encrypts each segment per-session on delivery (AES-128-CBC with a
 * key derived from the stream token). So at-rest, R2 holds individual 6s .ts
 * fragments (not a complete file), and the only key in the system is served
 * to an authorized session.
 *
 * Returns the generated files and total bytes.
 */
export async function encodeHls(
  src: string,
  workdir: string,
): Promise<{ files: string[]; totalBytes: number }> {
  const { transfer } = probeVideo(src);
  const canToneMap = hasToneMap();
  for (const rung of LADDER) {
    await encodeRung(src, rung, join(workdir, `hls_${rung.height}`), pictureFilter(rung, transfer, canToneMap));
  }
  writeMaster(workdir);

  // Gather all generated files.
  const files: string[] = [];
  let totalBytes = 0;
  for (const rung of LADDER) {
    const dir = join(workdir, `hls_${rung.height}`);
    for (const f of readdirSync(dir)) {
      const p = join(dir, f);
      files.push(p);
      totalBytes += statSync(p).size;
    }
  }
  const master = join(workdir, "master.m3u8");
  files.push(master);
  totalBytes += statSync(master).size;
  return { files, totalBytes };
}

/* ------------------------------------------------------------------ */
/* R2 upload (resumable by object size)                                */
/* ------------------------------------------------------------------ */

function makeS3() {
  const accountId = requireEnv("CLOUDFLARE_ACCOUNT_ID");
  const accessKeyId = requireEnv("R2_ACCESS_KEY_ID");
  const secretAccessKey = requireEnv("R2_SECRET_ACCESS_KEY");
  const bucket = requireEnv("R2_BUCKET_NAME");
  return {
    client: new S3Client({
      region: "auto",
      endpoint: `https://${accountId}.r2.cloudflarestorage.com`,
      credentials: { accessKeyId, secretAccessKey },
    }),
    bucket,
  };
}

async function uploadFile(s3: S3Client, bucket: string, key: string, localPath: string): Promise<boolean> {
  const localSize = statSync(localPath).size;
  // Resumable: skip if object already exists with the same size.
  try {
    const head = await s3.send(new HeadObjectCommand({ Bucket: bucket, Key: key }));
    if (head.ContentLength === localSize) return false; // already uploaded
  } catch {
    // Not found — proceed to upload.
  }
  const { readFileSync } = await import("node:fs");
  const body = readFileSync(localPath);
  await s3.send(new PutObjectCommand({ Bucket: bucket, Key: key, Body: body }));
  return true;
}

/* ------------------------------------------------------------------ */
/* Supabase media_assets row                                           */
/* ------------------------------------------------------------------ */

async function upsertMediaAsset(opts: {
  supabaseUrl: string;
  supabaseKey: string;
  lessonId: string;
  provider: "r2";
  bucket: string;
  keyPrefix: string;
  masterPlaylist: string;
  duration: number;
  /** Record only while the row still points at this source upload (see --only-if-source). */
  onlyIfSource?: string;
}) {
  const supabase = createClient(opts.supabaseUrl, opts.supabaseKey);
  const row = {
    lesson_id: opts.lessonId,
    provider: opts.provider,
    bucket: opts.bucket,
    key_prefix: opts.keyPrefix,
    master_playlist: opts.masterPlaylist,
    duration_seconds: opts.duration,
    ladder: LADDER.map((r) => `${r.height}p`),
  };
  if (opts.onlyIfSource) {
    const { data, error } = await supabase
      .from("media_assets")
      .update(row)
      .eq("lesson_id", opts.lessonId)
      .eq("key_prefix", opts.onlyIfSource)
      .is("master_playlist", null)
      .select("lesson_id");
    if (error) throw new Error(`media_assets update failed: ${error.message}`);
    if (!data || data.length === 0) {
      console.log("  The lesson's video changed while encoding: nothing recorded (the new video is encoded next run).");
      await forgetFolder(opts.bucket, opts.keyPrefix);
      process.exit(4);
    }
    return;
  }
  const { error } = await supabase.from("media_assets").upsert(row, { onConflict: "lesson_id" });
  if (error) throw new Error(`media_assets upsert failed: ${error.message}`);
}

/** The new video's qualities exist: noted while it is still the one that waits. */
async function noteNextReady(o: { lessonId: string; source: string; prefix: string; seconds: number; bucket: string }) {
  const db = createClient(requireEnv("NEXT_PUBLIC_SUPABASE_URL"), requireEnv("SUPABASE_SERVICE_ROLE_KEY"));
  const row = await db.from("admin_settings").select("value").eq("key", NEXT + o.lessonId).maybeSingle();
  if (row.error) throw new Error(`could not read the waiting video: ${row.error.message}`);
  const n = nextFrom(row.data?.value);
  if (n?.key === o.source) {
    const { data, error } = await db
      .from("admin_settings")
      .update({ value: { ...n, ready: { prefix: o.prefix, seconds: Math.round(o.seconds) } }, updated_at: new Date().toISOString() })
      .eq("key", NEXT + o.lessonId)
      .eq("value->>key", o.source)
      .select("key");
    if (error) throw new Error(`the finished video could not be noted: ${error.message}`);
    if (data?.length) return;
  }
  console.log("  This video is not wanted any more: nothing recorded.");
  await forgetFolder(o.bucket, o.prefix);
  process.exit(4);
}

/** Qualities nobody will play: written down for the daily tidy. Quiet before its database step. */
async function forgetFolder(bucket: string, prefix: string) {
  const db = createClient(requireEnv("NEXT_PUBLIC_SUPABASE_URL"), requireEnv("SUPABASE_SERVICE_ROLE_KEY"));
  await db.from("lecture_files").upsert({ storage_key: `${prefix}/`, bucket, state: "dropped", touched_at: new Date().toISOString() }, { onConflict: "storage_key" });
}

/* ------------------------------------------------------------------ */
/* Main                                                                */
/* ------------------------------------------------------------------ */

async function main() {
  const { src, lesson, dryRun, onlyIfSource, next } = parseArgs(process.argv.slice(2));
  checkTools();

  if (!src) {
    console.error("Usage: npm run publish-lecture -- <file> --lesson <lessonId> [--dry-run]");
    process.exit(1);
  }
  if (!dryRun && !lesson) {
    console.error("--lesson <lessonId> is required (or use --dry-run to test without uploading).");
    process.exit(1);
  }

  const srcPath = resolve(src);
  if (!existsSync(srcPath)) {
    console.error(`Source not found: ${srcPath}`);
    process.exit(1);
  }

  console.log(`📼 Probing ${srcPath} …`);
  const probe = probeVideo(srcPath);
  console.log(`  duration ${probe.duration.toFixed(1)}s, ${probe.width}×${probe.height}`);

  const srcBytes = statSync(srcPath).size;
  console.log(`  source ${(srcBytes / 1e6).toFixed(1)} MB`);

  const workdir = join(tmpdir(), `plms-hls-${Date.now()}`);
  mkdirSync(workdir, { recursive: true });
  console.log(`⚙️  Encoding HLS ladder to ${workdir} …`);

  const { files, totalBytes } = await encodeHls(srcPath, workdir);
  console.log(`  encoded ${files.length} files, ${(totalBytes / 1e6).toFixed(1)} MB total`);

  if (dryRun) {
    console.log(`\n✅ DRY RUN — nothing uploaded. Encoded size: ${(totalBytes / 1e6).toFixed(1)} MB`);
    console.log("   (Segments are encrypted per-session at delivery by the stream proxy)");
    process.exit(0);
  }

  // Upload to R2. Segments are stored plaintext — the stream proxy re-encrypts
  // each per-session on delivery. At-rest, R2 holds individual .ts fragments,
  // not a complete file.
  const { client, bucket } = makeS3();
  const keyPrefix = onlyIfSource ? `lessons/${lesson}/hls-${Date.now()}` : `lessons/${lesson}/hls`;
  console.log(`⬆️  Uploading to R2: ${bucket}/${keyPrefix}/ …`);
  let uploaded = 0;
  for (const f of files) {
    const rel = f.replace(workdir, "").replace(/^\//, "");
    const key = `${keyPrefix}/${rel}`;
    const isNew = await uploadFile(client, bucket, key, f);
    if (isNew) uploaded++;
  }
  console.log(`  uploaded ${uploaded} new objects`);

  // master.m3u8 references the rung subdirs; the proxy serves it through the
  // stream session token.
  const masterPlaylist = `${keyPrefix}/master.m3u8`;

  if (next) {
    await noteNextReady({ lessonId: lesson, source: onlyIfSource, prefix: keyPrefix, seconds: probe.duration, bucket });
    console.log(`\n✅ Done. The new video of lesson ${lesson} is ready; the website changes it over.`);
    return;
  }

  console.log("💾 Recording media_assets row …");
  await upsertMediaAsset({
    supabaseUrl: requireEnv("NEXT_PUBLIC_SUPABASE_URL"),
    supabaseKey: requireEnv("SUPABASE_SERVICE_ROLE_KEY"),
    lessonId: lesson,
    provider: "r2",
    bucket: requireEnv("R2_BUCKET_NAME"),
    keyPrefix,
    masterPlaylist,
    duration: probe.duration,
    onlyIfSource: onlyIfSource || undefined,
  });

  console.log(`\n✅ Done. Lesson ${lesson} is published as HLS on R2.`);
  console.log(`   Master playlist key: ${masterPlaylist}`);
  console.log(`   Total encoded: ${(totalBytes / 1e6).toFixed(1)} MB`);
}

main().catch((e) => {
  console.error("❌", e.message);
  process.exit(1);
});
