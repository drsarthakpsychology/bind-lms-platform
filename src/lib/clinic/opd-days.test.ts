import { expect, it, vi } from "vitest";

vi.mock("server-only", () => ({}));
vi.mock("@/lib/test-mode/server", () => ({ currentTestScope: async () => null, sandboxRecipients: async (x: string[]) => x }));
vi.mock("@/lib/notify/clinic", () => ({ notifyClinic: async () => 0, notifyClinicResult: async () => ({ notified: 0, failed: 0 }) }));

import type { Db } from "./data";
import { COHORT, opdSettings, seedOpd, sid } from "./engine/server-testkit";
import { opdDays } from "./opd-days";
import { opdStand } from "./opd-stand";
import { instant } from "./time";

const [A, B, C, D] = [sid(0), sid(1), sid(2), sid(3)];
const OLD = "2026-08-04";
const OFF = "2026-08-05";
const NOW = instant("2026-12-16", "12:00");
const ses = (date: string, over: object = {}) => ({ id: `ses-${date}`, title: "OPD", kind: "opd_morning", date, start_time: "09:00:00", end_time: "13:00:00", cohort_ids: [COHORT], status: "scheduled", compulsory: false, ...over });
const asg = (u: string, date: string, batch = "morning") => ({ id: `${u}-${date}`, cohort_id: COHORT, user_id: u, date, batch, state: "published", kind: "regular" });
const moved = (u: string, from: string, to: string | null, at: string) => ({ id: `e-${u}-${at}`, cohort_id: COHORT, user_id: u, entity: "assignment", action: to ? "moved" : "removed", from_date: from, from_batch: "morning", to_date: to, to_batch: to ? "evening" : null, created_at: at });

const world = (missing: string[] = []) =>
  seedOpd({
    students: 4,
    settings: opdSettings({ engine_mode: "off" }),
    missing: ["clinic_opd_rounds", "clinic_online_marks", ...missing],
    extra: {
      clinic_sessions: [ses(OLD), ses(OFF, { status: "cancelled" }), ses("2026-12-20")],
      clinic_opd_assignments: [asg(A, OLD), asg(B, OLD), asg(A, OFF), asg(C, "2026-12-20"), asg(A, "2026-08-06")],
      clinic_attendance: [{ id: "m1", session_id: `ses-${OLD}`, user_id: A, in_at: new Date(instant(OLD, "09:10")).toISOString(), out_at: null, in_method: "manual" }],
      clinic_day_taps: [{ cohort_id: COHORT, user_id: B, day: OLD, reached_at: new Date(instant(OLD, "09:20")).toISOString(), reached_got: new Date(instant(OLD, "09:20")).toISOString(), left_at: null, left_got: null, left_later: false, not_there: false, keys: [], rev: 1 }],
      clinic_opd_events: [moved(C, OLD, "2026-08-11", "2026-08-02T06:00:00Z"), moved(D, OLD, "2026-08-12", "2026-06-02T06:00:00Z"), moved(C, OFF, "2026-08-13", "2026-08-04T06:00:00Z"), moved(D, "2026-12-20", "2026-12-22", "2026-12-15T06:00:00Z")],
    },
  }) as unknown as Db;

it("old OPD days come from the sessions, with one word for each, also moved and cancelled ones", async () => {
  const r = await opdDays(world(), COHORT, NOW);
  const say = (date: string) => r.days.find((d) => d.date === date)?.people.map((p) => `${p.name}: ${p.word}${p.line ? `, ${p.line}` : ""}`).sort();
  // Student 3 was moved two months before, while the schedule was made: no news about that day.
  expect(say(OLD)).toEqual(["Student 0: Came", "Student 1: Reached 9:20 am", "Student 2: Moved, To Tue 11 Aug, evening"]);
  expect(r.days.find((d) => d.date === OFF)?.cancelled).toBe(true);
  expect(say(OFF)).toEqual(["Student 0: Cancelled", "Student 2: Moved, To Thu 13 Aug, evening"]);
  // A planned day with no session of its own keeps its names.
  expect(say("2026-08-06")).toEqual(["Student 0: Not marked"]);
  // A day to come only has who comes.
  expect(say("2026-12-20")).toEqual(["Student 2: Coming"]);
});

it("works before the database steps of taps and history", async () => {
  const r = await opdDays(world(["clinic_day_taps", "clinic_opd_events"]), COHORT, NOW);
  expect(r.days.find((d) => d.date === OLD)?.people.map((p) => p.word)).toEqual(["Not marked", "Came"]);
});

it("nobody is Did not come by silence, and reached alone is never Came", () => {
  const taps = { reached: { at: "2026-12-16T03:40:00Z", arrivedAt: "" }, left: null, notThere: false, late: null };
  expect(opdStand({ over: true }).word).toBe("Not marked");
  expect(opdStand({ over: true, taps }).word).toBe("Reached 9:10 am");
  expect(opdStand({ over: true, taps: { ...taps, reached: null, notThere: true } })).toMatchObject({ word: "Not marked", line: "Says: I did not go" });
  expect(opdStand({ over: true, absent: true }).word).toBe("Did not come");
  expect(opdStand({ over: false, leave: true }).word).toBe("On leave");
});
