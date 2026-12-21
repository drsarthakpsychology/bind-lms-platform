/**
 * The OPD form fix (owner, 21 Dec 2026), app side: the admin sets the OPD
 * dates first (students are asked only after that), the last day students
 * can change, clear everyone with 5 minutes of Undo, "database update" words
 * only when that is really the reason, and after the last day the student
 * sees their answers read only.
 */
import { fireEvent, screen, waitFor } from "@testing-library/react-native";
import * as React from "react";

import { ApiFailure } from "@/api/errors";
import { mock } from "@/api/mock/server";
import { api, session } from "@/auth";
import { AdminOpdBoardScreen } from "@/clinic/admin/board";
import { AdminOpdHubScreen } from "@/clinic/admin/opd-hub";
import { AdminOpdRulesScreen } from "@/clinic/admin/rules";
import { FORM_WORDS, formGaps } from "@/clinic/away-cal";
import { resetPlanMock } from "@/clinic/mock-plan";
import { CLEAR_WORDS, DATES_WORDS, datesMissing, readSummary } from "@/clinic/opd-list";
import { AvailabilityScreen } from "@/clinic/screens/availability";
import { ToastHost } from "@/ds/toast";
import { render } from "./utils";

const wf = (fn: () => void) => waitFor(fn, { timeout: 8000 });
jest.setTimeout(30_000);

async function signInAs(email: string) {
  if (session.store.get().phase !== "visitor" && session.store.get().phase !== "loading") await session.signOut();
  await session.signIn(email, "pw");
  await session.choosePin("2580");
}

const SUMMARY = { cohortId: "c1", cohortName: "Cohort 2", students: 3, onList: 3, filled: 0, waiting: 3, startDate: null, endDate: null, lockOn: null };

/** The real mock server, with some answers changed. */
function serve(over: Record<string, (out: Record<string, unknown>) => unknown>) {
  const real = api.get.bind(api);
  jest.spyOn(api, "get").mockImplementation((async (path: string, ...rest: unknown[]) => {
    if (path === "/clinic/admin/opd/prefs-clear") return over[path] ? over[path]!({}) : SUMMARY;
    const out = (await (real as (...a: unknown[]) => Promise<unknown>)(path, ...rest)) as Record<string, unknown>;
    return over[path] ? over[path]!(out) : out;
  }) as typeof api.get);
}

beforeAll(async () => {
  await session.boot();
});
beforeEach(() => {
  mock.reset();
  resetPlanMock();
});
afterEach(() => jest.restoreAllMocks());

describe("the form's rules (shared with the website)", () => {
  it("Save needs dates or the tick, and morning or evening; each gap in plain words", () => {
    expect(formGaps({ marked: 0, allDays: false, shift: null, askAway: true, askTime: true })).toEqual([FORM_WORDS.needAway, FORM_WORDS.needTime]);
    expect(formGaps({ marked: 2, allDays: false, shift: "morning", askAway: true, askTime: true })).toEqual([]);
    expect(formGaps({ marked: 0, allDays: true, shift: "evening", askAway: true, askTime: true })).toEqual([]);
    for (const w of Object.values(FORM_WORDS)) expect(w).not.toMatch(/[\u2013\u2014]/);
  });
  it("reads the dates in the summary; an older server sends none and nothing is shown", () => {
    expect(readSummary({ ...SUMMARY, startDate: "2026-12-22", endDate: "2027-03-27" })).toMatchObject({ startDate: "2026-12-22", endDate: "2027-03-27", lockOn: null });
    expect(datesMissing(readSummary(SUMMARY))).toBe(true);
    expect(datesMissing(readSummary({ cohortId: "c1", students: 1 }))).toBe(false);
  });
});

describe("admin (app)", () => {
  beforeEach(async () => {
    await signInAs("admin@example.com");
  });
  it("step 1: dates missing says so, and Set OPD dates waits for both dates", async () => {
    serve({});
    await render(<AdminOpdRulesScreen />);
    await wf(() => expect(screen.getByTestId("opd-dates-missing")).toBeTruthy());
    expect(screen.getByText(DATES_WORDS.missing)).toBeTruthy();
    const save = screen.getByTestId("opd-dates-save");
    expect(save.props.accessibilityState?.disabled).toBe(true);
  });
  it("clear everyone: Undo is offered for 5 minutes and puts everything back", async () => {
    serve({ "/clinic/admin/opd/prefs-clear": () => ({ ...SUMMARY, startDate: "2026-12-22", endDate: "2027-03-27", filled: 3, waiting: 0 }) });
    const post = jest.spyOn(api, "post").mockImplementation((async (path: string) => {
      if (path === "/clinic/admin/opd/prefs-clear") return { cleared: 3, notified: 0, awayCleared: 4, undoUntil: new Date(Date.now() + 5 * 60_000).toISOString(), summary: SUMMARY };
      if (path === "/clinic/admin/opd/prefs-clear/undo") return { restored: 3, summary: SUMMARY };
      return {};
    }) as typeof api.post);
    await render(
      <>
        <AdminOpdRulesScreen />
        <ToastHost />
      </>,
    );
    await wf(() => expect(screen.getByTestId("opd-clear-open")).toBeTruthy());
    expect(screen.getByTestId("opd-dates-line").props.children).toMatch(/^OPD dates: /);
    await fireEvent.press(screen.getByTestId("opd-clear-open"));
    expect(screen.getByText(CLEAR_WORDS.warn(3, "Cohort 2"))).toBeTruthy();
    await fireEvent.changeText(screen.getByTestId("opd-clear-name"), "cohort 2");
    await fireEvent.press(screen.getByTestId("opd-clear-go"));
    await wf(() => expect(screen.getByTestId("opd-clear-undo")).toBeTruthy());
    await fireEvent.press(screen.getByTestId("opd-clear-undo"));
    await wf(() => expect(post).toHaveBeenCalledWith("/clinic/admin/opd/prefs-clear/undo", { cohortId: expect.any(String) }));
    await wf(() => expect(screen.queryByTestId("opd-clear-undo")).toBeNull());
  });
  it("OPD home says set the dates first while they are missing", async () => {
    serve({ "/clinic/admin/opd/board": (out) => ({ ...out, rules: { ...(out.rules as object), startDate: null, endDate: null } }) });
    await render(<AdminOpdHubScreen />);
    await wf(() => expect(screen.getByTestId("hub-dates-first")).toBeTruthy());
    // One row for the list, the dates and the last day: it says what to do first.
    expect(screen.getByTestId("hub-list")).toBeTruthy();
    expect(screen.getByText(DATES_WORDS.set)).toBeTruthy();
  });
  it("a cohort with no OPD settings is not called a database problem", async () => {
    const real = api.get.bind(api);
    jest.spyOn(api, "get").mockImplementation((async (path: string, ...rest: unknown[]) => {
      if (path === "/clinic/admin/opd/board") throw new ApiFailure("unavailable", "OPD is not set up for this cohort yet. Put students on the OPD list in step 1 to start.", 503);
      return (real as (...a: unknown[]) => Promise<unknown>)(path, ...rest);
    }) as typeof api.get);
    await render(<AdminOpdBoardScreen />);
    await wf(() => expect(screen.getByText("OPD is not set up for this cohort yet. Put students on the OPD list in step 1 to start.")).toBeTruthy());
    expect(screen.queryByText(/database update/)).toBeNull();
  });
});

describe("student (app)", () => {
  beforeEach(async () => {
    await signInAs("ananya@example.com");
  });
  it("after the last day: the answers read only, ask the admin, no Save", async () => {
    serve({ "/clinic/opd": (out) => (out.plan ? { ...out, plan: { ...(out.plan as object), availability: { ...((out.plan as { availability: object }).availability), canEdit: false, canEditDetails: false, locked: true, shift: "evening", away: [] } } } : out) });
    await render(<AvailabilityScreen />);
    await wf(() => expect(screen.getByTestId("opd-form-locked")).toBeTruthy());
    expect(screen.getByText(FORM_WORDS.locked)).toBeTruthy();
    expect(screen.getByText(/^Evening/)).toBeTruthy();
    expect(screen.queryByTestId("opd-form-change")).toBeNull();
    expect(screen.queryByTestId("opd-form-submit")).toBeNull();
  });
  it("before the OPD dates are set: one calm line, nothing to fill", async () => {
    serve({ "/clinic/opd": (out) => (out.plan ? { ...out, plan: { ...(out.plan as object), availability: { ...((out.plan as { availability: object }).availability), datesSet: false, openDates: [] } } } : out) });
    await render(<AvailabilityScreen />);
    await wf(() => expect(screen.getByTestId("opd-form-not-yet")).toBeTruthy());
    expect(screen.queryByTestId("opd-form-next")).toBeNull();
  });
});
