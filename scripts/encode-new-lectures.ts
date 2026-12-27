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
import { GetObjectCommand, HeadObjectCommand, S3Client } from "@aws-sdk/client-s3";
import { createClient } from "@supabase/supabase-js";
import { isUploadSourceKey, pickPending, type EncodeJob, type LessonRow, type MediaRow } from "../src/lib/media/encode-queue";
import { idOf, inTurn, MOST_TRIES, NEXT, nextFrom, PREP, prepFrom, type Prep } from "../src/lib/media/lecture-settings";

/** `next`: a new video for a lecture whose old one keeps playing. */
type Job = EncodeJob & { next: boolean };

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
  // What the website notes about videos on their way (src/lib/media/lecture-settings.ts).
  const notes: { key: string; value: unknown }[] = [];
  for (const start of [PREP, NEXT]) {
    const r = await db.from("admin_settings").select("key, value").like("key", `${start}%`).limit(1000);
    if (r.error) throw new Error(`Could not read the notes about waiting videos: ${r.error.message}`);
    notes.push(...((r.data ?? []) as { key: string; value: unknown }[]));
  }
  const preps = new Map<string, Prep>();
  const nexts: Job[] = [];
  for (const r of notes) {
    const prep = r.key.startsWith(PREP) ? prepFrom(r.value) : null;
    if (prep) preps.set(idOf(r.key), prep);
    const n = r.key.startsWith(NEXT) ? nextFrom(r.value) : null;
    if (n && !n.ready && isUploadSourceKey(n.key)) nexts.push({ lessonId: idOf(r.key), bucket: n.bucket, sourceKey: n.key, next: true });
  }
  if (rows.length === 0 && nexts.length === 0) {
    console.log("Nothing waiting: every lecture already has all four qualities.");
    return;
  }
  const lessons = await db.from("lessons").select("id, video_storage_path").in("id", rows.map((r) => r.lesson_id));
  if (lessons.error) throw new Error(`Could not read lessons: ${lessons.error.message}`);
  const own: Job[] = pickPending(rows, (lessons.data ?? []) as LessonRow[])
    // A new video waits to take its place: only that one is worth the work.
    .filter((j) => !nexts.some((n) => n.lessonId === j.lessonId))
    .map((j) => ({ ...j, next: false }));
  const all = [...own, ...nexts];
  const jobs = inTurn(all, preps);
  if (jobs.length < all.length) console.log(`${all.length - jobs.length} left alone after ${MOST_TRIES} failures, until somebody presses Try preparing again.`);
  console.log(`${jobs.length} lecture(s) waiting for the quality ladder.`);
  for (const j of jobs) console.log(`  lesson ${j.lessonId}: ${j.sourceKey}`);
  if (listOnly || jobs.length === 0) return;

  const s3 = new S3Client({
    region: "auto",
    endpoint: `https://${env("CLOUDFLARE_ACCOUNT_ID")}.r2.cloudflarestorage.com`,
    credentials: { accessKeyId: env("R2_ACCESS_KEY_ID"), secretAccessKey: env("R2_SECRET_ACCESS_KEY") },
  });

  const note = async (j: Job, what: { tried?: boolean; failed?: boolean }) => {
    const was = preps.get(j.lessonId);
    const p: Prep = was?.key === j.sourceKey ? was : { key: j.sourceKey, since: new Date(0).toISOString(), tries: 0, failedAt: null, ...(was?.old ? { old: was.old } : {}) };
    const now = { ...p, tries: p.tries + (what.tried ? 1 : 0), failedAt: what.failed ? new Date().toISOString() : p.failedAt };
    // Only while it is still this video: pressing Replace or Try again in the meantime wins.
    const row = { key: PREP + j.lessonId, value: now, updated_at: new Date().toISOString() };
    const r = was?.key === j.sourceKey
      ? await db.from("admin_settings").update(row).eq("key", row.key).eq("value->>key", j.sourceKey).eq("value->>since", p.since)
      : await db.from("admin_settings").upsert(row, { onConflict: "key" });
    if (r.error) console.warn(`  lesson ${j.lessonId}: not noted (${r.error.message})`);
    else preps.set(j.lessonId, now);
  };
  const failed: string[] = [];
  for (const j of jobs) {
    const dir = mkdtempSync(join(tmpdir(), "lecture-src-"));
    try {
      if (j.bucket !== env("R2_BUCKET_NAME")) {
        console.log(`  lesson ${j.lessonId}: stored in another bucket, skipped.`);
        continue;
      }
      // Counted before it starts: one that is cut off in the middle does not come first again next time.
      await note(j, { tried: true });
      const file = join(dir, j.sourceKey.slice(j.sourceKey.lastIndexOf("/") + 1));
      console.log(`Downloading the source of lesson ${j.lessonId} …`);
      await downloadInParts(s3, j.bucket, j.sourceKey, file);
      const run = spawnSync("npx", ["tsx", "scripts/publish-lecture.ts", file, "--lesson", j.lessonId, "--only-if-source", j.sourceKey, ...(j.next ? ["--next"] : [])], { stdio: "inherit" });
      if (run.status === 4) console.log(`  lesson ${j.lessonId}: replaced while encoding; the next run takes the new video.`);
      else if (run.status !== 0) {
        failed.push(j.lessonId);
        await note(j, { failed: true });
      }
    } catch (e) {
      console.error(`  lesson ${j.lessonId}: ${e instanceof Error ? e.message : String(e)}`);
      failed.push(j.lessonId);
      await note(j, { failed: true }).catch(() => undefined);
    } finally {
      rmSync(dir, { recursive: true, force: true });
    }
  }
  if (failed.length) {
    console.error(`Not finished for: ${failed.join(", ")}. The next run tries again, up to ${MOST_TRIES} times. Students keep the old video, or do not see the new lecture yet.`);
    process.exit(1);
  }
  console.log("Done: every waiting lecture now has 1080p, 720p, 480p and 240p.");
}

/**
 * Big lecture files can lose the connection part way. The file comes down in
 * 64 MB pieces, each tried up to 6 times, so one dropped connection only
 * repeats that piece. The pieces are written in order to one file.
 */
async function downloadInParts(s3: S3Client, bucket: string, key: string, file: string): Promise<void> {
  const head = await s3.send(new HeadObjectCommand({ Bucket: bucket, Key: key }));
  const size = Number(head.ContentLength ?? 0);
  if (!size) throw new Error("empty download");
  const PART = 64 * 1024 * 1024;
  const out = createWriteStream(file);
  try {
    for (let from = 0; from < size; from += PART) {
      const to = Math.min(size, from + PART) - 1;
      for (let attempt = 1; ; attempt++) {
        try {
          const obj = await s3.send(new GetObjectCommand({ Bucket: bucket, Key: key, Range: `bytes=${from}-${to}` }));
          if (!obj.Body) throw new Error("empty piece");
          const buf = Buffer.from(await obj.Body.transformToByteArray());
          if (buf.length !== to - from + 1) throw new Error(`short piece (${buf.length} of ${to - from + 1} bytes)`);
          if (!out.write(buf)) await new Promise<void>((r) => out.once("drain", () => r()));
          break;
        } catch (e) {
          if (attempt >= 6) throw e;
          console.log(`  piece at ${Math.round(from / 1048576)} MB failed (${e instanceof Error ? e.message : String(e)}), trying again`);
          await new Promise((r) => setTimeout(r, attempt * 3000));
        }
      }
      if ((from / PART) % 8 === 0) console.log(`  ${Math.round(Math.min(size, to + 1) / 1048576)} of ${Math.round(size / 1048576)} MB`);
    }
  } finally {
    await new Promise<void>((resolve, reject) => out.end((e?: Error | null) => (e ? reject(e) : resolve())));
  }
}

main().catch((e) => {
  console.error(e instanceof Error ? e.message : String(e));
  process.exit(1);
});
