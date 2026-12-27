/**
 * Lectures and their files in the new app: nothing of a file stays on the phone, no window without the screenshot
 * block, headphones out stops the sound, and one lecture never plays on inside another.
 */
import { act, fireEvent, render as draw, renderHook, screen, waitFor } from "@testing-library/react-native";
import { File } from "expo-file-system";
import { useVideoPlayer } from "expo-video";
import * as React from "react";
import { Text } from "react-native";

import type { Material } from "@/api/contract";
import { api } from "@/auth";
import { config } from "@/lib/config";
import { LecturePlayer, type Playback, type PlayerControl, type PlayerSkin } from "@/lecture/stream";
import { usePdf } from "@/lecture/use-pdf";
import { coverStore } from "@/next/frame/covered";
import { SKIN } from "@/next/learn/player";
import { AboveHost } from "@/next/kit";
import { MaterialBody } from "@/screens/lecture/material";
import { render } from "./utils";

let mockCaptured = false;
let mockNoisy: (() => void)[] = [];
const mockDisk = new Set<string>();
jest.mock("../modules/capture-guard/src", () => ({ isCaptured: () => mockCaptured, onCaptureChange: () => ({ remove: () => undefined }) }));
jest.mock("../modules/system-bars/src", () => ({
  setImmersive: jest.fn(),
  setNavigationBarDark: jest.fn(),
  watchTilt: () => () => undefined,
  watchHeadphonesOut: (fn: () => void) => {
    mockNoisy.push(fn);
    return () => void (mockNoisy = mockNoisy.filter((x) => x !== fn));
  },
}));
jest.mock("../modules/pdf-pages/src", () => ({
  pdfPages: {
    available: () => true,
    pageCount: jest.fn(async () => 1),
    renderPage: jest.fn(async (path: string, i: number) => {
      const uri = `cache/pdfpages-${path.length}-${i}.png`;
      mockDisk.add(uri);
      return { uri, width: 10, height: 10 };
    }),
  },
}));
jest.mock("expo-file-system", () => {
  class File {
    uri: string;
    constructor(...parts: string[]) {
      this.uri = parts.join("/");
    }
    get exists() {
      return mockDisk.has(this.uri);
    }
    delete() {
      mockDisk.delete(this.uri);
    }
    static downloadFileAsync = jest.fn();
  }
  class Directory {
    list() {
      return [...mockDisk].map((u) => new File(u));
    }
  }
  return { File, Directory, Paths: { cache: "cache" } };
});
let mockMaterial: unknown = null;
jest.mock("@/api/queries", () => ({ ...jest.requireActual("@/api/queries"), useMaterial: () => ({ data: mockMaterial, isError: false, isPending: false, refetch: jest.fn() }) }));

import { sweepFiles } from "@/lecture/held-files";
import { LectureFile } from "@/next/learn/file";

const material = (over: Partial<Material>): Material => ({ id: "m1", title: "Scoring", kind: "pdf", format: "pdf", sizeBytes: null, lessonId: null, courseId: null, week: null, url: null, filePath: "/api/app/v1/materials/m1/file", ...over }) as Material;
const player = () => ({ play: jest.fn(), pause: jest.fn(), currentTime: 0, duration: 0, playbackRate: 1, availableVideoTracks: [], addListener: jest.fn(() => ({ remove: jest.fn() })) });
const mode = config.apiMode;

beforeEach(() => {
  mockCaptured = false;
  mockNoisy = [];
  mockDisk.clear();
  (config as { apiMode: string }).apiMode = "live";
});
afterEach(() => {
  (config as { apiMode: string }).apiMode = mode;
});

describe("files", () => {
  const download = File.downloadFileAsync as jest.Mock;

  it("a PDF that arrives after he left is deleted, not kept", async () => {
    let arrive: () => void = () => undefined;
    download.mockImplementation((_url: string, to: File) => new Promise((done) => (arrive = () => (mockDisk.add(to.uri), done(to)))));
    const m = material({});
    const h = await renderHook(() => usePdf(m, 100, 0));
    await waitFor(() => expect(download).toHaveBeenCalled());
    await h.unmount();
    await act(async () => arrive());
    expect([...mockDisk]).toEqual([]);
  });

  it("the file and the pictures of its pages go when the page closes", async () => {
    download.mockImplementation(async (_url: string, to: File) => (mockDisk.add(to.uri), to));
    const m = material({});
    const h = await renderHook(() => usePdf(m, 100, 0));
    await waitFor(() => expect(mockDisk.size).toBe(2));
    // What is open is never swept; what an app that was closed left behind is.
    mockDisk.add("cache/material-old.pdf");
    mockDisk.add("cache/other.json");
    sweepFiles();
    expect(mockDisk.has("cache/material-old.pdf")).toBe(false);
    expect(mockDisk.size).toBe(3);
    await h.unmount();
    expect([...mockDisk]).toEqual(["cache/other.json"]);
  });

  it("a video file never opens the phone's own full screen, which has no screenshot block", async () => {
    const p = player();
    (useVideoPlayer as jest.Mock).mockImplementation(() => p);
    mockMaterial = material({ kind: "video", format: "mp4" });
    await render(
      <>
        <LectureFile />
        <AboveHost />
      </>,
    );
    expect((await screen.findByTestId("video-view")).props.fullscreenOptions).toEqual({ enable: false });
    await fireEvent.press(screen.getByTestId("file-full"));
    expect(screen.getByTestId("file-fills")).toBeTruthy();
    expect(screen.getAllByTestId("video-view")).toHaveLength(1);
    // The moving name is on the picture, also in full screen.
    expect(screen.getAllByTestId("watermark", { includeHiddenElements: true })).toHaveLength(1);
    expect(screen.getByTestId("video-view").props.fullscreenOptions).toEqual({ enable: false });
    await fireEvent.press(screen.getByTestId("file-full-close"));
    expect(screen.queryByTestId("file-fills")).toBeNull();
    await act(async () => void (mockNoisy.forEach((f) => f())));
    expect(p.pause).toHaveBeenCalled();
    expect(screen.getAllByTestId("watermark", { includeHiddenElements: true })).toHaveLength(1);
    // The closed page comes over it: it stops too.
    p.pause.mockClear();
    await act(async () => coverStore.set({ on: true }));
    expect(p.pause).toHaveBeenCalled();
    await act(async () => coverStore.set({ on: false }));
  });

  it("nor in today's app", async () => {
    (useVideoPlayer as jest.Mock).mockImplementation(player);
    await render(<MaterialBody m={material({ kind: "video", format: "mp4" })} />);
    expect((await screen.findByTestId("video-view")).props.fullscreenOptions).toEqual({ enable: false });
  });
});

describe("the lecture", () => {
  let pb: Playback | null = null;
  const Nothing = () => null;
  const skin: PlayerSkin = {
    Getting: () => <Text>getting</Text>,
    Stopped: Nothing,
    Hidden: Nothing,
    Controls: (p) => {
      React.useEffect(() => {
        pb = p.pb;
      });
      return <Text>playing</Text>;
    },
  };
  const stream = (n: string, resumeSeconds = 0) => ({ url: `https://media.example/${n}.m3u8`, mediaType: "hls", headers: {}, expiresIn: 300, expiresAt: new Date(Date.now() + 300_000).toISOString(), resumeSeconds, durationSeconds: 600, watermark: { text: "Asha" } });

  it("the next lecture in the same page starts with nothing of the one before", async () => {
    (useVideoPlayer as jest.Mock).mockImplementation(player);
    let answer: (v: unknown) => void = () => undefined;
    jest.spyOn(api, "post").mockResolvedValueOnce(stream("l1", 300)).mockImplementationOnce(() => new Promise((r) => (answer = r)));
    const onTime = jest.fn();
    let go: (id: string) => void = () => undefined;
    const Page = () => {
      const [id, setId] = React.useState("l1");
      React.useEffect(() => void (go = setId), []);
      return <LecturePlayer lessonId={id} compromised={false} skin={skin} onTime={onTime} />;
    };
    await render(<Page />);
    await screen.findByText("playing");
    expect(onTime).toHaveBeenLastCalledWith(300, 600, false);
    onTime.mockClear();
    await act(async () => go("l2"));
    // Until its own address is there, the old one is gone: no picture, no seconds saved for the wrong lecture.
    expect(screen.queryByText("playing")).toBeNull();
    expect(onTime).not.toHaveBeenCalled();
    await act(async () => answer(stream("l2")));
    expect(onTime).toHaveBeenLastCalledWith(0, 600, false);
  });

  it("headphones out pauses, and nothing starts it while an iPhone is recorded", async () => {
    const p = player();
    (useVideoPlayer as jest.Mock).mockImplementation(() => p);
    jest.spyOn(api, "post").mockResolvedValue(stream("l1"));
    const control = React.createRef<PlayerControl>() as React.RefObject<PlayerControl | null>;
    await render(<LecturePlayer lessonId="l1" compromised={false} skin={skin} control={control} />);
    await screen.findByText("playing");
    await act(async () => void (pb!.play()));
    expect(p.play).toHaveBeenCalledTimes(1);
    await act(async () => void (mockNoisy.forEach((f) => f())));
    expect(p.pause).toHaveBeenCalled();
    mockCaptured = true;
    await act(async () => void (control.current!.play()));
    expect(p.play).toHaveBeenCalledTimes(1);
  });

  it("the buttons come back when something else stopped it, not in a stall", async () => {
    jest.useFakeTimers();
    try {
      const C = SKIN.Controls;
      const at = (over: Partial<Playback>): Playback => ({ playing: true, time: 10, duration: 600, ready: true, waiting: false, failed: null, play: jest.fn(), pause: jest.fn(), seek: jest.fn(), rate: 1, setRate: jest.fn(), ...over });
      const el = (over: Partial<Playback>) => <C pb={at(over)} full={false} onFirstPlay={jest.fn()} sides={{ left: 0, right: 0, bottom: 0 }} />;
      const r = await draw(el({}));
      const wait = (ms: number) => act(async () => void jest.advanceTimersByTime(ms));
      await wait(3100);
      expect(screen.queryByTestId("player-play")).toBeNull();
      await r.rerender(el({ playing: false, waiting: true }));
      await wait(400);
      expect(screen.queryByTestId("player-play")).toBeNull();
      await r.rerender(el({ playing: false }));
      await wait(400);
      expect(screen.getByTestId("player-play")).toBeTruthy();
    } finally {
      jest.useRealTimers();
    }
  });
});
