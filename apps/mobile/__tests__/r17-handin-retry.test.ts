/**
 * Round 17: a hand-in on a weak connection. Each file is tried again by
 * itself, a file that is in is never sent twice, Try again carries on from
 * the one that failed, and the last step is sent once however often it is tried.
 */
import { UploadTask } from "expo-file-system";

import { ApiFailure } from "@/api/errors";
import { api } from "@/auth";
import { handInFiles, handInRecording, handInTiming, newHandIn, UPLOAD_TRIES, uploadLimitMs } from "@/lecture/handin";

type Opts = { onProgress?: (p: { bytesSent: number; totalBytes: number }) => void };
const FILES = [
  { uri: "file:///a.pdf", name: "a.pdf", size: 100 },
  { uri: "file:///b.pdf", name: "b.pdf", size: 100 },
  { uri: "file:///c.pdf", name: "c.pdf", size: 100 },
];

describe("handing in files on a weak connection", () => {
  let post: jest.SpyInstance;
  /** Every PUT made, by the upload place it went to. */
  let puts: string[];
  /** How a PUT to a place ends: a status, or "drop" for a lost connection. */
  let outcome: (url: string, nth: number) => number | "drop";
  let finals: { body: unknown; key: unknown }[];
  let filesAnswer: (n: number) => unknown;
  const waits = [...handInTiming.waits];

  beforeEach(() => {
    handInTiming.waits = [0, 0];
    puts = [];
    finals = [];
    outcome = () => 200;
    filesAnswer = () => ({ submission: null });
    let made = 0;
    (UploadTask as unknown as jest.Mock).mockImplementation((_f: unknown, url: string, opts: Opts) => ({
      cancel: jest.fn(),
      uploadAsync: async () => {
        puts.push(url);
        const how = outcome(url, puts.filter((u) => u.split("#")[0] === url.split("#")[0]).length);
        if (how === "drop") throw new Error("Network request failed");
        opts.onProgress?.({ bytesSent: 50, totalBytes: 100 });
        if (how >= 200 && how < 300) opts.onProgress?.({ bytesSent: 100, totalBytes: 100 });
        return { status: how, body: "" };
      },
    }));
    post = jest.spyOn(api, "post").mockImplementation((async (path: string, body: { fileName?: string }, opts?: { key?: string }) => {
      if (path.endsWith("/uploads")) return { path: `up/${body.fileName}/${++made}`, uploadUrl: `https://upload.example/${body.fileName}`, headers: {} };
      finals.push({ body, key: opts?.key });
      const out = filesAnswer(finals.length);
      if (out instanceof Error) throw out;
      return out;
    }) as never);
  });
  afterEach(() => {
    handInTiming.waits = waits;
    post.mockRestore();
    (UploadTask as unknown as jest.Mock).mockReset();
  });

  const putsOf = (name: string) => puts.filter((u) => u.endsWith(name)).length;

  it("a file that fails twice and then goes: three tries for it, the first file is not sent again, the bar never goes back", async () => {
    outcome = (url, nth) => (url.endsWith("b.pdf") && nth <= 2 ? "drop" : 200);
    const seen: number[] = [];
    await handInFiles("a1", FILES, "", (done, total) => seen.push(done / total));
    expect(putsOf("a.pdf")).toBe(1);
    expect(putsOf("b.pdf")).toBe(3);
    expect(putsOf("c.pdf")).toBe(1);
    for (let i = 1; i < seen.length; i++) expect(seen[i]!).toBeGreaterThanOrEqual(seen[i - 1]!);
    expect(seen[seen.length - 1]).toBe(1);
    expect(finals).toHaveLength(1);
    expect((finals[0]!.body as { files: { name: string }[] }).files.map((f) => f.name)).toEqual(["a.pdf", "b.pdf", "c.pdf"]);
  });

  it("when a file keeps failing the hand-in stops, and Try again carries on from that file with the ones already in", async () => {
    let down = true;
    outcome = (url) => (url.endsWith("b.pdf") && down ? 500 : 200);
    const job = newHandIn();
    await expect(handInFiles("a1", FILES, "note", undefined, job)).rejects.toMatchObject({ code: "server_error" });
    expect(putsOf("a.pdf")).toBe(1);
    expect(putsOf("b.pdf")).toBe(UPLOAD_TRIES);
    expect(putsOf("c.pdf")).toBe(0);
    expect(finals).toHaveLength(0);
    // The person presses Try again.
    down = false;
    await handInFiles("a1", FILES, "note", undefined, job);
    expect(putsOf("a.pdf")).toBe(1);
    expect(putsOf("b.pdf")).toBe(UPLOAD_TRIES + 1);
    expect(putsOf("c.pdf")).toBe(1);
    expect(finals).toHaveLength(1);
  });

  it("a file the storage refuses outright is not tried again", async () => {
    outcome = () => 403;
    await expect(handInFiles("a1", FILES.slice(0, 1), "")).rejects.toMatchObject({ code: "bad_request" });
    expect(putsOf("a.pdf")).toBe(1);
  });

  it("503 on the last step sends the same request again with the same key, and uploads nothing twice", async () => {
    filesAnswer = (n) => (n <= 2 ? new ApiFailure("unavailable", "Your files could not be checked just now.", 503) : { submission: null });
    await handInFiles("a1", FILES, "note");
    expect(puts).toHaveLength(3);
    expect(finals).toHaveLength(3);
    expect(typeof finals[0]!.key).toBe("string");
    expect(new Set(finals.map((f) => f.key)).size).toBe(1);
    expect(new Set(finals.map((f) => JSON.stringify(f.body))).size).toBe(1);
  });

  it("a last step whose answer was lost: Try again sends the same list with the same key, and no file again", async () => {
    filesAnswer = (n) => (n <= UPLOAD_TRIES ? new ApiFailure("network", "No internet.") : { submission: null });
    const job = newHandIn();
    await expect(handInFiles("a1", FILES, "note", undefined, job)).rejects.toMatchObject({ code: "network" });
    await handInFiles("a1", FILES, "note", undefined, job);
    expect(puts).toHaveLength(3);
    expect(new Set(finals.map((f) => f.key)).size).toBe(1);
    // A changed note is a different hand-in: a new key.
    await handInFiles("a1", FILES, "another note", undefined, job);
    expect(finals[finals.length - 1]!.key).not.toBe(finals[0]!.key);
    expect(puts).toHaveLength(3);
  });

  it("a refused last step (closed, already marked) is not sent again by itself", async () => {
    filesAnswer = () => new ApiFailure("conflict", "This can't be edited any more.", 409);
    await expect(handInFiles("a1", FILES.slice(0, 1), "")).rejects.toMatchObject({ code: "conflict" });
    expect(finals).toHaveLength(1);
  });

  it("a recording is tried again like a file and sent once", async () => {
    outcome = (_u, nth) => (nth === 1 ? "drop" : 200);
    const seen: number[] = [];
    await handInRecording("a2", "file:///cache/recording.m4a", (s) => seen.push(s));
    expect(puts).toHaveLength(2);
    for (let i = 1; i < seen.length; i++) expect(seen[i]!).toBeGreaterThanOrEqual(seen[i - 1]!);
    expect(finals).toHaveLength(1);
    expect(typeof finals[0]!.key).toBe("string");
  });

  it("each file has a time limit that grows with its size and is never endless", () => {
    expect(uploadLimitMs(null)).toBe(handInTiming.minMs);
    expect(uploadLimitMs(10 * 1024 * 1024)).toBeGreaterThan(uploadLimitMs(1024 * 1024));
    expect(uploadLimitMs(10 * 1024 * 1024 * 1024)).toBe(handInTiming.maxMs);
  });
});
