import { fireEvent, screen, waitFor } from "@testing-library/react-native";
import { useLocalSearchParams } from "expo-router";
import * as React from "react";

import { mock } from "@/api/mock/server";
import { session } from "@/auth";
import { AdminSessionScreen, rosterTimes } from "@/clinic/admin/session";
import { checkDraft, noticeLine, removeBody, removedLine, repeatLine, repeatTag, stopLine } from "@/clinic/admin/session-day";
import { AdminTimetableScreen } from "@/clinic/admin/timetable";
import { AdminClinicScreen } from "@/clinic/admin/today";
import { adminClinicCalls, cohortStore } from "@/clinic/api";
import type { RosterRow } from "@/clinic/contract";
import * as L from "@/clinic/logic";
import { clinicMock } from "@/clinic/mock";
import * as S from "@/clinic/safe";
import { render } from "./utils";

/**
 * Sessions are for one day picked on a calendar: the day picker, New session
 * (one date, or Repeat every week with a last day), the overlap question,
 * Remove this session, Stop repeating, and Count as on time on a late row.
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

const today = L.todayIST();
/** Opens a time field's sheet, picks the hour and minutes, closes it. */
async function pickTime(id: string, h: number, m = 0) {
  await fireEvent.press(screen.getByTestId(id));
  await wf(() => expect(screen.getByTestId(`${id}-h${h}`)).toBeTruthy());
  await fireEvent.press(screen.getByTestId(`${id}-h${h}`));
  await fireEvent.press(screen.getByTestId(`${id}-m${m}`));
  await fireEvent.press(screen.getByTestId(`${id}-done`));
}
const classToday = () => clinicMock.todaySessions().find((x) => x.kind === "class")!;

describe("words", () => {
  it("names one day and weekly sessions plainly", () => {
    expect(repeatTag({ slotId: null })).toBe("One day");
    expect(repeatTag({ slotId: "sl1" })).toBe("Repeats weekly");
    expect(repeatLine({ weekday: "sun", validTo: "2027-02-28" }, "2026-12-13")).toBe("Repeats every Sunday until 28 Feb");
    expect(repeatLine({ weekday: "sun", validTo: "2026-12-06" }, "2026-12-13")).toBe("Stopped. Last day 6 Dec");
    expect(stopLine("DAY 1", { removed: 3, kept: 1 })).toBe("DAY 1 stops repeating. 3 sessions still to come are removed. 1 session with marks stays. Past sessions and every mark stay.");
    expect(stopLine("OPD", { removed: 1, cancelled: 2, kept: 0 })).toBe("OPD stops repeating. 1 session still to come is removed. 2 OPD sessions with students are cancelled, not removed. Past sessions and every mark stay.");
    expect([undefined, 0, 1].map(noticeLine)).toEqual(["", " No notification went out.", " 1 student gets a notification."]);
    const base = { title: "DAY 3", date: "2026-12-20", start: "09:00", end: "11:00", kind: "class" as const, place: "", link: "", cohortIds: ["c2"], compulsory: true, repeat: false, until: "" };
    expect(checkDraft(base)).toBeNull();
    expect(checkDraft({ ...base, title: " " })).toBe("Name this session.");
    expect(checkDraft({ ...base, end: "08:00" })).toBe("The end must be after the start.");
    expect(checkDraft({ ...base, repeat: true })).toBe("Pick the last day it repeats.");
    expect(checkDraft({ ...base, repeat: true, until: "2026-12-01" })).toBe("The last day must be on or after the date.");
  });

  it("says truthfully what Remove will do and what it did", () => {
    const s = { title: "DAY 1", kind: "class" as const, date: "2026-12-20", start: "09:00", end: "11:00" };
    expect(removeBody(s)).toContain("It goes from every list and students stop seeing it.");
    expect(removeBody({ ...s, removeKeeps: "repeats" })).toContain("It stays in the list as Cancelled so it is not made again.");
    expect(removeBody({ ...s, removeKeeps: "repeats" })).not.toContain("goes from every list");
    expect(removeBody({ ...s, removeKeeps: "open" })).toContain("Students can scan for it right now, so it stays in the list as Cancelled.");
    expect(removedLine({ removed: true })).toBe("Session removed");
    expect(removedLine({ removed: false, cancelled: true, keptBecause: "repeats" })).toBe("Cancelled. It stays in the list as Cancelled so it is not made again.");
  });

  it("keeps the real check-in time when counted on time", () => {
    const r: RosterRow = { studentId: "u", name: "A", state: "out", inAt: "2026-12-13T03:11:00.000Z", outAt: "2026-12-13T06:28:00.000Z", late: false, manual: false, note: null, leaveAt: null, onTime: true, onTimeBy: "Owner" };
    expect(rosterTimes(r)).toBe(`On time, set by Owner. In ${L.clockOf(r.inAt!)} · Out ${L.clockOf(r.outAt!)}`);
    expect(rosterTimes({ ...r, onTime: false, late: true })).toBe(`In ${L.clockOf(r.inAt!)}, late · Out ${L.clockOf(r.outAt!)}`);
  });

  it("reads the new fields, and an older server's answer still works", () => {
    const o = S.adminToday({ today: "2026-12-13", date: "2026-12-06", sessionDays: ["2026-12-06"], sessions: [{ id: "a", date: "2026-12-06", start: "09:00", end: "11:00", kind: "class", title: "DAY 1", status: "scheduled", origin: "timetable", slotId: "sl1", removable: true, counts: {} }] });
    expect(o).toMatchObject({ date: "2026-12-06", today: "2026-12-13", sessionDays: ["2026-12-06"] });
    expect(o.sessions[0]).toMatchObject({ slotId: "sl1", removable: true });
    const old = S.adminToday({ today: "2026-12-13", sessions: [{ id: "a", date: "2026-12-13", start: "09:00", end: "11:00", kind: "class", origin: "timetable", counts: {} }] });
    expect(old).toMatchObject({ date: "2026-12-13", sessionDays: [] });
    expect(old.sessions[0]).toMatchObject({ slotId: "", removable: false });
    expect(repeatTag(old.sessions[0]!)).toBe("Repeats weekly");
  });
});

describe("admin Clinic: pick a day", () => {
  it("shows today, the calendar opens in a sheet with the days dotted, and opens any picked day", async () => {
    await render(<AdminClinicScreen />);
    const c = classToday();
    await wf(() => expect(screen.getByTestId(`a-s-${c.id}-card`)).toBeTruthy());
    // Today: no day line (the header says the date), no calendar on the page.
    expect(screen.queryByTestId("clinic-day-label")).toBeNull();
    expect(screen.queryByTestId(`cal-dot-${today}`)).toBeNull();
    expect(screen.getByTestId(`a-s-${c.id}-repeat`).props.children).toBe(repeatTag(c));
    await fireEvent.press(screen.getByTestId("clinic-calendar"));
    await wf(() => expect(screen.getByTestId(`cal-dot-${today}`)).toBeTruthy());
    const other = clinicMock.state().sessions.find((x) => x.date < today && x.date >= L.addDays(today, -6) && x.cohortIds.includes("c2") && !x.cancelled)!;
    if (!screen.queryByTestId(`cal-${other.date}`)) await fireEvent.press(screen.getByTestId("cal-prev"));
    await wf(() => expect(screen.getByTestId(`cal-${other.date}`)).toBeTruthy());
    await fireEvent.press(screen.getByTestId(`cal-${other.date}`));
    await wf(() => expect(screen.getByTestId(`a-s-${other.id}-card`)).toBeTruthy());
    expect(screen.getByTestId("clinic-day-label").props.children).not.toContain("Today");
    // Another day: no Show code and no Start tracking, only who was in.
    expect(screen.queryByTestId(`a-s-${other.id}-code`)).toBeNull();
    expect(screen.queryByTestId(`a-s-${other.id}-start`)).toBeNull();
    expect(screen.getByTestId(`a-s-${other.id}-list`)).toBeTruthy();
    await fireEvent.press(screen.getByTestId("clinic-show-today"));
    // While the class is on, Start stands in the banner above the card.
    await wf(() => expect(screen.queryByTestId(`a-s-${c.id}-start`) ?? screen.queryByTestId(`clinic-banner-${c.id}-start`)).toBeTruthy());
  });
});

describe("New session", () => {
  it("makes ONE session on the picked day", async () => {
    await render(<AdminClinicScreen />);
    await wf(() => expect(screen.getByTestId("clinic-new-session")).toBeTruthy());
    await fireEvent.press(screen.getByTestId("clinic-new-session"));
    await wf(() => expect(screen.getByTestId("new-next")).toBeTruthy());
    await fireEvent.press(screen.getByTestId("new-next"));
    await wf(() => expect(screen.getByTestId("new-error")).toBeTruthy());
    await fireEvent.changeText(screen.getByTestId("new-title"), "DAY 3");
    // Times are picked: 6 am to 7 am, before anything else that day.
    await pickTime("new-start", 6);
    await pickTime("new-end", 7);
    const slots = clinicMock.state().slots.length;
    await fireEvent.press(screen.getByTestId("new-next"));
    await fireEvent.press(screen.getByTestId("new-save"));
    await wf(() => expect(clinicMock.state().sessions.filter((x) => x.title === "DAY 3")).toHaveLength(1));
    const made = clinicMock.state().sessions.find((x) => x.title === "DAY 3")!;
    expect(made).toMatchObject({ date: today, start: "06:00", end: "07:00", slotId: null });
    expect(clinicMock.state().slots).toHaveLength(slots);
  });

  it("asks before adding a session that overlaps another that day, then adds anyway", async () => {
    const c = classToday();
    await render(<AdminClinicScreen />);
    await wf(() => expect(screen.getByTestId("clinic-new-session")).toBeTruthy());
    await fireEvent.press(screen.getByTestId("clinic-new-session"));
    await wf(() => expect(screen.getByTestId("new-title")).toBeTruthy());
    await fireEvent.changeText(screen.getByTestId("new-title"), "Clash");
    const h = Number(c.start.slice(0, 2));
    await pickTime("new-start", h);
    await pickTime("new-end", h + 1);
    await fireEvent.press(screen.getByTestId("new-next"));
    await fireEvent.press(screen.getByTestId("new-save"));
    await wf(() => expect(screen.getByTestId("overlap-warning")).toBeTruthy());
    expect(screen.getByText(/is already on this day\. Add anyway\?/)).toBeTruthy();
    expect(clinicMock.state().sessions.some((x) => x.title === "Clash")).toBe(false);
    await fireEvent.press(screen.getByTestId("overlap-add"));
    await wf(() => expect(clinicMock.state().sessions.filter((x) => x.title === "Clash")).toHaveLength(1));
  });

  it("repeats every week only when switched on, and needs a last day", async () => {
    await render(<AdminTimetableScreen />);
    await wf(() => expect(screen.getByTestId("slot-add")).toBeTruthy());
    await fireEvent.press(screen.getByTestId("slot-add"));
    await wf(() => expect(screen.getByTestId("new-title")).toBeTruthy());
    await fireEvent.changeText(screen.getByTestId("new-title"), "Seminar");
    await pickTime("new-start", 6);
    await pickTime("new-end", 7);
    await fireEvent.press(screen.getByTestId("new-next"));
    await fireEvent.press(screen.getByTestId("new-repeat"));
    await fireEvent.press(screen.getByTestId("new-save"));
    await wf(() => expect(screen.getByTestId("new-error").props.children).toBe("Pick the last day it repeats."));
    await fireEvent.press(screen.getByTestId("new-until"));
    await wf(() => expect(screen.getByTestId("date-next")).toBeTruthy());
    const until = L.addDays(today, 28);
    if (until.slice(0, 7) !== today.slice(0, 7)) await fireEvent.press(screen.getByTestId("date-next"));
    await wf(() => expect(screen.getByTestId(`date-${until}`)).toBeTruthy());
    await fireEvent.press(screen.getByTestId(`date-${until}`));
    await fireEvent.press(screen.getByTestId("new-save"));
    await wf(() => expect(clinicMock.state().slots.some((x) => x.title === "Seminar")).toBe(true));
    const sl = clinicMock.state().slots.find((x) => x.title === "Seminar")!;
    expect(sl).toMatchObject({ validFrom: today, validTo: until });
    expect(clinicMock.state().sessions.filter((x) => x.slotId === sl.id).map((x) => x.date)).toEqual([0, 7, 14, 21, 28].map((n) => L.addDays(today, n)));
  });
});

describe("Mistaken sessions", () => {
  it("Remove this session asks first, then the session is gone", async () => {
    // A fresh session nobody has a mark or a leave request on.
    const c = { ...classToday(), id: "fresh-one", title: "DAY 1", slotId: null, oneOff: true, start: "06:00", end: "07:00" };
    clinicMock.state().sessions.push(c);
    await render(<AdminClinicScreen />);
    await wf(() => expect(screen.getByTestId(`a-s-${c.id}-change`)).toBeTruthy());
    await fireEvent.press(screen.getByTestId(`a-s-${c.id}-change`));
    await wf(() => expect(screen.getByTestId(`a-s-${c.id}-remove`)).toBeTruthy());
    await fireEvent.press(screen.getByTestId(`a-s-${c.id}-remove`));
    await wf(() => expect(screen.getByTestId("remove-confirm")).toBeTruthy());
    expect(clinicMock.state().sessions.some((x) => x.id === c.id)).toBe(true);
    await fireEvent.press(screen.getAllByTestId("confirm-go")[0]!);
    await wf(() => expect(clinicMock.state().sessions.some((x) => x.id === c.id)).toBe(false));
  });

  it("a removed middle session of a weekly slot is not made again by Make sessions", async () => {
    const mid = clinicMock.state().sessions.find((x) => x.slotId === "sl3" && x.date > L.addDays(today, 7) && x.date < L.addDays(today, 21))!;
    await adminClinicCalls.removeSession(mid.id);
    expect(clinicMock.state().sessions.some((x) => x.id === mid.id)).toBe(false);
    await adminClinicCalls.apply("c2");
    expect(clinicMock.state().sessions.some((x) => x.slotId === "sl3" && x.date === mid.date)).toBe(false);
  });

  it("a session with a mark offers Cancel session, never Remove", async () => {
    const c = classToday();
    clinicMock.state().scans[`${c.id}|u-student`] = { inAt: new Date().toISOString(), outAt: null, manual: true, note: "test", onTime: null };
    await render(<AdminClinicScreen />);
    await wf(() => expect(screen.getByTestId(`a-s-${c.id}-change`)).toBeTruthy());
    await fireEvent.press(screen.getByTestId(`a-s-${c.id}-change`));
    await wf(() => expect(screen.getByTestId(`a-s-${c.id}-cancel-now`)).toBeTruthy());
    expect(screen.queryByTestId(`a-s-${c.id}-remove`)).toBeNull();
  });

  it("Stop repeating says how many go, then ends the weekly slot", async () => {
    await render(<AdminTimetableScreen />);
    await wf(() => expect(screen.getByTestId("slot-sl3-stop")).toBeTruthy());
    const coming = () => clinicMock.state().sessions.filter((x) => x.slotId === "sl3" && x.date >= today).length;
    const before = coming();
    const past = clinicMock.state().sessions.filter((x) => x.slotId === "sl3" && x.date < today).length;
    await fireEvent.press(screen.getByTestId("slot-sl3-stop"));
    await wf(() => expect(screen.getByText(/still to come (is|are) removed/)).toBeTruthy());
    await fireEvent.press(screen.getAllByTestId("confirm-go")[0]!);
    await wf(() => expect(clinicMock.state().slots.find((x) => x.id === "sl3")!.validTo).toBeTruthy());
    expect(coming()).toBeLessThan(before);
    // Past sessions stay.
    expect(clinicMock.state().sessions.filter((x) => x.slotId === "sl3" && x.date < today)).toHaveLength(past);
  });
});

describe("Count as on time", () => {
  it("one tap on a late row; the real time stays; Undo makes it late again", async () => {
    const c = classToday();
    const late = new Date(Date.parse(`${c.date}T${c.start}:00+05:30`) + 30 * 60_000).toISOString();
    clinicMock.state().scans[`${c.id}|u-student`] = { inAt: late, outAt: null, manual: false, note: null, onTime: null };
    params.mockReturnValue({ id: c.id });
    await render(<AdminSessionScreen />);
    await wf(() => expect(screen.getByTestId("roster-u-student-ontime")).toBeTruthy());
    await fireEvent.press(screen.getByTestId("roster-u-student-ontime"));
    await wf(() => expect(clinicMock.state().scans[`${c.id}|u-student`]!.onTime).toBeTruthy());
    await wf(() => expect(screen.getByTestId("roster-u-student-undo")).toBeTruthy());
    expect(screen.getByText(new RegExp(`On time, set by Admin\\. In ${L.clockOf(late)}`))).toBeTruthy();
    expect(clinicMock.state().scans[`${c.id}|u-student`]!.inAt).toBe(late);
    // A real thumb: a send button takes no second press within half a second of the first (src/ds/press-lock.ts).
    await new Promise((r) => setTimeout(r, 550));
    await fireEvent.press(screen.getByTestId("roster-u-student-undo"));
    await wf(() => expect(clinicMock.state().scans[`${c.id}|u-student`]!.onTime).toBeNull());
  });
});
