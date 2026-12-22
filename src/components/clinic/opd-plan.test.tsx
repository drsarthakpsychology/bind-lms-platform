// @vitest-environment jsdom
import { act, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

import type { ClinicMyOpdCases, ClinicMyOpdPlan, ClinicOpdCase } from "@/lib/app-api/contract";
import { AvailabilityForm, monthsOf, stretchText } from "./availability-form";
import { CasePapers, WRONG_TYPE, canUpload, newId, stateText } from "./case-papers";
import { OpdHomeCard, OpdPlanCard, TENTATIVE, casesText, homeCardOf, namesLine, papersLine, statusLine } from "./opd-plan-card";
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

  it("shows teammate names when the server sends them, and falls back to the count otherwise", () => {
    render(
      <OpdPlanCard
        plan={plan({
          upcoming: [
            { assignmentId: "a1", date: "2026-12-22", batch: "morning", start: "11:00", end: "14:00", pinned: false, teamMates: 2, teamMateNames: ["Riya", "Aman"] },
            { assignmentId: "a2", date: "2026-12-26", batch: "morning", start: "11:00", end: "14:00", pinned: false, teamMates: 3 },
          ],
        })}
      />,
    );
    expect(screen.getByText("With Riya and Aman")).toBeTruthy();
    expect(screen.getByText("3 from your team")).toBeTruthy();
  });

  it("namesLine joins names in plain English", () => {
    expect(namesLine([])).toBe("");
    expect(namesLine(["Riya"])).toBe("Riya");
    expect(namesLine(["Riya", "Aman"])).toBe("Riya and Aman");
    expect(namesLine(["Riya", "Aman", "Priya"])).toBe("Riya, Aman and Priya");
    expect(namesLine(["Riya", "Aman", "Priya", "Dev"])).toBe("Riya, Aman, Priya and 1 more");
  });

  it("each status has one plain line", () => {
    expect(statusLine("not_started", { startDate: "2027-01-18", required: 7 })).toBe("Your OPD starts on Monday 18 Jan. Your days will show here before then.");
    expect(statusLine("waiting", { startDate: null, required: 7 })).toBe("Your OPD days show here once the schedule is published.");
    expect(statusLine("finished", { startDate: null, required: 7 })).toBe("You have finished all 7 cases. No more OPD days are needed.");
    expect(statusLine("on_hold", { startDate: null, required: 7 })).toBe("Your OPD is on hold. The admin will let you know.");
    expect(statusLine("scheduled", { startDate: null, required: 7 })).toBeNull();
    expect(casesText({ done: 7, required: 7, remaining: 0 })).toBe("All 7 cases done.");
    expect(papersLine({ due: 0, overdue: 0, changes: 0 })).toBeNull();
    render(<OpdPlanCard plan={plan({ status: "needs_details", upcoming: [] })} onFillIn="/opd?view=availability" />);
    expect(screen.getByRole("link", { name: "Fill in" }).getAttribute("href")).toBe("/opd?view=availability");
  });

  it("the Home card: next day, cases and papers, one link to OPD", () => {
    render(<OpdHomeCard plan={homeCardOf(plan())} />);
    expect(screen.getByRole("link").getAttribute("href")).toBe("/opd");
    expect(screen.getByText("Next: Tue 22 Dec, morning, 11 am to 2 pm")).toBeTruthy();
    expect(screen.getByText(/Papers to upload: 2/)).toBeTruthy();
  });
});

const day = (re: RegExp) => screen.getByRole("button", { name: re });

describe("availability form", () => {
  it("dates you cannot come first, then morning or evening, then Save", () => {
    const { container } = render(<AvailabilityForm a={{ ...plan().availability, shift: null, canEditDetails: true }} save={vi.fn()} />);
    const away = container.querySelector('[data-testid="avail-sec-away"]')!;
    const time = container.querySelector('[data-testid="avail-sec-time"]')!;
    const save = screen.getByRole("button", { name: "Save" });
    expect(away.compareDocumentPosition(time) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
    expect(time.compareDocumentPosition(save) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
    expect(screen.getByRole("radio", { name: "One day at a time" }).getAttribute("aria-checked")).toBe("true");
    expect(screen.getByRole("radio", { name: "Several days in a row" })).toBeTruthy();
    expect(container.textContent).not.toMatch(DASH);
  });

  it("only OPD dates from the first changeable date can be tapped; single days save as before", async () => {
    const m = monthsOf(["2026-12-21", "2026-12-22", "2026-12-26", "2026-12-28", "2027-01-02"]);
    expect(m.map((x) => x.label)).toEqual(["December 2026", "January 2027"]);
    const save = vi.fn(async () => ({ ok: true as const, data: null }));
    render(<AvailabilityForm a={plan().availability} save={save} />);
    expect(screen.getByText(/Ask the admin to change it/)).toBeTruthy();
    // Before the first changeable date, a Sunday, a day the admin blocked: not buttons.
    expect(screen.queryByRole("button", { name: /^21 Dec/ })).toBeNull();
    expect(screen.queryByRole("button", { name: /^27 Dec/ })).toBeNull();
    expect(screen.queryByRole("button", { name: /^28 Dec/ })).toBeNull();
    fireEvent.click(day(/^26 Dec/));
    fireEvent.click(day(/^22 Dec/));
    fireEvent.click(day(/^22 Dec/)); // tapped again: off
    expect(day(/^26 Dec/).getAttribute("aria-pressed")).toBe("true");
    expect(screen.getByText("2 days away")).toBeTruthy();
    await act(async () => fireEvent.click(screen.getByRole("button", { name: "Save" })));
    expect(save).toHaveBeenCalledWith({ away: ["2026-12-24", "2026-12-26"] });
    expect(screen.getByRole("status").textContent).toMatch(/^Saved\./);
  });

  it("the first time: only morning or evening is needed before saving; the length is never asked", async () => {
    const save = vi.fn(async () => ({ ok: true as const, data: null }));
    render(<AvailabilityForm a={{ ...plan().availability, shift: null, durationKey: null, canEditDetails: true }} save={save} />);
    // Save stays off and says what is missing.
    expect((screen.getByRole("button", { name: "Save" }) as HTMLButtonElement).disabled).toBe(true);
    expect(screen.getByTestId("avail-gaps").textContent).toBe("Choose morning or evening.");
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

  it("not a photo or PDF: says so and sends nothing", async () => {
    const actions = { start: vi.fn(), finish: vi.fn(), link: vi.fn(), takeBack: vi.fn() };
    const { container } = render(<CasePapers data={{ v: 1, cohortId: "c", maxBytes: 1e7, kinds: ["case"], cases: [kase()] }} actions={actions} put={vi.fn()} />);
    await act(async () => {
      fireEvent.change(container.querySelector('input[type="file"]')!, { target: { files: [new File([new TextEncoder().encode("hi")], "notes.txt", { type: "text/plain" })] } });
    });
    expect(await screen.findByText(WRONG_TYPE)).toBeTruthy();
    expect(actions.start).not.toHaveBeenCalled();
  });

  it("a photo becomes a PDF and uploads", async () => {
    // A 1x1 transparent PNG. embedPng accepts it; the upload then receives a real PDF.
    const PNG = "iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg==";
    const bytes = Uint8Array.from(atob(PNG), (c) => c.charCodeAt(0));
    const actions = {
      start: vi.fn(async () => ({ ok: true as const, data: { paperId: "p1", uploadUrl: "https://r2/x", method: "PUT" as const, headers: { "Content-Type": "application/pdf" }, expiresAt: "", maxBytes: 1e7 } })),
      finish: vi.fn(async () => ({ ok: true as const, data: { paper: {} as never, case: {} as never } })),
      link: vi.fn(),
      takeBack: vi.fn(),
    };
    const put = vi.fn(async (_url: string, _file: Blob, _headers: Record<string, string>) => 200);
    const { container } = render(<CasePapers data={{ v: 1, cohortId: "c", maxBytes: 1e7, kinds: ["case"], cases: [kase()] }} actions={actions} put={put} />);
    await act(async () => {
      fireEvent.change(container.querySelector('input[type="file"]')!, { target: { files: [new File([bytes], "page.png", { type: "image/png" })] } });
    });
    await waitFor(() => expect(put).toHaveBeenCalled());
    expect(actions.start).toHaveBeenCalledWith("k1", expect.objectContaining({ name: "case-paper.pdf" }));
    const sent = put.mock.calls[0][1];
    expect(sent.type).toBe("application/pdf");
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

describe("days away on one calendar: single days and stretches", () => {
  // Jan 2027 OPD days (Monday to Saturday), editable from 4 Jan.
  const jan = Array.from({ length: 28 }, (_, i) => new Date(Date.UTC(2027, 0, 4 + i)).toISOString().slice(0, 10)).filter((d) => new Date(`${d}T00:00:00Z`).getUTCDay() !== 0);
  const a = (over: Partial<ClinicMyOpdPlan["availability"]> = {}) => ({ ...plan().availability, away: [], blocked: [], editableFrom: "2027-01-04", openDates: jan, ranges: [], maxRangeDays: 31, ...over });

  it("several separate days, then a whole stretch, on the same calendar; the list and count follow", async () => {
    const add = vi.fn(async (b: { from: string; to: string }) => ({ ok: true as const, data: { range: { id: "new1", ...b, days: 7, status: "approved" as const, reason: null, byAdmin: false, createdAt: "" } } }));
    const save = vi.fn(async () => ({ ok: true as const, data: null }));
    const { container } = render(<AvailabilityForm a={a()} save={save} stretch={{ add, remove: vi.fn() }} />);
    fireEvent.click(day(/^5 Jan/));
    fireEvent.click(day(/^7 Jan/));
    fireEvent.click(day(/^12 Jan/));
    fireEvent.click(screen.getByRole("radio", { name: "Several days in a row" }));
    expect(screen.getByText("Tap the first day you are away.")).toBeTruthy();
    fireEvent.click(day(/^25 Jan/));
    expect(screen.getByText("Now tap the last day.")).toBeTruthy();
    fireEvent.click(day(/^30 Jan/));
    // One joined band: the days between are marked too.
    expect(day(/^27 Jan/).getAttribute("aria-pressed")).toBe("true");
    expect(container.querySelectorAll("[data-band]").length).toBeGreaterThan(0);
    expect(screen.getByText("25 to 30 Jan")).toBeTruthy();
    expect(screen.getByText("9 days away")).toBeTruthy();
    // Remove one single day from the list.
    fireEvent.click(screen.getByRole("button", { name: "Remove 7 Jan" }));
    expect(screen.getByText("8 days away")).toBeTruthy();
    await act(async () => fireEvent.click(screen.getByRole("button", { name: "Save" })));
    expect(save).toHaveBeenCalledWith({ away: ["2027-01-05", "2027-01-12"] });
    expect(add).toHaveBeenCalledWith({ from: "2027-01-25", to: "2027-01-30" });
    expect(container.textContent).not.toMatch(DASH);
  });

  it("a saved stretch shows where it stands; taking it off is sent with Save; a long new one says it waits", async () => {
    const ranges = [
      { id: "r1", from: "2027-01-18", to: "2027-01-23", days: 6, status: "pending" as const, reason: null, byAdmin: false, createdAt: "" },
      { id: "r2", from: "2026-12-28", to: "2027-01-02", days: 6, status: "approved" as const, reason: null, byAdmin: true, createdAt: "" },
    ];
    const remove = vi.fn(async () => ({ ok: true as const, data: null }));
    const add = vi.fn(async (b: { from: string; to: string }) => ({ ok: true as const, data: { range: { id: "n", ...b, days: 40, status: "pending" as const, reason: null, byAdmin: false, createdAt: "" } } }));
    const save = vi.fn(async () => ({ ok: true as const, data: null }));
    render(<AvailabilityForm a={a({ ranges, maxRangeDays: 3 })} save={save} stretch={{ add, remove }} />);
    expect(screen.getByText("18 to 23 Jan")).toBeTruthy();
    expect(screen.getByText("Waiting for the admin's OK")).toBeTruthy();
    // A stretch already past changing has no remove button.
    expect(screen.queryByRole("button", { name: "Remove 28 Dec to 2 Jan" })).toBeNull();
    fireEvent.click(screen.getByRole("button", { name: "Remove 18 to 23 Jan" }));
    fireEvent.click(screen.getByRole("radio", { name: "Several days in a row" }));
    fireEvent.click(day(/^4 Jan/));
    fireEvent.click(day(/^9 Jan/));
    expect(screen.getByText("More than 3 days in a row waits for the admin's OK.")).toBeTruthy();
    await act(async () => fireEvent.click(screen.getByRole("button", { name: "Save" })));
    expect(remove).toHaveBeenCalledWith("r1");
    expect(add).toHaveBeenCalledWith({ from: "2027-01-04", to: "2027-01-09" });
    expect(screen.getByRole("status").textContent).toMatch(/waits for the admin's OK/);
  });

  it("a day inside a stretch says how to change it; a stretch over a saved one is refused", () => {
    const ranges = [{ id: "r1", from: "2027-01-18", to: "2027-01-23", days: 6, status: "approved" as const, reason: null, byAdmin: false, createdAt: "" }];
    render(<AvailabilityForm a={a({ ranges })} save={vi.fn()} stretch={{ add: vi.fn(), remove: vi.fn() }} />);
    fireEvent.click(day(/^20 Jan/));
    expect(screen.getByRole("alert").textContent).toBe("This day is in 18 to 23 Jan. Remove that below to change it.");
    fireEvent.click(screen.getByRole("radio", { name: "Several days in a row" }));
    fireEvent.click(day(/^15 Jan/));
    fireEvent.click(day(/^19 Jan/));
    expect(screen.getByRole("alert").textContent).toMatch(/^That overlaps 18 to 23 Jan/);
  });

  it("an older server with no stretches: a stretch is saved as single days", async () => {
    const save = vi.fn(async () => ({ ok: true as const, data: null }));
    render(<AvailabilityForm a={a({ ranges: undefined, maxRangeDays: undefined })} save={save} />);
    fireEvent.click(screen.getByRole("radio", { name: "Several days in a row" }));
    fireEvent.click(day(/^9 Jan/));
    fireEvent.click(day(/^12 Jan/));
    await act(async () => fireEvent.click(screen.getByRole("button", { name: "Save" })));
    // Sunday 10 Jan has no OPD, so it is not sent.
    expect(save).toHaveBeenCalledWith({ away: ["2027-01-09", "2027-01-11", "2027-01-12"] });
  });

  it("more than one month: arrows move between months; locked says ask the admin", () => {
    const feb = ["2027-02-01", "2027-02-02"];
    const { unmount } = render(<AvailabilityForm a={a({ openDates: [...jan, ...feb] })} save={vi.fn()} />);
    expect(screen.getByText("January 2027")).toBeTruthy();
    expect((screen.getByRole("button", { name: "Previous month" }) as HTMLButtonElement).disabled).toBe(true);
    fireEvent.click(screen.getByRole("button", { name: "Next month" }));
    expect(screen.getByText("February 2027")).toBeTruthy();
    expect(day(/^2 Feb/)).toBeTruthy();
    expect(stretchText({ from: "2027-01-04", to: "2027-02-10", days: 38 })).toBe("Mon 4 Jan to Wed 10 Feb (38 days)");
    unmount();
    render(<AvailabilityForm a={{ ...plan().availability, canEdit: false, canEditDetails: false, locked: true }} save={vi.fn()} />);
    // After the last day: the answers read only, and ask the admin.
    expect(screen.getByTestId("avail-locked")).toBeTruthy();
    expect(screen.getByText("Ask the admin to change it.")).toBeTruthy();
    expect(screen.queryByRole("button", { name: "Save" })).toBeNull();
  });
});
