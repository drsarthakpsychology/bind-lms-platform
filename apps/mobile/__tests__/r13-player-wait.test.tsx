import { act, fireEvent, renderHook, screen } from "@testing-library/react-native";
import * as React from "react";

import { netStore } from "@/api/online";
import { mock } from "@/api/mock/server";
import { api, session } from "@/auth";
import { Controls, ProtectedPlayer, STALL_MS, useBackOnline, type Playback } from "@/lecture/player";
import { render } from "./utils";

jest.setTimeout(20000);

const sides = { left: 0, right: 0, bottom: 0 };
const pbOf = (over: Partial<Playback>): Playback => ({ playing: false, time: 10, duration: 600, ready: true, waiting: false, failed: null, play: jest.fn(), pause: jest.fn(), seek: jest.fn(), rate: 1, setRate: jest.fn(), ...over });

describe("lecture player waits", () => {
  beforeAll(async () => {
    await session.boot();
    await session.signIn("ananya@example.com", "pw");
    await session.choosePin("2580");
  });
  beforeEach(() => mock.reset());
  afterEach(() => {
    jest.useRealTimers();
    netStore.set({ offline: false });
  });

  it("while the stream is asked for, shows the brand wait with a plain line, not a bare line", async () => {
    // The stream request has not answered yet.
    const post = jest.spyOn(api, "post").mockReturnValue(new Promise(() => undefined));
    await render(<ProtectedPlayer lessonId="any" compromised={false} />);
    post.mockRestore();
    expect(screen.getByTestId("player-wait")).toBeTruthy();
    expect(screen.getByText("Getting your lecture ready")).toBeTruthy();
  });

  it("Play on a picture still loading shows the wait mark on the button at once, never an idle Play", async () => {
    jest.useFakeTimers();
    const pb = pbOf({ waiting: true, ready: false });
    await render(<Controls pb={pb} full={false} onFirstPlay={jest.fn()} sides={sides} />);
    expect(screen.queryByTestId("player-buffering-button")).toBeNull();
    await fireEvent.press(screen.getByLabelText("Play"));
    expect(pb.play).toHaveBeenCalled();
    await act(async () => {
      jest.advanceTimersByTime(200);
    });
    expect(screen.getByTestId("player-buffering-button")).toBeTruthy();
    // A second tap stops it: the label already says Pause.
    await fireEvent.press(screen.getByLabelText("Pause"));
    expect(pb.pause).toHaveBeenCalled();
    expect(screen.queryByTestId("player-buffering-button")).toBeNull();
  });

  it("a stall mid-lecture with the controls hidden shows the mark alone after a short while", async () => {
    jest.useFakeTimers();
    let setPb: (p: Playback) => void = () => undefined;
    function Host() {
      const [pb, set] = React.useState(pbOf({ playing: true }));
      setPb = set;
      return <Controls pb={pb} full={false} onFirstPlay={jest.fn()} sides={sides} />;
    }
    await render(<Host />);
    await act(async () => {
      jest.advanceTimersByTime(3100);
    });
    expect(screen.queryByLabelText("Pause")).toBeNull();
    await act(async () => setPb(pbOf({ playing: true, waiting: true })));
    expect(screen.queryByTestId("player-buffering")).toBeNull();
    await act(async () => {
      jest.advanceTimersByTime(STALL_MS + 50);
    });
    expect(screen.getByTestId("player-buffering")).toBeTruthy();
    expect(screen.queryByTestId("player-buffering-line")).toBeNull();
    await act(async () => setPb(pbOf({ playing: true, waiting: false })));
    expect(screen.queryByTestId("player-buffering")).toBeNull();
  });

  it("a pause from outside before the first frame (screen recording, background) drops the waiting Play", async () => {
    let setStops: (n: number) => void = () => undefined;
    const pb = pbOf({ waiting: true, ready: false });
    function Host() {
      const [stops, set] = React.useState(0);
      setStops = set;
      return <Controls pb={pb} full={false} onFirstPlay={jest.fn()} sides={sides} stops={stops} />;
    }
    await render(<Host />);
    await fireEvent.press(screen.getByLabelText("Play"));
    expect(screen.getByLabelText("Pause")).toBeTruthy();
    await act(async () => setStops(1));
    // Icon, label and the next tap agree again: Play.
    expect(screen.getByLabelText("Play")).toBeTruthy();
    expect(screen.queryByTestId("player-buffering-button")).toBeNull();
    await fireEvent.press(screen.getByLabelText("Play"));
    expect(pb.play).toHaveBeenCalledTimes(2);
  });

  it("carries on by itself when the phone comes back online, only while asked to", async () => {
    const fn = jest.fn();
    const { rerender } = await renderHook(({ on }: { on: boolean }) => useBackOnline(on, fn), { initialProps: { on: true } });
    await act(async () => netStore.set({ offline: true }));
    await act(async () => netStore.set({ offline: false }));
    expect(fn).toHaveBeenCalledTimes(1);
    await rerender({ on: false });
    await act(async () => netStore.set({ offline: true }));
    await act(async () => netStore.set({ offline: false }));
    expect(fn).toHaveBeenCalledTimes(1);
  });
});
