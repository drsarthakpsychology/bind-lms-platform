import { fireEvent, screen, waitFor } from "@testing-library/react-native";
import * as React from "react";

import { clearAccountKeys } from "@/lib/sign-out-clean";
import { prefs } from "@/lib/storage";
import { clearReplayLog, filterCases, InvestigateScreen, readReplayLog, REPLAY_PREFIX, writeReplayLog } from "@/practise/cases/investigate";
import { WorkupBoard } from "@/practise/cases/workup";
import { canPay, rupees, testLine, toggleRank } from "@/practise/cases/workup-investigation";
import type { InvestigateItem, WorkupAction, WorkupView } from "@/practise/types";
import fx from "./fixtures/workup-investigation.json";
import { render } from "./utils";

jest.mock("@/practise/api", () => {
  const actual = jest.requireActual("@/practise/api");
  return { ...actual, play: jest.fn() };
});
// eslint-disable-next-line @typescript-eslint/no-require-imports
const playMock = (require("@/practise/api") as { play: jest.Mock }).play;

/** Views made by the website's own work-up engine, played as an investigation (scratchpad generator, dc-009 and dc-010). */
type V = WorkupView;
const F = fx as unknown as { caseId: string; i0: V; i1: V; i1c: V; iH: V; i4: V; i5: V; i8: V; nb4: V; collId: string; snapH: string[]; overTest: string; okTest: string; pool: string[] };

async function board(w: WorkupView, replay?: { restart: () => void }) {
  const sent: WorkupAction[] = [];
  const another = jest.fn();
  await render(<WorkupBoard w={w} title="Daily case #1" pending={false} error={null} act={(a) => sent.push(a)} another={another} replay={replay} />);
  return { sent, another };
}
const press = async (id: string) => {
  await waitFor(() => expect(screen.getByTestId(id)).toBeTruthy());
  await fireEvent.press(screen.getByTestId(id));
};

describe("Investigation mode in the app's work-up", () => {
  it("starts the case as an investigation", async () => {
    const { sent } = await board(F.i0);
    await press("workup-next");
    expect(sent).toEqual([{ t: "w", k: "next", inv: true }]);
  });

  it("history: collateral on its own time budget, text only once opened", async () => {
    const { sent } = await board(F.i1);
    const coll = F.i1.investigation!.collateral!;
    expect(screen.getByText(`${coll.budget - coll.used} of ${coll.budget} minutes left for collateral`)).toBeTruthy();
    await press(`workup-coll-${F.collId}`);
    expect(sent).toEqual([{ t: "w", k: "coll", id: F.collId }]);
    // Nothing unopened (and no yield or why) is on the phone before the debrief.
    for (const s of coll.sources) {
      expect(s.text).toBeNull();
      expect(s.yield).toBeNull();
      expect(s.why).toBeNull();
    }
    const opened = F.i1c.investigation!.collateral!.sources.find((s) => s.id === F.collId)!;
    expect(opened.text).toBeTruthy();
    expect(opened.why).toBeNull();
  });

  it("after the history: commits three with Likely, Possible, Less likely before examining", async () => {
    expect(F.iH.investigation?.snapNow).toBe("h");
    const { sent } = await board(F.iH);
    expect(screen.getByTestId("workup-snap-h")).toBeTruthy();
    expect(screen.queryByTestId("workup-exam-mood")).toBeNull();
    await press("workup-snap");
    expect(sent).toEqual([]);
    const [a, b, c] = F.snapH as [string, string, string];
    await press(`workup-snapdx-${a}`);
    await press(`workup-snapdx-${b}`);
    await press(`workup-snapdx-${c}`);
    // The third pick is Less likely by default; make it Possible.
    const possible = screen.getAllByText("Possible");
    await fireEvent.press(possible[possible.length - 1]!);
    await press("workup-snap");
    expect(sent).toEqual([{ t: "w", k: "ddx-snap", at: "h", ids: [a, b, c], c: [6, 3, 3] }]);
  });

  it("tests: rupee budget, cost and wait, a test the family cannot pay for cannot be ordered", async () => {
    const t = F.i4.tests!;
    expect(t.budget).toBeGreaterThan(0);
    const { sent } = await board(F.i4);
    expect(screen.getByTestId("workup-budget")).toBeTruthy();
    expect(screen.getByText(`${rupees(t.budget!)} of ${rupees(t.budget!)} left for tests`)).toBeTruthy();
    const over = t.items.find((x) => x.id === F.overTest)!;
    expect(canPay(over, t)).toBe(false);
    expect(testLine(over, t)).toContain("more than is left");
    await press(`workup-test-${F.overTest}`);
    expect(sent).toEqual([]);
    await press(`workup-test-${F.okTest}`);
    expect(sent).toEqual([{ t: "w", k: "test", id: F.okTest }]);
    // Marking stays on the server until the tests are sent.
    for (const x of t.items) {
      expect(x.need).toBeNull();
      expect(x.unsafe).toBeNull();
    }
  });

  it("tests without a budget show no rupees", async () => {
    if (!F.nb4) return;
    expect(F.nb4.tests!.budget).toBeNull();
    await board(F.nb4);
    expect(screen.queryByTestId("workup-budget")).toBeNull();
    expect(screen.queryByText(/₹/)).toBeNull();
  });

  it("the final ranking sends confidences", async () => {
    const { sent } = await board(F.i5);
    const [a, b, c] = F.pool as [string, string, string];
    await press(`workup-dx-${a}`);
    await press(`workup-dx-${b}`);
    await press(`workup-dx-${c}`);
    await press("workup-ddx");
    expect(sent).toEqual([{ t: "w", k: "ddx", ids: [a, b, c], c: [6, 3, 1] }]);
  });

  it("debrief: Reasoning as its own score, own lists with match, the consultant's path, collateral", async () => {
    const r = F.i8.score.reasoning!;
    await board(F.i8);
    expect(screen.getByTestId("workup-reasoning")).toBeTruthy();
    expect(screen.getByLabelText(`Reasoning ${r.got} out of ${r.max}`)).toBeTruthy();
    for (const s of F.i8.investigation!.snaps) expect(screen.getByTestId(`workup-snapdebrief-${s.at}`)).toBeTruthy();
    expect(screen.getAllByText(/^Match \d+%$/).length).toBe(3);
    expect(screen.getAllByText("The consultant").length).toBe(3);
    expect(screen.getByText(/^Key questions: \d+ of \d+ on the path$/)).toBeTruthy();
    expect(screen.getByTestId("workup-collateral")).toBeTruthy();
    expect(screen.getByTestId("workup-any")).toBeTruthy();
  });

  it("a replay: start again instead of the daily link, and another case goes back to the list", async () => {
    const restart = jest.fn();
    const { another } = await board(F.i8, { restart });
    expect(screen.queryByTestId("workup-any")).toBeNull();
    await press("workup-restart");
    expect(restart).toHaveBeenCalled();
    await press("workup-another");
    expect(another).toHaveBeenCalled();
  });
});

describe("Investigate any case", () => {
  const cases: InvestigateItem[] = [
    { id: "dc-002", who: "Ravi, 34, a bank clerk", setting: "OPD, Ahmedabad", difficulty: 2, guided: true },
    { id: "dc-003", who: "Meera, 19", setting: "College counselling room", difficulty: 1, guided: false },
  ];
  beforeEach(() => playMock.mockReset());

  it("filters by who and where, and by the consultant's path", () => {
    expect(filterCases(cases, "ahmed", false).map((c) => c.id)).toEqual(["dc-002"]);
    expect(filterCases(cases, "", true).map((c) => c.id)).toEqual(["dc-002"]);
    expect(filterCases(cases, " MEERA ", false).map((c) => c.id)).toEqual(["dc-003"]);
  });

  it("keeps the log on this phone, one per case, and clears it on sign-out", async () => {
    await writeReplayLog("dc-002", [{ t: "w", k: "next", inv: true }]);
    expect(await readReplayLog("dc-002")).toEqual([{ t: "w", k: "next", inv: true }]);
    await prefs.set(`${REPLAY_PREFIX}dc-003`, "not json");
    expect(await readReplayLog("dc-003")).toEqual([]);
    await clearReplayLog("dc-002");
    expect(await readReplayLog("dc-002")).toEqual([]);
    await writeReplayLog("dc-002", [{ t: "giveup" }]);
    await clearAccountKeys();
    expect(await prefs.get(`${REPLAY_PREFIX}dc-002`)).toBeNull();
  });

  it("lists the cases, opens one with its stored log, and every move carries the log", async () => {
    const start = { ok: true, view: { caseId: F.caseId }, meta: { number: 1, streak: 0 }, log: [], justFinished: false, xp: 0, xpSaved: false, workup: { ...F.i0, hints: { ...F.i0.hints, next: null } } };
    const after = { ...start, log: [{ t: "w", k: "next", inv: true }], workup: F.i1 };
    playMock.mockImplementation(async (_g: string, action: string, input: { action?: unknown }) => (action === "investigate" ? { ok: true, cases } : input?.action ? after : start));
    await writeReplayLog("dc-002", [{ t: "w", k: "next", inv: true }]);
    await render(<InvestigateScreen />);
    await press("investigate-dc-002");
    await waitFor(() => expect(screen.getByTestId("workup-referral")).toBeTruthy());
    expect(playMock).toHaveBeenCalledWith("daily", "move", { mode: "replay", caseId: "dc-002", log: [{ t: "w", k: "next", inv: true }], format: "workup" });
    // No hints in a replay.
    expect(screen.queryByTestId("workup-hint")).toBeNull();
    await press("workup-next");
    await waitFor(() => expect(playMock).toHaveBeenCalledWith("daily", "move", { mode: "replay", caseId: "dc-002", action: { t: "w", k: "next", inv: true }, format: "workup", log: [] }));
    await waitFor(async () => expect(await readReplayLog("dc-002")).toEqual(after.log));
    await clearReplayLog("dc-002");
  });
});

describe("helpers", () => {
  it("rupees use Indian grouping", () => {
    expect(rupees(0)).toBe("₹0");
    expect(rupees(950)).toBe("₹950");
    expect(rupees(4500)).toBe("₹4,500");
    expect(rupees(123456)).toBe("₹1,23,456");
    expect(rupees(12345678)).toBe("₹1,23,45,678");
  });
  it("a ranked three keeps each confidence beside its pick", () => {
    let r = toggleRank([], [], "a");
    r = toggleRank(r.rank, r.conf, "b");
    r = toggleRank(r.rank, r.conf, "c");
    expect(r).toEqual({ rank: ["a", "b", "c"], conf: [6, 3, 1] });
    expect(toggleRank(r.rank, r.conf, "d")).toEqual(r);
    expect(toggleRank(r.rank, [6, 1, 3], "b")).toEqual({ rank: ["a", "c"], conf: [6, 3] });
  });
});
