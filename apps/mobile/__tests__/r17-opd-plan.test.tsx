/**
 * Adaptive OPD, the student side: the plan card ("planned ahead, can change",
 * why a day changed), availability, the case log's papers, and case papers
 * (one PDF per case, progress, stall and retry that keeps what was sent).
 * Every new field is optional: an older server shows the screen as before,
 * and before the database update the new screens say calmly that OPD
 * planning is not set up yet.
 */
import { act, fireEvent, screen, waitFor } from "@testing-library/react-native";
import { File, UploadTask } from "expo-file-system";
import * as React from "react";

import type * as W from "@/api/contract";
import { ApiFailure } from "@/api/errors";
import { mock } from "@/api/mock/server";
import { api, session } from "@/auth";
import { clinicCalls } from "@/clinic/api";
import { setPlanMock } from "@/clinic/mock-plan";
import { caseTitle, checkPdf, newPaperJob, paperLine, readMyCases, sizeOf, UNREADABLE, uploadPaper } from "@/clinic/papers";
import { noDash, PLAN_WORDS, readMyPlan, readTodayPlan } from "@/clinic/plan";
import * as S from "@/clinic/safe";
import { availabilityBody, AvailabilityScreen, AVAIL_WORDS } from "@/clinic/screens/availability";
import { OpdScreen, papersWord } from "@/clinic/screens/opd";
import { PapersScreen, splitCases } from "@/clinic/screens/papers";
import { PlanPart } from "@/clinic/screens/plan-part";
import { setPhoneOffsetForTest } from "@/clinic/logic";
import { handInTiming } from "@/lecture/handin";
import { toast, ToastHost } from "@/ds/toast";
import { render } from "./utils";

const wf = (fn: () => void) => waitFor(fn, { timeout: 8000 });
jest.setTimeout(30_000);
const DASH = /[\u2013\u2014]/;

const PLAN: W.ClinicMyOpdPlan = {
  status: "scheduled",
  tentative: true,
  duration: { key: "1m", weeks: null, label: "1 month" },
  startDate: "2026-12-07",
  endDate: "2027-01-06",
  shift: "morning",
  upcoming: [{ assignmentId: "a1", date: "2026-12-22", batch: "morning", start: "11:00", end: "14:00", pinned: false, teamMates: 2 }],
  cases: { done: 4, offline: 1, required: 7, remaining: 3 },
  papers: { due: 1, overdue: 1, changes: 0 },
  updates: [{ id: "u1", at: "2026-12-18T10:00:00Z", text: "Moved earlier to Tue 22 Dec, morning. A seat opened when Ravi finished his cases.", was: { date: "2026-12-26", batch: "morning" }, now: { date: "2026-12-22", batch: "morning" } }],
  availability: { shift: "morning", durationKey: "1m", durationWeeks: null, away: ["2026-12-30"], blocked: [], canEdit: true, canEditDetails: false, editableFrom: "2026-12-23", openDates: ["2026-12-21", "2026-12-23", "2026-12-28", "2026-12-30"] },
};

beforeAll(async () => {
  await session.boot();
});
afterEach(() => {
  jest.restoreAllMocks();
  setPhoneOffsetForTest(null);
});

async function signInStudent() {
  if (session.store.get().phase !== "visitor" && session.store.get().phase !== "loading") await session.signOut();
  await session.signIn("ananya@example.com", "pw");
  await session.choosePin("2580");
}

describe("reading the plan", () => {
  it("an older server or a missing step has no plan; old OPD answers read as before", () => {
    expect(readMyPlan(undefined)).toBeNull();
    expect(readMyPlan({ status: "nonsense" })).toBeNull();
    expect(readTodayPlan(null)).toBeNull();
    const page = S.opdPage({ v: 1, batch: "morning", canChooseBatch: false, casesPerVisit: 2, quota: { base: 7, extras: [], total: 7, done: 2, pending: 0 }, visits: [] });
    expect(page.plan).toBeUndefined();
    expect(page.done).toBe(2);
    expect(S.today({ date: "2026-12-20", sessions: [], logsDue: 0 }).opdPlan).toBeUndefined();
  });
  it("keeps good fields, drops bad dates and seats, and never lets a dash through", () => {
    const p = readMyPlan({ ...PLAN, upcoming: [...PLAN.upcoming, { date: "soon", batch: "morning" }, { date: "2026-12-24", batch: "night" }], updates: [{ id: "x", at: "", text: "Moved \u2014 earlier" }] })!;
    expect(p.upcoming).toHaveLength(1);
    expect(p.updates[0]!.text).toBe("Moved, earlier");
    expect(p.cases.remaining).toBe(3);
    const t = readTodayPlan({ status: "scheduled", next: { date: "2026-12-22", batch: "evening" }, casesDone: 3, casesRequired: 7, papersDue: 2 })!;
    expect(t.next).toEqual({ date: "2026-12-22", batch: "evening", start: "17:00", end: "20:00" });
  });
  it("the words: plain, no dashes, India time only on a phone abroad", () => {
    setPhoneOffsetForTest(330);
    expect(PLAN_WORDS.next(PLAN.upcoming[0]!, "2026-12-20")).toBe("Next OPD: Tue 22 Dec, morning, 11 am to 2 pm");
    expect(PLAN_WORDS.cases(4, 7)).toBe("Cases: 4 of 7 done. 3 to go.");
    expect(PLAN_WORDS.internship(PLAN)).toBe("Internship: 1 month. OPD from Mon 7 Dec.");
    expect(PLAN_WORDS.papers(PLAN.papers)).toBe("Case papers to upload: 2 (1 late)");
    setPhoneOffsetForTest(-300);
    expect(PLAN_WORDS.next(PLAN.upcoming[0]!, "2026-12-21")).toBe("Next OPD: Tomorrow, morning, 11 am to 2 pm India time");
    for (const status of ["needs_details", "not_started", "waiting", "finished", "on_hold"] as const) {
      const line = PLAN_WORDS.status({ status, startDate: "2027-01-18", cases: PLAN.cases });
      expect(line).toBeTruthy();
      expect(line).not.toMatch(DASH);
    }
    expect(PLAN_WORDS.tentative).not.toMatch(DASH);
    expect(PLAN_WORDS.teamMates(2)).toBe("Also in this session: 2 from your team");
    expect(PLAN_WORDS.teamMates(2, ["Riya", "Aman"])).toBe("With Riya and Aman");
    expect(noDash("a \u2013 b")).toBe("a, b");
  });
});

describe("the plan card", () => {
  it("shows the next day, that it is planned ahead, papers to upload, and why a day changed", async () => {
    setPhoneOffsetForTest(330);
    await render(<PlanPart plan={PLAN} />);
    expect(screen.getByTestId("opd-plan-next").props.children).toMatch(/^Next OPD: (Today|Tomorrow|Yesterday|.*22 Dec), morning, 11 am to 2 pm$/);
    expect(screen.getByText(PLAN_WORDS.tentative)).toBeTruthy();
    expect(screen.getByText("Also in this session: 2 from your team")).toBeTruthy();
    expect(screen.getByText(PLAN.updates[0]!.text)).toBeTruthy();
    expect(screen.getByTestId("opd-plan-papers-link")).toBeTruthy();
    expect(screen.getByLabelText("Case papers, 2 to upload")).toBeTruthy();
  });
  it("shows teammate names when the server sends them", async () => {
    await render(<PlanPart plan={{ ...PLAN, upcoming: [{ ...PLAN.upcoming[0]!, teamMates: 2, teamMateNames: ["Riya", "Aman"] }] }} />);
    expect(screen.getByText("With Riya and Aman")).toBeTruthy();
  });
  it("asks for the internship details when they are missing", async () => {
    await render(<PlanPart plan={{ ...PLAN, status: "needs_details", upcoming: [] }} />);
    expect(screen.getByText("Tell us about your internship so we can plan your OPD days.")).toBeTruthy();
    expect(screen.getByTestId("opd-plan-fill")).toBeTruthy();
    expect(screen.queryByTestId("opd-plan-tentative")).toBeNull();
  });
});

describe("the OPD screen with a plan", () => {
  beforeAll(signInStudent);
  beforeEach(() => mock.reset());

  it("draws the plan card above the cases, with offline cases counted", async () => {
    await render(<OpdScreen />);
    await wf(() => expect(screen.getByTestId("opd-plan")).toBeTruthy());
    expect(screen.getByTestId("opd-offline").props.children).toBe("Includes 1 done offline.");
    // The planner gives the days: no visits estimate and no one-time pick.
    expect(screen.queryByTestId("opd-visits-left")).toBeNull();
  });
  it("before the database update the screen is exactly as before", async () => {
    setPlanMock({ ready: false });
    await render(<OpdScreen />);
    await wf(() => expect(screen.getByTestId("opd-cases-line")).toBeTruthy());
    expect(screen.queryByTestId("opd-plan")).toBeNull();
  });
  it("a case log tells how many papers the cases need, with a way to upload", async () => {
    jest.spyOn(api, "post").mockResolvedValueOnce({ assignmentId: "x", date: "2026-12-19", batch: "morning", state: "done", log: { cases: 2, absent: false, note: null }, caseIds: ["c1", "c2"], papersDue: 2 });
    const r = await clinicCalls.logCases({ assignmentId: "x", cases: 2 });
    expect(r.papersDue).toBe(2);
    expect(papersWord(2)).toBe("Upload 2 case papers.");
    expect(papersWord(1)).toBe("Upload 1 case paper.");
    jest.spyOn(api, "post").mockResolvedValueOnce({ assignmentId: "x", date: "2026-12-19", batch: "morning", state: "done", log: null });
    expect((await clinicCalls.logCases({ assignmentId: "x", cases: 2 })).papersDue).toBe(0);
  });
});

describe("availability", () => {
  beforeAll(signInStudent);
  beforeEach(() => mock.reset());

  it("sends the time of day only while it can be set (never a length), and dates away from the first editable date", () => {
    const a = PLAN.availability;
    expect(availabilityBody(a, { shift: "morning", away: ["2026-12-21", "2026-12-28"] })).toEqual({ body: { away: ["2026-12-28"] } });
    const first = { ...a, canEditDetails: true };
    expect(availabilityBody(first, { shift: null, away: [] })).toEqual({ error: AVAIL_WORDS.pickTime });
    expect(availabilityBody(first, { shift: "both", away: [] })).toEqual({ body: { shift: "both", away: [] } });
    expect(AVAIL_WORDS.saved("2026-12-23", "2026-12-20")).toBe("Saved. You can add dates you are away until 3 days before.");
  });
  it("a fixed time stays read only; Change, a date, Submit saves the dates without the time", async () => {
    const said = jest.spyOn(toast, "show");
    const put = jest.spyOn(api, "put");
    await render(<AvailabilityScreen />);
    // The one form: a filled answer shows the summary; Change opens the steps. The time is fixed here (read only on step 1).
    await screen.findByTestId("opd-form", {}, { timeout: 8000 });
    if (screen.queryByTestId("opd-form-change")) await fireEvent.press(screen.getByTestId("opd-form-change"));
    expect(screen.queryByTestId("pref-time-morning")).toBeNull();
    await fireEvent.press(screen.getByTestId("opd-form-next"));
    const cell = (await screen.findAllByTestId(/^opd-form-away-\d{4}/, {}, { timeout: 8000 }))[0]!;
    await fireEvent.press(cell);
    for (let i = 0; i < 3 && !screen.queryByTestId("opd-form-submit"); i++) {
      for (const t of screen.queryAllByTestId(/^opd-form-day-\d$/).slice(0, 2)) await fireEvent.press(t);
      await fireEvent.press(screen.getByTestId("opd-form-next"));
    }
    await fireEvent.press(screen.getByTestId("opd-form-submit"));
    await wf(() => expect(put).toHaveBeenCalledWith("/clinic/opd/availability", expect.objectContaining({ away: expect.any(Array) })));
    expect((put.mock.calls[0]![1] as W.ClinicOpdAvailabilityBody).shift).toBeUndefined();
    await wf(() => expect(said).toHaveBeenCalledWith(expect.stringMatching(/^Saved\./)));
  });
  it("before the database update it says so calmly", async () => {
    setPlanMock({ ready: false });
    await render(<AvailabilityScreen />);
    await wf(() => expect(screen.getByText("No OPD days yet")).toBeTruthy());
  });
});

describe("case papers: rules and words", () => {
  it("only a PDF under the limit", () => {
    expect(checkPdf({ uri: "x", name: "scan.jpg", size: 10 }, 15e6)).toBe("This is not a PDF. Scan it to PDF and try again.");
    expect(checkPdf({ uri: "x", name: "case.PDF", size: 20 * 1024 * 1024 }, 15 * 1024 * 1024)).toBe("This file is too big. The most is 15 MB.");
    expect(checkPdf({ uri: "x", name: "case.pdf", size: 1000 }, 15e6)).toBeNull();
  });
  it("a PDF the picker names without .pdf is taken; a file whose size cannot be read is not", () => {
    expect(checkPdf({ uri: "x", name: "Scan 12 Dec", size: 1000, mimeType: "application/pdf" }, 15e6)).toBeNull();
    expect(checkPdf({ uri: "x", name: "Scan 12 Dec", size: 1000, mimeType: "image/jpeg" }, 15e6)).toBe("This is not a PDF. Scan it to PDF and try again.");
    expect(checkPdf({ uri: "x", name: "case.pdf", size: null }, 15e6)).toBe(UNREADABLE);
    expect(UNREADABLE).toBe("This file could not be read. Pick it again from Files.");
    expect(sizeOf({ uri: "x", name: "a.pdf", size: 42 })).toBe(42);
    // The test phone's file has no size to read: still unknown, never a guess.
    expect(sizeOf({ uri: "file:///nothing.pdf", name: "a.pdf", size: null })).toBeNull();
  });
  it("each state in plain words; void cases are left out; work to do comes first", () => {
    const base = { kind: "case" as const, current: null };
    expect(paperLine({ ...base, state: "pending" }, "2026-12-24")).toBe("Due by Thu 24 Dec");
    expect(paperLine({ ...base, state: "overdue" }, null)).toBe("Late. Upload it as soon as you can.");
    expect(paperLine({ ...base, state: "submitted" }, null)).toBe("Uploaded. Waiting for review.");
    expect(paperLine({ kind: "case", state: "changes_requested", current: { id: "p", kind: "case", version: 1, status: "changes_requested", bytes: 1, name: null, uploadedAt: null, late: false, reviewedAt: null, reviewNote: "Add the MSE" } }, null)).toBe("Needs changes: Add the MSE");
    expect(caseTitle({ date: "2026-12-08", label: null, source: "offline" })).toBe("Done offline, Tue 8 Dec");
    const d = readMyCases({ cases: [{ id: "a", date: "2026-12-08", completion: "void", papers: [] }, { id: "b", date: "2026-12-09", papers: [{ kind: "case", state: "approved" }] }, { id: "c", date: "2026-12-10", papers: [{ kind: "case", state: "overdue" }] }] });
    expect(d.cases.map((c) => c.id)).toEqual(["c", "b"]);
    expect(splitCases(d.cases).todo.map((c) => c.id)).toEqual(["c"]);
  });
});

describe("case papers: sending one PDF", () => {
  type Opts = { onProgress?: (p: { bytesSent: number; totalBytes: number }) => void };
  const waits = [...handInTiming.waits];
  let puts = 0;
  let drop = 0;
  beforeEach(() => {
    handInTiming.waits = [0, 0];
    puts = 0;
    drop = 0;
    (UploadTask as unknown as jest.Mock).mockImplementation((_f: unknown, _url: string, opts: Opts) => ({
      cancel: jest.fn(),
      uploadAsync: async () => {
        puts++;
        opts.onProgress?.({ bytesSent: 40, totalBytes: 100 });
        if (drop-- > 0) throw new Error("Network request failed");
        opts.onProgress?.({ bytesSent: 100, totalBytes: 100 });
        return { status: 200, body: "" };
      },
    }));
  });
  afterEach(() => {
    handInTiming.waits = waits;
    (UploadTask as unknown as jest.Mock).mockReset();
  });

  it("progress goes up only; a dropped connection is tried again with the same paper; a sent file is not sent twice", async () => {
    const asks: string[] = [];
    let doneFails = 1;
    jest.spyOn(api, "post").mockImplementation((async (path: string, body: { clientId?: string }) => {
      if (path.endsWith("/upload")) {
        asks.push(body.clientId!);
        return { paperId: "p1", uploadUrl: "https://r2.example/p1", method: "PUT", headers: {} };
      }
      if (doneFails-- > 0) throw new ApiFailure("network", "No internet", 0);
      return { paper: { id: "p1", kind: "case", version: 1, status: "submitted" }, case: { id: "c1", date: "2026-12-19", papers: [{ kind: "case", state: "submitted" }] } };
    }) as never);
    drop = 1;
    const shares: number[] = [];
    const job = newPaperJob();
    const f = { uri: "file:///case.pdf", name: "case.pdf", size: 100 };
    // The first try of the check fails three times over (no internet): the paper is sent, the check is not.
    doneFails = 3;
    await expect(uploadPaper("c1", "case", f, (s) => shares.push(s), job)).rejects.toThrow("No internet");
    expect(job.sent).toBe(true);
    expect(puts).toBe(2);
    expect(new Set(asks).size).toBe(1);
    // Try again: only the check, nothing sent again.
    const r = await uploadPaper("c1", "case", f, (s) => shares.push(s), job);
    expect(puts).toBe(2);
    expect(r.paper.status).toBe("submitted");
    expect(shares.at(-1)).toBe(1);
    // Picking another file starts afresh.
    await uploadPaper("c1", "case", { ...f, uri: "file:///other.pdf" }, () => undefined, job);
    expect(puts).toBe(3);
    expect(new Set(asks).size).toBe(2);
  });
});

describe("the case papers screen", () => {
  beforeAll(signInStudent);
  beforeEach(() => mock.reset());

  it("lists cases to upload first (offline cases too), uploads from Files, and offers Undo", async () => {
    (File.pickFileAsync as jest.Mock).mockResolvedValueOnce({ canceled: false, result: { uri: "file:///c.pdf", name: "case one.pdf", size: 2048 } });
    await render(
      <>
        <PapersScreen />
        <ToastHost />
      </>,
    );
    await wf(() => expect(screen.getByTestId("papers-todo")).toBeTruthy());
    expect(screen.getByText(/^Done offline at the district hospital, /)).toBeTruthy();
    expect(screen.getByTestId("case-case-4")).toBeTruthy();
    expect(screen.getByTestId("paper-case-2-case-line").props.children).toBe("Late. Upload it as soon as you can.");
    await fireEvent.press(screen.getByTestId("paper-case-1-case-upload"));
    await wf(() => expect(screen.getByTestId("toast").props.children).toBe("Uploaded. Waiting for review."));
    await wf(() => expect(screen.getByTestId("paper-case-1-case-line").props.children).toBe("Uploaded. Waiting for review."));
    await fireEvent.press(screen.getByTestId("toast-action"));
    await wf(() => expect(screen.getByTestId("paper-case-1-case-upload")).toBeTruthy());
  });
  it("a picked file that is not a PDF is refused before anything is sent", async () => {
    (File.pickFileAsync as jest.Mock).mockResolvedValueOnce({ canceled: false, result: { uri: "file:///c.jpg", name: "photo.jpg", size: 2048 } });
    const post = jest.spyOn(api, "post");
    await render(<PapersScreen />);
    await wf(() => expect(screen.getByTestId("paper-case-1-case-upload")).toBeTruthy());
    await fireEvent.press(screen.getByTestId("paper-case-1-case-upload"));
    await wf(() => expect(screen.getByTestId("paper-case-1-case-error").props.children).toBe("This is not a PDF. Scan it to PDF and try again."));
    expect(post).not.toHaveBeenCalled();
  });
  it("before the database update it says so calmly", async () => {
    setPlanMock({ ready: false });
    jest.spyOn(api, "get").mockRejectedValueOnce(new ApiFailure("unavailable", "Not yet", 503));
    await render(<PapersScreen />);
    await wf(() => expect(screen.getByText("No OPD days yet")).toBeTruthy());
    await act(async () => undefined);
  });
});
