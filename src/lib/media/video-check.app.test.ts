import { readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { checkVideoFile, MAX_VIDEO_BYTES, VIDEO_CHECK_WORDS, videoFileProblem, type ReadBytes } from "./video-check";

/* Small hand made files: only the index matters, never the picture. */
const text = (s: string) => new TextEncoder().encode(s);
const join2 = (...p: Uint8Array[]) => {
  const out = new Uint8Array(p.reduce((a, x) => a + x.length, 0));
  let at = 0;
  for (const x of p) {
    out.set(x, at);
    at += x.length;
  }
  return out;
};
const n32 = (n: number) => new Uint8Array([(n >>> 24) & 255, (n >>> 16) & 255, (n >>> 8) & 255, n & 255]);
const box = (type: string, ...body: Uint8Array[]) => {
  const b = join2(...body);
  return join2(n32(b.length + 8), text(type), b);
};
const zero = (n: number) => new Uint8Array(n);
const track = (kind: "vide" | "soun", code: string, profile = 100) =>
  box("trak", box("tkhd", zero(84)), box("mdia", box("mdhd", zero(24)), box("hdlr", zero(8), text(kind), zero(12)), box("minf", box("stbl", box("stsd", zero(4), n32(1), box(code, zero(78), ...(code.startsWith("avc") ? [box("avcC", new Uint8Array([1, profile, 0, 40]))] : []))), box("stts", zero(8))))));
const file = (tracks: Uint8Array[], moovLast = true) => {
  const parts = [box("moov", box("mvhd", zero(100)), ...tracks), box("mdat", zero(5000))];
  return join2(box("ftyp", text("isom"), zero(8)), ...(moovLast ? parts.reverse() : parts));
};
const reader = (b: Uint8Array): ReadBytes & { bytes: () => number } => {
  let n = 0;
  return Object.assign(async (o: number, l: number) => ((n += l), b.slice(o, o + l)), { bytes: () => n });
};
const check = (b: Uint8Array, name = "a.mp4") => checkVideoFile(name, b.length, reader(b));

describe("a video file is looked at before it is sent", () => {
  it("H.264 with AAC plays everywhere, wherever the index stands", async () => {
    expect(await check(file([track("vide", "avc1"), track("soun", "mp4a")]))).toEqual({ verdict: "play", words: null });
    expect((await check(file([track("vide", "avc1")], false), "a.MOV")).verdict).toBe("play");
  });
  it("HEVC, as iPhones record it, needs the copies first", async () => {
    for (const code of ["hvc1", "hev1", "dvh1"]) expect(await check(file([track("vide", code), track("soun", "mp4a")]), "IMG_1.MOV")).toEqual({ verdict: "convert", words: VIDEO_CHECK_WORDS.hevc });
  });
  it("AV1, ProRes, 10 bit H.264, raw sound and WebM need them too", async () => {
    expect((await check(file([track("vide", "av01")]))).verdict).toBe("convert");
    expect((await check(file([track("vide", "apcn")]))).verdict).toBe("convert");
    expect((await check(file([track("vide", "avc1", 110)]))).verdict).toBe("convert");
    expect((await check(file([track("vide", "avc1"), track("soun", "sowt")]))).verdict).toBe("convert");
    expect((await check(join2(new Uint8Array([0x1a, 0x45, 0xdf, 0xa3]), zero(50)), "a.webm")).verdict).toBe("convert");
  });
  it("a file cut off, a sound file and another kind of file are refused with a reason", async () => {
    const whole = file([track("vide", "avc1")]);
    expect(await check(whole.slice(0, 4000))).toEqual({ verdict: "refuse", words: VIDEO_CHECK_WORDS.damaged });
    expect(await check(file([track("soun", "mp4a")]))).toEqual({ verdict: "refuse", words: VIDEO_CHECK_WORDS.noPicture });
    expect(await check(join2(text("%PDF-1.7 hello hello"), zero(500)))).toEqual({ verdict: "refuse", words: VIDEO_CHECK_WORDS.notVideo });
    expect(videoFileProblem("notes.pdf", 10)).toBe(VIDEO_CHECK_WORDS.notVideo);
    expect(videoFileProblem("a.mp4", 0)).toBe(VIDEO_CHECK_WORDS.empty);
    expect(videoFileProblem("a.mp4", MAX_VIDEO_BYTES + 1)).toBe(VIDEO_CHECK_WORDS.tooBig);
    expect(videoFileProblem("a.mov", 5 * 1024 ** 3)).toBeNull();
  });
  it("reads only small pieces, also of a file over 4 GB", async () => {
    // A 5 GB mdat with its size in 64 bits, then the index.
    const front = join2(box("ftyp", text("isom")), n32(1), text("mdat"), n32(1), n32(1024 ** 3));
    const mdatAt = front.length - 16;
    const moovAt = mdatAt + 5 * 1024 ** 3;
    const moov = box("moov", track("vide", "hvc1"));
    let read = 0;
    const r: ReadBytes = async (o, l) => {
      read += l;
      return o >= moovAt ? moov.slice(o - moovAt, o - moovAt + l) : front.slice(o, o + l);
    };
    expect((await checkVideoFile("long.mov", moovAt + moov.length, r)).words).toBe(VIDEO_CHECK_WORDS.hevc);
    expect(read).toBeLessThan(10_000);
  });
  it("a file the browser cannot read is let through, not blocked", async () => {
    expect(await checkVideoFile("a.mp4", 10, async () => Promise.reject(new Error("no")))).toEqual({ verdict: "play", words: null });
  });
  it("the words are plain, and the app holds the same file", () => {
    for (const w of Object.values(VIDEO_CHECK_WORDS)) expect(w).not.toMatch(/[–—]|codec|bucket/i);
    const root = process.cwd();
    expect(readFileSync(join(root, "apps/mobile/src/lib/video-check.ts"), "utf8")).toBe(readFileSync(join(root, "src/lib/media/video-check.ts"), "utf8"));
  });
});
