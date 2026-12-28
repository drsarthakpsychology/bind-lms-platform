// @vitest-environment jsdom
import { act, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { canSetVolume, tapAction, tapClientX } from "./player-touch";
import { VideoPlayer } from "./video-player";

// Server Actions the player imports: stand-ins, nothing is saved in tests.
vi.mock("./actions", () => ({ pingProgress: vi.fn() }));
vi.mock("./attention-actions", () => ({ recordAttentionCheck: vi.fn() }));
vi.mock("@/lib/save/client", () => ({ flushSaves: vi.fn(), queueSave: vi.fn() }));

// The player asks for a stream link on mount. Keep that request pending: these
// tests only cover the phone controls (fullscreen, taps, the options sheet),
// never the stream, the token or the watermark.
beforeEach(() => {
  vi.stubGlobal("fetch", vi.fn(() => new Promise(() => {})));
  if (!window.matchMedia) {
    Object.defineProperty(window, "matchMedia", {
      configurable: true,
      value: (q: string) => ({
        matches: q.includes("coarse"),
        media: q,
        addEventListener: () => {},
        removeEventListener: () => {},
        addListener: () => {},
        removeListener: () => {},
        onchange: null,
        dispatchEvent: () => false,
      }),
    });
  }
});
afterEach(() => {
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
});

describe("tap rules", () => {
  it("reads the lifted finger from changedTouches (touches is empty on touchend)", () => {
    expect(tapClientX({ touches: [], changedTouches: [{ clientX: 42 }] })).toBe(42);
    expect(tapClientX({ touches: [{ clientX: 7 }] })).toBe(7);
    expect(tapClientX({})).toBe(0);
  });

  it("double tap seeks by side, single tap plays when paused or toggles the controls", () => {
    const rect = { left: 0, width: 400 };
    const prev = { time: 1000, x: 50 };
    expect(tapAction({ prev, now: 1200, x: 50, rect, paused: false, controlsVisible: true })).toEqual({ kind: "seek", by: -10 });
    expect(tapAction({ prev, now: 1200, x: 350, rect, paused: false, controlsVisible: true })).toEqual({ kind: "seek", by: 10 });
    expect(tapAction({ prev, now: 1500, x: 350, rect, paused: true, controlsVisible: true })).toEqual({ kind: "play" });
    expect(tapAction({ prev: null, now: 0, x: 0, rect, paused: false, controlsVisible: false })).toEqual({ kind: "show" });
    expect(tapAction({ prev: null, now: 0, x: 0, rect, paused: false, controlsVisible: true })).toEqual({ kind: "hide" });
  });
});

describe("VideoPlayer on an iPhone (no Element.requestFullscreen)", () => {
  it("the fullscreen button opens AND closes the overlay, and a close button is always shown", () => {
    render(<VideoPlayer lessonId="l1" watermarkLabel="student@example.com" />);
    const player = screen.getByTestId("plms-player");
    expect(player.className).not.toContain("is-pseudo-fullscreen");

    fireEvent.click(screen.getByRole("button", { name: "Enter fullscreen" }));
    expect(player.className).toContain("is-pseudo-fullscreen");
    // The same button now says exit, and a visible close button is on screen.
    expect(screen.getByRole("button", { name: "Exit fullscreen" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Close fullscreen" })).toBeInTheDocument();

    fireEvent.click(screen.getByRole("button", { name: "Exit fullscreen" }));
    expect(player.className).not.toContain("is-pseudo-fullscreen");

    fireEvent.click(screen.getByRole("button", { name: "Enter fullscreen" }));
    fireEvent.click(screen.getByRole("button", { name: "Close fullscreen" }));
    expect(player.className).not.toContain("is-pseudo-fullscreen");
    expect(screen.queryByRole("button", { name: "Close fullscreen" })).toBeNull();
  });

  it("More options opens a sheet inside the player in fullscreen, with 44px rows", async () => {
    render(<VideoPlayer lessonId="l1" watermarkLabel="student@example.com" />);
    const player = screen.getByTestId("plms-player");
    fireEvent.click(screen.getByRole("button", { name: "Enter fullscreen" }));
    await act(async () => {
      fireEvent.click(screen.getByRole("button", { name: "More options" }));
    });
    const sheet = await screen.findByTestId("plms-options-sheet");
    // Drawn inside the player, so it shows in fullscreen too.
    expect(player.contains(sheet)).toBe(true);
    const speeds = screen.getAllByRole("radio");
    expect(speeds.length).toBeGreaterThan(2);
    for (const row of speeds) expect(row.className).toContain("min-h-11");
    // The watermark is still in place.
    expect(screen.getByTestId("plms-watermark")).toBeInTheDocument();
  });

  it("a touch marks the player as touch and Space inside the sheet does not reach the player", async () => {
    render(<VideoPlayer lessonId="l1" watermarkLabel="student@example.com" />);
    const player = screen.getByTestId("plms-player");
    fireEvent.touchStart(player);
    expect(player.className).toContain("is-touching");
    await act(async () => {
      fireEvent.click(screen.getByRole("button", { name: "More options" }));
    });
    const play = vi.spyOn(HTMLMediaElement.prototype, "play").mockResolvedValue(undefined);
    const row = (await screen.findAllByRole("radio"))[0];
    fireEvent.keyDown(row, { key: " " });
    expect(play).not.toHaveBeenCalled();
  });
});

describe("volume", () => {
  const ua = (userAgent: string, maxTouchPoints = 0) => canSetVolume({ userAgent, maxTouchPoints });
  it("no slider on iPhone and iPad, where it does nothing; mute stays", async () => {
    expect([ua("Mozilla/5.0 (iPhone; CPU iPhone OS 18_0)"), ua("Mozilla/5.0 (Macintosh; Intel Mac OS X)", 5), ua("Mozilla/5.0 (Macintosh; Intel Mac OS X)"), ua("Mozilla/5.0 (Linux; Android 15)", 5)]).toEqual([false, false, true, true]);
    vi.spyOn(window.navigator, "userAgent", "get").mockReturnValue("Mozilla/5.0 (iPhone; CPU iPhone OS 18_0)");
    render(<VideoPlayer lessonId="l1" watermarkLabel="student@example.com" />);
    await act(async () => {
      fireEvent.click(screen.getByRole("button", { name: "More options" }));
    });
    const sheet = await screen.findByTestId("plms-options-sheet");
    expect(screen.queryAllByLabelText("Volume")).toHaveLength(0);
    expect(sheet.querySelector('[aria-label="Mute"]')).toBeTruthy();
  });
});
