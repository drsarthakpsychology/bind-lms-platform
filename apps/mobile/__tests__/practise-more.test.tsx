import { fireEvent, screen, waitFor } from "@testing-library/react-native";
import { useLocalSearchParams } from "expo-router";
import * as React from "react";

import { mock } from "@/api/mock/server";
import { session } from "@/auth";
import { MedicineScreen } from "@/library/medicine";
import { ToolCaseScreen } from "@/practise/cases/tool";
import { EscapeGame } from "@/practise/games/escape";
import { WardGame } from "@/practise/games/ward";
import { MockExamScreen, MocksScreen } from "@/practise/prep/mock";
import { ShopScreen } from "@/practise/shop";
import { clinicExpert } from "@/practise/mock/routes";
import { buildDefs, clinicKey, grade, osceLaterSteps } from "@/practise/tools/engine";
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
});

const press = async (id: string) => {
  await waitFor(() => expect(screen.getByTestId(id)).toBeTruthy(), { timeout: 4000 });
  await fireEvent.press(screen.getByTestId(id));
};
const posted = (path: string) => mock.log().filter((l) => l.method === "POST" && l.path.startsWith(path));

describe("Exam Prep timed mocks", () => {
  it("lists the papers with their marking", async () => {
    await render(<MocksScreen />);
    await waitFor(() => expect(screen.getByText("Full psychology mock")).toBeTruthy());
    expect(screen.getByText("0.5 marks off for a wrong answer; a blank gets 0")).toBeTruthy();
    expect(screen.getByTestId("mock-open-practice-clinical")).toBeTruthy();
  });

  it("starts a paper, answers, marks, moves on, hands in, and reviews every question", async () => {
    params.mockReturnValue({ spec: "practice-clinical" });
    await render(<MockExamScreen />);
    await press("mock-start");
    await waitFor(() => expect(screen.getByTestId("mock-clock")).toBeTruthy());
    await press("mock-option-1");
    await press("mock-mark");
    expect(screen.getByText("Marked")).toBeTruthy();
    await press("mock-next");
    await press("mock-option-0");
    await press("mock-submit-open");
    await waitFor(() => expect(screen.getByText("Submit your paper?")).toBeTruthy());
    await press("mock-submit");
    await waitFor(() => expect(screen.getByTestId("mock-result")).toBeTruthy());
    const body = posted("/play/prep/mockSubmit")[0]!.body as { args: [{ answers: Record<string, number>; marked: string[] }] };
    expect(Object.keys(body.args[0].answers)).toHaveLength(2);
    expect(body.args[0].marked).toHaveLength(1);
    expect(JSON.stringify(body)).not.toMatch(/"score"/);
    expect(screen.getByTestId("mock-standing")).toBeTruthy();
    await press("mock-review-1");
    await waitFor(() => expect(screen.getByText("Why")).toBeTruthy());
  });
});

describe("Team modes", () => {
  it("Ward Week: start a team, see the code, vote, and the team's call comes back", async () => {
    await render(<WardGame />);
    await press("team-create");
    await waitFor(() => expect(screen.getByTestId("ward-team")).toBeTruthy());
    expect(screen.getByTestId("team-code")).toBeTruthy();
    await press("ward-vote-0");
    await waitFor(() => expect(screen.getByText(/The team chose A/)).toBeTruthy());
    expect(posted("/play/ward/vote")).toHaveLength(1);
    await press("ward-next");
    await waitFor(() => expect(screen.getByTestId("ward-vote-0")).toBeTruthy());
  });

  it("Ward Week: a wrong code says so", async () => {
    await render(<WardGame />);
    await waitFor(() => expect(screen.getByTestId("team-join-code")).toBeTruthy());
    await fireEvent.changeText(screen.getByTestId("team-join-code"), "ZZZZ9");
    await press("team-join");
    await waitFor(() => expect(screen.getByText("No team with that code.")).toBeTruthy());
  });

  it("Escape Room: a lobby, start the clock, then the team's doors and the race", async () => {
    await render(<EscapeGame />);
    await press("team-create");
    await waitFor(() => expect(screen.getByTestId("escape-lobby")).toBeTruthy());
    await press("escape-start-team");
    await waitFor(() => expect(screen.getByTestId("escape-team")).toBeTruthy());
    expect(screen.getByTestId("escape-race")).toBeTruthy();
    expect(posted("/play/escape/startTeam")).toHaveLength(1);
  });
});

const records = (kind: string) => posted(`/practise/records/${kind}`).map((l) => l.body as Record<string, unknown>);

describe("Self-check records and the MSE trainer", () => {
  it("OSCE: tick the checklist, give the overall call, and the website's attempt and competency go out", async () => {
    params.mockReturnValue({ item: "osce-1" });
    await render(<ToolCaseScreen tool="osce" />);
    await press("tool-tick-0");
    await press("tool-submit");
    await press("tool-next");
    await press("tool-rate-4");
    await waitFor(() => expect(screen.getByTestId("tool-rated")).toBeTruthy());
    await press("tool-next");
    // After the station: the role player's side and a strong performance.
    for (let i = 0; i < 3 && !screen.queryByText(/case done/i); i++) {
      await waitFor(() => expect(screen.queryByTestId("tool-read-on") ?? screen.queryByText(/case done/i)).toBeTruthy());
      if (screen.queryByTestId("tool-read-on")) await fireEvent.press(screen.getByTestId("tool-read-on"));
    }
    await waitFor(() => expect(screen.getByText(/case done/i)).toBeTruthy());
    const [osce] = records("osce");
    expect(osce).toMatchObject({ slug: "osce-1", mode: "text", global_rating: 4 });
    expect((osce!.checklist as { done: boolean }[])[0]!.done).toBe(true);
    expect((osce!.scores as { global_rating: number }).global_rating).toBeCloseTo(0.8);
    expect(records("competency")[0]).toMatchObject({ tool: "osce", score: 4 });
  });

  it("OSCE: the station opens without the role brief, and the after-part is fetched at self-assessment", async () => {
    params.mockReturnValue({ item: "osce-1" });
    await render(<ToolCaseScreen tool="osce" />);
    await press("tool-tick-0");
    const start = mock.log().find((l) => l.method === "GET" && l.path.startsWith("/practise/tools/osce"));
    expect(start?.path).toContain("split=1");
    expect(posted("/play/osce/debrief")).toHaveLength(0);
    await press("tool-submit");
    await press("tool-next");
    await waitFor(() => expect(posted("/play/osce/debrief")).toHaveLength(1));
    expect((posted("/play/osce/debrief")[0]!.body as { args: unknown[] }).args).toEqual(["osce-1"]);
    await press("tool-rate-3");
    await press("tool-next");
    await waitFor(() => expect(screen.getByText(/side/i)).toBeTruthy());
  });

  it("Two-minute clinic: the case opens as its one-liner, and the expert side is fetched after the answer", async () => {
    await render(<ToolCaseScreen tool="two-minute" />);
    await waitFor(() => expect(screen.getByTestId("tool-write-0")).toBeTruthy());
    const start = mock.log().find((l) => l.method === "GET" && l.path.startsWith("/practise/tools/two-minute"));
    expect(start?.path).toContain("split=1");
    expect(posted("/play/clinic/expert")).toHaveLength(0);
    await fireEvent.changeText(screen.getByTestId("tool-write-0"), "Depression");
    await press("tool-submit");
    await waitFor(() => expect(screen.getByTestId("tool-compare")).toBeTruthy());
    expect(posted("/play/clinic/expert")).toHaveLength(1);
    expect(screen.getByText(/The expert's list:/)).toBeTruthy();
  });

  it("Two-minute clinic: before the answer the case has a plain number, the topic comes with the expert side", async () => {
    await render(<ToolCaseScreen tool="two-minute" />);
    await waitFor(() => expect(screen.getByTestId("tool-write-0")).toBeTruthy());
    expect(posted("/play/clinic/expert")).toHaveLength(0);
    expect(screen.getAllByText(/^Case \d+$/).length).toBeGreaterThan(0);
    await fireEvent.changeText(screen.getByTestId("tool-write-0"), "Depression");
    await press("tool-submit");
    await waitFor(() => expect(screen.getByTestId("tool-compare")).toBeTruthy());
    const asked = (posted("/play/clinic/expert")[0]!.body as { args: string[] }).args[0]!;
    const topic = clinicExpert(asked)!.topic as string;
    await waitFor(() => expect(screen.getAllByText(topic).length).toBeGreaterThan(0));
    expect(screen.queryByText(/^Case \d+$/)).toBeNull();
  });

  it("Formulation: sort, write the story, compare the words, and the attempt goes out", async () => {
    params.mockReturnValue({ item: "form-1" });
    await render(<ToolCaseScreen tool="formulation" />);
    await waitFor(() => expect(screen.getByTestId("tool-bucket-0-0")).toBeTruthy());
    for (let i = 0; screen.queryByTestId(`tool-bucket-${i}-0`); i++) await fireEvent.press(screen.getByTestId(`tool-bucket-${i}-1`));
    await press("tool-submit");
    await press("tool-next");
    await fireEvent.changeText(screen.getByTestId("tool-write-0"), "Ravi presents with low mood after losing his job, with a family history and poor sleep keeping it going.");
    await press("tool-submit");
    await waitFor(() => expect(screen.getByTestId("tool-diff")).toBeTruthy());
    await press("tool-next");
    const [f] = records("formulation");
    expect(f).toMatchObject({ case_id: "form-1" });
    expect((f!.sorted_factors as unknown[]).length).toBe(10);
    expect(String(f!.narrative)).toMatch(/^Ravi presents/);
    expect(f!.diff).toHaveProperty("missing");
  });

  it("MSE Level 4: the full MSE under the clock, each domain matched, fair or missed", async () => {
    params.mockReturnValue({ item: "mse4-sandeep" });
    await render(<ToolCaseScreen tool="mse-trainer" />);
    await waitFor(() => expect(screen.getByTestId("tool-mse-appearance")).toBeTruthy());
    await fireEvent.changeText(screen.getByTestId("tool-mse-appearance"), "trembling, rigid posture");
    await fireEvent.changeText(screen.getByTestId("tool-mse-mood"), "irritable");
    await press("tool-submit");
    await waitFor(() => expect(screen.getByTestId("tool-lights")).toBeTruthy());
    expect(screen.getAllByText("Matched").length).toBeGreaterThanOrEqual(2);
    await press("tool-next");
    expect(records("mse")[0]).toMatchObject({ stimulus_id: "mse4-sandeep", level: "4" });
  });

  it("the small things walk: reveal the read and the move, and the place is kept", async () => {
    params.mockReturnValue({ item: "small-things" });
    await render(<ToolCaseScreen tool="mse-trainer" />);
    await press("tool-moment-reveal");
    await waitFor(() => expect(screen.getByTestId("tool-moment-read")).toBeTruthy());
    expect(screen.getByText("The move")).toBeTruthy();
    await press("tool-next");
    const marks = posted("/play/cases/mark").map((l) => (l.body as { args: unknown[] }).args);
    expect(marks).toContainEqual(["mse-small", "walk", { at: "st-2" }]);
  });
});

describe("XP shop", () => {
  it("buys a title with XP: the server's answer sets the balance, and it can be worn and taken off", async () => {
    await render(<ShopScreen />);
    await waitFor(() => expect(screen.getByTestId("shop-balance")).toBeTruthy());
    await press("shop-buy-title-blue");
    await waitFor(() => expect(screen.getByText("Leaves 220 XP")).toBeTruthy());
    await press("shop-spend");
    await waitFor(() => expect(screen.getByTestId("shop-wear-title-blue")).toBeTruthy());
    expect(posted("/play/league/buy")[0]!.body).toEqual({ args: ["look:title-blue"] });
    expect(screen.getAllByText("Wearing")).toHaveLength(2);
    await press("shop-wear-title-blue");
    expect(posted("/play/league/wear").at(-1)!.body).toEqual({ args: ["title", null] });
  });

  it("an item that is not ready is not shown (no Coming soon)", async () => {
    await render(<ShopScreen />);
    await waitFor(() => expect(screen.getByTestId("shop-buy-hints_3")).toBeTruthy());
    expect(screen.queryByTestId("shop-item-bonus_case")).toBeNull();
    expect(screen.queryByText("Coming soon")).toBeNull();
  });
});

describe("Medicine page", () => {
  it("draws the server's sections in order, How it works last with its pictures, and the synapse switches", async () => {
    params.mockReturnValue({ id: "sertraline" });
    await render(<MedicineScreen />);
    await waitFor(() => expect(screen.getByTestId("med-section-uses")).toBeTruthy(), { timeout: 4000 });
    for (const id of ["doses", "side-effects", "monitoring", "warnings", "groups", "psychologist", "how-it-works"]) expect(screen.getByTestId(`med-section-${id}`)).toBeTruthy();
    // For the psychologist: the three lists, with serotonin syndrome named as an emergency.
    expect(screen.getByText("Raise the same day, or get emergency care where marked")).toBeTruthy();
    expect(screen.getByText(/possible serotonin syndrome\): emergency/)).toBeTruthy();
    expect(screen.getByTestId("med-diagrams")).toBeTruthy();
    // Sertraline binds no serotonin receptor: the page opens on its main target, the pump, and the
    // receptor picture is serotonin's own, with no medicine name on it.
    expect(screen.getByTestId("d-main-target")).toBeTruthy();
    expect(screen.getAllByText("Serotonin pump (SERT)").length).toBeGreaterThan(0);
    expect(screen.getByText(/What sertraline does there: reuptake inhibition/)).toBeTruthy();
    expect(screen.getByText("Serotonin, the body's own messenger, at 5-HT1A: full agonist")).toBeTruthy();
    expect(screen.queryByText(/sertraline.*full agonist|full agonist.*sertraline/i)).toBeNull();
    expect(screen.getByTestId("d-receptor")).toBeTruthy();
    expect(screen.getByTestId("d-synapse-reuptake")).toBeTruthy();
    expect(screen.getByText(/blocks the pump/)).toBeTruthy();
    await fireEvent.press(screen.getByLabelText("Without the medicine"));
    await waitFor(() => expect(screen.getByText(/pump soon pulls the rest back/)).toBeTruthy());
  });

  it("draws lithium's window of blood levels, not an arousal curve, and says to check with the prescriber and lab", async () => {
    params.mockReturnValue({ id: "lithium" });
    await render(<MedicineScreen />);
    await waitFor(() => expect(screen.getByTestId("d-dose-window")).toBeTruthy(), { timeout: 4000 });
    expect(screen.queryByText(/arousal|performance/)).toBeNull();
    expect(screen.getByTestId("sketch-dose-window")).toBeTruthy();
    expect(screen.getAllByText(/check with the prescriber and the local lab|Check the target with the prescriber and the local lab/).length).toBeGreaterThan(0);
  });

  it("shows aripiprazole as partly switching D2 on, not as a blocker", async () => {
    params.mockReturnValue({ id: "aripiprazole" });
    await render(<MedicineScreen />);
    await waitFor(() => expect(screen.getByTestId("w-pathways")).toBeTruthy(), { timeout: 4000 });
    expect(screen.getByText("Partial agonist (aripiprazole)")).toBeTruthy();
    expect(screen.getByText(/the partial agonist takes its place/)).toBeTruthy();
    expect(screen.getByText("Aripiprazole at D2: partial agonist")).toBeTruthy();
  });
});

describe("OSCE payloads, old and split", () => {
  const station = { id: "s1", title: "T", task: "Do it", duration_seconds: 300, checklist: [{ item: "Ask", weight: 2 }], role: "patient", role_brief: "You are low.", model_points: ["Be plain."], walk: [{ step: "Open", say: "Hello" }] };
  it("a whole station (older servers) builds its after-station steps at load", () => {
    const [d] = buildDefs("osce", { stations: [station] });
    expect(d!.debriefLater).toBeUndefined();
    expect(d!.steps.map((k) => k.pub.kind)).toEqual(["checklist", "rate", "read", "read"]);
  });
  it("a split station adds them from the server part, numbered after the rating", () => {
    const { role_brief: _r, walk: _w, ...start } = station;
    const [d] = buildDefs("osce", { stations: [start], debriefLater: true });
    expect(d!.steps.map((k) => k.pub.kind)).toEqual(["checklist", "rate"]);
    const later = osceLaterSteps(d!, { id: "s1", role_brief: "You are low.", walk: [{ step: "Open", say: "Hello" }] });
    expect(later.map((k) => k.pub.n)).toEqual([2, 3]);
    expect(JSON.stringify(later)).toContain("You are low.");
    // No part (a failed fetch) or another station's part: only the model points stay.
    expect(osceLaterSteps(d!, null)).toHaveLength(1);
    expect(JSON.stringify(osceLaterSteps(d!, { id: "other", role_brief: "X" }))).not.toContain("X\"");
  });
});

describe("Two-minute clinic payloads, old and split", () => {
  const whole = { id: "cl-1", topic: "Somatic depression", objective: "Look past the body", line: "A man with body ache.", diagnosis: "Depression", expertDifferential: ["Depression", "Adjustment disorder"], expertNext: "Ask about sleep.", lesson: "Ask about mood." };
  it("a whole case (older servers) carries the expert side at load", () => {
    const [d] = buildDefs("two-minute", { clinics: [whole] });
    expect(d!.steps[0]!.later).toBeUndefined();
    expect(d!.steps[0]!.why).toContain("Adjustment disorder");
    expect(d!.takeaway).toBe("Ask about mood.");
  });
  it("a split case holds no topic and no expert side until the server part fills it", () => {
    const [d] = buildDefs("two-minute", { clinics: [{ id: whole.id, line: whole.line }], expertLater: true });
    const k = d!.steps[0]!;
    expect(k.later).toBe("clinic");
    expect(d!.title).toBe("Case 1");
    expect(d!.line).toBeNull();
    expect(JSON.stringify(d)).not.toMatch(/Adjustment|sleep|mood|Somatic|depression/i);
    const filled = clinicKey(k, { id: whole.id, topic: whole.topic, objective: whole.objective, expertDifferential: whole.expertDifferential, expertNext: whole.expertNext, lesson: whole.lesson });
    expect(filled.title).toBe("Somatic depression");
    expect(filled.key.later).toBeUndefined();
    expect(grade(filled.key, ["Depression", ""]).why).toContain("Adjustment disorder");
    expect(filled.takeaway).toBe("Ask about mood.");
    // A failed fetch still lets the case finish, with a plain line.
    const none = clinicKey(k, null);
    expect(grade(none.key, ["x"]).why).toBe("The expert answer did not load. Open this case again to see it.");
    expect(none.takeaway).toBeNull();
    expect(none.title).toBeNull();
  });
});
