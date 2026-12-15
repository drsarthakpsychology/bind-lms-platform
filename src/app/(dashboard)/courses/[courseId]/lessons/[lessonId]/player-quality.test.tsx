// @vitest-environment jsdom
import { act, fireEvent, render, screen, waitFor, within } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

// Server Actions the player imports: stand-ins, nothing is saved in tests.
vi.mock("./actions", () => ({ pingProgress: vi.fn() }));
vi.mock("./attention-actions", () => ({ recordAttentionCheck: vi.fn() }));
vi.mock("@/lib/save/client", () => ({ flushSaves: vi.fn(), queueSave: vi.fn() }));

// A stand-in hls.js: records the instance so a test can play the manifest's
// ladder into the player and read which level it locked to.
type Handler = (evt: string, data: unknown) => void;
type FakeHlsT = {
  handlers: Map<string, Handler>;
  currentLevel: number;
  levels: Array<{ height: number }>;
  config: Record<string, unknown>;
  loadSource: ReturnType<typeof vi.fn>;
  parse: (heights: number[]) => void;
};
const { made, FakeHls } = vi.hoisted(() => {
  const made: FakeHlsT[] = [];
  class FakeHls {
    static isSupported = () => true;
    static Events = { MANIFEST_PARSED: "hlsManifestParsed", ERROR: "hlsError" };
    static ErrorTypes = { NETWORK_ERROR: "networkError", MEDIA_ERROR: "mediaError" };
    handlers = new Map<string, Handler>();
    currentLevel = -1;
    levels: Array<{ height: number }> = [];
    config: Record<string, unknown>;
    constructor(config: Record<string, unknown>) {
      this.config = config;
      made.push(this as unknown as FakeHlsT);
    }
    loadSource = vi.fn();
    attachMedia = vi.fn();
    startLoad = vi.fn();
    recoverMediaError = vi.fn();
    destroy = vi.fn();
    on(evt: string, fn: Handler) {
      this.handlers.set(evt, fn);
    }
    parse(heights: number[]) {
      this.levels = heights.map((height) => ({ height }));
      this.handlers.get("hlsManifestParsed")?.("hlsManifestParsed", { levels: this.levels });
    }
  }
  return { made, FakeHls };
});
vi.mock("hls.js", () => ({ default: FakeHls, FetchLoader: class {} }));

import { VideoPlayer } from "./video-player";

const okStream = () =>
  Promise.resolve(
    new Response(JSON.stringify({ token: "t1", streamUrl: "/api/media/stream/l1/master.m3u8", mediaType: "hls", expiresIn: 300 }), {
      status: 200,
      headers: { "Content-Type": "application/json" },
    }),
  );

beforeEach(() => {
  made.length = 0;
  localStorage.clear();
  vi.stubGlobal("fetch", vi.fn(okStream));
  if (!window.matchMedia) {
    Object.defineProperty(window, "matchMedia", {
      configurable: true,
      value: (q: string) => ({ matches: false, media: q, addEventListener: () => {}, removeEventListener: () => {}, addListener: () => {}, removeListener: () => {}, onchange: null, dispatchEvent: () => false }),
    });
  }
});
afterEach(() => {
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
});

async function ladder(heights: number[]) {
  await waitFor(() => expect(made.length).toBeGreaterThan(0));
  const hls = made[made.length - 1];
  await act(async () => hls.parse(heights));
  return hls;
}

describe("website lecture quality", () => {
  it("shows Auto by default, lists every height, and locks to the one picked", async () => {
    render(<VideoPlayer lessonId="l1" watermarkLabel="student@example.com" />);
    const hls = await ladder([480, 1080, 720, 240]);
    // Auto stays the default: nothing is locked.
    expect(hls.currentLevel).toBe(-1);
    const button = screen.getByRole("button", { name: "Video quality" });
    expect(button).toHaveTextContent("Auto");

    fireEvent.click(button);
    const menu = screen.getByRole("menu");
    const rows = within(menu).getAllByRole("menuitemradio").map((r) => r.textContent?.replace("●", "").trim());
    expect(rows).toEqual(["Auto", "1080p", "720p", "480p", "240p"]);

    fireEvent.click(within(menu).getByRole("menuitemradio", { name: /720p/ }));
    // 720 is index 2 in the manifest order.
    expect(hls.currentLevel).toBe(2);
    expect(localStorage.getItem("plms-quality")).toBe("720");
    expect(screen.getByRole("button", { name: "Video quality" })).toHaveTextContent("720p");

    // Back to Auto.
    fireEvent.click(screen.getByRole("button", { name: "Video quality" }));
    fireEvent.click(screen.getByRole("menuitemradio", { name: /Auto/ }));
    expect(hls.currentLevel).toBe(-1);
    expect(localStorage.getItem("plms-quality")).toBe("auto");
  });

  it("the phone options sheet has the same Quality choice", async () => {
    render(<VideoPlayer lessonId="l1" watermarkLabel="student@example.com" />);
    await ladder([1080, 720]);
    await act(async () => {
      fireEvent.click(screen.getByRole("button", { name: "More options" }));
    });
    const group = await screen.findByRole("radiogroup", { name: "Quality" });
    expect(within(group).getAllByRole("radio").map((r) => r.textContent?.trim())).toEqual(["Auto", "1080p", "720p"]);
  });

  it("a saved pick comes back on the next lecture by height, not by position", async () => {
    localStorage.setItem("plms-quality", "480");
    render(<VideoPlayer lessonId="l1" watermarkLabel="student@example.com" />);
    const hls = await ladder([240, 480, 1080]);
    expect(hls.currentLevel).toBe(1);
    expect(screen.getByRole("button", { name: "Video quality" })).toHaveTextContent("480p");
  });

  it("a new lecture drops the old lecture's heights until its own ladder arrives", async () => {
    const { rerender } = render(<VideoPlayer lessonId="l1" watermarkLabel="student@example.com" />);
    await ladder([1080, 720]);
    expect(screen.getByRole("button", { name: "Video quality" })).toBeInTheDocument();
    // The next lecture's stream link has not answered yet.
    vi.stubGlobal("fetch", vi.fn(() => new Promise(() => {})));
    rerender(<VideoPlayer lessonId="l2" watermarkLabel="student@example.com" />);
    await waitFor(() => expect(screen.queryByRole("button", { name: "Video quality" })).toBeNull());
  });

  it("the stream request, its custom token loaders and the watermark are unchanged", async () => {
    render(<VideoPlayer lessonId="l1" watermarkLabel="student@example.com" />);
    const hls = await ladder([1080, 720]);
    expect(fetch).toHaveBeenCalledWith("/api/media/playback", expect.objectContaining({ method: "POST", body: JSON.stringify({ lessonId: "l1" }) }));
    expect(hls.loadSource).toHaveBeenCalledWith("/api/media/stream/l1/master.m3u8?st=t1");
    const cfg = hls.config;
    expect(typeof cfg.loader).toBe("function");
    expect(typeof cfg.pLoader).toBe("function");
    expect(typeof cfg.fLoader).toBe("function");
    expect(screen.getByTestId("plms-watermark")).toBeInTheDocument();
  });
});
