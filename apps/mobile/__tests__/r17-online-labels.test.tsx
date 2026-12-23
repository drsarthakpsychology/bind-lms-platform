/**
 * The quiet "Online" label (docs/app/ONLINE_ATTENDANCE.md): a student's own
 * rows say "Present, online", or "Online" for a class still to count; the admin's session list
 * says "Online", or "Online, counted after the class" for a class still to
 * come. Every field is optional: an older server's answer reads exactly as
 * before.
 */
import { fireEvent, screen, waitFor, within } from "@testing-library/react-native";
import { useLocalSearchParams } from "expo-router";
import * as React from "react";

import { mock } from "@/api/mock/server";
import { session } from "@/auth";
import { AdminSessionScreen } from "@/clinic/admin/session";
import { cohortStore } from "@/clinic/api";
import { addDays, stateWord, todayIST } from "@/clinic/logic";
import { clinicMock } from "@/clinic/mock";
import { adminOnlineCalls } from "@/clinic/online";
import * as S from "@/clinic/safe";
import { AttendanceScreen } from "@/clinic/screens/attendance";
import { pickFilter, render } from "./utils";

const wf = (fn: () => void) => waitFor(fn, { timeout: 8000 });
jest.setTimeout(30_000);

async function signInAs(email: string) {
  if (session.store.get().phase !== "visitor" && session.store.get().phase !== "loading") await session.signOut();
  await session.signIn(email, "pw");
  await session.choosePin("2580");
}

describe("words and readers", () => {
  it("online present and an online mark still to count have their own words; nothing else changes", () => {
    expect(stateWord("done", false, { online: true })).toBe("Present, online");
    // Given, counted once the class is over: plain "Online" (never "waiting", which reads like a request not yet decided).
    expect(stateWord("upcoming", false, { onlineHeld: true })).toBe("Online");
    expect(stateWord("missed", false, { onlineHeld: true })).toBe("Online");
    // A scan in person wins: the row says what really happened.
    expect(stateWord("in", false, { onlineHeld: true })).toBe("In");
    expect(stateWord("leave", false, { onlineHeld: true })).toBe("On leave");
    expect(stateWord("done", true)).toBe("Late");
    expect(stateWord("missed")).toBe("Absent");
  });
  it("reads the online fields, and an older server's answer keeps its exact shape", () => {
    const base = { id: "s1", date: "2026-12-18", start: "10:00", end: "13:00", kind: "class", status: "scheduled" };
    const online = S.session({ ...base, my: { status: "present", inAt: "2026-12-18T04:30:00Z", outAt: "2026-12-18T07:30:00Z", online: true } });
    expect(online.mine).toMatchObject({ state: "done", online: true });
    const old = S.session({ ...base, my: { status: "absent", inAt: null, outAt: null } });
    expect(old.mine).toEqual({ state: "missed", inAt: null, outAt: null, late: false, leaveAt: null, missedOpd: false });
    const att = S.attendance({ summary: { percent: 100, counted: 1, countedPresent: 1, present: 1, online: 1 }, sessions: [{ ...base, required: true, my: { status: "present", inAt: "2026-12-18T04:30:00Z", outAt: "2026-12-18T07:30:00Z", online: true } }] });
    expect(att.online).toBe(1);
    expect(att.rows[0]).toMatchObject({ state: "done", online: true });
    expect("online" in S.attendance({ summary: { percent: 100 }, sessions: [] })).toBe(false);
    const detail = S.sessionDetail({ session: base, rows: [{ userId: "a", name: "Asha", status: "present", inAt: "x", outAt: "y", online: true }, { userId: "b", name: "Bina", status: "upcoming", onlineHeld: true }, { userId: "c", name: "Chitra", status: "upcoming" }] });
    expect(detail.roster.map((r) => [r.name, !!r.online, !!r.onlineHeld])).toEqual([
      ["Asha", true, false],
      ["Bina", false, true],
      ["Chitra", false, false],
    ]);
    expect("online" in detail.roster[2]!).toBe(false);
  });
});

describe("on screen", () => {
  beforeAll(async () => {
    await session.boot();
  });
  beforeEach(() => {
    mock.reset();
    cohortStore.set({ id: null });
  });
  afterEach(() => (useLocalSearchParams as jest.Mock).mockReturnValue({}));

  const today = todayIST();
  /** A Cohort Two in-person class the student did not scan into: one over, or one still to come. */
  const classFor = (past: boolean) => {
    const st = clinicMock.state();
    const x = st.sessions.find((s) => (s.kind === "class" || s.kind === "early_class") && s.cohortIds.includes("c2") && s.compulsory && !s.cancelled && (past ? s.date < today : s.date > addDays(today, 1)));
    if (!x) throw new Error("no sample class");
    // The samples have the student at every past class: this one they missed.
    delete st.scans[`${x.id}|u-student`];
    return x;
  };

  it("a class marked online after it ended: Present, online for the student, Online for the admin", async () => {
    await signInAs("admin@example.com");
    const x = classFor(true);
    await adminOnlineCalls.assign({ cohortId: "c2", userIds: ["u-student"], sessionIds: [x.id] });
    (useLocalSearchParams as jest.Mock).mockReturnValue({ id: x.id });
    await render(<AdminSessionScreen />);
    await wf(() => expect(screen.getByTestId("roster-u-student-online")).toBeTruthy());
    expect(within(screen.getByTestId("roster-u-student-online")).getByText("Online")).toBeTruthy();
    // An Online chip, and online rows are not counted under In or Left.
    await pickFilter("roster-find-filter", "roster-find-chips-online");
    await wf(() => expect(screen.getByTestId("roster-u-student")).toBeTruthy());
    await pickFilter("roster-find-filter", "roster-find-chips-out");
    await wf(() => expect(screen.queryByTestId("roster-u-student")).toBeNull());
    await pickFilter("roster-find-filter", "roster-find-chips-in");
    await wf(() => expect(screen.queryByTestId("roster-u-student")).toBeNull());

    await signInAs("ananya@example.com");
    await render(<AttendanceScreen />);
    await wf(() => expect(within(screen.getByTestId(`att-${x.id}-state`)).getByText("Present, online")).toBeTruthy());
    expect(screen.getByTestId("att-online").props.children).toBe("1 session present online. It counts as present.");
  });

  it("a class still to come: the admin sees it counted after the class", async () => {
    await signInAs("admin@example.com");
    const x = classFor(false);
    await adminOnlineCalls.assign({ cohortId: "c2", userIds: ["u-student"], sessionIds: [x.id] });
    (useLocalSearchParams as jest.Mock).mockReturnValue({ id: x.id });
    await render(<AdminSessionScreen />);
    await wf(() => expect(screen.getByTestId("roster-u-student-held").props.children).toBe("Online, counted after the class"));
    expect(screen.queryByTestId("roster-u-student-online")).toBeNull();
  });
});
