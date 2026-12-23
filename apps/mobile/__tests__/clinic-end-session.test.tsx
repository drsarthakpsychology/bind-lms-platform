import { fireEvent, screen, waitFor } from "@testing-library/react-native";
import { useLocalSearchParams } from "expo-router";
import * as React from "react";

import { session } from "@/auth";
import { AdminSessionScreen } from "@/clinic/admin/session";
import { AdminClinicScreen } from "@/clinic/admin/today";
import { END_ASK } from "@/clinic/admin/tracking";
import { adminClinicCalls, cohortStore } from "@/clinic/api";
import * as L from "@/clinic/logic";
import { clinicMock } from "@/clinic/mock";
import { dateChips, lastSessionOf, nextDate, nextSessionDraft, nextTitle } from "@/clinic/next-session";
import * as S from "@/clinic/safe";
import { render } from "./utils";

/**
 * End session (asks first, signs everyone out in one call, Reopen undoes it)
 * and Add next session (the New session form filled from the last session).
 */
const params = useLocalSearchParams as jest.Mock;
const wf = (fn: () => void) => waitFor(fn, { timeout: 8000 });
jest.setTimeout(30_000);

async function signInAs(email: string) {
  if (session.store.get().phase !== "visitor" && session.store.get().phase !== "loading") await session.signOut();
  await session.signIn(email, "pw");
  await session.choosePin("2580");
}

beforeAll(async () => {
  await session.boot();
  await signInAs("admin@example.com");
});
beforeEach(() => {
  clinicMock.reset();
  cohortStore.set({ id: null });
  params.mockReturnValue({});
});

const classToday = () => clinicMock.todaySessions().find((x) => x.kind === "class")!;

describe("the next session rules (same as the website's)", () => {
  it("title, date and chips", () => {
    expect(nextTitle("DAY 2")).toBe("DAY 3");
    expect(nextTitle("Day 09")).toBe("Day 10");
    expect(nextTitle("Case formulation")).toBe("Case formulation");
    expect(nextTitle("Day 3 (12 Dec)")).toBe("Day 4 (12 Dec)");
    expect(nextTitle("Batch 2026")).toBe("Batch 2026");
    expect(nextDate("2026-12-27")).toBe("2027-01-03");
    expect(dateChips("2026-12-14", "2026-12-13").map((c) => `${c.label} ${c.date}`)).toEqual(["Today 2026-12-14", "Tomorrow 2026-12-15", "Next Sunday 2026-12-20"]);
    const s = (date: string, o: Record<string, unknown> = {}) => ({ title: "DAY 2", date, start: "10:00", end: "13:00", kind: "class", status: "scheduled", slotId: null as string | null, ...o });
    expect(lastSessionOf([s("2026-12-13"), s("2026-12-20", { status: "cancelled" }), s("2026-12-27", { kind: "opd_morning" })])?.date).toBe("2026-12-13");
    expect(nextSessionDraft(s("2026-12-13"))).toEqual({ title: "DAY 3", date: "2026-12-20", start: "10:00", end: "13:00", repeat: false });
  });

  it("reads the server's new fields, and an older server's answer without them", () => {
    expect(S.tracking({ ready: true, state: "ended", line: "Ended at 11:42 am", endedAt: "2026-12-14T06:12:00Z", canReopen: true })).toMatchObject({ state: "ended", endedAt: "2026-12-14T06:12:00Z", canEnd: false, canReopen: true });
    expect(S.tracking({ ready: true, state: "tracking", line: "x" })).toMatchObject({ endedAt: null, canEnd: false, canReopen: false });
    expect(S.adminToday({ today: "2026-12-14", sessions: [] }).lastSession).toBeNull();
    expect(S.adminToday({ today: "2026-12-14", sessions: [], lastSession: { id: "s", date: "2026-12-13", start: "10:00", end: "13:00", kind: "class", title: "DAY 2" } }).lastSession).toMatchObject({ title: "DAY 2", date: "2026-12-13" });
  });
});

describe("End session", () => {
  it("asks first, signs everyone still in out in one call, then Reopen clears those sign-outs", async () => {
    const c = classToday();
    // All day, so Reopen (only until an hour after the end) shows whatever the clock says.
    Object.assign(c, { start: "00:00", end: "23:55" });
    params.mockReturnValue({ id: c.id });
    await adminClinicCalls.track(c.id, "start");
    clinicMock.state().scans[`${c.id}|u-student`] = { inAt: new Date(Date.now() - 3600_000).toISOString(), outAt: null, manual: false, note: null };
    const track = jest.spyOn(adminClinicCalls, "track");
    try {
      await render(<AdminSessionScreen />);
      await wf(() => expect(screen.getByTestId("tracking-end")).toBeTruthy());
      await fireEvent.press(screen.getByTestId("tracking-end"));
      await wf(() => expect(screen.getByText(END_ASK)).toBeTruthy());
      expect(track).not.toHaveBeenCalled();
      await fireEvent.press(screen.getByTestId("confirm-go"));
      await wf(() => expect(screen.getByTestId("tracking-reopen")).toBeTruthy());
      expect(track).toHaveBeenCalledTimes(1);
      expect(track).toHaveBeenCalledWith(c.id, "end");
      expect(screen.getByTestId("tracking-line")).toHaveTextContent(/^Ended at /);
      expect(screen.queryByTestId("session-code")).toBeNull();
      expect(screen.queryByTestId("tracking-end")).toBeNull();
      const scan = clinicMock.state().scans[`${c.id}|u-student`]!;
      expect(scan).toMatchObject({ manual: true, outAt: clinicMock.state().tracking?.[c.id]?.endedAt });
      await fireEvent.press(screen.getByTestId("tracking-reopen"));
      await wf(() => expect(screen.getByTestId("tracking-end")).toBeTruthy());
      expect(clinicMock.state().scans[`${c.id}|u-student`]?.outAt).toBeNull();
      expect(clinicMock.state().scans[`${c.id}|u-student`]?.inAt).toBeTruthy();
    } finally {
      track.mockRestore();
    }
  });
});

describe("Add next session", () => {
  it("opens New session filled from the last session: next title, a week later, same times, one day", async () => {
    const date = L.addDays(L.todayIST(), 30);
    const base = classToday();
    clinicMock.state().sessions.push({ ...base, id: "s-day2", title: "DAY 2", date, start: "06:00", end: "07:00", oneOff: true, slotId: null, cancelled: false, movedFrom: null });
    await render(<AdminClinicScreen />);
    await wf(() => expect(screen.getByTestId("clinic-new-session")).toBeTruthy());
    await fireEvent.press(screen.getByTestId("clinic-new-session"));
    await wf(() => expect(screen.getByTestId("clinic-next-session")).toBeTruthy());
    await fireEvent.press(screen.getByTestId("clinic-next-session"));
    await wf(() => expect(screen.getByTestId("new-title").props.value).toBe("DAY 3"));
    expect(screen.getByTestId("new-date-today")).toBeTruthy();
    await fireEvent.press(screen.getByTestId("new-save"));
    await wf(() => expect(clinicMock.state().sessions.filter((x) => x.title === "DAY 3")).toHaveLength(1));
    expect(clinicMock.state().sessions.find((x) => x.title === "DAY 3")).toMatchObject({ date: L.addDays(date, 7), start: "06:00", end: "07:00", slotId: null });
  });
});

describe("a View Admin", () => {
  beforeAll(async () => {
    await signInAs("viewadmin@example.com");
  });
  afterAll(async () => {
    await signInAs("admin@example.com");
  });

  it("sees no End session or Reopen, and the server refuses End", async () => {
    const c = classToday();
    clinicMock.state().tracking = { [c.id]: { startedAt: new Date().toISOString(), stoppedAt: null } };
    params.mockReturnValue({ id: c.id });
    await render(<AdminSessionScreen />);
    await wf(() => expect(screen.getByTestId("tracking-panel")).toBeTruthy());
    expect(screen.queryByTestId("tracking-end")).toBeNull();
    expect(screen.queryByTestId("tracking-reopen")).toBeNull();
    await expect(adminClinicCalls.track(c.id, "end")).rejects.toMatchObject({ code: "forbidden" });
  });
});
