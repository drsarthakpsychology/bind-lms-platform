import { describe, expect, it, vi } from "vitest";

vi.mock("server-only", () => ({}));
vi.mock("@/lib/test-mode/server", () => ({ currentTestScope: async () => null, sandboxRecipients: async (x: string[]) => x }));

import type { Db } from "./data";
import { ADMIN, COHORT, opdSettings, seedOpd, sid } from "./engine/server-testkit";
import { codeFor, windowOf } from "./qr";
import { onlineTap } from "./session-online";
import { instant } from "./time";

const DAY = "2026-12-16";
const at = (t: string) => instant(DAY, t);
const SES = "5e5e5e5e-0000-4000-8000-0000000000c1";
const SECRET = "a".repeat(64);
type World = Db & { tables: Record<string, Record<string, unknown>[]> };
const world = (missing: string[] = []) =>
  seedOpd({
    settings: opdSettings({ engine_mode: "off" }),
    missing: ["clinic_opd_rounds", "clinic_online_marks", "test_mode", ...missing],
    extra: {
      clinic_sessions: [{ id: SES, title: "Mood disorders", date: DAY, cohort_ids: [COHORT], status: "scheduled", compulsory: true, kind: "online_class", start_time: "11:00:00", end_time: "13:00:00", online_link: "https://meet.example.com/a", tracking_started_at: new Date(at("11:00")).toISOString(), tracking_started_by: ADMIN, tracking_stopped_at: null, tracking_stopped_by: null, tracking_ended_at: null, tracking_ended_by: null }],
      clinic_session_secrets: [{ session_id: SES, secret: SECRET }],
      clinic_attendance: [],
      ...(missing.length ? {} : { clinic_session_joins: [] }),
    },
  }) as unknown as World;
const code = (t: string) => codeFor(SECRET, SES, windowOf(at(t)));

describe("join and leave online", () => {
  it("opening the link is written down and is never attendance; the code marks in and out", async () => {
    const db = world();
    const opened = await onlineTap(db, sid(0), SES, { action: "join", attemptId: "join-0001" }, at("11:01"));
    expect(opened).toMatchObject({ link: "https://meet.example.com/a", inAt: null, joinedAt: new Date(at("11:01")).toISOString() });
    expect(db.tables.clinic_attendance).toEqual([]);
    await expect(onlineTap(db, sid(0), SES, { action: "leave", attemptId: "left-0001" }, at("11:02"))).rejects.toMatchObject({ details: { reason: "code_needed" } });
    expect(await onlineTap(db, sid(0), SES, { action: "join", attemptId: "join-0002", code: code("11:05") }, at("11:05"))).toMatchObject({ inAt: new Date(at("11:05")).toISOString(), outAt: null });
    expect(await onlineTap(db, sid(0), SES, { action: "leave", attemptId: "left-0002", code: code("12:58") }, at("12:58"))).toMatchObject({ outAt: new Date(at("12:58")).toISOString() });
    expect(db.tables.clinic_attendance).toHaveLength(1);
  });

  it("before the database step the link still opens", async () => {
    expect(await onlineTap(world(["clinic_session_joins"]), sid(0), SES, { action: "join", attemptId: "join-0001" }, at("11:01"))).toMatchObject({ ready: false, link: "https://meet.example.com/a" });
  });
});
