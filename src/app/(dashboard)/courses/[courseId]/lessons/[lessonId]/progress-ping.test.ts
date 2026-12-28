import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { PROGRESS_PING_MS, startProgressPing } from "./progress-ping";

function setup(over: { paused?: boolean; asking?: boolean; saved?: number } = {}) {
  const video = { paused: over.paused ?? false, duration: 600, currentTime: 42 };
  const state = { asking: over.asking ?? false };
  let saved = over.saved ?? 0;
  const save = vi.fn((t: number) => void (saved = t));
  const docHandlers: Record<string, () => void> = {};
  const winHandlers: Record<string, () => void> = {};
  const doc = {
    hidden: false,
    addEventListener: (n: string, f: () => void) => void (docHandlers[n] = f),
    removeEventListener: (n: string) => void delete docHandlers[n],
  };
  const win = {
    addEventListener: (n: string, f: () => void) => void (winHandlers[n] = f),
    removeEventListener: (n: string) => void delete winHandlers[n],
  };
  const stop = startProgressPing({ getVideo: () => video, isAsking: () => state.asking, save, lastSaved: () => saved, doc: doc as never, win: win as never });
  return { video, state, save, doc, docHandlers, winHandlers, stop };
}

describe("lecture progress ping", () => {
  beforeEach(() => vi.useFakeTimers());
  afterEach(() => vi.useRealTimers());

  it("pings every 30 seconds, not every 10", () => {
    const { save } = setup();
    expect(PROGRESS_PING_MS).toBe(30_000);
    vi.advanceTimersByTime(29_999);
    expect(save).not.toHaveBeenCalled();
    vi.advanceTimersByTime(1);
    expect(save).toHaveBeenCalledTimes(1);
    vi.advanceTimersByTime(60_000);
    expect(save).toHaveBeenCalledTimes(3);
  });

  it("does not ping while paused or while the still-watching check is open", () => {
    const a = setup({ paused: true });
    vi.advanceTimersByTime(90_000);
    expect(a.save).not.toHaveBeenCalled();
    const b = setup({ asking: true });
    vi.advanceTimersByTime(90_000);
    expect(b.save).not.toHaveBeenCalled();
  });

  it("saves the position at once when the tab is hidden", () => {
    const { save, doc, docHandlers } = setup();
    doc.hidden = true;
    docHandlers.visibilitychange();
    expect(save).toHaveBeenCalledWith(42, 600, { now: true });
  });

  it("saves nothing when the tab comes back", () => {
    const { save, docHandlers } = setup();
    docHandlers.visibilitychange();
    expect(save).not.toHaveBeenCalled();
  });

  it("saves the last position when the page is closed and when leaving the lecture", () => {
    const { save, video, winHandlers, stop } = setup();
    winHandlers.pagehide();
    expect(save).toHaveBeenLastCalledWith(42, 600, { now: true });
    save.mockClear();
    video.currentTime = 50;
    stop();
    expect(save).toHaveBeenCalledWith(50, 600, { now: true });
    vi.advanceTimersByTime(120_000);
    expect(save).toHaveBeenCalledTimes(1);
  });

  it("an idle tab saves nothing when hidden, closed or left (another device may be further on)", () => {
    const { save, video, doc, docHandlers, winHandlers, stop } = setup({ paused: true, saved: 42 });
    doc.hidden = true;
    docHandlers.visibilitychange();
    winHandlers.pagehide();
    expect(save).not.toHaveBeenCalled();
    // Moved while paused, then left: saved once.
    video.currentTime = 300;
    winHandlers.pagehide();
    stop();
    expect(save.mock.calls).toEqual([[300, 600, { now: true }]]);
  });
});
