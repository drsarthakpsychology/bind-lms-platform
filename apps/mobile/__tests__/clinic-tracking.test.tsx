import { fireEvent, screen, waitFor } from "@testing-library/react-native";
import { useLocalSearchParams } from "expo-router";
import * as React from "react";

import { session } from "@/auth";
import { AdminSessionScreen } from "@/clinic/admin/session";
import { AdminSessionsScreen } from "@/clinic/admin/sessions";
import { clinicMoment, endCounts, makeOnce, sessionPhase } from "@/clinic/admin/tracking";
import * as L from "@/clinic/logic";
import { adminClinicCalls, cohortStore } from "@/clinic/api";
import { clinicMock } from "@/clinic/mock";
import * as S from "@/clinic/safe";
import { render } from "./utils";

const params = useLocalSearchParams as jest.Mock;
const wf = (fn: () => void) => waitFor(fn, { timeout: 8000 });
jest.setTimeout(20_000);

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

describe("reading the server's tracking", () => {
  it("an older server (no tracking) is null; a newer one is read whole", () => {
    expect(S.sessionDetail({ session: {}, rows: [] }).tracking).toBeNull();
    const d = S.sessionDetail({ session: {}, rows: [{ userId: "u", name: "A", status: "in", inAt: "2026-11-16T03:00:00Z", onTime: true, onTimeBy: "Owner" }], tracking: { ready: true, state: "tracking", startedAt: "2026-11-16T03:00:00Z", line: "Tracking since 8:30 am", canStart: false } });
    expect(d.tracking).toMatchObject({ ready: true, state: "tracking", line: "Tracking since 8:30 am" });
    expect(d.roster[0]).toMatchObject({ onTime: true, onTimeBy: "Owner" });
    expect(S.tracking({ state: "nonsense" })?.state).toBe("legacy");
  });

  it("two taps in the same moment run the action once", async () => {
    const once = makeOnce();
    let runs = 0;
    const gates: (() => void)[] = [];
    const fn = () => {
      runs++;
      return new Promise<void>((r) => gates.push(r));
    };
    const a = once(fn);
    const b = once(fn);
    expect(runs).toBe(1);
    expect(await b).toBeUndefined();
    gates.forEach((g) => g());
    await a;
    const c = once(fn);
    expect(runs).toBe(2);
    gates.forEach((g) => g());
    await c;
  });

  it("a typed time on the session's day, in India time", () => {
    expect(clinicMoment("2026-11-16", "8:50 am")).toBe("2026-11-16T03:20:00.000Z");
    expect(clinicMoment("2026-11-16", "soon")).toBeNull();
  });
});

describe("the session screen", () => {
  it("Start tracking, then Show code and Stop check-in; it is sent once", async () => {
    const c = classToday();
    params.mockReturnValue({ id: c.id });
    const track = jest.spyOn(adminClinicCalls, "track");
    try {
      await render(<AdminSessionScreen />);
      await wf(() => expect(screen.getByTestId("tracking-start")).toBeTruthy());
      expect(screen.queryByTestId("session-code")).toBeTruthy(); // the mock takes scans all day
      await fireEvent.press(screen.getByTestId("tracking-start"));
      await wf(() => expect(screen.getByTestId("tracking-stop")).toBeTruthy());
      expect(track).toHaveBeenCalledTimes(1);
      expect(clinicMock.state().tracking?.[c.id]?.startedAt).toBeTruthy();
    } finally {
      track.mockRestore();
    }
  });

  it("Mark everyone on time: everyone expected is checked in, on time", async () => {
    const c = classToday();
    params.mockReturnValue({ id: c.id });
    await adminClinicCalls.track(c.id, "start");
    await render(<AdminSessionScreen />);
    await wf(() => expect(screen.getByTestId("session-more")).toBeTruthy());
    await fireEvent.press(screen.getByTestId("session-more"));
    await wf(() => expect(screen.getByTestId("session-ontime-all")).toBeTruthy());
    await fireEvent.press(screen.getByTestId("session-ontime-all"));
    await wf(() => expect(screen.getByTestId("ontime-expected")).toBeTruthy());
    await fireEvent.press(screen.getByTestId("ontime-expected"));
    await wf(() => expect(clinicMock.state().scans[`${c.id}|u-student`]?.onTime).toBeTruthy());
  });

  it("picks students and checks them in at a time, counted on time", async () => {
    const c = classToday();
    params.mockReturnValue({ id: c.id });
    await adminClinicCalls.track(c.id, "start");
    await render(<AdminSessionScreen />);
    await wf(() => expect(screen.getByTestId("session-pick")).toBeTruthy());
    await fireEvent.press(screen.getByTestId("session-pick"));
    await wf(() => expect(screen.getByTestId("roster-u-student-check")).toBeTruthy());
    await fireEvent.press(screen.getByTestId("roster-u-student-check"));
    await fireEvent.press(await screen.findByTestId("picked-more"));
    await wf(() => expect(screen.getByTestId("picked-in")).toBeTruthy());
    await fireEvent.press(screen.getByTestId("picked-in"));
    await wf(() => expect(screen.getByTestId("bulk-time")).toBeTruthy());
    await fireEvent.changeText(screen.getByTestId("bulk-time"), "8:50 am");
    await fireEvent.press(screen.getByTestId("bulk-ontime"));
    await fireEvent.press(screen.getByTestId("bulk-save"));
    await wf(() => expect(clinicMock.state().scans[`${c.id}|u-student`]).toMatchObject({ inAt: clinicMoment(c.date, "8:50 am"), manual: true }));
    expect(clinicMock.state().scans[`${c.id}|u-student`]?.onTime).toBeTruthy();
  });
});

describe("attendance by session", () => {
  it("lists sessions by their own title and finds one by name", async () => {
    await render(<AdminSessionsScreen />);
    await wf(() => expect(screen.getAllByText("Psychopathology").length).toBeGreaterThan(0));
    expect(screen.getAllByText("Case formulation").length).toBeGreaterThan(0);
    await fireEvent.changeText(screen.getByTestId("sessions-search"), "psychopathology");
    await wf(() => expect(screen.queryAllByText("Case formulation")).toHaveLength(0));
    expect(screen.getAllByText("Psychopathology").length).toBeGreaterThan(0);
    await fireEvent.changeText(screen.getByTestId("sessions-search"), "no session has this name");
    await wf(() => expect(screen.getByText("No sessions match.")).toBeTruthy());
  });
});

describe("end of session presses", () => {
  const scanned = (sessionId: string, user: string) => {
    clinicMock.state().scans[`${sessionId}|${user}`] = { inAt: new Date(Date.now() - 3600_000).toISOString(), outAt: null, manual: false, note: null };
  };

  it("Check everyone out asks first with the count, fires once, and checks them out", async () => {
    const c = classToday();
    params.mockReturnValue({ id: c.id });
    scanned(c.id, "u-student");
    const call = jest.spyOn(adminClinicCalls, "checkOutAll");
    try {
      await render(<AdminSessionScreen />);
      await wf(() => expect(screen.getByTestId("session-more")).toBeTruthy());
    await fireEvent.press(screen.getByTestId("session-more"));
    await wf(() => expect(screen.getByTestId("session-checkout-all")).toBeTruthy());
      expect(screen.getByText("Check everyone out (1)")).toBeTruthy();
      await fireEvent.press(screen.getByTestId("session-checkout-all"));
      await wf(() => expect(screen.getByText("Check out 1 student")).toBeTruthy());
      expect(call).not.toHaveBeenCalled();
      await fireEvent.press(screen.getByTestId("end-go"));
      await wf(() => expect(clinicMock.state().scans[`${c.id}|u-student`]?.outAt).toBeTruthy());
      expect(call).toHaveBeenCalledTimes(1);
      expect(clinicMock.state().scans[`${c.id}|u-student`]?.manual).toBe(true);
    } finally {
      call.mockRestore();
    }
  });

  it("Give full attendance to everyone expected: in at the start, out at the end, on time", async () => {
    // A session that is over (yesterday), so the result does not depend on the clock.
    const c = classToday();
    Object.assign(c, { date: L.addDays(L.todayIST(), -1), start: "08:00", end: "09:00" });
    params.mockReturnValue({ id: c.id });
    await render(<AdminSessionScreen />);
    await wf(() => expect(screen.getByTestId("session-more")).toBeTruthy());
    await fireEvent.press(screen.getByTestId("session-more"));
    await wf(() => expect(screen.getByTestId("session-full")).toBeTruthy());
    await fireEvent.press(screen.getByTestId("session-full"));
    await wf(() => expect(screen.getByTestId("end-expected")).toBeTruthy());
    await fireEvent.press(screen.getByTestId("end-expected"));
    await fireEvent.press(screen.getByTestId("end-go"));
    await wf(() => expect(clinicMock.state().scans[`${c.id}|u-student`]).toMatchObject({ inAt: clinicMoment(c.date, c.start), outAt: clinicMoment(c.date, c.end), manual: true }));
    expect(clinicMock.state().scans[`${c.id}|u-student`]?.onTime).toBeTruthy();
  });

  it("Remove check-out takes away a check-out added by hand and keeps the scan in", async () => {
    const c = classToday();
    const inAt = new Date(Date.now() - 3600_000).toISOString();
    clinicMock.state().scans[`${c.id}|u-student`] = { inAt, outAt: new Date().toISOString(), manual: true, note: null };
    const r = await adminClinicCalls.bulk(c.id, { userIds: ["u-student"], action: "clear_out" });
    expect(r.changed).toBe(1);
    expect(clinicMock.state().scans[`${c.id}|u-student`]).toMatchObject({ inAt, outAt: null });
  });

  it("an older server (no counts): the sheet names no number that could be wrong", () => {
    const d = S.sessionDetail({ session: { date: "2026-11-16", start: "08:00", end: "10:00" }, rows: [] });
    expect(d.endCounts).toBeNull();
    expect(endCounts(d)).toBeNull();
    expect(S.sessionDetail({ session: {}, rows: [], endCounts: { checkOut: 2, checkedIn: 3, expected: 9 } }).endCounts).toEqual({ checkOut: 2, checkedIn: 3, expected: 9 });
    expect(sessionPhase(d, Date.parse("2026-11-16T02:00:00Z"))).toBe("before");
    expect(sessionPhase(d, Date.parse("2026-11-16T03:00:00Z"))).toBe("running");
    expect(sessionPhase(d, Date.parse("2026-11-16T05:00:00Z"))).toBe("over");
  });

  it("an older server's answer (no onTimeSaved) reads as saved", () => {
    expect(S.bulkResult({ changed: 1, skipped: 0, live: { session: {}, rows: [] } }).onTimeSaved).toBe(true);
    expect(S.bulkResult({ changed: 1, onTimeSaved: false, live: {} }).onTimeSaved).toBe(false);
  });
});

describe("a View Admin", () => {
  beforeAll(async () => {
    await signInAs("viewadmin@example.com");
  });
  afterAll(async () => {
    await signInAs("admin@example.com");
  });

  it("cannot check everyone out or give full attendance, and sees neither button", async () => {
    const c = classToday();
    await expect(adminClinicCalls.checkOutAll(c.id)).rejects.toMatchObject({ code: "forbidden" });
    await expect(adminClinicCalls.fullAttendance(c.id, "expected")).rejects.toMatchObject({ code: "forbidden" });
    params.mockReturnValue({ id: c.id });
    await render(<AdminSessionScreen />);
    await wf(() => expect(screen.getByTestId("session-csv")).toBeTruthy());
    expect(screen.queryByTestId("session-checkout-all")).toBeNull();
    expect(screen.queryByTestId("session-full")).toBeNull();
  });
});
