// @vitest-environment jsdom
import { act, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

import type { ClinicMyOpdCases, ClinicMyOpdPlan, ClinicOpdCase } from "@/lib/app-api/contract";
import { AvailabilityForm, monthsOf, stretchText } from "./availability-form";
import { CasePapers, canUpload, newId, stateText } from "./case-papers";
import { OpdHomeCard, OpdPlanCard, TENTATIVE, casesText, homeCardOf, papersLine, statusLine } from "./opd-plan-card";
import { NOT_PDF, checkPdf, startsLikePdf, uploadPaper } from "./paper-upload";

const refresh = vi.fn();
vi.mock("next/navigation", () => ({ useRouter: () => ({ refresh, push: () => undefined }) }));

const DASH = /[\u2013\u2014]/;

const plan = (over: Partial<ClinicMyOpdPlan> = {}): ClinicMyOpdPlan => ({
  status: "scheduled",
  tentative: true,
  duration: { key: "1m", weeks: null, label: "1 month" },
  startDate: "2026-12-07",
  endDate: "2027-01-05",
  shift: "morning",
  upcoming: [
    { assignmentId: "a1", date: "2026-12-22", batch: "morning", start: "11:00", end: "14:00", pinned: false, teamMates: 2 },
    { assignmentId: "a2", date: "2026-12-26", batch: "morning", start: "11:00", end: "14:00", pinned: false, teamMates: 0 },
  ],
  cases: { done: 4, offline: 1, required: 7, remaining: 3 },
  papers: { due: 1, overdue: 1, changes: 0 },
  updates: [{ id: "e1", at: "2026-12-19T10:00:00Z", text: "Your OPD day moved earlier. Was: Sat 26 Dec, morning. Now: Tue 22 Dec, morning." }],
  availability: { shift: "morning", durationKey: "1m", durationWeeks: null, away: ["2026-12-24"], blocked: ["2026-12-28"], canEdit: true, canEditDetails: false, editableFrom: "2026-12-22", openDates: ["2026-12-21", "2026-12-22", "2026-12-23", "2026-12-24", "2026-12-26", "2026-12-28"] },
  ...over,
});

describe("My OPD card", () => {
  it("next day with its time, cases, papers, upcoming days and changes; says it can change; no dashes", () => {
    const { container } = render(<OpdPlanCard plan={plan()} />);
    expect(screen.getByText(TENTATIVE)).toBeTruthy();
    expect(screen.getByText("Tuesday 22 Dec, morning, 11 am to 2 pm")).toBeTruthy();
    expect(screen.getByText(/4 of 7 cases done. 3 to go. 1 done offline./)).toBeTruthy();
    expect(screen.getByText("Case papers to upload: 2 (1 late).")).toBeTruthy();
    expect(screen.getByText("2 from your team")).toBeTruthy();
    expect(screen.getByText(/Was: Sat 26 Dec, morning/)).toBeTruthy();
    expect(container.textContent).not.toMatch(DASH);
  });

  it("each status has one plain line", () => {
    expect(statusLine("not_started", { startDate: "2027-01-18", required: 7 })).toBe("Your OPD starts on Monday 18 Jan. Your days will show here before then.");
    expect(statusLine("waiting", { startDate: null, required: 7 })).toMatch(/as soon as there is room/);
    expect(statusLine("finished", { startDate: null, required: 7 })).toBe("You have finished all 7 cases. No more OPD days are needed.");
    expect(statusLine("on_hold", { startDate: null, required: 7 })).toBe("Your OPD is on hold. The admin will let you know.");
    expect(statusLine("scheduled", { startDate: null, required: 7 })).toBeNull();
    expect(casesText({ done: 7, required: 7, remaining: 0 })).toBe("All 7 cases done.");
    expect(papersLine({ due: 0, overdue: 0, changes: 0 })).toBeNull();
    render(<OpdPlanCard plan={plan({ status: "needs_details", upcoming: [] })} onFillIn="#opd-availability" />);
    expect(screen.getByRole("link", { name: "Fill in" }).getAttribute("href")).toBe("#opd-availability");
  });

  it("the Home card: next day, cases and papers, one link to OPD", () => {
    render(<OpdHomeCard plan={homeCardOf(plan())} />);
    expect(screen.getByRole("link").getAttribute("href")).toBe("/opd");
    expect(screen.getByText("Next: Tue 22 Dec, morning, 11 am to 2 pm")).toBeTruthy();
    expect(screen.getByText(/Papers to upload: 2/)).toBeTruthy();
  });
});

describe("availability form", () => {
  it("dates are Monday to Saturday by month; dates away are tapped and saved from the first changeable date", async () => {
    const m = monthsOf(["2026-12-21", "2026-12-22", "2026-12-26", "2026-12-28", "2027-01-02"]);
    expect(m.map((x) => x.label)).toEqual(["December 2026", "January 2027"]);
    expect(m[0].weeks[0]).toEqual(["2026-12-21", "2026-12-22", null, null, null, "2026-12-26"]);
    const save = vi.fn(async () => ({ ok: true as const, data: null }));
    render(<AvailabilityForm a={plan().availability} save={save} />);
    expect(screen.getByText(/Ask the admin to change it/)).toBeTruthy();
    expect((screen.getByRole("button", { name: /Mon 21 Dec/ }) as HTMLButtonElement).disabled).toBe(true);
    expect((screen.getByRole("button", { name: /Mon 28 Dec, set by the admin/ }) as HTMLButtonElement).disabled).toBe(true);
    fireEvent.click(screen.getByRole("button", { name: /Sat 26 Dec/ }));
    await act(async () => fireEvent.click(screen.getByRole("button", { name: "Save" })));
    expect(save).toHaveBeenCalledWith({ away: ["2026-12-24", "2026-12-26"] });
    expect(screen.getByRole("status").textContent).toMatch(/^Saved\./);
  });

  it("the first time: only morning or evening is needed before saving; the length is never asked", async () => {
    const save = vi.fn(async () => ({ ok: true as const, data: null }));
    render(<AvailabilityForm a={{ ...plan().availability, shift: null, durationKey: null, canEditDetails: true }} save={save} />);
    await act(async () => fireEvent.click(screen.getByRole("button", { name: "Save" })));
    expect(screen.getByRole("alert").textContent).toBe("Choose morning or evening.");
    expect(screen.queryByText(/internship/i)).toBeNull();
    fireEvent.click(screen.getByRole("button", { name: "Either" }));
    await act(async () => fireEvent.click(screen.getByRole("button", { name: "Save" })));
    expect(save).toHaveBeenCalledWith({ shift: "both", away: ["2026-12-24"] });
  });
});

const pdf = (bytes = 2000, name = "case.pdf") => new File([new TextEncoder().encode("%PDF-1.7\n"), new Uint8Array(bytes)], name, { type: "application/pdf" });
const kase = (over: Partial<ClinicOpdCase> = {}): ClinicOpdCase => ({
  id: "k1",
  source: "opd",
  completion: "completed",
  date: "2026-12-18",
  label: null,
  assignmentId: "a0",
  paperDueOn: "2026-12-20",
  papers: [{ kind: "case", state: "pending", current: null }],
  history: [],
  ...over,
});

describe("case paper upload", () => {
  it("checks the file first: a PDF, not too big", async () => {
    expect(startsLikePdf(new TextEncoder().encode("%PDF-1.4"))).toBe(true);
    expect(await checkPdf(pdf(), 15 * 1024 * 1024)).toBeNull();
    expect(await checkPdf(new File([new Uint8Array(10)], "scan.jpg", { type: "image/jpeg" }), 1e7)).toBe(NOT_PDF);
    expect(await checkPdf(new File([new TextEncoder().encode("hello")], "fake.pdf", { type: "application/pdf" }), 1e7)).toBe(NOT_PDF);
    expect(await checkPdf(pdf(3 * 1024 * 1024), 1024 * 1024)).toBe("This file is too big. The most is 1 MB.");
  });

  it("a dropped line keeps the same upload: the retry sends the same clientId", async () => {
    const start = vi.fn(async () => ({ ok: true as const, data: { paperId: "p1", uploadUrl: "https://r2/x", method: "PUT" as const, headers: { "Content-Type": "application/pdf" }, expiresAt: "", maxBytes: 1e7 } }));
    const finish = vi.fn(async () => ({ ok: true as const, data: { paper: {} as never, case: {} as never } }));
    let n = 0;
    const put = vi.fn(async () => {
      n++;
      if (n === 1) throw new Error("network");
      return 200;
    });
    const go = () => uploadPaper({ file: pdf(), caseId: "k1", kind: "case", clientId: "11111111-1111-4111-8111-111111111111", maxBytes: 1e7, start, finish, put, onProgress: () => undefined, signal: new AbortController().signal });
    const first = await go();
    expect(first).toMatchObject({ ok: false, error: /Check your connection and press Try again/ });
    const second = await go();
    expect(second.ok).toBe(true);
    expect(start.mock.calls.map((c) => (c as unknown as [string, { clientId: string }])[1].clientId)).toEqual(["11111111-1111-4111-8111-111111111111", "11111111-1111-4111-8111-111111111111"]);
    expect(finish).toHaveBeenCalledWith("p1");
  });

  it("each state has its words and one action; upload shows progress then waits for review", async () => {
    expect(stateText({ kind: "case", state: "overdue", current: null }, "2026-12-20").text).toBe("Late. Upload it as soon as you can.");
    expect(stateText({ kind: "case", state: "changes_requested", current: { id: "p", kind: "case", version: 1, status: "changes_requested", bytes: 1, name: null, uploadedAt: null, late: false, reviewedAt: null, reviewNote: "Page 2 missing" } }, null).text).toBe("Needs changes: Page 2 missing");
    expect(canUpload({ kind: "case", state: "approved", current: null })).toBe(false);

    let progress: ((loaded: number) => void) | null = null;
    let release: ((s: number) => void) | null = null;
    const put = vi.fn((_u: string, _f: Blob, _h: Record<string, string>, onProgress: (l: number) => void) => {
      progress = onProgress;
      return new Promise<number>((r) => (release = r));
    });
    const data: ClinicMyOpdCases = { v: 1, cohortId: "c", maxBytes: 15 * 1024 * 1024, kinds: ["case"], cases: [kase(), kase({ id: "k2", source: "offline", completion: "void" })] };
    const actions = {
      start: vi.fn(async () => ({ ok: true as const, data: { paperId: "p1", uploadUrl: "https://r2/x", method: "PUT" as const, headers: { "Content-Type": "application/pdf" }, expiresAt: "", maxBytes: 1e7 } })),
      finish: vi.fn(async () => ({ ok: true as const, data: { paper: {} as never, case: {} as never } })),
      link: vi.fn(),
      takeBack: vi.fn(),
    };
    const { container } = render(<CasePapers data={data} actions={actions} put={put} />);
    expect(screen.getAllByRole("listitem")).toHaveLength(1);
    expect(screen.getByText("Due by Sun 20 Dec")).toBeTruthy();
    const file = pdf();
    await act(async () => {
      fireEvent.change(container.querySelector('input[type="file"]')!, { target: { files: [file] } });
    });
    await waitFor(() => expect(put).toHaveBeenCalled());
    await act(async () => progress!(file.size / 2));
    expect(screen.getByText("Uploading 50%")).toBeTruthy();
    await act(async () => release!(200));
    expect(await screen.findByText("Uploaded. Waiting for review.")).toBeTruthy();
    expect(actions.finish).toHaveBeenCalledWith("p1");
    expect(container.textContent).not.toMatch(DASH);
  });

  it("not a PDF: says so and sends nothing", async () => {
    const actions = { start: vi.fn(), finish: vi.fn(), link: vi.fn(), takeBack: vi.fn() };
    const { container } = render(<CasePapers data={{ v: 1, cohortId: "c", maxBytes: 1e7, kinds: ["case"], cases: [kase()] }} actions={actions} put={vi.fn()} />);
    await act(async () => {
      fireEvent.change(container.querySelector('input[type="file"]')!, { target: { files: [new File([new Uint8Array(5)], "photo.jpg", { type: "image/jpeg" })] } });
    });
    expect(await screen.findByText(NOT_PDF)).toBeTruthy();
    expect(actions.start).not.toHaveBeenCalled();
  });
});

describe("upload ids", () => {
  it("are valid v4 UUIDs even without crypto.randomUUID", () => {
    const V4 = /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/;
    expect(newId()).toMatch(V4);
    const real = crypto.randomUUID;
    Object.defineProperty(crypto, "randomUUID", { value: undefined, configurable: true });
    try {
      const ids = Array.from({ length: 50 }, newId);
      for (const id of ids) expect(id).toMatch(V4);
      expect(new Set(ids).size).toBe(50);
    } finally {
      Object.defineProperty(crypto, "randomUUID", { value: real, configurable: true });
    }
  });
});

describe("away for a week or more", () => {
  const ranges = [
    { id: "r1", from: "2027-01-04", to: "2027-02-10", days: 38, status: "pending" as const, reason: null, byAdmin: false, createdAt: "" },
    { id: "r2", from: "2026-12-28", to: "2027-01-02", days: 6, status: "approved" as const, reason: null, byAdmin: true, createdAt: "" },
  ];
  it("saves a first and last day in one go; a long stretch says it waits for the admin; each shows as one line", async () => {
    expect(stretchText(ranges[0])).toBe("Mon 4 Jan to Wed 10 Feb (38 days)");
    const add = vi.fn(async () => ({ ok: true as const, data: { range: ranges[0] } }));
    const remove = vi.fn(async () => ({ ok: true as const, data: null }));
    const { container } = render(<AvailabilityForm a={{ ...plan().availability, ranges, maxRangeDays: 31 }} save={vi.fn()} stretch={{ add, remove }} />);
    expect(screen.getByText("Mon 4 Jan to Wed 10 Feb (38 days)")).toBeTruthy();
    expect(screen.getByText("Waiting for the admin's OK")).toBeTruthy();
    expect(screen.getByText("Set by the admin")).toBeTruthy();
    fireEvent.change(screen.getByLabelText("First day"), { target: { value: "2027-01-04" } });
    fireEvent.change(screen.getByLabelText("Last day"), { target: { value: "2027-02-10" } });
    await act(async () => fireEvent.click(screen.getByRole("button", { name: "Save 38 days" })));
    expect(add).toHaveBeenCalledWith({ from: "2027-01-04", to: "2027-02-10" });
    expect(screen.getByRole("status").textContent).toMatch(/needs the admin's OK/);
    await act(async () => fireEvent.click(screen.getAllByRole("button", { name: "Remove" })[0]));
    expect(remove).toHaveBeenCalledWith("r1");
    expect(container.textContent).not.toMatch(DASH);
  });

  it("on the calendar: tap a first and a last day for a stretch, single days show as chips that come off, locked says ask the admin", async () => {
    const add = vi.fn(async () => ({ ok: true as const, data: { range: null } }));
    const save = vi.fn(async () => ({ ok: true as const, data: null }));
    const { unmount } = render(<AvailabilityForm a={{ ...plan().availability, maxRangeDays: 366 }} save={save} stretch={{ add, remove: vi.fn() }} />);
    expect(screen.getByRole("button", { name: "Remove Thu 24 Dec" })).toBeTruthy();
    fireEvent.click(screen.getByRole("button", { name: "A stretch of days" }));
    fireEvent.click(screen.getByRole("button", { name: /Wed 23 Dec/ }));
    fireEvent.click(screen.getByRole("button", { name: /Sat 26 Dec/ }));
    await act(async () => fireEvent.click(screen.getByRole("button", { name: "Save 4 days" })));
    expect(add).toHaveBeenCalledWith({ from: "2026-12-23", to: "2026-12-26" });
    fireEvent.click(screen.getByRole("button", { name: "Remove Thu 24 Dec" }));
    await act(async () => fireEvent.click(screen.getByRole("button", { name: "Save" })));
    expect(save).toHaveBeenCalledWith({ away: [] });
    unmount();
    render(<AvailabilityForm a={{ ...plan().availability, canEdit: false, locked: true }} save={save} />);
    expect(screen.getByText("Choices are locked. Ask the admin to change.")).toBeTruthy();
    expect(screen.queryByRole("button", { name: "Save" })).toBeNull();
  });

  it("a reversed or too early stretch says what to do and sends nothing", async () => {
    const add = vi.fn();
    render(<AvailabilityForm a={plan().availability} save={vi.fn()} stretch={{ add, remove: vi.fn() }} />);
    fireEvent.change(screen.getByLabelText("First day"), { target: { value: "2026-12-30" } });
    fireEvent.change(screen.getByLabelText("Last day"), { target: { value: "2026-12-24" } });
    await act(async () => fireEvent.click(screen.getByRole("button", { name: "Save these days" })));
    expect(screen.getByRole("alert").textContent).toBe("The last day is before the first day. Swap them.");
    fireEvent.change(screen.getByLabelText("First day"), { target: { value: "2026-12-21" } });
    fireEvent.change(screen.getByLabelText("Last day"), { target: { value: "2026-12-24" } });
    await act(async () => fireEvent.click(screen.getByRole("button", { name: /Save 4 days/ })));
    expect(screen.getByRole("alert").textContent).toMatch(/cannot be changed now/);
    // Before the update (no ranges yet): more than 31 days is not sent.
    fireEvent.change(screen.getByLabelText("First day"), { target: { value: "2026-12-22" } });
    fireEvent.change(screen.getByLabelText("Last day"), { target: { value: "2027-02-22" } });
    await act(async () => fireEvent.click(screen.getByRole("button", { name: /Save 63 days/ })));
    expect(screen.getByRole("alert").textContent).toBe("Pick up to 31 days for now, or ask the admin.");
    expect(add).not.toHaveBeenCalled();
  });
});
