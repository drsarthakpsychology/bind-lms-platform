import { beforeEach, describe, expect, it, vi } from "vitest";
import { makeTestDb } from "@/lib/app-api/test-db";

vi.mock("server-only", () => ({}));
vi.mock("@/lib/supabase/server", () => ({ createAdminClient: () => null }));

import type { WeekPoints, Weeks } from "@/lib/points/rules";
import { STUDY_TEXTS, STUDY_TIMES, studyDue } from "./study";
import { runStudyReminders } from "./study-run";

const ist = (time: string) => Date.parse(`2026-12-23T${time}:00+05:30`);
const c = { userId: "a", time: "19:00", push: true };

describe("when the study reminder is due", () => {
  it("at the chosen time and a little after, not before, not hours later", () => {
    expect([ist("18:59"), ist("19:00"), ist("20:20"), ist("20:31")].map((t) => studyDue(c, t, false))).toEqual([false, true, true, false]);
  });
  it("never on a day already done, never with notices off, never on a broken time", () => {
    expect(studyDue(c, ist("19:05"), true)).toBe(false);
    expect(studyDue({ ...c, push: false }, ist("19:05"), false)).toBe(false);
    expect(studyDue({ ...c, time: "7pm" }, ist("19:05"), false)).toBe(false);
  });
  it("offers half hours, and the words never threaten", () => {
    expect([STUDY_TIMES[0], STUDY_TIMES.at(-1)]).toEqual(["06:00", "22:00"]);
    for (const t of STUDY_TEXTS) expect(`${t.title} ${t.body}`).not.toMatch(/lose|streak|don't|miss/i);
  });
});

describe("the run", () => {
  const push = vi.fn(async (rows: unknown[]) => rows.length);
  const pref = (user_id: string, o = {}) => ({ user_id, study_reminder: true, study_from_server: true, study_reminder_time: "19:00", push: true, ...o });
  const none: Weeks = new Map();
  let db: ReturnType<typeof makeTestDb>;
  const run = (weeks: Weeks = none, now = ist("19:05")) => runStudyReminders(db as never, now, push as never, weeks);
  beforeEach(() => {
    push.mockClear();
    const person = (id: string, o = {}) => ({ id, role: "student", status: "active", expires_at: null, ...o });
    db = makeTestDb(
      {
        app_notification_prefs: [pref("a"), pref("late", { study_reminder_time: "21:00" }), pref("phone", { study_from_server: false }), pref("off", { study_reminder: false }), pref("blocked"), pref("ended")],
        profiles: [person("a"), person("late"), person("phone"), person("off"), person("blocked", { status: "blocked" }), person("ended")],
        cohort_members: [{ cohort_id: "c1", user_id: "ended" }],
        cohorts: [{ id: "c1", status: "ended" }],
        app_reminder_log: [],
      },
      [],
      { app_reminder_log: [["user_id", "kind", "ref"]] },
    );
  });

  it("goes only to who asked the server, at their time, with an open account and a running batch", async () => {
    expect(await run()).toMatchObject({ ok: true, due: 1, pushed: 1 });
    expect(push.mock.calls[0][0]).toEqual([expect.objectContaining({ user_id: "a", id: null })]);
  });
  it("once a day at most, however often the clock runs", async () => {
    await run();
    await run(none, ist("19:15"));
    expect(push).toHaveBeenCalledTimes(1);
  });
  it("not when today already counts", async () => {
    const done: Weeks = new Map([["2026-12-21", new Map([["a", { mask: 0b100 } as WeekPoints]])]]);
    expect(await run(done)).toMatchObject({ due: 0 });
    expect(push).not.toHaveBeenCalled();
  });
  it("before the database step nothing is sent", async () => {
    db = makeTestDb({}, ["app_notification_prefs"]);
    expect(await run()).toMatchObject({ ok: false, pushed: 0 });
  });
});
