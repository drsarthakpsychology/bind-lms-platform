// @vitest-environment jsdom
import { readFileSync } from "node:fs";
import { join } from "node:path";

import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

import type { ClinicMyRound, ClinicMyTeam, ClinicOpdAvailability } from "@/lib/app-api/contract";

vi.mock("next/navigation", () => ({ useRouter: () => ({ refresh: () => undefined, push: () => undefined }) }));

import { OpdForm } from "./opd-form";
import { formView, moreAsk, roundAway, stepsFor } from "./opd-form-logic";
import { draftFrom } from "./away-cal";

/** Monday to Saturday from 22 Dec 2026 to 22 Feb 2027: what the server now sends Cohort 2 (no seats set, dates from the round). */
function cohort2Dates(): string[] {
  const out: string[] = [];
  for (let t = Date.UTC(2026, 11, 22); t <= Date.UTC(2027, 1, 22); t += 86_400_000) {
    const d = new Date(t);
    if (d.getUTCDay() !== 0) out.push(d.toISOString().slice(0, 10));
  }
  return out;
}

const OPEN = cohort2Dates();
const A: ClinicOpdAvailability = { shift: null, durationKey: null, durationWeeks: null, away: [], blocked: [], canEdit: true, canEditDetails: true, editableFrom: "2026-12-22", openDates: OPEN, datesSet: true };
const TIMES = { morning: { start: "09:00", end: "12:00" }, evening: { start: "16:00", end: "19:00" } };
const ROUND_OPEN: ClinicMyRound = {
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
/** Cohort 2 live: the round is closed. */
const ROUND_CLOSED: ClinicMyRound = { ...ROUND_OPEN, round: { ...ROUND_OPEN.round!, status: "closed" }, canEdit: false };
const TEAM: ClinicMyTeam & { mode?: "rotation" | "round" } = { v: 1, ready: true, cohortId: "c2", batch: "morning", times: TIMES, team: null, request: null, canRequest: true, mode: "rotation" };
const ok = async () => ({ ok: true as const, data: null });

const step = () => screen.getByTestId("opd-form-steps").getAttribute("data-step");
const next = () => fireEvent.click(screen.getByTestId("opd-form-next"));

describe("the cause: why students saw only the time choice", () => {
  it("an empty date list shows no calendar month (what Cohort 2 got before the server fix)", () => {
    render(<OpdForm a={{ ...A, openDates: [] }} actions={{ save: ok }} />);
    fireEvent.click(screen.getByRole("radio", { name: /Morning/ }));
    next();
    expect(screen.queryByTestId("opd-form-away-cal")).toBeNull();
  });
  it("the OPD page and the pop-up no longer use the old separate forms", () => {
    const page = readFileSync(join(process.cwd(), "src/app/(dashboard)/opd/page.tsx"), "utf8");
    expect(page).not.toMatch(/AvailabilityForm/);
    expect(page).toMatch(/<OpdForm/);
    expect(page).toMatch(/!plan;/); // the round form is only a fallback for an older server without the plan card
    const pop = readFileSync(join(process.cwd(), "src/components/clinic/opd-must-fill.tsx"), "utf8");
    expect(pop).not.toMatch(/AvailabilityForm/);
    expect(pop).toMatch(/<OpdForm/);
  });
});

describe("Cohort 2 live state (round closed, dates 22 Dec to 22 Feb)", () => {
  it("opens on step 1 of 3 and step 2 shows the calendar from December, month by month with arrows", () => {
    render(<OpdForm a={A} round={ROUND_CLOSED} actions={{ save: ok }} />);
    expect(screen.getByTestId("opd-form-step-line").textContent).toBe("Step 1 of 3");
    fireEvent.click(screen.getByRole("radio", { name: /Evening/ }));
    next();
    expect(step()).toBe("dates");
    expect(screen.getByTestId("opd-form-away-cal")).toBeTruthy();
    expect(screen.getByTestId("opd-form-away-month").textContent).toMatch(/December 2026/);
    fireEvent.click(screen.getByRole("button", { name: "Next month" }));
    expect(screen.getByTestId("opd-form-away-month").textContent).toMatch(/January 2027/);
    fireEvent.click(screen.getByRole("button", { name: "Next month" }));
    expect(screen.getByTestId("opd-form-away-month").textContent).toMatch(/February 2027/);
    expect((screen.getByRole("button", { name: "Next month" }) as HTMLButtonElement).disabled).toBe(true);
    expect(screen.getByRole("checkbox", { name: "I can come on all OPD days" })).toBeTruthy();
  });
  it("closed round: no further questions, so the steps are time, dates, review", () => {
    expect(stepsFor(moreAsk(ROUND_CLOSED, null))).toEqual(["time", "dates", "review"]);
  });
});

describe("the 4 step flow", () => {
  it("time, dates, more questions, review with Change, then one Submit saves everything", async () => {
    const save = vi.fn(ok);
    const savePref = vi.fn(ok);
    const askFixedDay = vi.fn(ok);
    render(<OpdForm a={A} round={ROUND_OPEN} team={TEAM} actions={{ save, savePref, askFixedDay, tellAdmin: async () => ({ error: null }) }} />);
    expect(screen.getByTestId("opd-form-step-line").textContent).toBe("Step 1 of 4");
    expect(screen.getByText("Problem filling this? Tell the admin")).toBeTruthy();
    expect(screen.getByRole("radio", { name: /^Morning, / })).toBeTruthy();
    fireEvent.click(screen.getByRole("radio", { name: "Either is fine" }));
    next();
    expect(screen.getByTestId("opd-form-step-line").textContent).toBe("Step 2 of 4");
    expect(screen.getByText("Problem filling this? Tell the admin")).toBeTruthy();
    fireEvent.click(screen.getByRole("button", { name: /^23 Dec/ }));
    next();
    expect(step()).toBe("more");
    expect(screen.getByText("Problem filling this? Tell the admin")).toBeTruthy();
    next();
    expect(screen.getByTestId("opd-form-gap").textContent).toBe("Tick at least two days.");
    fireEvent.click(screen.getByRole("checkbox", { name: "Monday" }));
    fireEvent.click(screen.getByRole("checkbox", { name: "Friday" }));
    fireEvent.click(screen.getByRole("radio", { name: "Wed" }));
    next();
    expect(screen.getByTestId("opd-form-gap").textContent).toBe("Write a few words about why.");
    fireEvent.change(screen.getByLabelText("Why"), { target: { value: "College on other days" } });
    next();
    expect(step()).toBe("review");
    expect(screen.getByTestId("opd-form-step-line").textContent).toBe("Step 4 of 4");
    const review = screen.getByTestId("opd-step-review").textContent ?? "";
    expect(review).toMatch(/Either is fine/);
    expect(review).toMatch(/23 Dec/);
    expect(review).toMatch(/Monday, Friday/);
    expect(review).toMatch(/Every Wednesday\. College on other days/);
    // Change goes back to that step, and Next walks forward again.
    fireEvent.click(screen.getByTestId("opd-review-change-time"));
    expect(step()).toBe("time");
    next();
    next();
    next();
    expect(step()).toBe("review");
    fireEvent.click(screen.getByTestId("opd-form-submit"));
    await screen.findByText("Saved. You can change this until the last day the admin set.");
    expect(save).toHaveBeenCalledWith({ shift: "both", away: ["2026-12-23"] });
    expect(savePref).toHaveBeenCalledWith({ roundId: "r1", timePref: "either", weekdays: [1, 5], unavailable: ["2026-12-23"] });
    expect(askFixedDay).toHaveBeenCalledWith({ weekday: 3, reason: "College on other days" });
    // After Submit: the summary with Change.
    expect(screen.getByTestId("opd-form-change")).toBeTruthy();
  });
  it("a failed save says why and stays on the review", async () => {
    render(<OpdForm a={A} actions={{ save: async () => ({ ok: false as const, error: "No connection." }) }} />);
    fireEvent.click(screen.getByRole("radio", { name: "Morning" }));
    next();
    fireEvent.click(screen.getByRole("checkbox", { name: "I can come on all OPD days" }));
    next();
    fireEvent.click(screen.getByTestId("opd-form-submit"));
    await waitFor(() => expect(screen.getByRole("alert").textContent).toBe("No connection."));
    expect(step()).toBe("review");
  });
});

describe("after filling", () => {
  it("a filled answer shows the summary with Change, which reopens the steps", () => {
    render(<OpdForm a={{ ...A, shift: "morning", away: ["2026-12-24"] }} actions={{ save: ok }} />);
    expect(screen.getByTestId("opd-form-summary").textContent).toMatch(/24 Dec/);
    fireEvent.click(screen.getByTestId("opd-form-change"));
    expect(step()).toBe("time");
  });
  it("after the last day a filled answer is read only: Ask the admin to change it", () => {
    render(<OpdForm a={{ ...A, shift: "evening", locked: true, canEdit: false, canEditDetails: false }} actions={{ save: ok }} />);
    expect(screen.getByTestId("opd-form-locked").textContent).toBe("Ask the admin to change it.");
    expect(screen.queryByTestId("opd-form-change")).toBeNull();
  });
  it("an unfilled student after the last day still gets the form (the server sends no lock for them)", () => {
    expect(formView({ ...A, shift: null }, null)).toBe("fill");
    render(<OpdForm a={{ ...A, shift: null }} actions={{ save: ok }} />);
    expect(step()).toBe("time");
  });
  it("before the OPD dates are set there is nothing to fill", () => {
    render(<OpdForm a={{ ...A, datesSet: false, openDates: [] }} actions={{ save: ok }} />);
    expect(screen.getByTestId("opd-form-not-yet")).toBeTruthy();
  });
  it("an open round with no answer yet reopens the steps even when the time is saved", () => {
    expect(formView({ ...A, shift: "morning" }, ROUND_OPEN)).toBe("fill");
    expect(formView({ ...A, shift: "morning" }, { ...ROUND_OPEN, pref: { timePref: "morning", weekdays: [1, 2], unavailable: [], submittedAt: "", updatedAt: "" } })).toBe("summary");
  });
  it("the round answer takes my dates inside the round, up to its most", () => {
    const draft = draftFrom(["2026-12-22", "2026-12-23", "2026-12-24"]);
    expect(roundAway(draft, OPEN, 2)).toEqual({ dates: ["2026-12-22", "2026-12-23"], clipped: true });
    expect(roundAway(draft, OPEN, 8)).toEqual({ dates: ["2026-12-22", "2026-12-23", "2026-12-24"], clipped: false });
  });
});
