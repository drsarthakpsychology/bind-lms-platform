import "server-only";
import { GetObjectCommand, makeR2Client } from "@/lib/media/r2";
import { loadClock, type ClockState } from "./clock";

/**
 * Two extra lines for the public health answer: the file store the lectures
 * play from, and the clock that sends reminders. One word each, never a name,
 * a time or an error text. They are kept for a minute, so many visitors to
 * the health page cost one small question to each.
 */
export type ServiceWord = "ok" | "error" | "unknown";

export const LECTURE_FILES_TIMEOUT_MS = 3_000;
export const CLOCK_TIMEOUT_MS = 3_000;
export const CACHE_MS = 60_000;

/**
 * Asks for one byte of a file that is not there. "No such file" proves the
 * address, the key and the bucket all work. (A HEAD request would be as
 * cheap, but its 404 looks the same when the whole bucket is missing.)
 */
async function askLectureFiles(): Promise<ServiceWord> {
  const bucket = process.env.R2_BUCKET_NAME;
  if (!bucket) return "error";
  try {
    const res = await makeR2Client().send(new GetObjectCommand({ Bucket: bucket, Key: "_health_check", Range: "bytes=0-0" }), {
      abortSignal: AbortSignal.timeout(LECTURE_FILES_TIMEOUT_MS),
    });
    await res.Body?.transformToByteArray();
    return "ok";
  } catch (e) {
    const name = (e as { name?: string } | null)?.name;
    if (name === "NoSuchKey") return "ok";
    console.warn("health: lecture files did not answer:", name ?? "unknown");
    return "error";
  }
}

const CLOCK_WORDS: Record<ClockState["state"], ServiceWord> = { ok: "ok", late: "error", off: "error", unknown: "unknown" };

async function askReminderClock(): Promise<ServiceWord> {
  let timer: ReturnType<typeof setTimeout> | undefined;
  const tooLong = new Promise<ServiceWord>((done) => {
    timer = setTimeout(() => done("unknown"), CLOCK_TIMEOUT_MS);
  });
  try {
    return await Promise.race([loadClock().then((c) => CLOCK_WORDS[c.state]), tooLong]);
  } catch {
    return "unknown";
  } finally {
    clearTimeout(timer);
  }
}

/** Keeps an answer for a minute; callers that come together share one question. */
function kept(ask: () => Promise<ServiceWord>): () => Promise<ServiceWord> {
  let last: { at: number; word: Promise<ServiceWord> } | null = null;
  return () => {
    const now = Date.now();
    if (!last || now - last.at >= CACHE_MS) last = { at: now, word: ask() };
    return last.word;
  };
}

/** Neither ever throws. */
export const lectureFilesWord = kept(askLectureFiles);
export const reminderClockWord = kept(askReminderClock);
