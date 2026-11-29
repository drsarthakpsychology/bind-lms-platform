import { screen } from "@testing-library/react-native";
import * as React from "react";

import { CaseStone } from "@/practise/player/parts";
import { buildDefs, grade } from "@/practise/tools/engine";
import { render } from "./utils";

/** A deep "What would you do" case as the server now sends it, with the old fields kept. */
const deep = {
  id: "wy-x999",
  who: "Asha, 30",
  topic: "Risk",
  objective: "Ask directly",
  opening: { setting: "You are a trainee in an OPD.", lines: ["Asha and her sister.", "Low mood for a month."] },
  facts: [
    { kind: "setting", text: "You are a trainee in an OPD." },
    { kind: "present", text: "Asha and her sister." },
    { kind: "history", text: "Low mood for a month." },
    { kind: "observed", text: "She looks tired." },
    { kind: "culture", text: "She worries about stigma." },
    // A kind this build does not know: left out, never a crash.
    { kind: "genogram", text: "Three generations." },
  ],
  learn: { concept: "Ask", point: "Ask plainly.", errors: ["Not asking."], debrief: "Asking does not plant the idea." },
  beats: [
    {
      says: "“I feel like a burden.”",
      hints: ["One", "Two", "Three"],
      choices: [
        { text: "Ask directly about suicide", outcome: "best", grade: "best", consequence: "She says yes. Asking found it." },
        { text: "Reassure her", outcome: "ok", grade: "acceptable", consequence: "She nods. Kind but incomplete." },
        { text: "Move on to sleep", outcome: "harm", grade: "poor", consequence: "Missed. It under-calls the risk." },
        { text: "Tell her to cheer up", outcome: "harm", grade: "harmful", consequence: "She shuts down. Dismissive." },
      ],
    },
  ],
};

/** An old case: no facts, no grades. */
const old = {
  id: "sc-old",
  who: "Ravi",
  topic: "OCD",
  objective: "Do not reassure",
  beats: [{ says: "Tell me it is clean.", choices: [{ text: "Explain", outcome: "best", consequence: "Good." }, { text: "Yes, it is", outcome: "harm", consequence: "Feeds it." }] }],
};

describe("What would you do: deep cases on the phone", () => {
  it("reads the case file into blocks, leaving unknown kinds out", () => {
    const [d] = buildDefs("wwyd", { scenarios: [deep] });
    expect(d!.blocks?.map((b) => b.kind)).toEqual(["setting", "present", "history", "observation", "culture"]);
    expect(d!.intro).toContain("You are a trainee in an OPD.");
    expect(d!.steps[0]!.grades).toEqual(["best", "acceptable", "poor", "harmful"]);
    expect(d!.steps[0]!.learn?.debrief).toBe("Asking does not plant the idea.");
  });

  it("scores on the old outcome, so a poor choice still scores as wrong and acceptable as half", () => {
    const k = buildDefs("wwyd", { scenarios: [deep] })[0]!.steps[0]!;
    expect(grade(k, 0).score).toBe(1);
    expect(grade(k, 1).score).toBe(0.5);
    expect(grade(k, 2).score).toBe(0);
    expect(grade(k, 3).score).toBe(0);
  });

  it("an old case without facts or grades still builds as before", () => {
    const [d] = buildDefs("wwyd", { scenarios: [old] });
    expect(d!.blocks).toBeUndefined();
    expect(d!.steps[0]!.grades).toBeUndefined();
    expect(d!.steps[0]!.right).toEqual([0]);
  });

  it("draws the new block kinds with their labels", async () => {
    const [d] = buildDefs("wwyd", { scenarios: [deep] });
    await render(<CaseStone blocks={d!.blocks!} foldable={false} />);
    expect(screen.getByText("Who is here")).toBeTruthy();
    expect(screen.getByText("Culture and beliefs")).toBeTruthy();
    expect(screen.getByText("She worries about stigma.")).toBeTruthy();
  });
});
