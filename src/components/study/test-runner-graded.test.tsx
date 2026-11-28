// @vitest-environment jsdom
/**
 * Module tests (the certificate's) are marked on the server: the browser gets
 * the questions without answers, sends one sitting per Submit, and shows the
 * score and answers the server sends back.
 */
import { act, cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, beforeAll, describe, expect, it, vi } from "vitest";
import { resetHistoryCache, setHistoryTransport } from "@/lib/history/client";
import { mcqKey, withoutAnswers, type ModuleTestGrade } from "@/lib/study/test-grade";
import type { Mcq } from "@/lib/study/types";
import { TestRunner } from "./interactive";

beforeAll(() => {
  window.matchMedia = ((q: string) => ({ matches: false, media: q, addEventListener() {}, removeEventListener() {}, addListener() {}, removeListener() {} })) as unknown as typeof window.matchMedia;
  Element.prototype.scrollIntoView = () => {};
  setHistoryTransport({ load: async () => ({ owner: null, rows: [] }), record: async () => ({}) });
});
afterEach(() => {
  cleanup();
  window.localStorage.clear();
  resetHistoryCache();
});

const full: Mcq[] = ["Alpha", "Bravo"].map((q) => ({ q: `${q} question?`, options: ["one", "two", "three"], answer: 1, why: `${q} because` }));
const review = (picks: Record<string, number>) => full.map((m) => ({ key: mcqKey("mod", m), answer: m.answer, correct: picks[mcqKey("mod", m)] === m.answer, why: m.why ?? null }));

async function sitAll(pick: string) {
  fireEvent.click(screen.getByRole("button", { name: /Start/ }));
  for (;;) {
    fireEvent.click(screen.getByRole("radio", { name: new RegExp(pick) }));
    const submit = screen.queryByRole("button", { name: "Submit" });
    if (submit) return submit;
    fireEvent.click(screen.getByRole("button", { name: /Next/ }));
  }
}

describe("server-graded module test", () => {
  it("shows no answer before Submit, sends once on a double tap, then shows the server's marks", async () => {
    let resolve: (r: ModuleTestGrade) => void = () => {};
    const grade = vi.fn((_m: string, picks: Record<string, number>) => new Promise<ModuleTestGrade>((r) => (resolve = () => r({ ok: true, right: 1, total: 2, review: review(picks) }))));
    render(<TestRunner items={withoutAnswers(full)} moduleId="mod" grade={grade} />);
    expect(screen.queryByText(/because/)).toBeNull();
    // Picks "two" (right) on the first and "one" on the second.
    fireEvent.click(screen.getByRole("button", { name: /Start/ }));
    fireEvent.click(screen.getByRole("radio", { name: /two/ }));
    fireEvent.click(screen.getByRole("button", { name: /Next/ }));
    fireEvent.click(screen.getByRole("radio", { name: /one/ }));
    const submit = screen.getByRole("button", { name: "Submit" });
    fireEvent.click(submit);
    fireEvent.click(submit);
    expect(grade).toHaveBeenCalledTimes(1);
    expect(screen.getByRole("button", { name: "Marking…" })).toBeDisabled();
    await act(async () => resolve({ ok: true }));
    expect(screen.getByText("1 / 2")).toBeInTheDocument();
    expect(screen.getByText("Alpha because")).toBeInTheDocument();
  });

  it("keeps the sitting and lets the student submit again when marking fails", async () => {
    const grade = vi.fn<(m: string, p: Record<string, number>) => Promise<ModuleTestGrade>>().mockResolvedValueOnce({ ok: false, limited: true }).mockImplementation(async (_m, picks) => ({ ok: true, right: 2, total: 2, review: review(picks) }));
    render(<TestRunner items={withoutAnswers(full)} moduleId="mod" grade={grade} />);
    const submit = await sitAll("two");
    await act(async () => void fireEvent.click(submit));
    expect(screen.getByRole("alert")).toHaveTextContent(/Wait a minute/);
    await act(async () => void fireEvent.click(screen.getByRole("button", { name: "Submit" })));
    expect(grade).toHaveBeenCalledTimes(2);
    expect(screen.getByText("2 / 2")).toBeInTheDocument();
  });
});
