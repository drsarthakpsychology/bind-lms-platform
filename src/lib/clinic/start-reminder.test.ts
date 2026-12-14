import { describe, expect, it } from "vitest";

import { START_NOTICE_AGAIN_TITLE, START_NOTICE_TITLE, clockLabel, dueReminder, notTrackedByClock, reminderKey, reminderNotice, sessionPath } from "./start-reminder";
import { instant } from "./time";

const DAY = "2026-12-14";
const S = { date: DAY, start: "10:00", end: "13:00", status: "scheduled" as const };
const READY = { ready: true, startedAt: null };
const at = (time: string) => instant(DAY, time);

describe("a session that started and is not being tracked", () => {
  it("is so from the planned start until the planned end", () => {
    expect(notTrackedByClock(S, READY, at("09:59"))).toBe(false);
    expect(notTrackedByClock(S, READY, at("10:00"))).toBe(true);
    expect(notTrackedByClock(S, READY, at("12:59"))).toBe(true);
    expect(notTrackedByClock(S, READY, at("13:00"))).toBe(false);
    expect(notTrackedByClock(S, READY, at("14:30"))).toBe(false);
  });

  it("is never so once someone pressed Start tracking, even if they stopped it", () => {
    expect(notTrackedByClock(S, { ready: true, startedAt: "2026-12-14T04:35:00Z" }, at("10:30"))).toBe(false);
  });

  it("is never so for a cancelled session", () => {
    expect(notTrackedByClock({ ...S, status: "cancelled" }, READY, at("10:30"))).toBe(false);
  });

  it("is never so before the attendance database step (no tracking columns)", () => {
    expect(notTrackedByClock(S, { ready: false, startedAt: null }, at("10:30"))).toBe(false);
  });

  it("is not so on another day", () => {
    expect(notTrackedByClock(S, READY, instant("2026-12-13", "10:30"))).toBe(false);
    expect(notTrackedByClock(S, READY, instant("2026-12-15", "10:30"))).toBe(false);
  });
});

describe("which notice is due", () => {
  it("none before the start, the first at the start, the second 15 minutes later, none after the end", () => {
    expect(dueReminder(S, READY, at("09:59"))).toBeNull();
    expect(dueReminder(S, READY, at("10:00"))).toBe(1);
    expect(dueReminder(S, READY, at("10:14"))).toBe(1);
    expect(dueReminder(S, READY, at("10:15"))).toBe(2);
    expect(dueReminder(S, READY, at("12:59"))).toBe(2);
    expect(dueReminder(S, READY, at("13:00"))).toBeNull();
  });

  it("none once started, so a session started after the first notice gets no second one", () => {
    expect(dueReminder(S, { ready: true, startedAt: "2026-12-14T04:50:00Z" }, at("10:20"))).toBeNull();
  });

  it("a short session ends before its second notice would come", () => {
    const short = { ...S, end: "10:10" };
    expect(dueReminder(short, READY, at("10:05"))).toBe(1);
    expect(dueReminder(short, READY, at("10:15"))).toBeNull();
  });
});

describe("the notice", () => {
  it("the first says the line the owner asked for and opens the session", () => {
    const n = reminderNotice(1, { id: "s1", title: "Case formulation", start: "10:00:00" });
    expect(n.title).toBe(START_NOTICE_TITLE);
    expect(n.title).toBe("Session started. Attendance is not being tracked yet.");
    expect(n.html).toContain("Case formulation was planned for 10:00 am");
    expect(n.html).toContain('<a href="/admin/clinic/session/s1">Open the session</a>');
  });

  it("the second says it is still not tracked", () => {
    const n = reminderNotice(2, { id: "s1", title: "", start: "17:05" });
    expect(n.title).toBe(START_NOTICE_AGAIN_TITLE);
    expect(n.html).toContain("Your session was planned for 5:05 pm and tracking has still not started");
  });

  it("escapes a title and uses plain words (no dashes)", () => {
    const n = reminderNotice(1, { id: "s1", title: "<b>Class</b> & more", start: "08:00" });
    expect(n.html).not.toContain("<b>");
    expect(n.html).toContain("&lt;b&gt;Class&lt;/b&gt; &amp; more");
    expect(`${n.title}${n.html}`).not.toMatch(/[–—]/);
  });

  it("keys are stable and different for each notice and session", () => {
    expect(reminderKey("s1", 1)).toBe(reminderKey("s1", 1));
    expect(new Set([reminderKey("s1", 1), reminderKey("s1", 2), reminderKey("s2", 1)]).size).toBe(3);
    expect(sessionPath("a b")).toBe("/admin/clinic/session/a%20b");
  });

  it("clock labels", () => {
    expect(clockLabel("00:05")).toBe("12:05 am");
    expect(clockLabel("12:00:00")).toBe("12:00 pm");
    expect(clockLabel("17:30")).toBe("5:30 pm");
  });
});
