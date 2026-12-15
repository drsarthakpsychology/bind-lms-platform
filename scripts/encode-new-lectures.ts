#!/usr/bin/env tsx
/**
 * encode-new-lectures: give every lecture uploaded on the website the same
 * quality ladder as the rest (1080p, 720p, 480p, 240p).
 *
 *   npx tsx scripts/encode-new-lectures.ts            # encode what is waiting
 *   npx tsx scripts/encode-new-lectures.ts --list     # only list it
 *
 * "Add lesson" and "Replace video" upload one source file and the lecture
 * plays as that file until this runs. For each waiting upload it downloads the
 * source from R2 and runs scripts/publish-lecture.ts with --only-if-source,
 * which encodes the four qualities into a new folder and switches the lecture
 * over only if the lesson still points at that upload. The source file stays
 * where it is. Nothing here touches the stream proxy, its encryption or the
 * watermark: playback of the new folder goes through the same proxy.
 *
 * Run by GitHub Actions "Lecture qualities" (.github/workflows/lecture-qualities.yml).
 * Env: NEXT_PUBLIC_SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY, CLOUDFLARE_ACCOUNT_ID,
 * R2_ACCESS_KEY_ID, R2_SECRET_ACCESS_KEY, R2_BUCKET_NAME. Never prints them.
 */
import { spawnSync } from "node:child_process";
import { createWriteStream, mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { pipeline } from "node:stream/promises";
import type { Readable } from "node:stream";
import { GetObjectCommand, S3Client } from "@aws-sdk/client-s3";
import { createClient } from "@supabase/supabase-js";
import { pickPending, type LessonRow, type MediaRow } from "../src/lib/media/encode-queue";

const NEED = ["NEXT_PUBLIC_SUPABASE_URL", "SUPABASE_SERVICE_ROLE_KEY", "CLOUDFLARE_ACCOUNT_ID", "R2_ACCESS_KEY_ID", "R2_SECRET_ACCESS_KEY", "R2_BUCKET_NAME"] as const;

async function main() {
  const listOnly = process.argv.includes("--list");
  const missing = NEED.filter((n) => !process.env[n]?.trim());
  if (missing.length) {
    console.error(`Missing ${missing.join(", ")} (add them as GitHub secrets).`);
    process.exit(2);
  }
  const env = (n: (typeof NEED)[number]) => process.env[n]!.trim();
  const db = createClient(env("NEXT_PUBLIC_SUPABASE_URL"), env("SUPABASE_SERVICE_ROLE_KEY"), { auth: { persistSession: false } });

  const media = await db.from("media_assets").select("lesson_id, provider, bucket, key_prefix, master_playlist").is("master_playlist", null).like("key_prefix", "lessons/%/source/%");
  if (media.error) throw new Error(`Could not read media_assets: ${media.error.message}`);
  const rows = (media.data ?? []) as MediaRow[];
  if (rows.length === 0) {
    console.log("Nothing waiting: every lecture already has all four qualities.");
    return;
  }
  const lessons = await db.from("lessons").select("id, video_storage_path").in("id", rows.map((r) => r.lesson_id));
  if (lessons.error) throw new Error(`Could not read lessons: ${lessons.error.message}`);
  const jobs = pickPending(rows, (lessons.data ?? []) as LessonRow[]);
  console.log(`${jobs.length} lecture(s) waiting for the quality ladder.`);
  for (const j of jobs) console.log(`  lesson ${j.lessonId}: ${j.sourceKey}`);
  if (listOnly || jobs.length === 0) return;

  const s3 = new S3Client({
    region: "auto",
    endpoint: `https://${env("CLOUDFLARE_ACCOUNT_ID")}.r2.cloudflarestorage.com`,
    credentials: { accessKeyId: env("R2_ACCESS_KEY_ID"), secretAccessKey: env("R2_SECRET_ACCESS_KEY") },
  });

  const failed: string[] = [];
  for (const j of jobs) {
    const dir = mkdtempSync(join(tmpdir(), "lecture-src-"));
    try {
      if (j.bucket !== env("R2_BUCKET_NAME")) {
        console.log(`  lesson ${j.lessonId}: stored in another bucket, skipped.`);
        continue;
      }
      const file = join(dir, j.sourceKey.slice(j.sourceKey.lastIndexOf("/") + 1));
      console.log(`Downloading the source of lesson ${j.lessonId} …`);
      const obj = await s3.send(new GetObjectCommand({ Bucket: j.bucket, Key: j.sourceKey }));
      if (!obj.Body) throw new Error("empty download");
      await pipeline(obj.Body as Readable, createWriteStream(file));
      const run = spawnSync("npx", ["tsx", "scripts/publish-lecture.ts", file, "--lesson", j.lessonId, "--only-if-source", j.sourceKey], { stdio: "inherit" });
      if (run.status === 4) console.log(`  lesson ${j.lessonId}: replaced while encoding; the next run takes the new video.`);
      else if (run.status !== 0) failed.push(j.lessonId);
    } catch (e) {
      console.error(`  lesson ${j.lessonId}: ${e instanceof Error ? e.message : String(e)}`);
      failed.push(j.lessonId);
    } finally {
      rmSync(dir, { recursive: true, force: true });
    }
  }
  if (failed.length) {
    console.error(`Not finished for: ${failed.join(", ")}. They still play as the uploaded file; the next run tries again.`);
    process.exit(1);
  }
  console.log("Done: every waiting lecture now has 1080p, 720p, 480p and 240p.");
}

main().catch((e) => {
  console.error(e instanceof Error ? e.message : String(e));
  process.exit(1);
});
