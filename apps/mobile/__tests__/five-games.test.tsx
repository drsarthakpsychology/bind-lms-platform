/** Quick quiz, Revise today and Guess from clues on the phone: they open on the first question, say why, and keep their place. */
import { fireEvent, screen, waitFor } from "@testing-library/react-native";
import { router, useLocalSearchParams } from "expo-router";
import * as React from "react";

import { ApiFailure } from "@/api/errors";
import { mock } from "@/api/mock/server";
import { queryClient } from "@/api/queries";
import { api, session } from "@/auth";
import { DetectiveCase } from "@/practise/cases/detective";
import { QuizGame, ReviseGame } from "@/practise/games/quiz";
import { setNothingDue } from "@/practise/mock/quiz";
import type * as P from "@/practise/types";
import { render } from "./utils";

const params = useLocalSearchParams as jest.Mock;
beforeAll(async () => {
  await session.boot();
  await session.signIn("ananya@example.com", "pw");
  await session.choosePin("2580");
});
beforeEach(() => {
  mock.reset();
  queryClient.clear();
  params.mockReturnValue({});
  (router.push as jest.Mock).mockClear();
});

const press = async (id: string) => {
  await waitFor(() => expect(screen.getByTestId(id)).toBeTruthy(), { timeout: 4000 });
  await fireEvent.press(screen.getByTestId(id));
};
const posted = (path: string) => mock.log().filter((l) => l.method === "POST" && l.path.startsWith(path));
const argsOf = (l: { body?: unknown } | undefined) => (l?.body as { args: Record<string, unknown>[] }).args;
const label = (k: number) => String(screen.getByTestId(`quiz-option-${k}`).props.accessibilityLabel);

describe("Quick quiz", () => {
  it("opens on a question; a tap answers; a wrong pick says why it is wrong and why the right one is right", async () => {
    params.mockReturnValue({ topic: "medicines" });
    await render(<QuizGame />);
    await waitFor(() => expect(screen.getByText("What is the main worry here?")).toBeTruthy());
    expect(screen.queryByTestId("start-play")).toBeNull();
    expect(argsOf(posted("/play/quiz/deal")[0])[0]).toEqual({ mode: "quiz", topic: "medicines" });
    // Nothing to learn from the phone before the answer.
    expect(screen.queryByText(/clear less lithium/)).toBeNull();
    const wrong = [0, 1, 2, 3].find((k) => !label(k).includes("build up"))!;
    await press(`quiz-option-${wrong}`);
    await waitFor(() => expect(screen.getByTestId("quiz-next")).toBeTruthy());
    expect(label(wrong)).toContain("Your answer");
    expect(screen.getByTestId("ask-here-open")).toBeTruthy();
    expect(label(wrong)).toContain("this pair is one to avoid");
    const right = [0, 1, 2, 3].find((k) => label(k).includes("build up"))!;
    expect(label(right)).toContain("Correct answer");
    expect(label(right)).toContain("clear less lithium");
    // One question in this topic: the round ends with what to look at again, and the next round is one tap away.
    await press("quiz-next");
    await waitFor(() => expect(screen.getByTestId("quiz-missed")).toBeTruthy());
    expect(posted("/play/quiz/deal")).toHaveLength(2);
    await press("game-again");
    await waitFor(() => expect(screen.getByTestId("quiz-option-0")).toBeTruthy());
    expect(posted("/play/quiz/deal")).toHaveLength(2);
  });

  it("Change topic starts a round on that topic; the other ways to play open their own screens", async () => {
    await render(<QuizGame />);
    await waitFor(() => expect(screen.getByTestId("quiz-option-0")).toBeTruthy());
    await press("change-topic");
    await press("topic-medicines");
    await waitFor(() => expect(argsOf(posted("/play/quiz/deal").at(-1))[0]).toEqual({ mode: "quiz", topic: "medicines" }));
    await press("change-topic");
    await press("more-duel");
    expect(router.push).toHaveBeenLastCalledWith("/game/duel");
  });

  it("no internet: the answer is not counted and can be tapped again", async () => {
    await render(<QuizGame />);
    await waitFor(() => expect(screen.getByTestId("quiz-option-0")).toBeTruthy());
    const down = jest.spyOn(api, "post").mockRejectedValue(new ApiFailure("network", "offline"));
    await press("quiz-option-0");
    await waitFor(() => expect(screen.getByText(/Your answer was not sent/)).toBeTruthy());
    expect(screen.getByTestId("quiz-option-0").props.accessibilityState).toMatchObject({ disabled: false });
    down.mockRestore();
    await press("quiz-option-0");
    await waitFor(() => expect(screen.getByTestId("quiz-next")).toBeTruthy());
  });

  it("an older website without the quiz says it comes with the next update", async () => {
    const down = jest.spyOn(api, "post").mockRejectedValue(new ApiFailure("not_found", "Not found.", 404));
    await render(<QuizGame />);
    await waitFor(() => expect(screen.getByTestId("frame-error")).toBeTruthy());
    down.mockRestore();
  });
});

describe("Revise today", () => {
  it("asks what is due one at a time, exam questions included, then lists what is more than one question", async () => {
    await render(<ReviseGame />);
    for (let k = 0; k < 3; k++) {
      await press("quiz-option-0");
      await press("quiz-next");
    }
    await waitFor(() => expect(screen.getByTestId("game-over")).toBeTruthy());
    await fireEvent.press(screen.getByText("Patients to try again"));
    expect(router.push).toHaveBeenLastCalledWith("/case/wwyd?topic=again");
    // The Practise tab asks again: fewer are due now.
    expect(posted("/play/revise/answer")).toHaveLength(3);
  });

  it("nothing due: says so, and offers weak topics", async () => {
    setNothingDue(true);
    await render(<ReviseGame />);
    await waitFor(() => expect(screen.getByText("Nothing is due today")).toBeTruthy());
    await press("quiz-more");
    await waitFor(() => expect(screen.getByTestId("quiz-option-0")).toBeTruthy());
    expect(argsOf(posted("/play/revise/deal").at(-1))[0]).toMatchObject({ mode: "revise", more: true });
  });
});

describe("Guess from clues", () => {
  it("a wrong guess says what that one is and opens the next clue; the place is kept for next time", async () => {
    const first = await render(<DetectiveCase />);
    await waitFor(() => expect(screen.getByTestId("detective-option-0")).toBeTruthy());
    // Guess until one is wrong (the first pick can be right).
    await press("detective-option-0");
    await waitFor(() => expect(screen.queryByTestId("detective-whynot") ?? screen.queryByTestId("detective-next")).toBeTruthy());
    if (screen.queryByTestId("detective-next")) {
      await press("detective-next");
      await press("detective-option-0");
    }
    await waitFor(() => expect(posted("/play/cases/mark").length).toBeGreaterThan(0));
    const saved = argsOf(posted("/play/cases/mark").at(-1)) as unknown as [string, string, { r: number; opened: string[]; game: P.DetDeal }];
    expect(saved.slice(0, 2)).toEqual(["detective", "run"]);
    await first.unmount();
    // Opened again: the same case, the same clues.
    await render(<DetectiveCase />);
    await waitFor(() => expect(screen.getByText(saved[2].opened[0]!)).toBeTruthy());
    expect(screen.getByText(new RegExp(`Clue ${saved[2].opened.length} of 4|Case ${saved[2].r + 1} of`))).toBeTruthy();
  });

  it("asked for one kind, it deals that kind", async () => {
    params.mockReturnValue({ topic: "drug" });
    await render(<DetectiveCase />);
    await waitFor(() => expect(screen.getByTestId("detective-option-0")).toBeTruthy());
    expect((posted("/play/detective/deal")[0]!.body as { args: unknown[] }).args[0]).toBe("drug");
  });
});
