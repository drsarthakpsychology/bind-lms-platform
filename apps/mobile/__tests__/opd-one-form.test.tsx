/**
 * The ONE student OPD form in the app (owner, 21 Dec 2026): morning or
 * evening, then the dates you cannot come on the calendar, then the further
 * questions, then a review with Change, then one Submit that saves it all.
 * Also: the Cohort 2 live state (round closed, dates 22 Dec to 22 Feb, no
 * seats set), a student who has not filled after the last day, and the admin
 * OPD home with one row per screen.
 */
import { fireEvent, screen, waitFor } from "@testing-library/react-native";
import * as React from "react";

import type * as W from "@/api/contract";
import { hubDuplicates, hubGroups } from "@/clinic/admin/opd-hub";
import { draftFrom } from "@/clinic/away-cal";
import { OpdForm } from "@/clinic/opd-form";
import { formView, moreAsk, opdFields, roundAway, submitAll, type SubmitDeps } from "@/clinic/opd-form-logic";
import { render } from "./utils";

const wf = (fn: () => void) => waitFor(fn, { timeout: 8000 });
jest.setTimeout(30_000);

/** Monday to Saturday, 22 Dec 2026 to 22 Feb 2027: what the server now sends Cohort 2. */
function cohort2Dates(): string[] {
  const out: string[] = [];
  for (let t = Date.UTC(2026, 11, 22); t <= Date.UTC(2027, 1, 22); t += 86_400_000) {
    const d = new Date(t);
    if (d.getUTCDay() !== 0) out.push(d.toISOString().slice(0, 10));
  }
  return out;
}
const OPEN = cohort2Dates();
const A: W.ClinicOpdAvailability = { shift: null, durationKey: null, durationWeeks: null, away: [], blocked: [], canEdit: true, canEditDetails: true, editableFrom: "2026-12-22", openDates: OPEN, datesSet: true };
const TIMES = { morning: { start: "09:00", end: "12:00" }, evening: { start: "16:00", end: "19:00" } };
const ROUND_OPEN: W.ClinicMyRound = {
  v: 1,
  ready: true,
  cohortId: "c2",
  round: { id: "r1", status: "open", closesAt: "2026-12-30T00:00:00Z", startDate: "2026-12-22", endDate: "2027-02-22", weekdays: [1, 2, 3, 4, 5, 6], openDates: OPEN, maxUnavailable: 8, minWeekdays: 2, times: TIMES },
  pref: null,
  canEdit: true,
  invited: true,
  locked: false,
  schedule: null,
  change: null,
  canAskChange: false,
};
const ROUND_CLOSED: W.ClinicMyRound = { ...ROUND_OPEN, round: { ...ROUND_OPEN.round!, status: "closed" }, canEdit: false };
const TEAM = { v: 1 as const, ready: true, cohortId: "c2", batch: "morning" as const, times: TIMES, team: null, request: null, canRequest: true, mode: "rotation" as const };

type Mocked = { [K in keyof Required<SubmitDeps>]: jest.Mock };
function deps(): Mocked {
  return {
    save: jest.fn(async () => ({})),
    addRange: jest.fn(async () => ({ range: { status: "approved" } })),
    removeRange: jest.fn(async () => ({})),
    savePref: jest.fn(async () => ({})),
    askFixedDay: jest.fn(async () => ({})),
  };
}
const step = () => screen.getByTestId("opd-form-step-line").props.children as string;
const next = () => fireEvent.press(screen.getByTestId("opd-form-next"));

describe("the cause: only the time choice and no calendar", () => {
  it("with no dates to mark the calendar has no month (what Cohort 2 got before the server fix)", async () => {
    await render(<OpdForm a={{ ...A, openDates: [] }} deps={deps()} />);
    await fireEvent.press(screen.getByTestId("pref-time-morning"));
    await next();
    expect(screen.queryByTestId("opd-form-away-month")).toBeNull();
  });
});

describe("Cohort 2 live state", () => {
  it("round closed: steps are time, dates, review; step 2 shows December to February, a month at a time", async () => {
    expect(opdFields({ askTime: true, askAway: true, more: moreAsk(ROUND_CLOSED, null) }).map((f) => f.key)).toEqual(["time", "dates"]);
    await render(<OpdForm a={A} round={ROUND_CLOSED} deps={deps()} />);
    expect(step()).toBe("Step 1 of 3");
    await fireEvent.press(screen.getByTestId("pref-time-evening"));
    await next();
    expect(step()).toBe("Step 2 of 3");
    await wf(() => expect(screen.getByTestId("opd-form-away-month").props.children).toMatch(/December/));
    await fireEvent.press(screen.getByTestId("opd-form-away-next"));
    await wf(() => expect(screen.getByTestId("opd-form-away-month").props.children).toMatch(/January/));
    await fireEvent.press(screen.getByTestId("opd-form-away-next"));
    await wf(() => expect(screen.getByTestId("opd-form-away-month").props.children).toMatch(/February/));
    expect(screen.getByTestId("opd-form-all-days")).toBeTruthy();
  });
});

describe("one question a screen", () => {
  it("time, dates, more questions, review with Change, then one Submit saves everything", async () => {
    const d = deps();
    await render(<OpdForm a={A} round={ROUND_OPEN} team={TEAM} deps={d} />);
    expect(step()).toBe("Step 1 of 5");
    expect(screen.getByTestId("opd-tell-admin-open")).toBeTruthy();
    await next();
    expect(screen.getByTestId("opd-form-gap").props.children).toBe("Choose morning or evening.");
    await fireEvent.press(screen.getByTestId("pref-time-either"));
    await next();
    expect(step()).toBe("Step 2 of 5");
    expect(screen.getByTestId("opd-tell-admin-open")).toBeTruthy();
    await fireEvent.press(await screen.findByTestId("opd-form-away-2026-12-23"));
    await next();
    expect(step()).toBe("Step 3 of 5");
    expect(screen.getByTestId("opd-tell-admin-open")).toBeTruthy();
    await next();
    expect(screen.getByTestId("opd-form-gap").props.children).toBe("Tick at least two days.");
    await fireEvent.press(screen.getByTestId("opd-form-weekdays-1"));
    await fireEvent.press(screen.getByTestId("opd-form-weekdays-5"));
    await next();
    expect(step()).toBe("Step 4 of 5");
    await fireEvent.press(screen.getByTestId("opd-form-fixed-3"));
    await next();
    await next();
    expect(screen.getByTestId("opd-form-gap").props.children).toBe("Write a few words about why.");
    await fireEvent.changeText(screen.getByTestId("opd-form-why"), "College on other days");
    await next();
    expect(step()).toBe("Step 6 of 6");
    expect(screen.getByText("Monday, Friday")).toBeTruthy();
    expect(screen.getByText("Wednesday")).toBeTruthy();
    expect(screen.getByText("College on other days")).toBeTruthy();
    // Change goes back to that step, and Next straight back to the check.
    await fireEvent.press(screen.getByTestId("opd-form-change-time"));
    expect(step()).toBe("Step 1 of 6");
    await next();
    await fireEvent.press(screen.getByTestId("opd-form-submit"));
    await wf(() => expect(d.askFixedDay).toHaveBeenCalled());
    expect(d.save).toHaveBeenCalledWith({ shift: "both", away: ["2026-12-23"] });
    expect(d.savePref).toHaveBeenCalledWith({ roundId: "r1", timePref: "either", weekdays: [1, 5], unavailable: ["2026-12-23"] });
    expect(d.askFixedDay).toHaveBeenCalledWith({ weekday: 3, reason: "College on other days" });
    // After Submit: the summary with Change.
    await wf(() => expect(screen.getByTestId("opd-form-change")).toBeTruthy());
  });
  it("a failure says why and stays on the review", async () => {
    const d = deps();
    d.save.mockRejectedValueOnce(new Error("No connection."));
    await render(<OpdForm a={A} deps={d} />);
    await fireEvent.press(screen.getByTestId("pref-time-morning"));
    await next();
    await fireEvent(screen.getByTestId("opd-form-all-days"), "onChange", true);
    await next();
    await fireEvent.press(screen.getByTestId("opd-form-submit"));
    await wf(() => expect(screen.getByTestId("opd-form-gap")).toBeTruthy());
    expect(screen.getByTestId("opd-form-step-review")).toBeTruthy();
  });
});

describe("after filling", () => {
  it("a filled answer: the summary with Change, which reopens the steps", async () => {
    await render(<OpdForm a={{ ...A, shift: "morning", away: ["2026-12-24"] }} deps={deps()} />);
    expect(screen.getByTestId("opd-form-summary")).toBeTruthy();
    await fireEvent.press(screen.getByTestId("opd-form-change"));
    expect(step()).toBe("Step 1 of 3");
  });
  it("after the last day a filled answer is read only", async () => {
    await render(<OpdForm a={{ ...A, shift: "evening", locked: true, canEdit: false, canEditDetails: false }} deps={deps()} />);
    expect(screen.getByTestId("opd-form-locked").props.children).toBe("Ask the admin to change it.");
    expect(screen.queryByTestId("opd-form-change")).toBeNull();
  });
  it("an unfilled student after the last day still gets the steps (the server sends no lock for them)", async () => {
    expect(formView({ ...A, shift: null }, null)).toBe("fill");
    await render(<OpdForm a={{ ...A, shift: null }} deps={deps()} />);
    expect(step()).toBe("Step 1 of 3");
  });
  it("the round answer takes my dates inside the round, up to its most; an older server gets single days", async () => {
    const draft = draftFrom(["2026-12-22", "2026-12-23", "2026-12-24"]);
    expect(roundAway(draft, OPEN, 2)).toEqual({ dates: ["2026-12-22", "2026-12-23"], clipped: true });
    const d = deps();
    const r = await submitAll({ a: A, base: draftFrom([]), s: { shift: "morning", draft, allDays: false, weekdays: [], fixedDay: null, fixedWhy: "" }, more: moreAsk(null, null), round: null }, d);
    expect(r).toEqual({ ok: true, waits: false });
    expect(d.save).toHaveBeenCalledWith({ shift: "morning", away: ["2026-12-22", "2026-12-23", "2026-12-24"] });
    expect(d.savePref).not.toHaveBeenCalled();
  });
});

describe("admin OPD home", () => {
  it("no two rows open the same screen; steps in order 1 to 7", () => {
    const g = hubGroups();
    expect(hubDuplicates(g)).toEqual([]);
    expect(g.map((x) => x.label)).toEqual(["OPD list and dates", "Students' answers", "Arrange", "Schedule", "Requests", "Attendance", "Progress"]);
    const ids = g.flatMap((x) => x.rows.map((r) => r.id));
    expect(new Set(ids).size).toBe(ids.length);
    expect(hubDuplicates([{ key: "list", n: 1, label: "x", rows: [{ id: "a", title: "a", to: "/x", icon: (() => null) as never }, { id: "b", title: "b", to: "/x", icon: (() => null) as never }] }])).toEqual(["/x"]);
  });
});
