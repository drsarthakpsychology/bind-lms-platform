import { act, fireEvent, screen } from "@testing-library/react-native";
import * as React from "react";

import { newRunId, pauseBefore, RUN_START, runStep, type RunState } from "@/lab/practical/engine";
import { ParticipantIntro, TimedTrials } from "@/lab/practical/participant";
import { reachedIndex } from "@/lab/practical/screen";
import { DesignStage, wordCount } from "@/lab/practical/stages";
import type { Planned, PracticalSpec, RunOut } from "@/lab/practical/types";
import { render } from "./utils";

const mockSendDesign = jest.fn();
jest.mock("@/lab/practical/api", () => ({
  ...jest.requireActual("@/lab/practical/api"),
  sendDesign: (...a: unknown[]) => mockSendDesign(...a),
}));

const trial = (c: string, p = false, fore = 500): Planned => ({ c, b: 0, p, stim: { t: "word", text: "red", ink: "#c62828", inkName: "blue" }, answer: "blue", pads: ["red", "blue"], fore });

const SPEC: PracticalSpec = {
  id: "stroop",
  title: "Stroop",
  kind: "choice",
  conditions: [
    { id: "match", label: "Match" },
    { id: "clash", label: "Clash" },
  ],
  variants: [
    { id: "colour", label: "Colours", note: "Press the ink colour." },
    { id: "shape", label: "Shapes", note: "Press the shape." },
  ],
  pads: { red: { id: "red", label: "red", key: "1", swatch: "#c62828" }, blue: { id: "blue", label: "blue", key: "2", swatch: "#1565c0" } },
  cutoffs: { fastMs: 200, slowMs: 3000, timeoutMs: 4000 },
  flashMs: null,
  intro: { task: ["Press the ink colour."], size: "About 3 minutes.", untimed: "No time limit." },
  plans: { colour: { seed: 1, plan: [trial("clash")] } },
  timing: { listLen: 10, delayMs: 20000, wordMs: 1000, wordGapMs: 300, mlMin: 60, mlMax: 260 },
  stages: ["Participant", "Experimenter", "Your data", "Class data", "Statistics", "Lab report"].map((l, i) => ({ id: String(i), label: l })),
  design: {
    design: { q: "What is this design called?", options: ["Repeated measures", "Independent groups"] },
    iv: { q: "What was changed?", options: ["Speed", "Match or clash"], title: "Independent variable" },
    dv: { q: "What was measured?", options: ["Ink", "Reaction time"] },
    controls: { q: "Which were controlled?", options: ["Equal numbers", "Lighting"] },
  },
  classSpec: { label: "Clash minus match", unit: " ms", dp: 0, meaning: "Above zero means slower." },
  report: { guide: { aim: "", method: "", results: "", discussion: "" }, basis: "", sections: [], rubric: [], limits: "" },
};

describe("the trial runner", () => {
  const plan = [trial("match", true), trial("clash")];
  const step = (s: RunState, ...evs: Parameters<typeof runStep>[2][]) => evs.reduce((a, e) => runStep(a, plan, e), s);

  it("times from the moment the stimulus is drawn, never before", () => {
    let s = step(RUN_START, { type: "begin" });
    s = step(s, { type: "answer", pad: "blue", t: 10 });
    expect(s.falseStarts).toBe(1);
    expect(s.rows).toHaveLength(0);
    s = step(s, { type: "present" }, { type: "answer", pad: "blue", t: 20 });
    expect(s.rows).toHaveLength(0);
    s = step(s, { type: "shown", t: 100 }, { type: "answer", pad: "blue", t: 712 });
    expect(s.rows[0]).toMatchObject({ c: "match", p: true, rt: 612, ok: true });
  });

  it("drops the trial in progress when the app leaves the foreground, and counts a miss on time out", () => {
    let s = step(RUN_START, { type: "begin" }, { type: "present" }, { type: "shown", t: 0 }, { type: "reset" });
    expect(s.phase).toBe("wait");
    expect(s.rows).toHaveLength(0);
    s = step(s, { type: "present" }, { type: "shown", t: 0 }, { type: "timeout" });
    expect(s.rows[0]).toMatchObject({ ok: false, miss: true });
    expect(step(s, { type: "next" }, { type: "present" }, { type: "shown", t: 0 }, { type: "answer", pad: "red", t: 500 }, { type: "next" }).phase).toBe("done");
  });

  it("pauses when practice ends", () => {
    expect(pauseBefore(plan, 1)?.title).toBe("Practice over");
    expect(pauseBefore(plan, 0)).toBeNull();
  });

  it("makes run ids the server accepts, and opens stages in order", () => {
    expect(newRunId()).toMatch(/^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/);
    expect(reachedIndex(null)).toBe(0);
    const run = { stage: 6, summary: { usable: true } } as RunOut;
    expect(reachedIndex(run)).toBe(5);
    expect(reachedIndex({ ...run, summary: { ...run.summary, usable: false } })).toBe(2);
    expect(wordCount("Reaction time was 712 ms.")).toBe(5);
  });
});

describe("the participant stage", () => {
  afterEach(() => jest.useRealTimers());

  it("offers the versions, the untimed run and sample data", async () => {
    const onStart = jest.fn();
    await render(<ParticipantIntro spec={SPEC} ranBefore={false} onStart={onStart} />);
    await fireEvent.press(screen.getByTestId("lab-p-untimed"));
    expect(onStart).toHaveBeenLastCalledWith("untimed", "colour");
    await fireEvent.press(screen.getByTestId("lab-p-start"));
    expect(onStart).toHaveBeenLastCalledWith("timed", "colour");
  });

  it("ignores an early press, starts the clock once the word is drawn and takes the answer on press-in", async () => {
    jest.useFakeTimers();
    const onFinish = jest.fn();
    await render(<TimedTrials spec={SPEC} plan={SPEC.plans.colour!.plan} mode="timed" onFinish={onFinish} onClose={() => undefined} />);
    await fireEvent(screen.getByTestId("lab-pad-blue"), "pressIn");
    expect(screen.getByText("Too early. Wait for it.")).toBeTruthy();
    await act(async () => {
      jest.advanceTimersByTime(600);
    });
    // On screen but not yet drawn: not timed.
    await fireEvent(screen.getByTestId("lab-pad-blue"), "pressIn");
    await fireEvent(screen.getByTestId("lab-stim", { includeHiddenElements: true }), "layout", { nativeEvent: { layout: { x: 0, y: 0, width: 300, height: 200 } } });
    await act(async () => {
      jest.advanceTimersByTime(50);
    });
    await fireEvent(screen.getByTestId("lab-pad-blue"), "pressIn");
    await act(async () => {
      jest.advanceTimersByTime(400);
    });
    expect(onFinish).toHaveBeenCalledTimes(1);
    const rows = onFinish.mock.calls[0][0];
    expect(rows).toHaveLength(1);
    expect(rows[0]).toMatchObject({ c: "clash", ok: true, r: "blue" });
    expect(typeof rows[0].rt).toBe("number");
  });
});

describe("the experimenter stage", () => {
  it("sends each first answer to the server and shows what comes back", async () => {
    mockSendDesign.mockResolvedValue({ part: "design", right: true, answer: 0, why: "Each person is their own comparison." });
    const run = { stage: 1, designDone: {}, design: null } as unknown as RunOut;
    await render(<DesignStage exp="stroop" spec={SPEC} run={run} onNext={() => undefined} />);
    expect(screen.getByTestId("lab-d-next")).toBeTruthy();
    await fireEvent.press(screen.getByTestId("lab-d-design-0"));
    expect(mockSendDesign).toHaveBeenCalledWith("stroop", { part: "design", pick: 0 });
  });

  it("a double tap on one part sends one answer", async () => {
    mockSendDesign.mockReset().mockImplementation(() => new Promise(() => undefined));
    const run = { stage: 1, designDone: {}, design: null } as unknown as RunOut;
    await render(<DesignStage exp="stroop" spec={SPEC} run={run} onNext={() => undefined} />);
    await fireEvent.press(screen.getByTestId("lab-d-iv-0"));
    await fireEvent.press(screen.getByTestId("lab-d-iv-0"));
    await fireEvent.press(screen.getByTestId("lab-d-iv-1"));
    expect(mockSendDesign).toHaveBeenCalledTimes(1);
    expect(mockSendDesign).toHaveBeenLastCalledWith("stroop", { part: "iv", pick: 0 });
  });

  it("an answer to another part made while one is on its way is sent next, never dropped", async () => {
    const order: unknown[] = [];
    let release: () => void = () => undefined;
    mockSendDesign.mockReset().mockImplementation((_exp: string, a: { part: string }) => {
      order.push(a);
      if (a.part === "iv") return new Promise((res) => (release = () => res({ part: "iv", right: true, answer: 1, why: "Because." })));
      return Promise.resolve({ part: a.part, right: true, answer: 1, why: "Because." });
    });
    const run = { stage: 1, designDone: {}, design: null } as unknown as RunOut;
    await render(<DesignStage exp="stroop" spec={SPEC} run={run} onNext={() => undefined} />);
    await fireEvent.press(screen.getByTestId("lab-d-iv-1"));
    await fireEvent.press(screen.getByTestId("lab-d-dv-1"));
    expect(order).toEqual([{ part: "iv", pick: 1 }]);
    await act(async () => {
      release();
    });
    expect(order).toEqual([
      { part: "iv", pick: 1 },
      { part: "dv", pick: 1 },
    ]);
  });

  it("shows a part answered before with its reason, and opens the next stage when all five are in", async () => {
    const onNext = jest.fn();
    const r = (part: string) => ({ part, right: true, answer: 1, why: `Why ${part}.` });
    const run = {
      stage: 2,
      design: { right: 5, total: 5 },
      designDone: { design: r("design"), iv: r("iv"), dv: r("dv"), controls: { part: "controls", right: true, options: [{ ok: true, why: "20 of each." }, { ok: false, why: "Not controlled." }] }, hypothesis: { part: "hypothesis", right: true, missing: [], model: "Slower on clash.", nullModel: "No difference." } },
    } as unknown as RunOut;
    await render(<DesignStage exp="stroop" spec={SPEC} run={run} onNext={onNext} />);
    expect(screen.getByText(/Why iv\./)).toBeTruthy();
    expect(screen.getByText("5 of 5 right first time.")).toBeTruthy();
    await fireEvent.press(screen.getByTestId("lab-d-next"));
    expect(onNext).toHaveBeenCalled();
  });
});
