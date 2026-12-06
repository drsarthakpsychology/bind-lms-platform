// @vitest-environment jsdom
import { fireEvent, render, screen, waitFor, within } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { findProtocol, toolById } from "@/lib/testing/tools";
import { allKeyed, checkFields, convertSheet, scoreSheet, summary } from "@/lib/testing/score";
import { markReport } from "@/lib/testing/rubric";
import { convertPublic, interpretPublic, toolPublic } from "@/lib/testing/split";

/*
 * The server actions, run in-process without sign-in (the real ones add the
 * session check and the history write around exactly these calls).
 */
vi.mock("@/app/(dashboard)/practice/testing/actions", () => ({
  checkAdministration: async (toolId: string, answers: Record<string, string>) => {
    const t = toolById(toolId)!;
    const rows = t.checks.map((c) => ({ id: c.id, label: c.prompt, given: answers[c.id] ?? null, answer: c.options.find((o) => o.id === c.answer)!.text, ok: answers[c.id] === c.answer, why: c.why }));
    const right = rows.filter((r) => r.ok).length;
    return { right, of: rows.length, rows, passed: right === rows.length };
  },
  checkScoring: async (id: string, given: Record<string, unknown>) => {
    const f = findProtocol(id)!;
    return { result: checkFields(allKeyed(scoreSheet(f.tool, f.protocol)), given), next: convertPublic(f.tool, f.protocol) };
  },
  checkConversion: async (id: string, given: Record<string, unknown>) => {
    const f = findProtocol(id)!;
    return { result: checkFields(convertSheet(f.tool, f.protocol).fields, given), next: interpretPublic(f.protocol) };
  },
  checkInterpretation: async (id: string, choice: string) => {
    const f = findProtocol(id)!;
    const o = f.protocol.interpret.options;
    return { ok: Boolean(o.find((x) => x.id === choice)?.ok), picked: choice, rows: o.map((x) => ({ id: x.id, text: x.text, ok: x.ok, why: x.why })) };
  },
  checkReport: async (id: string, text: string) => {
    const f = findProtocol(id)!;
    return markReport(text, f.protocol.report, summary(f.tool, f.protocol));
  },
  loadStep: async () => null,
}));

import { TestingTool } from "./testing-tool";

beforeEach(() => {
  window.localStorage.clear();
  window.scrollTo = () => undefined;
});

describe("Testing Lab tool", () => {
  it("runs a case from scoring to the model paragraph", async () => {
    const tool = toolPublic(toolById("phq9")!);
    render(<TestingTool tool={tool} rows={[]} />);
    expect(screen.getByRole("heading", { name: /Give the test/ })).toBeInTheDocument();

    fireEvent.click(screen.getByRole("button", { name: /Neha, tired all the time/ }));
    expect(await screen.findByRole("heading", { name: "Neha, tired all the time" })).toBeInTheDocument();
    // Later steps are shut until scoring is checked.
    expect(screen.getByRole("button", { name: /Convert/ })).toBeDisabled();

    // Score: get item 1 right, leave the rest, check.
    const item1 = screen.getByRole("spinbutton", { name: /Little interest or pleasure/ });
    fireEvent.change(item1, { target: { value: "2" } });
    fireEvent.click(screen.getByRole("button", { name: "Check my scoring" }));
    expect(await screen.findByText(/1 of 11 right/)).toBeInTheDocument();
    expect(screen.getAllByText("Right").length).toBeGreaterThanOrEqual(1);
    expect(screen.getAllByText(/Answer: 13/).length).toBe(1);

    // Convert: the real bands appear, choose one, check.
    fireEvent.click(screen.getByRole("button", { name: "Convert the score" }));
    expect(await screen.findByText("Severity bands")).toBeInTheDocument();
    fireEvent.click(within(screen.getByRole("radiogroup", { name: /Band for a total of 13/ })).getByRole("radio", { name: "Moderate" }));
    fireEvent.click(screen.getByRole("button", { name: "Check" }));
    expect(await screen.findByText(/1 of 1 right/)).toBeInTheDocument();

    // Interpret, then report.
    fireEvent.click(screen.getByRole("button", { name: "Interpret and report" }));
    fireEvent.click(await screen.findByRole("radio", { name: /Neha has major depressive disorder/ }));
    fireEvent.click(screen.getByRole("button", { name: "Check my reading" }));
    expect(await screen.findByText(/Not that one/)).toBeInTheDocument();
    expect(screen.getByText(/A screening score cannot make a diagnosis/)).toBeInTheDocument();

    const box = screen.getByRole("textbox", { name: "Write the report paragraph" });
    fireEvent.change(box, { target: { value: "Neha has depression. Score 13." } });
    fireEvent.click(screen.getByRole("button", { name: "Check my paragraph" }));
    expect(await screen.findByText("A model paragraph")).toBeInTheDocument();
    expect(screen.getByText(/No diagnosis from a score alone/)).toBeInTheDocument();
    // The draft is kept on this device.
    expect(window.localStorage.getItem("vibha-testing-draft:phq9:phq9-neha")).toContain("Score 13");
  });

  it("marks the administration checks", async () => {
    const tool = toolPublic(toolById("gad7")!);
    render(<TestingTool tool={tool} rows={[]} />);
    const check = screen.getByRole("button", { name: "Check my answers" });
    expect(check).toBeDisabled();
    for (const c of tool.checks) {
      const group = screen.getByRole("group", { name: new RegExp(c.prompt.slice(0, 20).replace(/[.*+?^${}()|[\]\\]/g, "\\$&")) });
      fireEvent.click(within(group).getAllByRole("radio")[0]);
    }
    fireEvent.click(check);
    await waitFor(() => expect(screen.getByText(/of 3 right/)).toBeInTheDocument());
  });

  it("opening a step answers at once, and a failed load says so", async () => {
    const tool = toolPublic(toolById("phq9")!);
    const rows = [{ item: "phq9-neha:score", seen: 1, ok: true, at: Date.now(), due: null }];
    render(<TestingTool tool={tool} rows={rows} initialCase="phq9-neha" />);
    fireEvent.click(await screen.findByRole("button", { name: /Convert/ }));
    expect(screen.getByText("Opening")).toBeInTheDocument();
    expect(await screen.findByText("Could not load. Try again.")).toBeInTheDocument();
    expect(screen.queryByText(/Score this case first/)).toBeNull();
  });

  it("a case is Done once every step is marked, with a note when the first report needed work", () => {
    const tool = toolPublic(toolById("phq9")!);
    const row = (item: string, ok: boolean) => ({ item, seen: 1, ok, at: Date.now(), due: null });
    const rows = [
      ...["score", "convert", "interpret"].map((s) => row(`phq9-neha:${s}`, true)),
      row("phq9-neha:report", false),
      ...["score", "convert", "interpret", "report"].map((s) => row(`phq9-ramesh:${s}`, true)),
      row("phq9-fatima:score", false),
    ];
    render(<TestingTool tool={tool} rows={rows} />);
    const neha = screen.getByRole("button", { name: /Neha, tired all the time/ });
    expect(within(neha).getByText("Done")).toBeInTheDocument();
    expect(within(neha).getByText("First try: needs work")).toBeInTheDocument();
    const ramesh = screen.getByRole("button", { name: /Ramesh, at the diabetes clinic/ });
    expect(within(ramesh).getByText("Done")).toBeInTheDocument();
    expect(within(ramesh).queryByText("First try: needs work")).toBeNull();
    expect(within(screen.getByRole("button", { name: /Fatima/ })).getByText("Started")).toBeInTheDocument();
  });

  it("shows practice tables with the practice line", async () => {
    const tool = toolPublic(toolById("digit-span")!);
    render(<TestingTool tool={tool} rows={[]} initialCase="ds-rohan" />);
    fireEvent.click(await screen.findByRole("button", { name: "Check my scoring" }));
    fireEvent.click(await screen.findByRole("button", { name: "Convert the score" }));
    expect((await screen.findAllByText("Practice numbers. Not for real use.")).length).toBeGreaterThanOrEqual(1);
  });
});
