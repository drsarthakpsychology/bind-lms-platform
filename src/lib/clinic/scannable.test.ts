import { describe, expect, it } from "vitest";
import { anyScannable, offerScan } from "./scannable";
import { notTrackedByClock } from "./start-reminder";
import { trackingWire } from "./tracking-view";
import type { SessionRow } from "./types";

const base = { kind: "class" as const, status: "scheduled" as const, date: "2026-12-28", start: "11:00", end: "14:00" };
const at = (t: string) => Date.parse(`2026-12-28T${t}:00+05:30`);

describe("when a student is offered Scan", () => {
  it("any session that is not OPD, never OPD or a cancelled class alone", () => {
    const opd = { ...base, kind: "opd_morning" as const };
    expect(anyScannable([base])).toBe(true);
    expect(anyScannable([opd])).toBe(false);
    expect(anyScannable([opd, base])).toBe(true);
    expect(anyScannable([{ ...base, status: "cancelled" }])).toBe(false);
    expect(anyScannable([])).toBe(false);
  });
  it("pages hide it only when the server says so; a failed read keeps it", () => {
    expect(offerScan({ scan: false })).toBe(false);
    expect(offerScan({ scan: true })).toBe(true);
    expect(offerScan(null)).toBe(true);
    expect(offerScan({})).toBe(true);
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
