// @vitest-environment jsdom
import { cleanup, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";

vi.mock("next/navigation", async (orig) => ({ ...(await orig<typeof import("next/navigation")>()), usePathname: () => "/", useRouter: () => ({ push: () => {}, replace: () => {}, refresh: () => {} }) }));

vi.mock("server-only", () => ({}));
vi.mock("@/lib/flags", () => ({ requireFeature: async () => undefined }));
vi.mock("@/app/(dashboard)/prep/viewer", () => ({ prepViewer: async () => ({ id: "u1", learner: true }) }));
vi.mock("./written-server", () => ({ loadTries: async () => [], myReviews: async () => [], photoUrls: async () => ({}), listWritten: async () => [] }));
vi.mock("./written-actions", () => ({ loadMyTries: async () => [], cardsForDrafts: async () => [] }));
vi.mock("@/lib/history/server", () => ({ loadHistory: async () => ({ ready: true, map: new Map([["short:x", { item: "short:x", seen: 1, ok: false, at: 0, due: 0 }]]) }), requestRng: () => () => 0.5 }));

import QuestionPage from "@/app/(dashboard)/prep/written/[kind]/[id]/page";
import { AnswersPage } from "@/app/(dashboard)/prep/written/answers-page";
import { answerSections, pickerSubjects, twoParts, writtenItem, writtenPool } from "./written-items";
import { openOne } from "./written-home";

afterEach(cleanup);

describe("written questions", () => {
  it("every question has points, marks that add up and an answer", () => {
    for (const kind of ["long", "short"] as const) {
      const all = writtenPool(kind);
      expect(all.length).toBeGreaterThan(500);
      for (const x of all) {
        expect(x.points.length, x.id).toBeGreaterThan(0);
        if (x.shape !== "points") expect(x.pointMarks.reduce((a, b) => a + b, 0), x.id).toBe(x.marks);
        else expect(x.points.length, x.id).toBeGreaterThanOrEqual(5);
        expect(x.id).toMatch(/^[A-Za-z0-9._:-]{1,120}$/);
      }
    }
  }, 60_000);

  it("short answers are a real mix", () => {
    const n = (s: string) => writtenPool("short").filter((x) => x.shape === s).length;
    for (const s of ["line", "lines", "points"]) expect(n(s), s).toBeGreaterThan(100);
  });

  it("half of a one line answer gets half the marks", () => {
    expect(twoParts("It is a salt. It prevents highs and lows.")).toEqual(["It is a salt.", "It prevents highs and lows."]);
    expect(twoParts("Yes. Daily use raises the risk.")).toEqual(["Yes. Daily use raises the risk."]);
    expect(twoParts("One part has intent to die; the other part has none.")).toEqual(["One part has intent to die.", "The other part has none."]);
    expect(twoParts("Only one part here")).toEqual(["Only one part here"]);
    for (const x of writtenPool("short", { shape: "line" })) expect(x.pointMarks.join(), x.id).toBe(x.points.length === 2 ? "1,1" : "2");
  });

  it("the full answer says which points each part explains", () => {
    const x = writtenItem("long", "bio-l01-001")!;
    const covers = answerSections("long", x.id).flatMap((s) => s.covers);
    expect(new Set(covers).size).toBeGreaterThanOrEqual(x.points.length - 1);
  });

  it("opens one question that fits the choice, never the one just done", async () => {
    const id = (await openOne("u1", "long", { subject: "biological", marks: 15 }))!;
    expect(writtenItem("long", id)).toMatchObject({ subject: "biological", marks: 15 });
    expect(await openOne("u1", "long", { subject: "biological", marks: 15, not: id })).not.toBe(id);
    expect(await openOne("u1", "long", { subject: "nope" })).toBeNull();
  });

  it("the pages render, with one heading 1 and no dashes in our own words", async () => {
    for (const [kind, x] of [["long", writtenPool("long")[0]], ...(["line", "lines", "points"] as const).map((s) => ["short", writtenPool("short", { shape: s })[0]] as const)] as const) {
      render(await QuestionPage({ params: Promise.resolve({ kind, id: x.id }), searchParams: Promise.resolve({ subject: "biological" }) }));
      expect(screen.getByRole("heading", { level: 1 })).toHaveTextContent(x.question.slice(0, 20));
      expect(document.body.textContent).not.toMatch(/undefined|NaN/);
      cleanup();
    }
    render(await AnswersPage({ kind: "short" }));
    expect(screen.getByRole("button", { name: /Give me a question/ })).toBeInTheDocument();
    expect(document.body.textContent).not.toMatch(/[\u2013\u2014]/);
    expect(pickerSubjects("short").some((s) => s.id === "words")).toBe(true);
  });
});
