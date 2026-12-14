import { screen } from "@testing-library/react-native";
import * as React from "react";

import type { ClinicSession } from "@/clinic/contract";
import * as L from "@/clinic/logic";
import { SessionSheet } from "@/clinic/session-sheet";
import { dayGroup, when } from "@/screens/notifications/list";
import { render } from "./utils";

/** Finding F6: clinic times are India time; a phone abroad is told so and sees its own time. */

const session: ClinicSession = {
  id: "s1",
  date: "2026-12-14",
  start: "17:00",
  end: "20:00",
  kind: "class",
  title: "Case conference",
  place: "Room 3",
  link: null,
  compulsory: true,
  status: "scheduled",
  note: null,
  cohortIds: [],
  batch: null,
  mine: { state: "done", inAt: "2026-12-14T11:34:00Z", outAt: "2026-12-14T14:31:00Z", late: false, leaveAt: null },
};

afterEach(() => L.setPhoneOffsetForTest(null));

describe("India time label (offsets +5:30, +4, -5)", () => {
  it("adds nothing on a phone in India", () => {
    L.setPhoneOffsetForTest(330);
    expect(L.phoneAbroad()).toBe(false);
    expect(L.inIndia("5 pm")).toBe("5 pm");
    expect(L.sessionMeta(session)).toBe("5 to 8 pm · Room 3");
    expect(L.opdLine({ batch: "evening", start: "17:00", end: "20:00" })).toBe("Today is your OPD day, evening 5 to 8");
    expect(L.localRange(session.date, session.start, session.end)).toBeNull();
  });

  it("labels India time and gives Dubai's own time", () => {
    L.setPhoneOffsetForTest(240);
    expect(L.phoneAbroad()).toBe(true);
    expect(L.inIndia("5 pm")).toBe("5 pm India time");
    expect(L.inIndia("")).toBe("");
    expect(L.sessionMeta(session)).toBe("5 to 8 pm India time · Room 3");
    expect(L.opdLine({ batch: "evening", start: "17:00", end: "20:00" })).toBe("Today is your OPD day, evening 5 to 8 pm India time");
    expect(L.localRange(session.date, session.start, session.end)).toBe("3:30 to 6:30 pm");
    expect(L.scanStateLine({ state: "in", inAt: "2026-12-14T11:34:00Z", outAt: null })).toBe("You are IN since 5:04 pm India time.");
  });

  it("shows the day too when New York's day is not India's", () => {
    L.setPhoneOffsetForTest(-300);
    // 9 am in India on Mon 14 Dec is 10:30 pm on Sun 13 Dec in New York.
    expect(L.localRange("2026-12-14", "09:00", "12:00")).toBe("Sun 13 Dec, 10:30 pm to 1:30 am");
    expect(L.localRange("2026-12-14", "17:00", "20:00")).toBe("6:30 to 9:30 am");
  });

  it("reads dates the same way everywhere", () => {
    expect(L.longDate("2026-11-16")).toBe("16 November 2026");
    expect(L.shortDate("2026-11-16")).toBe("16 Nov");
    expect(L.indiaDayOf("2026-11-15T20:00:00Z")).toBe("2026-11-16");
    expect(L.indiaDayOf("nope")).toBe("");
    expect(L.daysBetween("2026-11-15", "2026-11-16")).toBe(1);
  });
});

describe("notification times use India days", () => {
  const now = Date.parse("2026-11-16T06:00:00Z"); // 11:30 am in India
  it("same India day shows the India clock, labelled abroad", () => {
    L.setPhoneOffsetForTest(330);
    expect(when("2026-11-16T03:10:00Z", now)).toBe("8:40 am");
    L.setPhoneOffsetForTest(-300);
    expect(when("2026-11-16T03:10:00Z", now)).toBe("8:40 am India time");
    expect(when("2026-11-15T03:10:00Z", now)).toBe("Yesterday");
    expect(when("2026-11-10T03:10:00Z", now)).toBe("10 Nov");
    expect(dayGroup("2026-11-15T19:00:00Z", now)).toBe("Today"); // 12:30 am on the 16th in India
  });
});

describe("session sheet", () => {
  it("in India: one time, no label, no second line", async () => {
    L.setPhoneOffsetForTest(330);
    await render(<SessionSheet s={session} onClose={() => {}} today="2026-12-14" />);
    expect(screen.getByText(/5 to 8 pm$/)).toBeTruthy();
    expect(screen.queryByText("Your time")).toBeNull();
    expect(screen.queryByText(/India time/)).toBeNull();
  });

  it("abroad: India time labelled, and the student's own time", async () => {
    L.setPhoneOffsetForTest(240);
    await render(<SessionSheet s={session} onClose={() => {}} today="2026-12-14" />);
    expect(screen.getByText(/5 to 8 pm India time$/)).toBeTruthy();
    expect(screen.getByText("Your time")).toBeTruthy();
    expect(screen.getByText("3:30 to 6:30 pm")).toBeTruthy();
    expect(screen.getByText("In 5:04 pm · Out 8:01 pm India time")).toBeTruthy();
  });
});
