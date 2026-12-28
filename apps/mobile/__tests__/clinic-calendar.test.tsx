import { act, fireEvent, screen, waitFor } from "@testing-library/react-native";
import { useLocalSearchParams } from "expo-router";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import * as React from "react";

import { mock } from "@/api/mock/server";
import { session } from "@/auth";
import { EditSessionSheet, editableOf } from "@/clinic/admin/session-calendar";
import { AdminClinicScreen } from "@/clinic/admin/today";
import { adminClinicCalls, cohortStore } from "@/clinic/api";
import { addMonths, checkEdit, dayA11y, draftOf, editPatch, monthGrid, openingDay, summarise, undoPatch } from "@/clinic/calendar";
import * as L from "@/clinic/logic";
import { clinicMock } from "@/clinic/mock";
import * as S from "@/clinic/safe";
import { toast } from "@/ds";
import { render } from "./utils";

/**
 * The admin Clinic calendar: a month (or week) with each day's sessions
 * dotted, tap a day to see them, Edit any field with Undo, Cancel session and
 * Put back on with Undo.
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
});
beforeEach(async () => {
  mock.reset();
  cohortStore.set({ id: null });
  params.mockReturnValue({});
  await signInAs("admin@example.com");
});
afterEach(() => jest.restoreAllMocks());

const today = L.todayIST();
const classToday = () => clinicMock.todaySessions().find((x) => x.kind === "class" && !x.cancelled)!;

describe("calendar rules (the same as the website's)", () => {
  it("the app's copy of the rules is the website's, word for word below the heading", () => {
    const web = readFileSync(join(__dirname, "../../../src/lib/clinic/calendar.ts"), "utf8");
    const app = readFileSync(join(__dirname, "../src/clinic/calendar.ts"), "utf8");
    const body = (s: string) => s.slice(s.indexOf("const DAY_MS"));
    expect(body(app)).toBe(body(web));
  });
  it("month grid, India days, opening day, summaries", () => {
    expect(monthGrid("2026-12").from).toBe("2026-11-30");
    expect(addMonths("2026-12", 1)).toBe("2027-01");
    // 18:30 UTC is midnight in India: the next India day.
    expect(L.todayIST(Date.parse("2026-12-20T18:30:00Z"))).toBe("2026-12-21");
    expect(openingDay("2026-12-20", ["2026-12-22", "2026-12-10"])).toBe("2026-12-22");
    const m = summarise([{ id: "a", date: "2026-12-21", start: "09:00", end: "10:00", status: "moved", kind: "class", link: "https://x", place: null }]);
    expect(m.get("2026-12-21")).toMatchObject({ on: 1, online: 1 });
    expect(dayA11y("2026-12-21", "2026-12-20", m.get("2026-12-21"))).toBe("Monday 21 December, 1 session, 1 online");
  });
  it("edit and undo send only the changed fields", () => {
    const before = { title: "DAY 3", date: "2026-12-22", start: "10:00", end: "12:00", kind: "class", place: "Room 1", onlineLink: null, cohortIds: ["c2"], compulsory: true };
    const p = editPatch(before, { ...draftOf(before), start: "11:00", cohortIds: ["c2", "c1"] });
    expect(p).toEqual({ start: "11:00", cohortIds: ["c2", "c1"] });
    expect(undoPatch(before, p)).toEqual({ start: "10:00", cohortIds: ["c2"] });
    expect(checkEdit({ ...draftOf(before), end: "09:00" })).toBe("Make the end time later than the start time.");
  });
  it("reads the month from the sessions list", () => {
    const rows = S.sessionMonth({ sessions: [{ id: "b", date: "2026-12-22", start: "14:00", end: "15:00", kind: "class", counts: {} }, { id: "a", date: "2026-12-22", start: "09:00", end: "10:00", kind: "class", status: "cancelled", counts: {} }] });
    expect(rows.map((r) => r.id)).toEqual(["a", "b"]);
    expect(rows[0]!.status).toBe("cancelled");
    expect(S.sessionMonth(null)).toEqual([]);
  });
});

describe("admin Clinic calendar", () => {
  it("dots today's sessions, switches to the week, and opens a tapped day", async () => {
    await render(<AdminClinicScreen />);
    const c = classToday();
    // The calendar opens from its button, in a sheet.
    await wf(() => expect(screen.getByTestId("clinic-calendar")).toBeTruthy());
    await fireEvent.press(screen.getByTestId("clinic-calendar"));
    await wf(() => expect(screen.getByTestId(`cal-dot-${today}`)).toBeTruthy());
    expect(screen.getByTestId(`cal-${today}`).props.accessibilityLabel).toMatch(/today, \d+ sessions?/);
    const tomorrow = L.addDays(today, 1);
    await fireEvent.press(screen.getByTestId("cal-view-week"));
    await wf(() => expect(screen.getByTestId("cal-title").props.children).toMatch(/^Week of /));
    await fireEvent.press(screen.getByTestId("cal-view-month"));
    if (!screen.queryByTestId(`cal-${tomorrow}`)) await fireEvent.press(screen.getByTestId("cal-next"));
    await wf(() => expect(screen.getByTestId(`cal-${tomorrow}`)).toBeTruthy());
    await fireEvent.press(screen.getByTestId(`cal-${tomorrow}`));
    await wf(() => expect(screen.getByTestId("clinic-day-label").props.children).toContain("Tomorrow"));
    await wf(() => expect(screen.queryByTestId(`a-s-${c.id}-card`)).toBeNull());
    await fireEvent.press(screen.getByTestId("clinic-show-today"));
    await wf(() => expect(screen.getByTestId(`a-s-${c.id}-card`)).toBeTruthy());
  });

  it("stays on today when today has none; the next sessions are under Coming up", async () => {
    // Cancelled ones stay on the page (they can be put back), so today has none at all here.
    clinicMock.state().sessions = clinicMock.state().sessions.filter((x) => x.date !== today);
    await render(<AdminClinicScreen />);
    await wf(() => expect(screen.getByTestId("home-timetable")).toBeTruthy());
    expect(screen.queryByTestId("clinic-jumped")).toBeNull();
    expect(screen.queryByTestId("clinic-day-label")).toBeNull();
  });

  it("Cancel session needs no confirm; the toast's Undo puts it back on", async () => {
    const show = jest.spyOn(toast, "show");
    await render(<AdminClinicScreen />);
    const c = classToday();
    await wf(() => expect(screen.getByTestId(`a-s-${c.id}-change`)).toBeTruthy());
    await fireEvent.press(screen.getByTestId(`a-s-${c.id}-change`));
    await wf(() => expect(screen.getByTestId(`a-s-${c.id}-cancel-now`)).toBeTruthy());
    await fireEvent.press(screen.getByTestId(`a-s-${c.id}-cancel-now`));
    await wf(() => expect(clinicMock.state().sessions.find((x) => x.id === c.id)!.cancelled).toBe(true));
    const withUndo = show.mock.calls.find((call) => typeof call[1] === "object" && call[1]?.action);
    expect(withUndo![0]).toMatch(/is cancelled/);
    await act(async () => (withUndo![1] as { action: { onPress: () => void } }).action.onPress());
    await wf(() => expect(clinicMock.state().sessions.find((x) => x.id === c.id)!.cancelled).toBe(false));
  });

  it("a View Admin sees the calendar but no Edit", async () => {
    await signInAs("viewadmin@example.com");
    await render(<AdminClinicScreen />);
    await wf(() => expect(screen.getByTestId("clinic-calendar")).toBeTruthy());
    await fireEvent.press(screen.getByTestId("clinic-calendar"));
    await wf(() => expect(screen.getByTestId(`cal-${today}`)).toBeTruthy());
    const c = classToday();
    await wf(() => expect(screen.getByTestId(`a-s-${c.id}-card`)).toBeTruthy());
    // Locked hides or disables writes for a View Admin.
    const edit = screen.queryByTestId(`a-s-${c.id}-edit`);
    if (edit) {
      await fireEvent.press(edit);
      expect(screen.queryByTestId("edit-session-sheet")).toBeNull();
    }
  });
});

describe("Edit a session", () => {
  async function openEdit() {
    const c = classToday();
    const s = S.adminSession({ id: c.id, date: c.date, start: c.start, end: c.end, kind: c.kind, title: c.title, place: c.place, onlineLink: c.link, cohortIds: c.cohortIds, compulsory: c.compulsory, status: "scheduled", counts: {} });
    const onClose = jest.fn();
    await render(<EditSessionSheet s={s} cohorts={[{ id: "c2", name: "Cohort 2" }, { id: "c1", name: "Cohort 1" }]} onClose={onClose} />);
    return { c, s, onClose };
  }

  it("saves what changed, says so with Undo, and Undo sends it back", async () => {
    const show = jest.spyOn(toast, "show");
    const { c, s, onClose } = await openEdit();
    await fireEvent.changeText(screen.getByTestId("edit-place"), "Room 9");
    await fireEvent.press(screen.getByTestId("edit-save"));
    await wf(() => expect(clinicMock.state().sessions.find((x) => x.id === c.id)!.place).toBe("Room 9"));
    expect(onClose).toHaveBeenCalled();
    const withUndo = show.mock.calls.find((call) => typeof call[1] === "object" && call[1]?.action);
    expect(withUndo![0]).toBe("Saved. 3 students get a notification.");
    await act(async () => (withUndo![1] as { action: { onPress: () => void } }).action.onPress());
    await wf(() => expect(clinicMock.state().sessions.find((x) => x.id === c.id)!.place).toBe(editableOf(s).place));
  });

  it("a wrong time says what to do and sends nothing", async () => {
    const call = jest.spyOn(adminClinicCalls, "editSession");
    await openEdit();
    call.mockClear();
    await fireEvent.press(screen.getByTestId("edit-end"));
    await wf(() => expect(screen.getByTestId("edit-end-h0")).toBeTruthy());
    await fireEvent.press(screen.getByTestId("edit-end-h0"));
    await fireEvent.press(screen.getByTestId("edit-end-done"));
    await fireEvent.press(screen.getByTestId("edit-save"));
    await wf(() => expect(screen.getByTestId("edit-error").props.children).toBe("Make the end time later than the start time."));
    expect(call).not.toHaveBeenCalled();
  });

  it("cohorts change too", async () => {
    const { c } = await openEdit();
    await fireEvent.press(screen.getByTestId("edit-cohorts-c1"));
    await fireEvent.press(screen.getByTestId("edit-save"));
    await wf(() => expect(clinicMock.state().sessions.find((x) => x.id === c.id)!.cohortIds.sort()).toEqual(["c1", "c2"]));
  });
});
