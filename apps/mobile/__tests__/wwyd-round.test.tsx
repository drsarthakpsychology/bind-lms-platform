import { fireEvent, screen, waitFor } from "@testing-library/react-native";
import { router, useLocalSearchParams } from "expo-router";
import * as React from "react";

import { ApiFailure } from "@/api/errors";
import { mock } from "@/api/mock/server";
import { api, session } from "@/auth";
import * as PA from "@/practise/api";
import type * as C from "@/practise/contract";
import { CaseLibrary } from "@/practise/cases/library";
import { ToolCaseScreen } from "@/practise/cases/tool";
import { endWwydRound, WWYD } from "@/practise/mock/wwyd";
import { keyFromServer, savedRound, type WwydReveal } from "@/practise/tools/wwyd-round";
import { render } from "./utils";

const params = useLocalSearchParams as jest.Mock;

beforeAll(async () => {
  await session.boot();
  await session.signIn("ananya@example.com", "pw");
  await session.choosePin("2580");
});
beforeEach(() => {
  mock.reset();
  params.mockReturnValue({});
  jest.restoreAllMocks();
});

const press = async (id: string) => {
  await waitFor(() => expect(screen.getByTestId(id)).toBeTruthy(), { timeout: 4000 });
  await fireEvent.press(screen.getByTestId(id));
};
const posted = (path: string) => mock.log().filter((l) => l.method === "POST" && l.path.startsWith(path));
const GRADED = /"(outcome|consequence|grade|result|why|learn)"/;

/** Answer the open step with its first option and go on. */
async function answerAndGoOn() {
  await press("wwyd-option-0");
  await press("player-check");
  await waitFor(() => expect(screen.getByTestId("verdict")).toBeTruthy());
  await press("wwyd-next");
}

describe("What would you do, graded on the server", () => {
  it("the tool load asks with the flag and gets no grades; the round is dealt, answered and finished on the server", async () => {
    await render(<ToolCaseScreen tool="wwyd" />);
    await press("start-play");
    await waitFor(() => expect(screen.getByTestId("wwyd-play")).toBeTruthy());
    const load = mock.log().find((l) => l.method === "GET" && l.path.startsWith("/practise/tools/wwyd"));
    expect(load?.path).toContain("split=1");
    expect(posted("/play/wwyd/deal")).toHaveLength(1);
    // Nothing graded has reached the phone before an answer.
    expect(posted("/play/wwyd/answer")).toHaveLength(0);

    await press("wwyd-option-0");
    // A real thumb: a send button takes no second press within half a second of the first (src/ds/press-lock.ts).
    await new Promise((r) => setTimeout(r, 550));
    await press("player-check");
    await waitFor(() => expect(screen.getByTestId("verdict")).toBeTruthy());
    const sent = posted("/play/wwyd/answer")[0]!.body as { args: [{ token: string; si: number; bi: number; pick: number; hints: number }] };
    expect(sent.args[0]).toMatchObject({ si: 0, bi: 0, pick: 0, hints: 0, token: expect.any(String) });
    // The place is kept in the slot the website uses.
    expect(posted("/play/cases/mark").some((l) => (l.body as { args: unknown[] }).args[0] === "wwyd" && (l.body as { args: unknown[] }).args[1] === "round")).toBe(true);

    await press("wwyd-next");
    for (let guard = 0; guard < 20 && !screen.queryByTestId("wwyd-end"); guard++) {
      await waitFor(() => expect(screen.queryByTestId("wwyd-option-0") ?? screen.queryByTestId("wwyd-end")).toBeTruthy());
      if (screen.queryByTestId("wwyd-end")) break;
      await answerAndGoOn();
    }
    await waitFor(() => expect(screen.getByTestId("wwyd-end")).toBeTruthy());
    expect(screen.getByText("Round done")).toBeTruthy();
    // The saved round is cleared at the end.
    const marks = posted("/play/cases/mark").map((l) => (l.body as { args: unknown[] }).args);
    expect(marks[marks.length - 1]).toEqual(["wwyd", "round", null]);
    // No answer history from the phone: the server wrote it.
    expect(mock.log().some((l) => l.path.startsWith("/save") && JSON.stringify(l.body).includes("wwyd"))).toBe(false);
  });

  it("XP shows as the server paid it", async () => {
    const real = PA.play;
    jest.spyOn(PA, "play").mockImplementation(async (game: string, action: string, ...args: unknown[]) => {
      const out = (await real(game, action, ...args)) as { reveal?: WwydReveal };
      return (action === "answer" && out.reveal ? { ...out, reveal: { ...out.reveal, done: { correct: true, xp: 30 } } } : out) as never;
    });
    await render(<ToolCaseScreen tool="wwyd" />);
    await press("start-play");
    await press("wwyd-option-0");
    // A real thumb: a send button takes no second press within half a second of the first (src/ds/press-lock.ts).
    await new Promise((r) => setTimeout(r, 550));
    await press("player-check");
    await waitFor(() => expect(screen.getByTestId("verdict")).toBeTruthy());
    // The HUD sits behind the open verdict sheet.
    expect(screen.getByText("+30 XP", { includeHiddenElements: true })).toBeTruthy();
  });

  it("an earlier first answer kept on the server is marked as the pick, not the one tapped now", async () => {
    const real = PA.play;
    let kept = -1;
    jest.spyOn(PA, "play").mockImplementation(async (game: string, action: string, ...args: unknown[]) => {
      const out = (await real(game, action, ...args)) as { reveal?: WwydReveal };
      if (action !== "answer" || !out.reveal) return out as never;
      const tapped = (args[0] as { pick: number }).pick;
      kept = out.reveal.choices.findIndex((c, i) => i !== tapped && c.outcome !== "best");
      return { ...out, reveal: { ...out.reveal, pick: kept } } as never;
    });
    await render(<ToolCaseScreen tool="wwyd" />);
    await press("start-play");
    await press("wwyd-option-0");
    // A real thumb: a send button takes no second press within half a second of the first (src/ds/press-lock.ts).
    await new Promise((r) => setTimeout(r, 550));
    await press("player-check");
    await waitFor(() => expect(screen.getByTestId("verdict")).toBeTruthy());
    expect(kept).toBeGreaterThan(0);
    const label = (j: number) => String(screen.getByTestId(`wwyd-option-${j}`, { includeHiddenElements: true }).props.accessibilityLabel);
    expect(label(kept)).toContain("Your answer");
    expect(label(0)).not.toContain("Your answer");
    expect(screen.getByTestId("wwyd-kept", { includeHiddenElements: true })).toBeTruthy();
  });

  it("All cases shows one What would you do entry that opens the round", async () => {
    await render(<CaseLibrary />);
    await press("library-wwyd-round");
    expect(screen.getByText("New patients")).toBeTruthy();
    expect(router.push).toHaveBeenCalledWith("/case/wwyd?item=round");
  });

  it("All cases shows a saved round as half way", async () => {
    const d = WWYD.deal();
    await api.post("/play/cases/mark", { args: ["wwyd", "round", { deck: d.deck.map((x) => x.id), si: 0, bi: 1, answers: [], token: d.token }] });
    await render(<CaseLibrary />);
    await waitFor(() => expect(screen.getAllByText("Your round of patients").length).toBeGreaterThan(0));
  });

  it("a round that has ended says so and offers new patients", async () => {
    await render(<ToolCaseScreen tool="wwyd" />);
    await press("start-play");
    await waitFor(() => expect(screen.getByTestId("wwyd-option-0")).toBeTruthy());
    endWwydRound();
    await press("wwyd-option-0");
    await press("player-check");
    await waitFor(() => expect(screen.getByText("This round has ended. Start a new one.")).toBeTruthy());
    expect(screen.queryByTestId("verdict")).toBeNull();
    const marks = posted("/play/cases/mark").map((l) => (l.body as { args: unknown[] }).args);
    expect(marks[marks.length - 1]).toEqual(["wwyd", "round", null]);
    mock.reset();
    // A real thumb: a send button takes no second press within half a second of the first (src/ds/press-lock.ts).
    await new Promise((r) => setTimeout(r, 550));
    await press("wwyd-new-patients");
    await waitFor(() => expect(posted("/play/wwyd/deal")).toHaveLength(1));
    await waitFor(() => expect(screen.getByTestId("wwyd-option-0")).toBeTruthy());
  });

  it("offline: the answer is not sent, nothing is counted, and Check works again after", async () => {
    await render(<ToolCaseScreen tool="wwyd" />);
    await press("start-play");
    await waitFor(() => expect(screen.getByTestId("wwyd-option-0")).toBeTruthy());
    const real = PA.play;
    const spy = jest.spyOn(PA, "play").mockImplementationOnce(async () => {
      throw new ApiFailure("network", "offline");
    });
    await press("wwyd-option-0");
    await press("player-check");
    await waitFor(() => expect(screen.getByText("Connection lost. Your answer was not sent. Try again.")).toBeTruthy());
    expect(screen.queryByTestId("verdict")).toBeNull();
    spy.mockImplementation(real);
    // A real thumb: a send button takes no second press within half a second of the first (src/ds/press-lock.ts).
    await new Promise((r) => setTimeout(r, 550));
    await press("player-check");
    await waitFor(() => expect(screen.getByTestId("verdict")).toBeTruthy());
  });

  it("a failed deal shows its line on the start screen", async () => {
    jest.spyOn(PA, "play").mockImplementationOnce(async () => {
      throw new ApiFailure("network", "offline");
    });
    await render(<ToolCaseScreen tool="wwyd" />);
    await press("start-play");
    await waitFor(() => expect(screen.getByText("Check your internet and try again.")).toBeTruthy());
    expect(screen.getByTestId("wwyd-start")).toBeTruthy();
  });

  it("carries on a saved round from the case progress; a refused one goes away", async () => {
    const d = WWYD.deal();
    await api.post("/play/cases/mark", { args: ["wwyd", "round", { deck: d.deck.map((x) => x.id), si: 1, bi: 0, answers: [{ id: `${d.deck[0]!.id}-0`, correct: true }], token: d.token, xp: 20 }] });
    await render(<ToolCaseScreen tool="wwyd" />);
    await waitFor(() => expect(screen.getByText("Carry on")).toBeTruthy());
    expect(screen.getByTestId("wwyd-new")).toBeTruthy();
    await press("start-play");
    await waitFor(() => expect(screen.getByTestId("wwyd-play")).toBeTruthy());
    expect((posted("/play/wwyd/resume")[0]!.body as { args: [{ at: number; token: string }] }).args[0]).toMatchObject({ at: 1, token: d.token });
    expect(screen.getByText(/patient 2 of/)).toBeTruthy();
    expect(screen.getByText("+20 XP")).toBeTruthy();
  });

  it("a saved round the server refuses is forgotten", async () => {
    await api.post("/play/cases/mark", { args: ["wwyd", "round", { deck: ["gone-case"], si: 0, bi: 0, answers: [] }] });
    await render(<ToolCaseScreen tool="wwyd" />);
    await waitFor(() => expect(screen.getByText("Carry on")).toBeTruthy());
    await press("start-play");
    await waitFor(() => expect(screen.getByText("That round can't be carried on. Start new patients.")).toBeTruthy());
    expect(screen.queryByTestId("wwyd-new")).toBeNull();
    expect(screen.getByText("Start")).toBeTruthy();
  });
});

describe("What would you do: the mock server and the shapes", () => {
  it("a dealt round carries no grades; an older load (no flag) still has them", async () => {
    const d = WWYD.deal();
    expect(JSON.stringify(d)).not.toMatch(GRADED);
    const split = await api.get<C.PractiseTool>("/practise/tools/wwyd", { query: { split: 1 } });
    expect(split.data).toEqual({ dealt: true });
    const old = await api.get<C.PractiseTool>("/practise/tools/wwyd");
    expect(JSON.stringify(old.data)).toMatch(GRADED);
  });

  it("the first answer to a step is final, and the last step pays XP once", () => {
    const d = WWYD.deal();
    const one = d.deck[0]!;
    const a = WWYD.answer({ token: d.token, si: 0, bi: 0, pick: 0, hints: 0 });
    const b = WWYD.answer({ token: a.token, si: 0, bi: 0, pick: 1, hints: 0 });
    expect(b.reveal.pick).toBe(0);
    expect(b.reveal.mark).toBe(a.reveal.mark);
    let t = b.token;
    let done: WwydReveal["done"];
    for (let bi = 1; bi < one.beats.length; bi++) {
      const best = 0;
      const r = WWYD.answer({ token: t, si: 0, bi, pick: best, hints: 0 });
      t = r.token;
      done = r.reveal.done;
    }
    if (one.beats.length > 1) expect(done).toBeDefined();
    expect(() => WWYD.answer({ token: "nope", si: 0, bi: 0, pick: 0, hints: 0 })).toThrow();
  });

  it("keyFromServer: grades, what happens, the near miss and the take-away", () => {
    const rv: WwydReveal = {
      pick: 1,
      mark: 1,
      choices: [
        { text: "Reassure", outcome: "ok", consequence: "Kind but incomplete." },
        { text: "Ask directly", outcome: "best", consequence: "She says yes.", result: "You learn the plan.", why: "Asking finds risk." },
        { text: "Move on", outcome: "harm", grade: "poor", consequence: "Missed." },
      ],
      learn: { concept: "Ask", point: "Ask plainly.", errors: ["Not asking."], debrief: "Asking does not plant it." },
      done: { correct: false, xp: 0 },
    };
    const k = keyFromServer(rv, 2);
    expect(k.options["1"]).toMatchObject({ grade: "best", consequence: "You learn the plan.", feedback: "Asking finds risk." });
    expect(k.options["0"]).toMatchObject({ grade: "acceptable", feedback: "Kind but incomplete." });
    expect(k.options["2"]!.grade).toBe("poor");
    expect(k.explanation.whyCorrect).toContain("near miss");
    expect(k.explanation).toMatchObject({ concept: "Ask", implication: "Ask plainly.", commonErrors: ["Not asking."], more: { label: "Debrief", text: "Asking does not plant it." } });
  });

  it("savedRound reads only a usable saved round", () => {
    const lib = (state: unknown): C.CaseLibrary => ({ items: [], recycled: false, fresh: 0, progress: [{ item: "round", state, at: 0 }], recycleLine: null });
    expect(savedRound(lib({ deck: ["a"], si: 0, bi: 1, answers: [{ id: "a-0", correct: true }, { bad: 1 }], token: "t", xp: 20 }))).toEqual({ deck: ["a"], si: 0, bi: 1, answers: [{ id: "a-0", correct: true }], token: "t", xp: 20 });
    expect(savedRound(lib({ deck: [], si: 0, bi: 0 }))).toBeNull();
    expect(savedRound(lib(null))).toBeNull();
    expect(savedRound(null)).toBeNull();
  });
});
