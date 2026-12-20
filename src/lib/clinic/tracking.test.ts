import { describe, expect, it } from "vitest";
import { isLate, isOpen, myStatus } from "./attendance";
import { canStart, lateAt, NO_TRACKING, onTimeUntil, scanGate, trackingLine, trackingOf } from "./tracking";
import { attendanceCsv, csvName, trackingWire } from "./tracking-view";
import type { SessionRow } from "./types";

/** 16 Nov 2026 in India: 08:00 is 02:30Z. */
const S = { date: "2026-11-16", start: "08:00", end: "10:00", status: "scheduled" as const };
const ist = (hhmm: string) => {
  const [h, m] = hhmm.split(":").map(Number) as [number, number];
  return Date.parse("2026-11-16T00:00:00Z") + (h * 60 + m - 330) * 60_000;
};
const iso = (hhmm: string) => new Date(ist(hhmm)).toISOString();
const ready = (over: Partial<ReturnType<typeof trackingOf>> = {}) => ({ ...trackingOf({ tracking_started_at: null }), ...over });

describe("tracking: reading the row", () => {
  it("no column means not ready; a null column means ready and not started", () => {
    expect(trackingOf({ id: "x" })).toEqual(NO_TRACKING);
    expect(trackingOf({ tracking_started_at: null })).toMatchObject({ ready: true, startedAt: null });
    expect(trackingOf({ tracking_started_at: iso("08:30"), tracking_started_by: "a" })).toMatchObject({ ready: true, startedAt: iso("08:30"), startedBy: "a" });
  });
});

describe("tracking: the late rule (one place)", () => {
  it("before the database step: from the planned start plus the grace", () => {
    expect(lateAt({ inAt: iso("08:10"), session: S, lateMinutes: 10 })).toBe(false);
    expect(lateAt({ inAt: iso("08:11"), session: S, lateMinutes: 10 })).toBe(true);
  });

  it("a late Start: on time within the grace after the press, late after it", () => {
    const startedAt = iso("08:30");
    expect(lateAt({ inAt: iso("08:38"), session: S, lateMinutes: 10, startedAt })).toBe(false);
    expect(lateAt({ inAt: iso("08:40"), session: S, lateMinutes: 10, startedAt })).toBe(false);
    expect(lateAt({ inAt: iso("08:41"), session: S, lateMinutes: 10, startedAt })).toBe(true);
    expect(new Date(onTimeUntil(S, 10, startedAt)).toISOString()).toBe(iso("08:40"));
  });

  it("an early Start: lateness still counts from the planned start (whichever is later)", () => {
    const startedAt = iso("07:45");
    expect(lateAt({ inAt: iso("07:56"), session: S, lateMinutes: 10, startedAt })).toBe(false);
    expect(lateAt({ inAt: iso("08:10"), session: S, lateMinutes: 10, startedAt })).toBe(false);
    expect(lateAt({ inAt: iso("08:11"), session: S, lateMinutes: 10, startedAt })).toBe(true);
    expect(new Date(onTimeUntil(S, 10, startedAt)).toISOString()).toBe(iso("08:10"));
  });

  it("the admin's on time always wins; no IN is never late", () => {
    expect(lateAt({ inAt: iso("09:30"), session: S, lateMinutes: 10, onTime: true })).toBe(false);
    expect(lateAt({ inAt: null, session: S, lateMinutes: 10 })).toBe(false);
  });

  it("isLate and myStatus agree with it", () => {
    const startedAt = iso("08:30");
    expect(isLate(iso("08:38"), S, 10, startedAt)).toBe(false);
    expect(isLate(iso("08:38"), S, 10)).toBe(true);
    const st = (att: { in_at: string; out_at: string | null; on_time?: boolean }, sa?: string) => myStatus({ session: S, now: ist("11:30"), required: true, att, onLeave: false, lateMinutes: 10, startedAt: sa });
    expect(st({ in_at: iso("08:38"), out_at: iso("09:50") }, startedAt)).toMatchObject({ status: "present", late: false });
    expect(st({ in_at: iso("08:45"), out_at: iso("09:50") }, startedAt)).toMatchObject({ status: "late", late: true });
    expect(st({ in_at: iso("08:45"), out_at: iso("09:50"), on_time: true }, startedAt)).toMatchObject({ status: "present", late: false });
  });
});

describe("tracking: when scans are taken", () => {
  it("before the database step: the old window", () => {
    expect(isOpen(S, ist("07:29"))).toBe(false);
    expect(isOpen(S, ist("07:30"))).toBe(true);
    expect(isOpen(S, ist("11:00"))).toBe(true);
    expect(isOpen(S, ist("11:01"))).toBe(false);
  });

  it("after it: nothing before Start, even inside the old window", () => {
    expect(scanGate(S, ready(), ist("08:05"))).toEqual({ state: "not_started", in: false, out: false });
    expect(isOpen(S, ist("08:05"), ready())).toBe(false);
  });

  it("Start opens both; Stop ends IN and keeps OUT until the close", () => {
    const started = ready({ startedAt: iso("08:30") });
    expect(scanGate(S, started, ist("08:31"))).toEqual({ state: "tracking", in: true, out: true });
    const stopped = ready({ startedAt: iso("08:30"), stoppedAt: iso("09:00") });
    expect(scanGate(S, stopped, ist("09:10"))).toEqual({ state: "stopped", in: false, out: true });
    expect(scanGate(S, stopped, ist("11:01"))).toEqual({ state: "closed", in: false, out: false });
    expect(scanGate({ ...S, status: "cancelled" }, started, ist("08:31")).state).toBe("cancelled");
  });

  it("Start only on the day and before the close; the admin's line", () => {
    expect(canStart(S, ist("08:00"))).toEqual({ ok: true });
    expect(canStart({ ...S, date: "2026-11-17" }, ist("08:00")).ok).toBe(false);
    expect(canStart(S, ist("11:01")).ok).toBe(false);
    const started = ready({ startedAt: iso("08:12") });
    expect(trackingLine(started, scanGate(S, started, ist("08:20")))).toBe("Tracking since 8:12 am");
    expect(trackingLine(ready(), scanGate(S, ready(), ist("08:20")))).toBe("Not started");
    expect(trackingLine(NO_TRACKING, scanGate(S, NO_TRACKING, ist("08:20")))).toBe("Opens 30 minutes before the start");
  });

  it("the wire shape for the admin", () => {
    const row = { id: "s", cohort_ids: ["c"], slot_id: null, date: S.date, start_time: "08:00:00", end_time: "10:00:00", kind: "class", title: "Case formulation", place: null, online_link: null, compulsory: true, status: "scheduled", origin: "one_off", note: null, moved_from: null } as SessionRow;
    expect(trackingWire(row, ist("08:00"), 10)).toMatchObject({ ready: false, state: "legacy", canStart: false });
    expect(trackingWire({ ...row, tracking_started_at: null } as SessionRow, ist("08:00"), 10)).toMatchObject({ ready: true, state: "not_started", canStart: true, onTimeUntil: null });
    expect(trackingWire({ ...row, tracking_started_at: iso("08:30") } as SessionRow, ist("08:35"), 10)).toMatchObject({ state: "tracking", canStart: false, onTimeUntil: iso("08:40") });
  });
});

describe("tracking: the CSV", () => {
  it("one row per student, the session's own title, formulas kept as text", () => {
    const live = {
      v: 1 as const,
      session: { id: "s", cohortIds: ["c"], date: S.date, start: "08:00", end: "10:00", kind: "class" as const, title: "Case, formulation", place: null, onlineLink: null, compulsory: true, status: "scheduled" as const, origin: "one_off" as const, note: null, movedFrom: null, batch: null },
      open: false,
      lateMinutes: 10,
      counts: { expected: 1, in: 1, out: 1, late: 0, onLeave: 0, missing: 0 },
      rows: [{ userId: "u", name: "=Asha", roll: "R1", status: "present" as const, inAt: iso("08:38"), outAt: iso("09:50"), late: false, minutes: 72, manual: true, note: null, earlyLeaveAt: null, mark: "present" as const, onTime: true, onTimeBy: "Owner", onTimeAt: iso("09:00") }],
    };
    const csv = attendanceCsv(live);
    const [head, line] = csv.trim().split("\r\n");
    expect(head).toContain("Counted on time by");
    // The last column (Online) is empty for a student who came in person.
    expect(line).toBe(`"Case, formulation",2026-11-16,Mon,08:00 to 10:00,,'=Asha,R1,Present,08:38,09:50,72,No,Yes,Owner at 09:00,,`);
    expect(csvName(live)).toBe("2026-11-16 Case formulation.csv");
    // Online present (watched the recording): counted present, marked Yes; a held mark says Waiting.
    const online = attendanceCsv({ ...live, rows: [{ ...live.rows[0]!, manual: false, onTime: false, online: true }, { ...live.rows[0]!, name: "Ravi", status: "upcoming" as never, mark: null, inAt: null, outAt: null, minutes: null, onTime: false, onlineHeld: true }] });
    const [, a, b] = online.trim().split("\r\n");
    expect(head!.endsWith(",Online")).toBe(true);
    expect(a!.endsWith(",Yes")).toBe(true);
    expect(a).toContain(",Present,");
    expect(b!.endsWith(",Waiting")).toBe(true);
  });
});
