import { describe, expect, it } from "vitest";
import { anyScannable, canScanSession } from "./scannable";
import { notTrackedByClock } from "./start-reminder";
import { trackingWire } from "./tracking-view";
import type { SessionRow } from "./types";

const base = { kind: "class" as const, status: "scheduled" as const, date: "2026-12-28", start: "11:00", end: "14:00", my: { status: "upcoming" as const, inAt: null, outAt: null } };
const at = (t: string) => Date.parse(`2026-12-28T${t}:00+05:30`);

describe("when a student is offered Scan", () => {
  it("a class today: before it, during it, and after scanning in", () => {
    expect(canScanSession(base, at("09:00"))).toBe(true);
    expect(canScanSession(base, at("12:00"))).toBe(true);
    expect(canScanSession({ ...base, my: { status: "in", inAt: "2026-12-28T05:30:00Z", outAt: null } }, at("13:00"))).toBe(true);
  });
  it("never for OPD, a cancelled class, one that is over, on leave, or already scanned out", () => {
    expect(canScanSession({ ...base, kind: "opd_morning" }, at("12:00"))).toBe(false);
    expect(canScanSession({ ...base, kind: "opd_evening" }, at("12:00"))).toBe(false);
    expect(canScanSession({ ...base, status: "cancelled" }, at("12:00"))).toBe(false);
    expect(canScanSession(base, at("15:01"))).toBe(false);
    expect(canScanSession({ ...base, my: { status: "on_leave", inAt: null, outAt: null } }, at("12:00"))).toBe(false);
    expect(canScanSession({ ...base, my: { status: "present", inAt: "2026-12-28T05:30:00Z", outAt: "2026-12-28T08:30:00Z" } }, at("14:30"))).toBe(false);
  });
  it("an OPD day with a class: Scan shows for the class", () => {
    const opd = { ...base, kind: "opd_morning" as const };
    expect(anyScannable([opd], at("10:00"))).toBe(false);
    expect(anyScannable([opd, base], at("10:00"))).toBe(true);
  });
});

describe("OPD is marked by the admin: nothing to start", () => {
  const row = { id: "s", cohort_ids: ["c"], slot_id: null, date: "2026-12-28", start_time: "11:00:00", end_time: "14:00:00", kind: "opd_morning", title: "OPD Morning", place: null, online_link: null, compulsory: false, status: "scheduled", origin: "one_off", note: null, moved_from: null, tracking_started_at: null } as unknown as SessionRow;
  it("the admin's tracking says so, with no Start; a class keeps its Start", () => {
    expect(trackingWire(row, at("11:30"))).toMatchObject({ state: "closed", line: "Marked by the admin", canStart: false, canEnd: false });
    expect(trackingWire({ ...row, kind: "class" }, at("11:30"))).toMatchObject({ state: "not_started", canStart: true });
  });
  it("nobody is reminded to start an OPD; a class still reminds", () => {
    const t = { ready: true, startedAt: null };
    expect(notTrackedByClock({ ...base, kind: "opd_morning" }, t, at("11:30"))).toBe(false);
    expect(notTrackedByClock(base, t, at("11:30"))).toBe(true);
  });
});
