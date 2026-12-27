// @vitest-environment jsdom
import { act, fireEvent, render, renderHook, screen } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";

vi.mock("server-only", () => ({}));
vi.mock("next/navigation", () => ({ useRouter: () => ({ refresh: vi.fn() }) }));
vi.mock("./actions", () => ({}));

import { useVideoUploader, UPLOAD_MESSAGES, WAIT_MS, type PartsDeps, type PutFn, type UploadDeps } from "./upload-client";
import { forgetUpload, rememberUpload, unfinishedOf, unfinishedUploads } from "./upload-memory";
import { UnfinishedUploads, UploadProgress } from "./video-upload";

const C = "course-1";
const KEY = "lessons/c/source/a.mp4";
const file = (size = 50, name = "a.mp4") => new File([new Uint8Array(size)], name, { type: "video/mp4", lastModified: 1000 });
const tick = (ms = 0) => act(async () => void (await new Promise((r) => setTimeout(r, ms))));

function world() {
  const stored = new Set<number>();
  const calls: string[] = [];
  const sent: number[] = [];
  const net = { up: true, hangAt: 0 };
  const parts: PartsDeps = {
    start: async () => (calls.push("start"), { ok: true, mode: "parts", key: KEY, uploadId: "u1", partSize: 10, partCount: 5 }),
    signParts: async (_k, _u, nums) => ({ ok: true, urls: Object.fromEntries(nums.map((n) => [n, `https://s/p${n}`])) }),
    listParts: async () => (calls.push("list"), { ok: true, parts: [...stored] }),
    finish: async () => (calls.push("finish"), { ok: true }),
    cancel: async () => void calls.push("cancel"),
  };
  const put: PutFn = (url, body, { signal, onProgress }) =>
    new Promise((resolve, reject) => {
      const n = Number(/p(\d+)/.exec(url)![1]);
      if (!net.up) return reject(new Error("network"));
      if (n >= net.hangAt && net.hangAt) return signal.addEventListener("abort", () => reject(Object.assign(new Error("x"), { name: "AbortError" })));
      sent.push(n);
      stored.add(n);
      onProgress(body.size);
      resolve({ status: 200 });
    });
  const deps: UploadDeps = { prepare: vi.fn(), parts, put, sleep: async () => undefined };
  return { stored, calls, sent, net, deps };
}
beforeEach(() => window.localStorage.clear());

describe("an upload that stops and goes on", () => {
  it("Pause keeps what is stored; Go on sends only the rest; Cancel after a pause throws it away", async () => {
    const w = world();
    w.net.hangAt = 3;
    const { result } = renderHook(() => useVideoUploader(w.deps, undefined, C));
    act(() => void result.current.start(file()));
    await tick(5);
    act(() => result.current.pause());
    await tick();
    expect(result.current.state).toMatchObject({ phase: "paused", loaded: 20 });
    expect(w.calls).not.toContain("cancel");
    w.net.hangAt = 0;
    w.sent.length = 0;
    act(() => result.current.retry());
    await tick(5);
    expect(result.current.state).toMatchObject({ phase: "done", key: KEY });
    expect(w.sent.sort()).toEqual([3, 4, 5]);
    expect(w.calls.filter((c) => c === "start")).toHaveLength(1);
  });

  it("a closed page: the same file chosen again goes on, another file starts new", async () => {
    const w = world();
    w.net.hangAt = 4;
    const first = renderHook(() => useVideoUploader(w.deps, undefined, C));
    act(() => void first.result.current.start(file()));
    await tick(5);
    first.unmount();
    await tick();
    expect(w.calls).not.toContain("cancel");
    expect(unfinishedUploads(C)).toMatchObject([{ name: "a.mp4", loaded: 30 }]);

    w.net.hangAt = 0;
    w.sent.length = 0;
    const again = renderHook(() => useVideoUploader(w.deps, undefined, C));
    await tick(2);
    expect(again.result.current.unfinished).toHaveLength(1);
    act(() => void again.result.current.start(file()));
    await tick(5);
    expect(again.result.current.state.phase).toBe("done");
    expect(w.sent.sort()).toEqual([4, 5]);
    // Not saved to a lecture yet: still remembered. Saved: gone.
    const kept = unfinishedUploads(C)[0]!;
    expect(unfinishedOf(C, file(), kept.print!)).not.toBeNull();
    expect(unfinishedOf(C, file(), "another")).toBeNull();
    expect(unfinishedOf(C, file(), null)).toBeNull();
    expect(unfinishedOf(C, file(51), kept.print!)).toBeNull();
    forgetUpload(C, KEY);
    expect(unfinishedUploads(C)).toEqual([]);
  });

  it("another video with the same name, size and date is not carried on with the old parts", async () => {
    const w = world();
    w.net.hangAt = 4;
    const first = renderHook(() => useVideoUploader(w.deps, undefined, C));
    act(() => void first.result.current.start(file()));
    await tick(5);
    first.unmount();
    w.net.hangAt = 0;
    const other = new File([new Uint8Array(50).fill(7)], "a.mp4", { type: "video/mp4", lastModified: 1000 });
    const again = renderHook(() => useVideoUploader(w.deps, undefined, C));
    act(() => void again.result.current.start(other));
    await tick(5);
    expect(w.calls.filter((c) => c === "start")).toHaveLength(2);
  });

  it("no internet: it waits and goes on by itself when it is back", async () => {
    const w = world();
    w.net.up = false;
    const { result } = renderHook(() => useVideoUploader(w.deps, undefined, C));
    act(() => void result.current.start(file()));
    await tick(5);
    expect(result.current.state.phase).toBe("waiting");
    w.net.up = true;
    act(() => void window.dispatchEvent(new Event("online")));
    await tick(5);
    expect(result.current.state.phase).toBe("done");
    expect(WAIT_MS).toBeLessThanOrEqual(30_000);
  });

  it("Cancel throws the parts away and forgets the file", async () => {
    const w = world();
    w.net.hangAt = 2;
    const { result } = renderHook(() => useVideoUploader(w.deps, undefined, C));
    act(() => void result.current.start(file()));
    await tick(5);
    act(() => result.current.cancel());
    await tick();
    expect(result.current.state.phase).toBe("cancelled");
    expect(w.calls).toContain("cancel");
    expect(unfinishedUploads(C)).toEqual([]);
  });

  it("a file that can never play is refused before anything is sent; one that needs copies goes up with a note", async () => {
    const w = world();
    const check = vi.fn(async (f: File) => (f.name === "bad.mp4" ? { verdict: "refuse" as const, words: "Broken." } : { verdict: "convert" as const, words: "Some phones cannot." }));
    const { result } = renderHook(() => useVideoUploader({ ...w.deps, check }, undefined, C));
    act(() => void result.current.start(file(50, "bad.mp4")));
    await tick(5);
    expect(result.current.state).toEqual({ phase: "refused", fileName: "bad.mp4", error: "Broken." });
    expect(w.calls).toEqual([]);
    act(() => void result.current.start(file()));
    await tick(5);
    expect(result.current.state.phase).toBe("done");
    expect(result.current.note).toBe("Some phones cannot.");
  });

  it("is forgotten after the storage has dropped it", () => {
    rememberUpload(C, file(), { key: KEY, uploadId: "u", partSize: 10, partCount: 5 }, 10, "p", Date.now() - 7 * 86_400_000);
    expect(unfinishedUploads(C)).toEqual([]);
    window.localStorage.setItem(`vibha.lecture-uploads.${C}`, "{broken");
    expect(unfinishedUploads(C)).toEqual([]);
  });
});

describe("what he sees", () => {
  const show = (state: Parameters<typeof UploadProgress>[0]["state"], x: Partial<Parameters<typeof UploadProgress>[0]> = {}) => render(<UploadProgress state={state} onCancel={vi.fn()} onRetry={vi.fn()} onPause={vi.fn()} {...x} />);
  it("Pause while it runs, Go on when paused, and honest words when the internet is gone", () => {
    const onPause = vi.fn();
    const onRetry = vi.fn();
    const v = show({ phase: "uploading", fileName: "a", loaded: 1, total: 4 }, { onPause, note: "Some phones cannot." });
    fireEvent.click(screen.getByRole("button", { name: "Pause" }));
    expect(onPause).toHaveBeenCalled();
    expect(screen.getByText("Some phones cannot.")).toBeInTheDocument();
    v.unmount();
    const p = show({ phase: "paused", fileName: "a", loaded: 1, total: 4 }, { onRetry });
    expect(screen.getByText("25%")).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: "Go on" }));
    expect(onRetry).toHaveBeenCalled();
    p.unmount();
    show({ phase: "waiting", fileName: "a", loaded: 1, total: 4 });
    expect(screen.getByText(/goes on by itself/)).toBeInTheDocument();
  });
  it("an unfinished one from before says which file to choose", () => {
    const onDrop = vi.fn();
    const u = { name: "week 1.mov", size: 100, modified: 1, loaded: 43, at: 1, session: { key: KEY, uploadId: "u", partSize: 10, partCount: 10 } };
    render(<UnfinishedUploads list={[u]} onDrop={onDrop} />);
    expect(screen.getByText(/stopped at 43%/)).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: "Throw away week 1.mov" }));
    expect(onDrop).toHaveBeenCalledWith(u);
    expect(UPLOAD_MESSAGES.dropped).not.toMatch(/[–—]/);
  });
});
