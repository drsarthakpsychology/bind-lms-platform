import { act, fireEvent, renderHook, screen, waitFor } from "@testing-library/react-native";
import { useLocalSearchParams } from "expo-router";
import * as React from "react";

import { mock } from "@/api/mock/server";
import { session } from "@/auth";
import { useZones } from "@/practise/drag";
import { ToolCaseScreen } from "@/practise/cases/tool";
import { BlitzGame } from "@/practise/games/blitz";
import { DuelGame } from "@/practise/games/duel";
import { MockExamScreen } from "@/practise/prep/mock";
import { makeTicker } from "@/practise/ticker";
import { render } from "./utils";

/**
 * Round 7: the clocks redraw only themselves. Each answer row and the mock's
 * question body count their renders; a running clock must not add any.
 */
const mockRenders = { answer: 0, tile: 0, question: 0, rich: 0 };
jest.mock("@/study/rich", () => {
  const React = jest.requireActual("react");
  const actual = jest.requireActual("@/study/rich");
  return {
    ...actual,
    Rich: (p: object) => {
      mockRenders.rich++;
      return React.createElement(actual.Rich, p);
    },
  };
});
jest.mock("@/practise/parts", () => {
  const React = jest.requireActual("react");
  const actual = jest.requireActual("@/practise/parts");
  return {
    ...actual,
    AnswerRow: (p: object) => {
      mockRenders.answer++;
      return React.createElement(actual.AnswerRow, p);
    },
    Tile: (p: object) => {
      mockRenders.tile++;
      return React.createElement(actual.Tile, p);
    },
  };
});
jest.mock("@/practise/prep/set", () => {
  const React = jest.requireActual("react");
  const actual = jest.requireActual("@/practise/prep/set");
  return {
    ...actual,
    QuestionBody: (p: object) => {
      mockRenders.question++;
      return React.createElement(actual.QuestionBody, p);
    },
  };
});

const params = useLocalSearchParams as jest.Mock;

beforeAll(async () => {
  await session.boot();
  await session.signIn("ananya@example.com", "pw");
  await session.choosePin("2580");
});
beforeEach(() => {
  mock.reset();
  params.mockReturnValue({});
  mockRenders.answer = 0;
  mockRenders.tile = 0;
  mockRenders.question = 0;
  mockRenders.rich = 0;
});

const press = async (id: string) => {
  await waitFor(() => expect(screen.getByTestId(id)).toBeTruthy(), { timeout: 4000 });
  await fireEvent.press(screen.getByTestId(id));
};
const tick = (ms: number) =>
  act(async () => {
    jest.advanceTimersByTime(ms);
  });

describe("ticker", () => {
  it("tells listeners only when the time changes", () => {
    const t = makeTicker(5);
    const fn = jest.fn();
    const off = t.subscribe(fn);
    t.set(5);
    expect(fn).not.toHaveBeenCalled();
    t.set(6);
    expect(fn).toHaveBeenCalledTimes(1);
    expect(t.get()).toBe(6);
    off();
    t.set(7);
    expect(fn).toHaveBeenCalledTimes(1);
  });
});

describe("mock test clock", () => {
  it("ticks without redrawing the question, warns, and hands in on its own at time up", async () => {
    jest.useFakeTimers();
    try {
      params.mockReturnValue({ spec: "practice-clinical" });
      await render(<MockExamScreen />);
      await press("mock-start");
      await waitFor(() => expect(screen.getByTestId("mock-clock")).toBeTruthy());
      expect(screen.getByTestId("mock-clock").props.accessibilityLabel).toBe("Time left 10:00");
      await tick(0);
      const q0 = mockRenders.question;
      const a0 = mockRenders.answer;
      await tick(5_000);
      expect(screen.getByTestId("mock-clock").props.accessibilityLabel).toBe("Time left 9:55");
      expect(mockRenders.question).toBe(q0);
      expect(mockRenders.answer).toBe(a0);

      // A tap shows at once, and redraws only the row that changed (not the stem, not the other options).
      const r0 = mockRenders.rich;
      await press("mock-option-1");
      expect(screen.getByTestId("mock-option-1").props.accessibilityState).toMatchObject({ selected: true });
      expect(mockRenders.rich - r0).toBe(1);

      // Five minutes left: the line shows through that minute.
      await tick(5 * 60_000 - 4_000);
      expect(screen.getByText("5 minutes left")).toBeTruthy();
      await tick(60_000);
      expect(screen.queryByText("5 minutes left")).toBeNull();

      // Time up: it submits by itself, with what was answered.
      await tick(4 * 60_000 + 5_000);
      await waitFor(() => expect(screen.getByTestId("mock-result")).toBeTruthy());
      const sent = mock.log().filter((l) => l.method === "POST" && l.path.startsWith("/play/prep/mockSubmit"));
      expect(sent).toHaveLength(1);
      const body = sent[0]!.body as { args: [{ answers: Record<string, number> }] };
      expect(Object.values(body.args[0].answers)).toEqual([1]);
    } finally {
      jest.useRealTimers();
    }
  });
});

describe("Blitz clock", () => {
  it("runs without redrawing the options, and the round still finishes at time up", async () => {
    jest.useFakeTimers();
    try {
      await render(<BlitzGame />);
      await press("start-play");
      await tick(3000);
      await waitFor(() => expect(screen.getByTestId("blitz-prompt")).toBeTruthy());
      await tick(400);
      const before = mockRenders.answer + mockRenders.tile;
      expect(before).toBeGreaterThan(0);
      const label = () => screen.getByText(/\d+ right · \d+s/).props.children as string;
      const first = label();
      await tick(2_000);
      expect(label()).not.toBe(first);
      expect(mockRenders.answer + mockRenders.tile).toBe(before);
      await tick(61_000);
      await waitFor(() => expect(screen.getByTestId("game-over")).toBeTruthy());
    } finally {
      jest.useRealTimers();
    }
  });
});

describe("Duel against the bot", () => {
  it("the round clock runs without redrawing the options, and time up still ends the round", async () => {
    jest.useFakeTimers();
    try {
      await render(<DuelGame />);
      await press("start-play");
      await waitFor(() => expect(screen.getByTestId("duel-dx-0")).toBeTruthy());
      await tick(300);
      const before = mockRenders.answer;
      await tick(2_000);
      expect(mockRenders.answer).toBe(before);
      await tick(20_000);
      await waitFor(() => expect(screen.getByTestId("duel-next")).toBeTruthy());
    } finally {
      jest.useRealTimers();
    }
  });
});

describe("MSE Level 4 clock", () => {
  it("counts down on its own and says time is up on the button", async () => {
    jest.useFakeTimers();
    try {
      params.mockReturnValue({ item: "mse4-sandeep" });
      await render(<ToolCaseScreen tool="mse-trainer" />);
      await waitFor(() => expect(screen.getByTestId("tool-mse-appearance")).toBeTruthy());
      const first = screen.getByRole("timer").props.accessibilityLabel as string;
      await tick(2_000);
      expect(screen.getByRole("timer").props.accessibilityLabel).not.toBe(first);
      await tick(2 * 60 * 60_000);
      expect(screen.getByRole("timer").props.accessibilityLabel).toBe("0 minutes 0 seconds left");
      expect(screen.getByText("Time's up: submit")).toBeTruthy();
    } finally {
      jest.useRealTimers();
    }
  });
});

describe("drop zones", () => {
  it("measure on mount and on refresh, with no timer running", async () => {
    jest.useFakeTimers();
    try {
      const { result } = await renderHook(() => useZones());
      const box = { x: 10, y: 20, width: 100, height: 50 };
      const node = { measureInWindow: jest.fn((cb: (x: number, y: number, w: number, h: number) => void) => cb(box.x, box.y, box.width, box.height)) };
      // The same ref callback every render, so React does not detach and measure again each time.
      expect(result.current.measure("g0")).toBe(result.current.measure("g0"));
      result.current.measure("g0")(node);
      await act(async () => {
        jest.runOnlyPendingTimers();
      });
      expect(result.current.hit(50, 40)).toBe("g0");
      box.y = 500;
      result.current.refresh();
      expect(result.current.hit(50, 40)).toBeNull();
      expect(result.current.hit(50, 520)).toBe("g0");
      jest.advanceTimersByTime(5_000);
      expect(node.measureInWindow).toHaveBeenCalledTimes(2);
    } finally {
      jest.useRealTimers();
    }
  });
});
