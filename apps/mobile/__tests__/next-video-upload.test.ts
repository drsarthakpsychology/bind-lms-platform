import type { PickedVideo, UploadIo } from "@/admin/lecture-upload";
import { toVideo } from "@/admin/lecture-upload";
import { prefs } from "@/lib/storage";
import { VIDEO_CHECK_WORDS } from "@/lib/video-check";
import { lectureCalls } from "@/next/api/teaching";
import { opensAtOf, opensAtProblem, pauseSending, resetUploadsForTest, restoreUploads, saveLecture, sendThroughForTest, shareWords, startUpload, stopUpload, tryAgain, uploadStore } from "@/next/teaching/uploads";
import { opensWords } from "@/next/teaching/opens-words";
import { ApiFailure } from "@/api/errors";

jest.mock("@/next/api/teaching", () => ({ lectureCalls: { uploadStep: jest.fn(), addLecture: jest.fn(), setLessonStatus: jest.fn(async () => ({})), replaceVideo: jest.fn(async () => ({})) } }));
jest.mock("@/next/kit", () => ({ changed: jest.fn(), say: jest.fn(), dayWords: (d: string) => d }));

const calls = lectureCalls as unknown as { uploadStep: jest.Mock; addLecture: jest.Mock; setLessonStatus: jest.Mock; replaceVideo: jest.Mock };
const MB = 1024 * 1024;
const video = (o: Partial<PickedVideo> = {}): PickedVideo => ({ uri: "file:///cache/a.mp4", name: "a.mp4", size: 48 * MB, type: "video/mp4", durationMs: null, ...o });
const tick = async (n = 20) => {
  for (let i = 0; i < n; i++) await Promise.resolve();
  await new Promise((r) => setTimeout(r, 0));
};
const list = () => uploadStore.get().list;
const first = () => list()[0]!;

let stored: Set<number>;
let sent: string[];
let net: { up: boolean; hang: number };
beforeEach(async () => {
  resetUploadsForTest();
  await prefs.remove("vibha.next.uploads");
  stored = new Set();
  sent = [];
  net = { up: true, hang: 0 };
  jest.clearAllMocks();
  calls.uploadStep.mockImplementation(async (_c: string, b: { step: string; parts?: number[] }) => {
    if (b.step === "start") return { mode: "parts", key: "k", uploadId: "u", partSize: 16 * MB, partCount: 3 };
    if (b.step === "sign") return { urls: Object.fromEntries(b.parts!.map((n) => [n, `https://s/${n}`])) };
    if (b.step === "list") return { parts: [...stored] };
    return {};
  });
  calls.addLecture.mockImplementation(async (_c: string, b: { opens: string }) => ({ id: "l9", notice: null, status: b.opens === "now" ? "unlocked" : "hidden" }));
  const io: UploadIo = {
    // A video that phones may need copies of; the last byte tells two videos apart.
    look: async (uri, _at, n) => new Uint8Array(n).fill(uri.includes("other") ? 9 : 1, 4).fill(0x1a, 0, 1).fill(0x45, 1, 2).fill(0xdf, 2, 3).fill(0xa3, 3, 4),
    cut: async (_u, _o, _l, n) => `tmp-${n}`,
    drop: () => undefined,
    put: (url, _uri, onBytes, box) =>
      new Promise((resolve, reject) => {
        const n = Number(url.split("/").pop());
        if (!net.up) return reject(new ApiFailure("network", "no"));
        if (net.hang && n >= net.hang) return void (box.stop = () => reject(new Error("stopped")));
        sent.push(url);
        stored.add(n);
        onBytes(16 * MB);
        resolve(200);
      }),
  };
  sendThroughForTest(io);
});

describe("a video file from the phone", () => {
  it("Pause keeps it, Go on sends only the rest", async () => {
    net.hang = 2;
    await startUpload("c1", video());
    await tick();
    pauseSending(first().id);
    await tick();
    expect(first().state).toBe("held");
    expect(shareWords(first())).toBe("Paused at 33 percent");
    expect(calls.uploadStep.mock.calls.some((c) => c[1].step === "cancel")).toBe(false);
    net.hang = 0;
    sent.length = 0;
    tryAgain(first().id);
    await tick();
    expect(sent).toEqual(["https://s/2", "https://s/3"]);
    expect(first()).toMatchObject({ state: "sent", key: "k" });
  });

  it("the app was closed: it goes on by itself, and the lecture is saved as he said", async () => {
    net.hang = 3;
    const r = await startUpload("c1", video());
    await tick();
    await saveLecture((r as { id: string }).id, { title: "Mood", description: "", week: 2, shareWith: "b3", opens: "at", opensAt: "2099-01-02T12:30:00.000Z" });
    await tick();
    resetUploadsForTest(); // the app is closed
    net.hang = 0;
    sent.length = 0;
    await restoreUploads(Date.now(), () => true);
    await tick();
    expect(sent).toEqual(["https://s/3"]);
    expect(calls.addLecture).toHaveBeenCalledWith("c1", { title: "Mood", week: 2, videoKey: "k", shareWith: "b3", opens: "at", opensAt: "2099-01-02T12:30:00.000Z" });
    expect(list()).toEqual([]);
    expect(await prefs.get("vibha.next.uploads")).toBeNull();
  });

  it("paused before closing stays paused; a file the phone lost is chosen again and goes on", async () => {
    net.hang = 2;
    await startUpload("c1", video());
    await tick();
    pauseSending(first().id);
    await tick();
    resetUploadsForTest();
    await restoreUploads(Date.now(), () => true);
    await tick();
    expect(first().state).toBe("held");

    resetUploadsForTest();
    await restoreUploads(Date.now(), () => false);
    expect(first().state).toBe("lost");
    net.hang = 0;
    sent.length = 0;
    const id = first().id;
    expect(await startUpload("c1", video({ uri: "file:///cache/again.mp4" }))).toEqual({ id });
    await tick();
    expect(sent).toEqual(["https://s/2", "https://s/3"]);
    expect(list()).toHaveLength(1);
  });

  it("another video of the same size does not go on with the old parts", async () => {
    net.hang = 2;
    await startUpload("c1", video());
    await tick();
    resetUploadsForTest();
    await restoreUploads(Date.now(), () => false);
    const id = first().id;
    const r = await startUpload("c1", video({ uri: "file:///cache/other.mp4" }));
    expect(r).not.toEqual({ id });
    const named = await startUpload("c1", video({ name: "b.mp4" }));
    expect(named).not.toEqual({ id });
  });

  it("older than the storage keeps it: forgotten", async () => {
    net.hang = 2;
    await startUpload("c1", video());
    await tick();
    resetUploadsForTest();
    await restoreUploads(Date.now() + 7 * 86_400_000, () => true);
    expect(list()).toEqual([]);
  });

  it("no internet: it waits; Cancel tells the storage to throw it away", async () => {
    net.hang = 2;
    await startUpload("c1", video());
    await tick();
    stopUpload(first().id);
    await tick();
    expect(list()).toEqual([]);
    expect(calls.uploadStep.mock.calls.at(-1)![1]).toEqual({ step: "cancel", key: "k", uploadId: "u" });
    net.up = false;
    net.hang = 0;
    await startUpload("c1", video());
    await tick();
    expect(first().state).toBe("paused");
    expect(shareWords(first())).toMatch(/goes on by itself/);
  });

  it("another kind of file is refused before anything is sent", async () => {
    sendThroughForTest({ look: async () => new Uint8Array(0), put: jest.fn(), cut: jest.fn(), drop: jest.fn() } as unknown as UploadIo);
    expect(await startUpload("c1", video({ name: "notes.pdf" }))).toEqual({ error: VIDEO_CHECK_WORDS.notVideo });
    expect(list()).toEqual([]);
    expect(calls.uploadStep).not.toHaveBeenCalled();
  });

  it("a name without an ending gets one from the kind of file", () => {
    expect(toVideo({ uri: "content://x/1000", fileName: "1000", fileSize: 5, mimeType: "video/quicktime" }, () => null)).toMatchObject({ name: "1000.mov" });
    expect(toVideo({ uri: "file:///a", fileName: "Week 1.mp4", fileSize: 5, mimeType: "video/mp4" }, () => null)).toMatchObject({ name: "Week 1.mp4" });
  });

  it("the day and time are India's, and one that is over is refused", () => {
    expect(opensAtOf("2027-01-02", "18:00")).toBe("2027-01-02T12:30:00.000Z");
    expect(opensAtOf(null, "18:00")).toBeNull();
    expect(opensAtProblem(null)).toMatch(/Choose/);
    expect(opensAtProblem("2020-01-01T00:00:00Z")).toMatch(/over/);
    expect(opensWords("2027-01-02T12:30:00.000Z")).toBe("2027-01-02, 6 pm");
  });
});
