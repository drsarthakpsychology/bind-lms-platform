/**
 * Looks inside a video file before it is uploaded: which kind of picture and sound it holds, and whether every
 * phone can play it as it is. Reads only the file's own index (a few small pieces), never the whole file.
 *
 * The app keeps an exact copy (apps/mobile/src/lib/video-check.ts); video-check.app.test.ts compares the two.
 */

/** Read `length` bytes from `offset`. Fewer bytes come back at the end of the file. */
export type ReadBytes = (offset: number, length: number) => Promise<Uint8Array>;

export type VideoCheck = {
  /** play: every phone plays it. convert: some phones cannot until the website has made its own copies. refuse: it can never play. */
  verdict: "play" | "convert" | "refuse";
  /** Plain words for the admin. Null when there is nothing to say. */
  words: string | null;
};

/** The largest file: far over a long lecture, and still fine for the job that makes the qualities. */
export const MAX_VIDEO_BYTES = 10 * 1024 ** 3;
export const VIDEO_FILE_ENDINGS = ["mp4", "m4v", "mov", "webm", "mkv"] as const;

export const VIDEO_CHECK_WORDS = {
  notVideo: "This is not a video file. Choose an MP4 or MOV file.",
  tooBig: "This file is over 10 GB. Export the video again as a smaller MP4.",
  empty: "This file is empty. Choose the video again.",
  damaged: "This video file is not complete. Open it on your phone or laptop first. If it does not play there, record or export it again.",
  noPicture: "This file has sound but no picture. Choose the video file.",
  hevc: "This video is saved in a newer format (HEVC), and some phones cannot play it as it is. You can upload it. The website makes copies that play on every phone, usually within 3 to 6 hours. The lecture opens when they are ready.",
  other: "Some phones cannot play this kind of file as it is. You can upload it. The website makes copies that play on every phone, usually within 3 to 6 hours. The lecture opens when they are ready.",
} as const;

/** Name and size alone: what can be said before the file is read. Null when fine. */
export function videoFileProblem(name: string, size: number): string | null {
  const ext = /\.([a-z0-9]+)$/i.exec(name.trim())?.[1]?.toLowerCase() ?? "";
  if (!(VIDEO_FILE_ENDINGS as readonly string[]).includes(ext)) return VIDEO_CHECK_WORDS.notVideo;
  if (!(size > 0)) return VIDEO_CHECK_WORDS.empty;
  if (size > MAX_VIDEO_BYTES) return VIDEO_CHECK_WORDS.tooBig;
  return null;
}

type Box = { type: string; at: number; body: number; end: number };
const u32 = (b: Uint8Array, i: number) => ((b[i]! << 24) >>> 0) + (b[i + 1]! << 16) + (b[i + 2]! << 8) + b[i + 3]!;
const word = (b: Uint8Array, i: number) => String.fromCharCode(b[i] ?? 0, b[i + 1] ?? 0, b[i + 2] ?? 0, b[i + 3] ?? 0);

/** The boxes between two places. Stops at the first one that makes no sense. `whole` false: a box runs past the end. */
async function boxes(read: ReadBytes, from: number, to: number, max = 400): Promise<{ list: Box[]; whole: boolean }> {
  const list: Box[] = [];
  let at = from;
  while (at + 8 <= to && list.length < max) {
    const h = await read(at, 16);
    if (h.length < 8) return { list, whole: false };
    let size = u32(h, 0);
    let head = 8;
    if (size === 1) {
      if (h.length < 16) return { list, whole: false };
      size = u32(h, 8) * 2 ** 32 + u32(h, 12);
      head = 16;
    } else if (size === 0) size = to - at;
    if (size < head) return { list, whole: false };
    const end = at + size;
    list.push({ type: word(h, 4), at, body: at + head, end: Math.min(end, to) });
    if (end > to) return { list, whole: false };
    at = end;
  }
  return { list, whole: true };
}

const PLAYS_SOUND = new Set(["mp4a", ".mp3"]);
/** H.264 kinds that phones do not play: 10 bit, 4:2:2, 4:4:4. */
const HARD_PROFILES = new Set([110, 122, 244, 44]);

function verdictOf(video: string, profile: number | null, sound: string | null): VideoCheck {
  if (/^(hvc1|hev1|dvh1|dvhe)$/.test(video)) return { verdict: "convert", words: VIDEO_CHECK_WORDS.hevc };
  const plays = /^avc[13]$/.test(video) && !(profile !== null && HARD_PROFILES.has(profile)) && (sound === null || PLAYS_SOUND.has(sound));
  return plays ? { verdict: "play", words: null } : { verdict: "convert", words: VIDEO_CHECK_WORDS.other };
}

/** Look inside the file. Never throws: a file that cannot be read here is let through without a word. */
export async function checkVideoFile(name: string, size: number, read: ReadBytes): Promise<VideoCheck> {
  const first = videoFileProblem(name, size);
  if (first) return { verdict: "refuse", words: first };
  try {
    const head = await read(0, 12);
    // WebM and MKV start with this mark. iPhones do not play them.
    if (head.length >= 4 && u32(head, 0) === 0x1a45dfa3) return { verdict: "convert", words: VIDEO_CHECK_WORDS.other };
    const top = await boxes(read, 0, size);
    const known = top.list.some((b) => ["ftyp", "moov", "mdat", "wide", "free"].includes(b.type));
    if (!known) return { verdict: "refuse", words: /\.(webm|mkv)$/i.test(name) ? VIDEO_CHECK_WORDS.damaged : VIDEO_CHECK_WORDS.notVideo };
    const moov = top.list.find((b) => b.type === "moov");
    // No index, or the file stops in the middle: it was cut off while being recorded or copied.
    if (!moov || !top.whole) return { verdict: "refuse", words: VIDEO_CHECK_WORDS.damaged };
    let video: string | null = null;
    let profile: number | null = null;
    let sound: string | null = null;
    for (const trak of (await boxes(read, moov.body, moov.end)).list.filter((b) => b.type === "trak")) {
      const mdia = (await boxes(read, trak.body, trak.end)).list.find((b) => b.type === "mdia");
      if (!mdia) continue;
      const inside = (await boxes(read, mdia.body, mdia.end)).list;
      const hdlr = inside.find((b) => b.type === "hdlr");
      const minf = inside.find((b) => b.type === "minf");
      if (!hdlr || !minf) continue;
      const kind = word(await read(hdlr.body + 8, 4), 0);
      if (kind !== "vide" && kind !== "soun") continue;
      const stbl = (await boxes(read, minf.body, minf.end)).list.find((b) => b.type === "stbl");
      const stsd = stbl ? (await boxes(read, stbl.body, stbl.end)).list.find((b) => b.type === "stsd") : undefined;
      if (!stsd) continue;
      const d = await read(stsd.body, Math.min(4096, stsd.end - stsd.body));
      if (d.length < 16) continue;
      const code = word(d, 12);
      if (kind === "soun") sound ??= code;
      else if (video === null) {
        video = code;
        for (let i = 16; i + 6 < d.length; i++) {
          if (word(d, i) === "avcC") {
            profile = d[i + 5] ?? null;
            break;
          }
        }
      }
    }
    if (video === null) return { verdict: "refuse", words: VIDEO_CHECK_WORDS.noPicture };
    return verdictOf(video, profile, sound);
  } catch {
    return { verdict: "play", words: null };
  }
}

const PRINT_BYTES = 256 * 1024;
/**
 * What tells one video from another of the same size: a number made from its first and last piece. Null when the
 * file could not be read: then nothing is carried on with it.
 */
export async function videoFingerprint(size: number, read: ReadBytes): Promise<string | null> {
  try {
    const n = Math.min(PRINT_BYTES, size);
    let a = 0xdeadbeef;
    let b = 0x41c6ce57;
    for (const at of [0, size - n]) {
      const piece = await read(at, n);
      if (piece.length !== n || !n) return null;
      for (let i = 0; i < n; i++) {
        a = Math.imul(a ^ piece[i]!, 2654435761);
        b = Math.imul(b ^ piece[i]!, 1597334677);
      }
    }
    return `${size}-${(a >>> 0).toString(36)}-${(b >>> 0).toString(36)}`;
  } catch {
    return null;
  }
}
