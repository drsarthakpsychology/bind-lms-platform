import { act, fireEvent, screen, waitFor } from "@testing-library/react-native";
import { useLocalSearchParams } from "expo-router";
import * as React from "react";

import { session } from "@/auth";
import { AdminSessionScreen } from "@/clinic/admin/session";
import { AdminSessionsScreen } from "@/clinic/admin/sessions";
import { clinicMoment } from "@/clinic/admin/tracking";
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

  it("a typed time on the session's day, in India time", () => {
    expect(clinicMoment("2026-11-16", "8:50 am")).toBe("2026-11-16T03:20:00.000Z");
    expect(clinicMoment("2026-11-16", "soon")).toBeNull();
  });
});

describe("the session screen", () => {
  it("Start tracking, then Show code and Stop check-in; a second tap does nothing", async () => {
    const c = classToday();
    params.mockReturnValue({ id: c.id });
    const track = jest.spyOn(adminClinicCalls, "track");
    try {
      await render(<AdminSessionScreen />);
      await wf(() => expect(screen.getByTestId("tracking-start")).toBeTruthy());
      expect(screen.queryByTestId("session-code")).toBeTruthy(); // the mock takes scans all day
      const start = screen.getByTestId("tracking-start");
      // Two taps in the same moment, in one act.
      await act(async () => {
        void fireEvent.press(start);
        void fireEvent.press(start);
      });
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
