/** Leaving a test halfway in the app: closed app, no internet, a second device. */
import AsyncStorage from "@react-native-async-storage/async-storage";
import { act, cleanup, fireEvent, screen, waitFor } from "@testing-library/react-native";
import { useLocalSearchParams } from "expo-router";
import * as React from "react";
import { AppState } from "react-native";

import type { LearnState, TestQuestion } from "@/api/contract";
import * as fx from "@/api/mock/fixtures";
import { mock } from "@/api/mock/server";
import { api, session } from "@/auth";
import { InterviewScreen } from "@/interview/screen";
import { clearAccountKeys } from "@/lib/sign-out-clean";
import { CheckpointScreen } from "@/screens/study/quiz";
import { currentTry, withOpen } from "@/study/kept-test";
import type { OpenTest } from "@/study/open-test";
import { render } from "./utils";

const KEY = "m02-cp1";

beforeAll(async () => {
  await session.boot();
  await session.signIn("ananya@example.com", "pw");
  await session.choosePin("2580");
});
beforeEach(async () => {
  mock.reset();
  await clearAccountKeys();
  (useLocalSearchParams as jest.Mock).mockReturnValue({ moduleId: "m02", n: "1" });
});
afterEach(() => jest.restoreAllMocks());

const seen = () => ({ q: ["question-0", "question-1", "question-2"].find((id) => screen.queryByTestId(id)), options: screen.getAllByRole("radio").map((r) => String(r.props.accessibilityLabel)), on: screen.getAllByRole("radio").findIndex((r) => r.props.accessibilityState?.checked) });
/** The phone closes the app: the screen, the query cache and everything in memory go. */
const kill = async () => {
  await act(async () => void (await new Promise((r) => setTimeout(r, 20))));
  await cleanup();
};
const serverState = async () => (await api.get<{ state: LearnState }>("/study/state")).state;

async function answerTwo() {
  await render(<CheckpointScreen />);
  await screen.findByTestId("question-0");
  await fireEvent.press(screen.getAllByRole("radio")[2]!);
  await fireEvent.press(screen.getByTestId("quiz-next"));
  await screen.findByTestId("question-1");
  await fireEvent.press(screen.getAllByRole("radio")[1]!);
}

describe("a checkpoint left halfway", () => {
  it("opens at the same question with the same answers in the same order after the app is closed", async () => {
    await answerTwo();
    const was = seen();
    await kill();
    await render(<CheckpointScreen />);
    await screen.findByTestId("quiz-back-again");
    expect(seen()).toEqual(was);
    await fireEvent.press(screen.getByTestId("quiz-prev"));
    await screen.findByTestId("question-0");
    await waitFor(() => expect(seen().on).toBe(2));
  });

  it("carries on with no internet, from what the phone kept", async () => {
    await answerTwo();
    const was = seen();
    await kill();
    const real = api.get.bind(api);
    jest.spyOn(api, "get").mockImplementation(((path: string, o?: never) => (path.includes("/checkpoints/") || path === "/study/state" ? Promise.reject(new Error("offline")) : real(path, o))) as never);
    await render(<CheckpointScreen />);
    await screen.findByTestId("quiz-back-again", {}, { timeout: 4000 });
    expect(seen()).toEqual(was);
  });

  it("sends the try to the account when the app is left, and another phone opens on it", async () => {
    const heard: ((s: string) => void)[] = [];
    jest.spyOn(AppState, "addEventListener").mockImplementation(((_e: string, f: (s: string) => void) => (heard.push(f), { remove: () => undefined })) as never);
    await answerTwo();
    const was = seen();
    await act(async () => heard.forEach((f) => f("background")));
    await waitFor(async () => expect((await serverState()).study).toMatchObject({ open: { [KEY]: { i: 1 } } }));
    await kill();
    // Another phone: nothing kept on it.
    await clearAccountKeys();
    await render(<CheckpointScreen />);
    await screen.findByTestId("quiz-back-again");
    expect(seen()).toEqual(was);
  });

  it("finished, or started again, it does not come back", async () => {
    await answerTwo();
    await kill();
    await render(<CheckpointScreen />);
    await fireEvent.press(await screen.findByTestId("quiz-restart"));
    await waitFor(() => expect(seen()).toMatchObject({ q: "question-0", on: -1 }));
    await kill();
    await render(<CheckpointScreen />);
    await screen.findByTestId("question-0");
    expect(screen.queryByTestId("quiz-back-again")).toBeNull();
    for (let k = 0; k < fx.testQuestions.length; k++) {
      await screen.findByTestId(`question-${k}`);
      await fireEvent.press(screen.getAllByRole("radio")[0]!);
      await fireEvent.press(screen.getByTestId("quiz-next"));
    }
    await screen.findByTestId("quiz-result");
    await kill();
    expect((await AsyncStorage.getAllKeys()).filter((k) => k.includes(":test:"))).toEqual([]);
  });
});

describe("a checkpoint: harder cases", () => {
  it("Start again, closed, opened, answered, closed: the new answers are there, on this phone and on another", async () => {
    await answerTwo();
    await kill();
    await render(<CheckpointScreen />);
    await fireEvent.press(await screen.findByTestId("quiz-restart"));
    await kill();
    await answerTwo();
    const was = seen();
    await kill();
    await render(<CheckpointScreen />);
    await screen.findByTestId("quiz-back-again");
    expect(seen()).toEqual(was);
    await kill();
    await clearAccountKeys(); // another phone: only what reached the account
    await render(<CheckpointScreen />);
    await screen.findByTestId("quiz-back-again");
    expect(seen()).toEqual(was);
  });

  it("online, the server's questions are shown, never this phone's old copy, and a pick on edited options is dropped", async () => {
    await answerTwo();
    await kill();
    const real = api.get.bind(api);
    const [q1, q2, q3] = fx.testQuestions as [TestQuestion, TestQuestion, TestQuestion];
    const now = [{ ...q1, options: ["A new option", ...q1.options.slice(1)] }, q2, { ...q3, key: "q9", q: "A new question" }];
    jest.spyOn(api, "get").mockImplementation(((path: string, o?: never) => (path.includes("/checkpoints/") ? Promise.resolve({ ...fx.checkpoint(1), questions: now }) : real(path, o))) as never);
    await render(<CheckpointScreen />);
    await screen.findByTestId("quiz-back-again");
    // The first question's options changed: its pick is gone and the test opens there.
    expect(seen()).toMatchObject({ q: "question-0", on: -1 });
    expect(seen().options).toContain("A new option");
    // The second kept its answer; the third is no longer in the checkpoint.
    expect(screen.getByText("Next")).toBeTruthy();
    await fireEvent.press(screen.getAllByRole("radio")[0]!);
    await fireEvent.press(screen.getByTestId("quiz-next"));
    await screen.findByTestId("question-1");
    expect(seen().on).toBe(1);
    expect(screen.getByText("Check my answers")).toBeTruthy();
  });
});

describe("which try goes on", () => {
  const o = (x: Partial<OpenTest> = {}): OpenTest => ({ n: 0, r: 0, at: 5, q: ["q1", "q2"], p: [1, -1], h: ["x", "x"], i: 0, ...x });
  const kept = (open: OpenTest) => ({ key: "t", title: "T", open, questions: [] });
  const done = (tries: number): LearnState => ({ ...fx.learnState, study: { ...fx.learnState.study, tests: { t: { best: 1, total: 2, day: "2026-12-23", tries } } } });

  it("the later answer leads, both devices' answers stay, and a finished try is over", () => {
    const s = withOpen(fx.learnState, "t", o({ at: 9, p: [-1, 0], i: 1 }));
    expect(currentTry(kept(o()), s, "t")).toEqual(o({ at: 9, p: [1, 0], i: 1 }));
    expect(currentTry(kept(o()), done(1), "t")).toBeNull();
    expect(currentTry(kept(o({ n: 1 })), done(1), "t")).toEqual(o({ n: 1 }));
  });

  it("an older copy sent late never replaces a newer one", () => {
    const s = withOpen(fx.learnState, "t", o({ at: 9, r: 1, p: [-1, -1] }));
    expect(currentTry(null, withOpen(s, "t", o({ at: 99 })), "t")).toBeNull();
  });
});

describe("a practice interview left halfway", () => {
  const answerOne = async () => {
    await fireEvent.changeText(await screen.findByTestId("interview-answer"), "My first answer");
    await fireEvent.press(screen.getByTestId("interview-next"));
    const mark = screen.queryByTestId("interview-mark");
    if (mark) await fireEvent.press(mark);
    await fireEvent.press(await screen.findByTestId("cover-0"));
    // A button holds off a double tap for half a second.
    await act(async () => void (await new Promise((r) => setTimeout(r, 600))));
    await fireEvent.press(screen.getByTestId("interview-continue"));
  };
  const begin = async () => {
    await render(<InterviewScreen />);
    await fireEvent.press(await screen.findByTestId("interview-start"));
  };

  it("comes back to the same question with the words typed, on this phone and on another", async () => {
    await begin();
    await answerOne();
    await fireEvent.changeText(await screen.findByTestId("interview-answer"), "Half a thou");
    await fireEvent.press(screen.getByTestId("close"));
    await kill();
    await render(<InterviewScreen />);
    await screen.findByTestId("interview-back-again");
    expect(screen.getByTestId("interview-answer").props.value).toBe("Half a thou");
    await kill();
    await clearAccountKeys(); // another phone
    await render(<InterviewScreen />);
    await screen.findByTestId("interview-back-again");
    expect(screen.getByTestId("interview-answer").props.value).toBe("Half a thou");
  });

  it("carries on with no internet, and Start again begins empty", async () => {
    await begin();
    await answerOne();
    await fireEvent.changeText(await screen.findByTestId("interview-answer"), "Offline words");
    await kill();
    const get = jest.spyOn(api, "get").mockImplementation((() => Promise.reject(new Error("offline"))) as never);
    await render(<InterviewScreen />);
    await screen.findByTestId("interview-back-again", {}, { timeout: 4000 });
    expect(screen.getByTestId("interview-answer").props.value).toBe("Offline words");
    await kill();
    get.mockRestore();
    await render(<InterviewScreen />);
    await fireEvent.press(await screen.findByTestId("interview-restart"));
    expect((await screen.findByTestId("interview-answer")).props.value).toBe("");
    expect(screen.queryByTestId("interview-back-again")).toBeNull();
  });

  it("a finished round is saved and does not come back", async () => {
    await begin();
    for (let k = 0; k < 5; k++) {
      await answerOne();
      await act(async () => void (await new Promise((r) => setTimeout(r, 600))));
    }
    await screen.findByTestId("interview-result");
    await screen.findByText("Saved to your progress.");
    await kill();
    await render(<InterviewScreen />);
    expect(await screen.findByTestId("interview-start")).toBeTruthy();
  }, 20_000);
});
