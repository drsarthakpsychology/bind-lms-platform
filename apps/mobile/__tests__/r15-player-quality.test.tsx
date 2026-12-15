import { act, fireEvent, screen } from "@testing-library/react-native";
import { useVideoPlayer } from "expo-video";

import { api, session } from "@/auth";
import { capFor, Controls, ProtectedPlayer, qualityHeights, qualityLabel, resetChosenQuality, type Playback } from "@/lecture/player";
import { render } from "./utils";

// The iPhone capture guard: a stand-in the test can switch on.
let captureFn: ((on: boolean) => void) | null = null;
jest.mock("../modules/capture-guard/src", () => ({
  isCaptured: () => false,
  onCaptureChange: (fn: (on: boolean) => void) => {
    captureFn = fn;
    return { remove: () => (captureFn = null) };
  },
}));

jest.setTimeout(20000);

const sides = { left: 0, right: 0, bottom: 0 };
const pbOf = (over: Partial<Playback>): Playback => ({ playing: false, time: 10, duration: 600, ready: true, waiting: false, failed: null, play: jest.fn(), pause: jest.fn(), seek: jest.fn(), rate: 1, setRate: jest.fn(), ...over });
const track = (width: number, height: number) => ({ size: { width, height } });
const LADDER = [track(1920, 1080), track(1280, 720), track(854, 480), track(426, 240)];

describe("quality helpers", () => {
  it("lists each height once, highest first, and skips tracks with no size", () => {
    expect(qualityHeights([track(854, 480), track(1920, 1080), track(0, 0), track(1280, 720), track(1280, 720)])).toEqual([1080, 720, 480]);
    expect(qualityHeights(undefined)).toEqual([]);
  });

  it("Auto is no cap; a height caps at that track's own size", () => {
    expect(capFor(LADDER, "auto")).toBeNull();
    expect(capFor(LADDER, 720)).toEqual({ width: 1280, height: 720 });
    // A 4:3 lecture keeps its own width.
    expect(capFor([track(1440, 1080)], 1080)).toEqual({ width: 1440, height: 1080 });
    expect(qualityLabel("auto")).toBe("Auto");
    expect(qualityLabel(480)).toBe("480p");
  });
});

describe("Quality button in the controls", () => {
  it("is not shown when the lecture has only one height (nothing to choose)", async () => {
    await render(<Controls pb={pbOf({ qualities: [720], quality: "auto", setQuality: jest.fn() })} full={false} onFirstPlay={jest.fn()} sides={sides} />);
    expect(screen.queryByTestId("player-quality")).toBeNull();
    expect(screen.getByTestId("player-speed")).toBeTruthy();
  });

  it("says Auto, opens Auto plus each height, and the pick is passed on", async () => {
    const setQuality = jest.fn();
    await render(<Controls pb={pbOf({ qualities: [1080, 720, 480], quality: "auto", setQuality })} full={false} onFirstPlay={jest.fn()} sides={sides} />);
    const button = screen.getByTestId("player-quality");
    expect(screen.getByLabelText("Quality Auto. Change quality")).toBeTruthy();
    await fireEvent.press(button);
    expect(screen.getByTestId("player-quality-list")).toBeTruthy();
    for (const id of ["auto", "1080", "720", "480"]) expect(screen.getByTestId(`player-quality-${id}`)).toBeTruthy();
    expect(screen.getByTestId("player-quality-auto").props.accessibilityState).toMatchObject({ checked: true });
    await fireEvent.press(screen.getByTestId("player-quality-720"));
    expect(setQuality).toHaveBeenCalledWith(720);
    expect(screen.queryByTestId("player-quality-list")).toBeNull();
  });

  it("the controls stay up while the list is open, even when playing", async () => {
    jest.useFakeTimers();
    try {
      await render(<Controls pb={pbOf({ playing: true, qualities: [1080, 720], quality: "auto", setQuality: jest.fn() })} full={false} onFirstPlay={jest.fn()} sides={sides} />);
      await fireEvent.press(screen.getByTestId("player-quality"));
      await act(async () => {
        jest.advanceTimersByTime(5000);
      });
      expect(screen.getByTestId("player-quality-list")).toBeTruthy();
      // A tap on the picture closes the list, not the controls.
      await fireEvent.press(screen.getByTestId("player-surface"));
      expect(screen.queryByTestId("player-quality-list")).toBeNull();
      expect(screen.getByTestId("player-speed")).toBeTruthy();
    } finally {
      jest.useRealTimers();
    }
  });
});

describe("Quality on the real stream", () => {
  type Fake = { maxResolution?: unknown; playbackRate: number; availableVideoTracks: unknown[]; addListener: jest.Mock; play: jest.Mock; pause: jest.Mock };
  let fake: Fake;
  let listeners: Map<string, (e: unknown) => void>;
  const stream = { url: "https://media.example/l1/master.m3u8", mediaType: "hls", headers: { Authorization: "Bearer s1" }, expiresIn: 300, expiresAt: new Date(Date.now() + 300_000).toISOString(), resumeSeconds: 0, durationSeconds: 600, watermark: { text: "Asha · VIBHA-1", name: "Asha", rollNumber: "VIBHA-1" } };

  beforeAll(async () => {
    await session.boot();
    await session.signIn("ananya@example.com", "pw");
    await session.choosePin("2580");
  });
  beforeEach(() => {
    resetChosenQuality();
    listeners = new Map();
    fake = {
      playbackRate: 1,
      availableVideoTracks: [],
      play: jest.fn(),
      pause: jest.fn(),
      addListener: jest.fn((name: string, fn: (e: unknown) => void) => {
        listeners.set(name, fn);
        return { remove: jest.fn() };
      }),
    };
    (useVideoPlayer as jest.Mock).mockImplementation(() => fake);
    jest.spyOn(api, "post").mockResolvedValue(stream);
  });
  afterEach(() => {
    jest.restoreAllMocks();
    (useVideoPlayer as jest.Mock).mockReset();
  });

  async function loaded() {
    await render(<ProtectedPlayer lessonId="l1" compromised={false} />);
    await screen.findByTestId("player-speed");
    await act(async () => {
      listeners.get("statusChange")?.({ status: "readyToPlay" });
      listeners.get("sourceLoad")?.({ availableVideoTracks: LADDER, duration: 600 });
    });
  }

  it("asks for the stream exactly as before and leaves the picture uncapped (Auto) by default", async () => {
    await loaded();
    const [source] = (useVideoPlayer as jest.Mock).mock.calls[0] as [unknown];
    expect(source).toEqual({ uri: stream.url, headers: stream.headers, contentType: "hls" });
    expect(fake.maxResolution).toBeUndefined();
    expect(screen.getByLabelText("Quality Auto. Change quality")).toBeTruthy();
  });

  it("a pick caps the picture at that height, Auto lifts the cap, and the pick is kept for the next lecture", async () => {
    await loaded();
    await fireEvent.press(screen.getByTestId("player-quality"));
    await fireEvent.press(screen.getByTestId("player-quality-480"));
    expect(fake.maxResolution).toEqual({ width: 854, height: 480 });
    expect(screen.getByLabelText("Quality 480p. Change quality")).toBeTruthy();

    // The next lecture (a new player) comes back at 480p.
    await act(async () => {
      await screen.unmount();
    });
    fake.maxResolution = undefined;
    await loaded();
    expect(fake.maxResolution).toEqual({ width: 854, height: 480 });
    expect(screen.getByLabelText("Quality 480p. Change quality")).toBeTruthy();

    await fireEvent.press(screen.getByTestId("player-quality"));
    await fireEvent.press(screen.getByTestId("player-quality-auto"));
    expect(fake.maxResolution).toBeNull();
  });

  it("the watermark is on top, picture-in-picture stays off, and the capture guard still hides the lecture", async () => {
    await loaded();
    expect(screen.getByTestId("watermark", { includeHiddenElements: true })).toBeTruthy();
    const view = screen.getByTestId("video-view");
    expect(view.props.allowsPictureInPicture).toBe(false);
    expect(view.props.nativeControls).toBe(false);
    // Open the Quality list: the watermark is drawn after it, so it stays on top.
    await fireEvent.press(screen.getByTestId("player-quality"));
    const order = JSON.stringify(screen.toJSON());
    expect(order.indexOf("player-quality-list")).toBeGreaterThan(-1);
    expect(order.indexOf("\"watermark\"")).toBeGreaterThan(order.indexOf("player-quality-list"));
    await act(async () => captureFn?.(true));
    expect(screen.getByTestId("player-captured")).toBeTruthy();
    expect(fake.pause).toHaveBeenCalled();
  });

  it("signing out sets the next person back to Auto and normal speed", async () => {
    await loaded();
    await fireEvent.press(screen.getByTestId("player-quality"));
    await fireEvent.press(screen.getByTestId("player-quality-480"));
    await fireEvent.press(screen.getByTestId("player-speed"));
    expect(screen.getByLabelText("Quality 480p. Change quality")).toBeTruthy();
    expect(screen.getByLabelText("Speed 1.25x. Change speed")).toBeTruthy();
    await act(async () => {
      await screen.unmount();
    });
    await act(async () => {
      await session.signOut();
    });
    // Sign in for real (the stream stand-in would answer the sign-in too), then back to the stand-in.
    (api.post as jest.Mock).mockRestore();
    await session.signIn("ananya@example.com", "pw");
    await session.choosePin("2580");
    jest.spyOn(api, "post").mockResolvedValue(stream);
    fake.maxResolution = undefined;
    await loaded();
    expect(screen.getByLabelText("Quality Auto. Change quality")).toBeTruthy();
    expect(screen.getByLabelText("Speed 1x. Change speed")).toBeTruthy();
    expect(fake.maxResolution).toBeUndefined();
  });
});
