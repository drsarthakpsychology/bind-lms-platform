/**
 * The current server's answers (typed by the shared contract, every field the
 * server now sends on GET /clinic/opd and GET /clinic/today) make the plan
 * card, the Today stone and the availability screen appear; the same answers
 * from an older server (no plan, no opdPlan) leave the screens as they were.
 */
import { fireEvent, screen, waitFor } from "@testing-library/react-native";
import * as React from "react";

import type * as W from "@/api/contract";
import { mock } from "@/api/mock/server";
import { api, session } from "@/auth";
import { addDays, todayIST } from "@/clinic/logic";
import { AvailabilityScreen } from "@/clinic/screens/availability";
import { OpdScreen } from "@/clinic/screens/opd";
import { TodayBlock } from "@/clinic/today";
import { render } from "./utils";

const wf = (fn: () => void) => waitFor(fn, { timeout: 8000 });
jest.setTimeout(30_000);

const today = todayIST();
const next = addDays(today, 2);
// Exactly what the server sends now (src/lib/clinic/engine/students.ts myOpdPlan), checked by the contract type.
const PLAN: W.ClinicMyOpdPlan = {
  status: "scheduled",
  tentative: true,
  duration: { key: "2m", weeks: null, label: "2 months" },
  startDate: addDays(today, -10),
  endDate: addDays(today, 50),
  shift: "evening",
  upcoming: [{ assignmentId: "a1", date: next, batch: "evening", start: "17:00", end: "20:00", pinned: false, teamMates: 0 }],
  cases: { done: 2, offline: 0, required: 7, remaining: 5 },
  papers: { due: 1, overdue: 0, changes: 0 },
  updates: [],
  availability: {
    shift: "evening",
    durationKey: "2m",
    durationWeeks: null,
    away: [],
    blocked: [],
    canEdit: true,
    canEditDetails: false,
    editableFrom: addDays(today, 3),
    openDates: [addDays(today, 4), addDays(today, 6)],
    ranges: [{ id: "r1", from: addDays(today, 8), to: addDays(today, 50), days: 43, status: "pending", reason: null, byAdmin: false, createdAt: new Date().toISOString() }],
    maxRangeDays: 31,
  },
};
const OPD: W.ClinicMyOpd & W.ClinicMyOpdPlanFields = { v: 1, cohortId: "c2", batch: "evening", canChooseBatch: false, casesPerVisit: 2, quota: { base: 7, extras: [], total: 7, done: 2, pending: 0 }, visits: [], plan: PLAN };
const TODAY: W.ClinicToday & W.ClinicTodayOpdPlanFields = { v: 1, date: today, cohortId: "c2", note: null, sessions: [], opd: null, leavesLeft: 3, logsDue: 0, opdPlan: { status: "scheduled", next: { date: next, batch: "evening", start: "17:00", end: "20:00" }, casesDone: 2, casesRequired: 7, papersDue: 1 } } as W.ClinicToday & W.ClinicTodayOpdPlanFields;

function serve(older: boolean) {
  const real = api.get.bind(api);
  jest.spyOn(api, "get").mockImplementation(((path: string, o?: unknown) => {
    if (path === "/clinic/opd") return Promise.resolve(older ? { ...OPD, plan: undefined } : OPD);
    if (path === "/clinic/today") return Promise.resolve(older ? { ...TODAY, opdPlan: undefined } : TODAY);
    return real(path, o as never);
  }) as never);
}

beforeAll(async () => {
  await session.boot();
  if (session.store.get().phase !== "visitor" && session.store.get().phase !== "loading") await session.signOut();
  await session.signIn("ananya@example.com", "pw");
  await session.choosePin("2580");
});
beforeEach(() => mock.reset());
afterEach(() => jest.restoreAllMocks());

describe("against the current server", () => {
  it("the OPD screen shows the plan card", async () => {
    serve(false);
    await render(<OpdScreen />);
    await wf(() => expect(screen.getByTestId("opd-plan-next")).toBeTruthy());
    expect(screen.getByTestId("opd-plan-papers")).toBeTruthy();
  });
  it("Today shows the next planned day and papers", async () => {
    serve(false);
    await render(<TodayBlock />);
    await wf(() => expect(screen.getByTestId("today-opd-plan")).toBeTruthy());
    expect(screen.getByText("Case papers to upload: 1")).toBeTruthy();
  });
  it("availability shows the form and the stretches with their state", async () => {
    serve(false);
    await render(<AvailabilityScreen />);
    // The summary lists the waiting stretch; Change opens the steps, where the calendar lists it with its state.
    await wf(() => expect(screen.getByTestId("opd-form")).toBeTruthy());
    if (screen.queryByTestId("opd-form-summary")) {
      expect(screen.getByText(/Waiting for the admin/)).toBeTruthy();
      await fireEvent.press(screen.getByTestId("opd-form-change"));
    }
    if (screen.queryByTestId("pref-time-morning")) await fireEvent.press(screen.getByTestId("pref-time-morning"));
    await fireEvent.press(screen.getByTestId("opd-form-next"));
    await wf(() => expect(screen.getByTestId("opd-form-away-item-range:r1-state").props.children).toBe("Waiting for the admin's OK"));
  });
});

describe("against an older server (no plan, no opdPlan)", () => {
  it("the OPD screen is as before", async () => {
    serve(true);
    await render(<OpdScreen />);
    await wf(() => expect(screen.getByTestId("opd-cases-line")).toBeTruthy());
    expect(screen.queryByTestId("opd-plan")).toBeNull();
  });
  it("Today has no OPD plan stone", async () => {
    serve(true);
    await render(<TodayBlock />);
    await wf(() => expect(screen.getByTestId("clinic-today")).toBeTruthy());
    expect(screen.queryByTestId("today-opd-plan")).toBeNull();
  });
  it("availability says calmly that planning is not set up", async () => {
    serve(true);
    await render(<AvailabilityScreen />);
    await wf(() => expect(screen.getByText("No OPD days yet")).toBeTruthy());
  });
});
