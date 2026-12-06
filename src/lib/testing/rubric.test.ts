import { describe, expect, it } from "vitest";
import { ALL_TOOLS as TOOLS, findProtocol as findAny } from "./tools";
const findProtocol = (id: string) => findAny(id, { includeOff: true });
import { summary } from "./score";
import { diagnosisClaim, markReport, medicineAdvice } from "./rubric";

describe("report rubric", () => {
  for (const t of TOOLS)
    for (const p of t.protocols)
      it(`the model paragraph for ${p.id} meets every line`, () => {
        const r = markReport(p.report.model, p.report, summary(t, p));
        expect(r.lines.filter((l) => !l.ok).map((l) => l.id)).toEqual([]);
        expect(r.flags).toEqual([]);
        expect(r.passed).toBe(true);
        // The safety line appears exactly when the protocol needs it.
        expect(r.lines.some((l) => l.id === "safety")).toBe(summary(t, p).safety);
        expect(Boolean(p.report.safety)).toBe(summary(t, p).safety);
      });

  it("catches a diagnosis from a score, but not a careful sentence", () => {
    expect(diagnosisClaim("A score of 19 confirms major depressive disorder.")).toBeTruthy();
    expect(diagnosisClaim("She has depression.")).toBeTruthy();
    expect(diagnosisClaim("The screen cannot show whether she has depression.")).toBeNull();
    expect(diagnosisClaim("This neither supports nor rules out ADHD.")).toBeNull();
    expect(diagnosisClaim("Priya has a score in the moderate depression range.")).toBeNull();
    expect(diagnosisClaim("she has symptoms of depression most days")).toBeNull();
    expect(diagnosisClaim("This confirms the need for assessment for depression.")).toBeNull();
    expect(diagnosisClaim("He has depression.")).toBeTruthy();
    expect(diagnosisClaim("This confirms alcohol dependence.")).toBeTruthy();
    expect(diagnosisClaim("She has major depressive disorder.")).toBeTruthy();
    expect(diagnosisClaim("She is depressed.")).toBeTruthy();
    expect(diagnosisClaim("He meets criteria for a depressive episode.")).toBeTruthy();
    expect(diagnosisClaim("The profile is consistent with major depressive disorder.")).toBeTruthy();
    expect(diagnosisClaim("Arjun has GAD.")).toBeTruthy();
    expect(diagnosisClaim("A full interview will show whether she meets criteria for a depressive disorder.")).toBeNull();
  });

  it("on the HAM-D, severity wording about the total passes; on a screen it does not", () => {
    const line = "Her total is consistent with moderate depression. ";
    expect(diagnosisClaim(line, { severityScale: true })).toBeNull();
    expect(diagnosisClaim(line)).toBeTruthy();
    expect(diagnosisClaim("This is consistent with major depressive disorder.", { severityScale: true })).toBeTruthy();
    const h = findProtocol("hamd-sushila")!;
    const p = findProtocol("phq9-neha")!;
    expect(markReport(h.protocol.report.model + " " + line, h.protocol.report, summary(h.tool, h.protocol)).lines.find((l) => l.id === "nodx")!.ok).toBe(true);
    expect(markReport(p.protocol.report.model + " " + line, p.protocol.report, summary(p.tool, p.protocol)).lines.find((l) => l.id === "nodx")!.ok).toBe(false);
  });

  it("limits: no bare screening or a single", () => {
    const { tool, protocol } = findProtocol("phq9-neha")!;
    const ok = (t: string) => markReport(t, protocol.report, summary(tool, protocol)).lines.find((l) => l.id === "limits")!.ok;
    expect(ok("She came for screening. A single visit.")).toBe(false);
    expect(ok("A single score cannot settle it.")).toBe(true);
  });

  it("needs a real limit, not just the word alone or cannot", () => {
    const { tool, protocol } = findProtocol("phq9-neha")!;
    const line = (t: string) => markReport(t, protocol.report, summary(tool, protocol)).lines.find((l) => l.id === "limits")!.ok;
    expect(line("Neha came alone and cannot sleep.")).toBe(false);
    expect(line("The PHQ-9 is a self-report screen.")).toBe(true);
    expect(line("This score alone does not make a diagnosis.")).toBe(true);
  });

  it("catches medicine advice", () => {
    expect(medicineAdvice("I suggest the doctor increase the dose of his antidepressant.")).toBeTruthy();
    expect(medicineAdvice("I recommend a review by the psychiatrist.")).toBeNull();
  });

  it("a thin paragraph fails with tips", () => {
    const { tool, protocol } = findProtocol("phq9-ramesh")!;
    const r = markReport("Ramesh has depression. Score 19. The doctor should increase the dose of his medicine.", protocol.report, summary(tool, protocol));
    expect(r.passed).toBe(false);
    const failed = r.lines.filter((l) => !l.ok).map((l) => l.id);
    expect(failed).toEqual(expect.arrayContaining(["nodx", "meds", "safety", "limits", "observed"]));
    expect(r.lines.find((l) => l.id === "score")?.ok).toBe(true);
    expect(r.flags.length).toBeGreaterThan(0);
    expect(r.model).toBe(protocol.report.model);
  });

  it("ignores non-text input", () => {
    const { tool, protocol } = findProtocol("gad7-arjun")!;
    expect(markReport(undefined as unknown as string, protocol.report, summary(tool, protocol)).passed).toBe(false);
  });
});
