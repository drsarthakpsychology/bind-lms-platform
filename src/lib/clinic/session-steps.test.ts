import { beforeEach, describe, expect, it, vi } from "vitest";

vi.mock("server-only", () => ({}));
vi.mock("@/lib/test-mode/server", () => ({ currentTestScope: async () => null, sandboxRecipients: async (x: string[]) => x }));
vi.mock("@/lib/notify/clinic", () => ({ notifyClinic: async () => 0 }));

import type { NotifyInput, NotifyReport } from "@/lib/notify/send";
import { liveAttendance } from "./admin";
import type { Db } from "./data";
import { ADMIN, COHORT, opdSettings, seedOpd, sid } from "./engine/server-testkit";
import { runSessionSteps, stepBatch, stepsOf } from "./session-steps";
import { instant } from "./time";
import { setTracking } from "./tracking-admin";

const DAY = "2026-12-16";
const at = (t: string) => instant(DAY, t);
const ist = (t: string) => new Date(at(t)).toISOString();
const SES = "5e5e5e5e-0000-4000-8000-0000000000c1"; // 11:00 to 13:00
const [IN, LEAVE, ONLINE, OUT1, OUT2] = [0, 1, 2, 3, 4].map(sid) as [string, string, string, string, string];

type World = Db & { tables: Record<string, Record<string, unknown>[]> };
const mark = (u: string, over = {}) => ({ id: `m-${u}`, session_id: SES, user_id: u, in_at: ist("11:02"), out_at: null, in_method: "qr", out_method: null, note: null, marked_by: null, updated_at: ist("11:02"), ...over });
const world = (tracking: Record<string, unknown> = {}, over: Record<string, Record<string, unknown>[]> = {}) =>
  seedOpd({
    students: 5,
    settings: opdSettings({ engine_mode: "off" }),
    missing: ["clinic_opd_rounds", "clinic_online_marks"],
    extra: {
      clinic_sessions: [{ id: SES, title: "Case discussion", date: DAY, cohort_ids: [COHORT], status: "scheduled", compulsory: true, kind: "class", start_time: "11:00:00", end_time: "13:00:00", online_link: null, tracking_started_at: ist("11:00"), tracking_started_by: ADMIN, tracking_stopped_at: null, tracking_stopped_by: null, tracking_ended_at: null, tracking_ended_by: null, ...tracking }],
      clinic_attendance: [mark(IN), mark(ONLINE, { mode: "online" })],
      clinic_leave_requests: [{ id: "l", user_id: LEAVE, cohort_id: COHORT, kind: "leave", session_ids: [SES], status: "approved", created_at: ist("08:00") }],
      notifications: [],
      ...over,
    },
  }) as unknown as World;

/** Like the real sender: the same batch reaches a person once. */
let sent: { user: string; title: string; batch: string }[] = [];
const notify = async (i: NotifyInput): Promise<NotifyReport> => {
  const fresh = i.userIds.filter((u) => !sent.some((s) => s.user === u && s.batch === i.batchId));
  sent.push(...fresh.map((user) => ({ user, title: i.title, batch: i.batchId! })));
  return { error: null, created: fresh.length, emailed: 0, emailFailed: 0, batchId: i.batchId ?? null };
};
const run = (db: World, t: string, on = true) => runSessionSteps({ db, now: typeof t === "string" && t.length === 8 ? Date.parse(`${DAY}T${t}+05:30`) : at(t), notify, on });
beforeEach(() => void (sent = []));

describe("what students hear about a started session", () => {
  it("rings after 10 seconds, reminds after 10 minutes, asks after 20, each person once, and only those not in", async () => {
    const db = world();
    await run(db, "11:00:09");
    expect(sent).toEqual([]);
    for (const t of ["11:00:11", "11:00:12", "11:05:00", "11:10:00", "11:15:00", "11:20:00", "11:25:00", "11:50:00", "13:00:00"]) await run(db, t);
    const per = (u: string) => sent.filter((s) => s.user === u).map((s) => s.title);
    for (const u of [OUT1, OUT2]) expect(per(u)).toEqual(["Case discussion has started", "You are not in yet", "The session started at 11 am. Are you coming?"]);
    for (const u of [IN, LEAVE, ONLINE]) expect(per(u)).toEqual([]);
    // Telling people is never attendance.
    expect(db.tables.clinic_attendance).toHaveLength(2);
  });

  it("someone who came in between hears nothing more; ended, stopped or switched off: nobody does", async () => {
    const db = world();
    db.tables.clinic_attendance!.push(mark(OUT1, { in_at: ist("11:07") }));
    await run(db, "11:10:00");
    expect(sent.map((s) => s.user)).toEqual([OUT2]);
    sent = [];
    await run(world({ tracking_ended_at: ist("11:09"), tracking_stopped_at: ist("11:09") }), "11:10:00");
    await run(world({ tracking_stopped_at: ist("11:09") }), "11:10:00");
    await run(world({ tracking_started_at: null }), "11:10:00");
    await run(world(), "11:10:00", false);
    expect(sent).toEqual([]);
  });

  it("a wrong tap is taken back while nobody is in or was told, and then rings nobody", async () => {
    const db = world({ tracking_started_at: null }, { clinic_attendance: [] });
    await setTracking(db, SES, { action: "start" }, ADMIN, at("11:00"));
    expect(await stepsOf(db, await liveAttendance(db, SES, at("11:00")), at("11:00"))).toMatchObject({ undoUntil: new Date(at("11:00") + 10_000).toISOString(), told: 0 });
    await setTracking(db, SES, { action: "undo_start" }, ADMIN, at("11:00") + 5_000);
    expect(db.tables.clinic_sessions![0]!.tracking_started_at).toBeNull();
    await run(db, "11:00:12");
    expect(sent).toEqual([]);

    await setTracking(db, SES, { action: "start" }, ADMIN, at("11:01"));
    db.tables.notifications!.push({ id: "n", user_id: OUT1, batch_id: stepBatch(SES, "start") });
    await expect(setTracking(db, SES, { action: "undo_start" }, ADMIN, at("11:02"))).rejects.toMatchObject({ details: { reason: "told" } });
    db.tables.clinic_attendance!.push(mark(OUT1));
    await expect(setTracking(db, SES, { action: "undo_start" }, ADMIN, at("11:03"))).rejects.toMatchObject({ details: { reason: "someone_in" } });
  });

  it("the names at the end are those who never came", async () => {
    const db = world();
    const live = await setTracking(db, SES, { action: "end" }, ADMIN, at("12:55"));
    expect((await stepsOf(db, live, at("12:55")))!.notIn.map((p) => p.userId).sort()).toEqual([OUT1, OUT2].sort());
  });
});
