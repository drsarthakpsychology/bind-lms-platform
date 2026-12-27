// @vitest-environment jsdom
import { act, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";

import { filterButton, filterChoices, pickFilter } from "@/components/filters/testing";
import type { ClinicOpdAdminPaper, ClinicOpdAdminPapers } from "@/lib/app-api/contract";
import type { PapersActions } from "./board-actions";
import { filterFrom, missingState, papersHref, sizeText } from "./papers-logic";
import { PaperReview, PapersList, RemoveOldPapers } from "./papers-review";

const push = vi.fn();
const swap = vi.fn();
vi.mock("next/navigation", () => ({ useRouter: () => ({ refresh: () => undefined, push, replace: swap }), usePathname: () => "/admin/clinic/opd-board/papers", useSearchParams: () => new URLSearchParams() }));
const toast = vi.hoisted(() => Object.assign(vi.fn(), { success: vi.fn(), error: vi.fn() }));
vi.mock("sonner", () => ({ toast }));

afterEach(() => vi.clearAllMocks());

const C = "c0c0c0c0-0000-4000-8000-000000000001";
const paper = (over: Partial<ClinicOpdAdminPaper> = {}): ClinicOpdAdminPaper => ({
  id: "p1",
  kind: "case",
  version: 1,
  status: "submitted",
  bytes: 1_500_000,
  name: "Asha Rao",
  uploadedAt: "2026-12-19T05:00:00Z",
  late: false,
  reviewedAt: null,
  reviewNote: null,
  caseId: "k1",
  userId: "u1",
  roll: "V-01",
  caseDate: "2026-12-18",
  caseSource: "opd",
  dueOn: "2026-12-20",
  reviewer: null,
  ...over,
});
const data = (over: Partial<ClinicOpdAdminPapers> = {}): ClinicOpdAdminPapers => ({
  v: 1,
  cohortId: C,
  canReview: true,
  papers: [paper(), paper({ id: "p2", name: "Meera Shah", roll: "V-02", late: true })],
  cursor: null,
  missing: [{ caseId: "k9", userId: "u3", name: "Ravi Kumar", roll: "V-03", caseDate: "2026-12-10", caseSource: "offline", kind: "case", dueOn: "2026-12-12", state: "overdue" }],
  counts: { missing: 1, late: 1, waiting: 2, accepted: 0, redo: 0 },
  ...over,
});
const ok = <T,>(d: T) => ({ ok: true as const, data: d });
function actions(over: Partial<PapersActions> = {}): PapersActions {
  return {
    list: vi.fn(),
    review: vi.fn(async () => ok(paper({ status: "approved" }))),
    link: vi.fn(async () => ok({ url: "https://acc.r2.cloudflarestorage.com/x.pdf?sig=1", expiresAt: "" })),
    relink: vi.fn(),
    casesOf: vi.fn(),
    addOffline: vi.fn(),
    oldPapers: vi.fn(async () => ok({ cohortId: C, completedAt: "2022-01-01", removableFrom: "2025-01-01", eligible: true, count: 12, bytes: 9_000_000 })),
    removeOld: vi.fn(async () => ok({ removed: 12, failed: 0, left: 0 })),
    ...over,
  };
}
const filters = { cohort: C, show: "waiting", from: null, to: null };

describe("papers words", () => {
  it("filters, sizes and the address", () => {
    expect(filterFrom("nope")).toBe("waiting");
    expect(filterFrom("missing")).toBe("missing");
    expect(sizeText(1_500_000)).toBe("1.4 MB");
    expect(missingState("overdue", "2026-12-12").text).toBe("Late, was due Sat 12 Dec");
    expect(papersHref({ cohort: C, show: "waiting", paper: "p1" })).toBe(`/admin/clinic/opd-board/papers?cohort=${C}&paper=p1`);
  });
});

describe("PapersList", () => {
  it("quick filters carry their counts; search finds one student; missing papers show on Missing", async () => {
    render(<PapersList data={data()} filters={filters} today="2026-12-20" />);
    expect(filterChoices("Show")[0]).toBe("To review 2");
    // The list opens on papers to review, so the line says so though no filter is on.
    expect(screen.getByText("To review")).toBeTruthy();
    expect(filterButton().getAttribute("aria-label")).toBe("Filter");
    fireEvent.change(screen.getByPlaceholderText("Find a student"), { target: { value: "me" } });
    await waitFor(() => expect(screen.queryByText("Asha Rao")).toBeNull());
    expect(screen.getByText("Meera Shah")).toBeTruthy();
    expect(screen.queryByText("Ravi Kumar")).toBeNull();
  });

  it("Filter goes to the address of that choice, and dates are in the same panel", () => {
    render(<PapersList data={data()} filters={{ ...filters, from: "2026-12-01" }} today="2026-12-20" />);
    expect(screen.getByText("To review, From 1 Dec 2026")).toBeTruthy();
    pickFilter(/^Late/);
    expect(push).toHaveBeenCalledWith(papersHref({ cohort: C, show: "late", from: "2026-12-01" }));
  });

  it("Missing lists cases with no paper and the late date", () => {
    render(<PapersList data={data({ papers: [] })} filters={{ ...filters, show: "missing" }} today="2026-12-20" />);
    expect(screen.getByText("Ravi Kumar")).toBeTruthy();
    expect(screen.getByText("Late, was due Sat 12 Dec")).toBeTruthy();
  });
});

describe("PaperReview", () => {
  it("opens the PDF from the private link and accepts, then moves to the next paper", async () => {
    const a = actions();
    const d = data();
    render(<PaperReview paper={d.papers[0]} list={d.papers} filters={filters} query={null} write actions={a} today="2026-12-20" />);
    await waitFor(() => expect(screen.getByTitle("Case paper of Asha Rao").getAttribute("src")).toContain("r2.cloudflarestorage.com"));
    expect(a.link).toHaveBeenCalledWith("p1", false);
    expect(screen.getByText("1 of 2")).toBeTruthy();
    await act(async () => fireEvent.click(screen.getByRole("button", { name: "Accept" })));
    expect(a.review).toHaveBeenCalledWith("p1", { decision: "approve" });
    expect(swap).toHaveBeenCalledWith(`/admin/clinic/opd-board/papers?cohort=${C}&paper=p2`);
  });

  it("asking for changes needs a note that says what to change", async () => {
    const a = actions();
    const d = data();
    render(<PaperReview paper={d.papers[0]} list={d.papers} filters={filters} query={null} write actions={a} today="2026-12-20" />);
    await act(async () => fireEvent.click(screen.getByRole("button", { name: "Ask for changes" })));
    expect(a.review).not.toHaveBeenCalled();
    expect(screen.getByRole("alert").textContent).toBe("Write what the student should change.");
    fireEvent.change(screen.getByPlaceholderText("Note for the student"), { target: { value: "Page 2 is missing." } });
    await act(async () => fireEvent.click(screen.getByRole("button", { name: "Ask for changes" })));
    expect(a.review).toHaveBeenCalledWith("p1", { decision: "changes", note: "Page 2 is missing." });
  });

  it("without the review permission (or a completed cohort): no decision buttons", () => {
    const d = data();
    render(<PaperReview paper={d.papers[0]} list={d.papers} filters={filters} query={null} write={false} actions={actions()} today="2026-12-20" />);
    expect(screen.queryByRole("button", { name: "Accept" })).toBeNull();
  });
});

describe("RemoveOldPapers", () => {
  it("lists the count first, confirms with that count, and sends it", async () => {
    const a = actions();
    render(<RemoveOldPapers cohortId={C} actions={a} />);
    const details = screen.getByText("Remove old papers").closest("details")!;
    await act(async () => {
      details.open = true;
      fireEvent(details, new Event("toggle"));
    });
    expect(await screen.findByRole("button", { name: "Remove 12 papers" })).toBeTruthy();
    fireEvent.click(screen.getByRole("button", { name: "Remove 12 papers" }));
    await act(async () => fireEvent.click(await screen.findByRole("button", { name: "Remove 12" })));
    expect(a.removeOld).toHaveBeenCalledWith(C, 12);
  });
});
