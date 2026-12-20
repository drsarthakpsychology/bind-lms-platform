import { act, fireEvent, screen, waitFor } from "@testing-library/react-native";
import { router, useLocalSearchParams } from "expo-router";

import { mock } from "@/api/mock/server";
import { session } from "@/auth";
import { prefs } from "@/lib/storage";
import { ACCOUNT_PREFIXES } from "@/lib/sign-out-clean";
import { openRow, ownScreens } from "@/practise/hub";
import type { PractiseHubData, PractiseRow } from "@/practise/contract";
import { draft, DRAFT_PREFIX } from "@/practise/testing/data";
import { TestingCaseScreen, TestingHomeScreen, TestingToolScreen } from "@/practise/testing/screens";
import { toGiven } from "@/practise/testing/parts";
import { caseState } from "@/practise/testing/types";
import { render } from "./utils";

/* PHQ-9, Neha: the sample's keyed answers (src/api/mock/testing/testing.json, made from the website's content). */
const ITEMS: [string, string][] = [
  ["i1", "2"],
  ["i2", "2"],
  ["i3", "3"],
  ["i4", "2"],
  ["i5", "1"],
  ["i6", "2"],
  ["i7", "1"],
  ["i8", "0"],
  ["i9", "0"],
  ["total", "13"],
];

beforeAll(async () => {
  await session.boot();
  await session.signIn("ananya@example.com", "pw");
  await session.choosePin("2580");
});
beforeEach(async () => {
  mock.reset();
  (useLocalSearchParams as jest.Mock).mockReturnValue({});
  (router.push as jest.Mock).mockClear();
  await prefs.remove(draft.key("phq9-neha"));
});

const lastPath = () => mock.log().at(-1)?.path;

describe("Testing Lab: tools", () => {
  it("lists the tools and opens one", async () => {
    await render(<TestingHomeScreen />);
    await fireEvent.press(await screen.findByTestId("testing-tool-phq9"));
    expect(router.push).toHaveBeenLastCalledWith("/testing/phq9");
  });

  it("gives the test: the checks are marked on the server, with the better answer and why", async () => {
    (useLocalSearchParams as jest.Mock).mockReturnValue({ id: "phq9" });
    await render(<TestingToolScreen />);
    await screen.findByTestId("admin-check");
    for (const [k, v] of [["phq9-a1", "b"], ["phq9-a2", "b"], ["phq9-a3", "b"], ["phq9-a4", "b"]]) await fireEvent.press(screen.getByTestId(`check-${k}-${v}`));
    await fireEvent.press(screen.getByTestId("admin-check"));
    expect(await screen.findByTestId("admin-tally")).toBeTruthy();
    expect(screen.getByText("3 of 4 right. Look at the lines marked above.")).toBeTruthy();
    expect(screen.getByTestId("check-verdict-phq9-a3")).toBeTruthy();
    await fireEvent.press(screen.getByTestId("admin-again"));
    expect(screen.getByTestId("admin-check")).toBeTruthy();
    await fireEvent.press(screen.getByTestId("testing-case-phq9-neha"));
    expect(router.push).toHaveBeenLastCalledWith("/testing/case?tool=phq9&id=phq9-neha");
  });

  it("shows a quiet empty screen for a tool that is not served (AUDIT stays off)", async () => {
    (useLocalSearchParams as jest.Mock).mockReturnValue({ id: "audit" });
    await render(<TestingToolScreen />);
    expect(await screen.findByTestId("testing-missing")).toBeTruthy();
  });
});

describe("Testing Lab: a case", () => {
  it("walks score, convert, interpret and report in order, each marked on the server", async () => {
    (useLocalSearchParams as jest.Mock).mockReturnValue({ tool: "phq9", id: "phq9-neha" });
    await render(<TestingCaseScreen />);
    await screen.findByTestId("score-check");

    // Convert is not open before the scoring is checked.
    await fireEvent.press(screen.getByText("Convert"));
    expect(screen.getByTestId("step-locked")).toBeTruthy();
    await fireEvent.press(screen.getByText("Score"));

    for (const [id, v] of ITEMS) await fireEvent.changeText(screen.getByTestId(`input-${id}`), v);
    await fireEvent.press(screen.getByTestId("pick-safety-no"));
    await fireEvent.press(screen.getByTestId("score-check"));
    expect(await screen.findByText("11 of 11 right. Clean scoring.")).toBeTruthy();
    expect(lastPath()).toBe("/testing/cases/phq9-neha/score");

    // A real thumb: a send button takes no second press within half a second of the first (src/ds/press-lock.ts).
    await new Promise((r) => setTimeout(r, 550));
    await fireEvent.press(screen.getByTestId("score-next"));
    await fireEvent.press(await screen.findByTestId("pick-band-Moderate"));
    await fireEvent.press(screen.getByTestId("convert-check"));
    expect(await screen.findByText("1 of 1 right. Read off correctly.")).toBeTruthy();
    // The pass from the scoring went with the conversion.
    expect((mock.log().at(-1)?.body as { pass?: string }).pass).toBe("mock-pass:phq9-neha:score");

    // A real thumb: a send button takes no second press within half a second of the first (src/ds/press-lock.ts).
    await new Promise((r) => setTimeout(r, 550));
    await fireEvent.press(screen.getByTestId("convert-next"));
    await fireEvent.press(await screen.findByTestId("reading-b"));
    await fireEvent.press(screen.getByTestId("reading-check"));
    expect(await screen.findByText("That reading holds up.")).toBeTruthy();

    // The Check button sits under the text box: the first press counts.
    const words = Array.from({ length: 60 }, () => "score").join(" ") + " next review";
    await fireEvent.changeText(screen.getByTestId("report-text"), words);
    await fireEvent.press(screen.getByTestId("report-check"));
    expect(await screen.findByTestId("report-model")).toBeTruthy();
    expect(screen.getByText(/checks met\. A sound paragraph\./)).toBeTruthy();
  });

  it("marks a second try as practice: the first one is kept", async () => {
    (useLocalSearchParams as jest.Mock).mockReturnValue({ tool: "phq9", id: "phq9-neha" });
    await render(<TestingCaseScreen />);
    await fireEvent.press(await screen.findByTestId("score-check"));
    expect(await screen.findByTestId("score-tally")).toBeTruthy();
    // A real thumb: a send button takes no second press within half a second of the first (src/ds/press-lock.ts).
    await new Promise((r) => setTimeout(r, 550));
    await fireEvent.press(screen.getByTestId("score-again"));
    await fireEvent.press(screen.getByTestId("score-check"));
    expect(await screen.findByText("Practice try. Your first result is the one kept.")).toBeTruthy();
  });

  it("keeps the report draft on the phone and brings it back", async () => {
    await prefs.set(draft.key("phq9-neha"), "A draft I started.");
    // An earlier visit marked the steps before the report: coming back opens them.
    for (const s of ["score", "convert", "interpret"]) await act(async () => void (await session.api.post(`/testing/cases/phq9-neha/${s}`, s === "interpret" ? { choice: "b" } : { given: {} })));
    (useLocalSearchParams as jest.Mock).mockReturnValue({ tool: "phq9", id: "phq9-neha" });
    await render(<TestingCaseScreen />);
    await screen.findByTestId("score-check");
    await fireEvent.press(screen.getByText("Interpret and report"));
    expect(await screen.findByTestId("report-text")).toBeTruthy();
    await waitFor(() => expect(screen.getByTestId("report-text").props.value).toBe("A draft I started."));
    await fireEvent.changeText(screen.getByTestId("report-text"), "Changed.");
    await waitFor(async () => expect(await prefs.get(draft.key("phq9-neha"))).toBe("Changed."));
  });
});

describe("Testing Lab: pieces", () => {
  it("sends numbers as numbers and empty lines as empty", () => {
    const fields = [
      { id: "a", label: "A", input: { kind: "number" as const, min: 0, max: 30 } },
      { id: "b", label: "B", input: { kind: "choice" as const, options: [{ id: "yes", text: "Yes" }] } },
      { id: "c", label: "C", input: { kind: "number" as const, min: 0, max: 30, step: 0.1 } },
    ];
    expect(toGiven(fields, { a: " 13 ", b: "yes", c: "" })).toEqual({ a: 13, b: "yes", c: null });
  });

  it("calls a case Done once every step was marked, whatever the result", () => {
    expect(caseState("x", {}).state).toBe("new");
    expect(caseState("x", { "x:score": false }).state).toBe("started");
    expect(caseState("x", { "x:score": true, "x:convert": true, "x:interpret": false, "x:report": false })).toEqual({ state: "done", firstReport: false });
  });

  it("the drafts are removed on sign out", () => {
    expect(ACCOUNT_PREFIXES).toContain(DRAFT_PREFIX);
  });

  it("the hub opens the Testing Lab here, while older builds get the website row", () => {
    const row: PractiseRow = { id: "testing", title: "Testing Lab", meta: null, kind: "case", target: { screen: "practice", tool: "testing", web: "/practice/testing" }, trailing: null, locked: false, play: "web" };
    const hub = { v: 1, cases: [row], games: [], prep: [], boards: [], newCases: { practice: null, games: null }, resume: null } as unknown as PractiseHubData;
    const mine = ownScreens(hub)!;
    expect(mine.cases[0]!.play).toBe("native");
    expect(ownScreens(hub)).toBe(mine);
    openRow(row);
    expect(router.push).toHaveBeenLastCalledWith("/testing");
  });
});
