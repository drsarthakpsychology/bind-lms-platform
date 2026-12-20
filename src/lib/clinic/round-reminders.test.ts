import { beforeEach, describe, expect, it, vi } from "vitest";

vi.mock("server-only", () => ({}));
vi.mock("next/server", () => ({ after: (fn: () => unknown) => void fn() }));
vi.mock("@/lib/app-api/push", () => ({ queuePush: () => undefined }));
vi.mock("@/lib/auth/roster", () => ({ logEmailSend: vi.fn(), sendResendEmail: vi.fn() }));
vi.mock("@/lib/email/pace", () => ({ isQuotaStop: () => false }));
vi.mock("@/lib/app-url", () => ({ appUrl: () => "https://x.test" }));
vi.mock("@/lib/email/suppress", () => ({ SKIPPED_BOUNCED: "bounced", isSuppressed: () => false, suppressedAddresses: async () => new Set() }));
vi.mock("@/lib/certificates/email-plan", () => ({ dailyEmailLimit: () => 0 }));
vi.mock("@/lib/certificates/server", () => ({ emailsSentToday: async () => 0 }));
vi.mock("@/lib/test-mode/server", () => ({ sandboxRecipients: async (ids: string[]) => ids, currentTestScope: async () => null }));
let db: TestDb;
vi.mock("@/lib/supabase/server", () => ({ createAdminClient: () => db }));

import { makeTestDb, type TestDb } from "@/lib/app-api/test-db";
import { sendNotifications } from "@/lib/notify/send";
import { instant } from "./time";
import { runRoundReminders } from "./round-reminders";

const C = "c1";
const R = "r1";
/** Answers close Fri 18 Dec 2026, 9 pm India time. */
const CLOSE = instant("2026-12-18", "21:00");
const HOUR = 3_600_000;
const students = ["u1", "u2", "u3", "u-test"];

function seed(over: Record<string, Record<string, unknown>[]> = {}, missing: string[] = []) {
  db = makeTestDb(
    {
      cohorts: [{ id: C, name: "Cohort 2" }],
      cohort_members: [...students, "u-admin"].map((u) => ({ cohort_id: C, user_id: u })),
      profiles: [
        ...students.map((id) => ({ id, role: "student", email: id === "u-test" ? "test@example.com" : `${id}@example.com`, is_test: id === "u-test", status: "active" })),
        { id: "u-admin", role: "admin", email: "a@example.com", status: "active" },
      ],
      clinic_opd_rounds: [{ id: R, cohort_id: C, status: "collecting", prefs_close_at: new Date(CLOSE).toISOString(), last_day_sent_at: null }],
      clinic_opd_round_prefs: [{ round_id: R, user_id: "u1", cohort_id: C, time_pref: "morning", weekdays: [1, 2], unavailable: [] }],
      notifications: [],
      ...over,
    },
    missing,
  );
}
const notices = () => (db.tables.notifications ?? []) as { user_id: string; title: string; body: string }[];
const run = (now: number) => runRoundReminders({ db, now, notify: sendNotifications });

beforeEach(() => seed());

describe("OPD preference last-day reminder", () => {
  it("does nothing more than a day before closing", async () => {
    const r = await run(CLOSE - 25 * HOUR);
    expect(r).toMatchObject({ ok: true, rounds: 0, sent: 0 });
    expect(notices()).toHaveLength(0);
  });

  it("once, in the last day, only to real students with no answer", async () => {
    const r = await run(CLOSE - 20 * HOUR);
    expect(r).toMatchObject({ ok: true, rounds: 1, sent: 2 });
    expect(notices().map((n) => n.user_id).sort()).toEqual(["u2", "u3"]);
    expect(notices()[0]!.title).toBe("Last day for your OPD preference");
    expect(notices()[0]!.body).toMatch(/Fill it by Fri,? 18 Dec, 9 pm\. After that you are placed where there is room\./);
    expect(notices()[0]!.body).not.toMatch(/[–—]/);
    // A later run sends nothing, and so does a run that missed the marker (send-once key).
    expect((await run(CLOSE - 10 * HOUR)).sent).toBe(0);
    (db.tables.clinic_opd_rounds![0] as Record<string, unknown>).last_day_sent_at = null;
    expect((await run(CLOSE - 9 * HOUR)).sent).toBe(0);
    expect(notices()).toHaveLength(2);
  });

  it("with an invite list, only invited students with no answer", async () => {
    seed({ clinic_opd_round_invites: [{ round_id: R, user_id: "u1" }, { round_id: R, user_id: "u3" }] });
    const r = await run(CLOSE - 20 * HOUR);
    expect(r).toMatchObject({ ok: true, rounds: 1, sent: 1 });
    expect(notices().map((n) => n.user_id)).toEqual(["u3"]);
  });

  it("invite only with an empty list: nobody is reminded", async () => {
    seed({ clinic_opd_rounds: [{ id: R, cohort_id: C, status: "collecting", prefs_close_at: new Date(CLOSE).toISOString(), last_day_sent_at: null, invite_mode: "list" }], clinic_opd_round_invites: [] });
    expect((await run(CLOSE - 20 * HOUR)).sent).toBe(0);
    expect(notices()).toHaveLength(0);
  });

  it("before the invite step, everyone as before", async () => {
    seed({}, ["clinic_opd_round_invites"]);
    expect((await run(CLOSE - 20 * HOUR)).sent).toBe(2);
  });

  it("nothing after closing, for a closed round, or for a test cohort", async () => {
    expect((await run(CLOSE + HOUR)).rounds).toBe(0);
    seed({ clinic_opd_rounds: [{ id: R, cohort_id: C, status: "closed", prefs_close_at: new Date(CLOSE).toISOString() }] });
    expect((await run(CLOSE - HOUR)).rounds).toBe(0);
    seed({ cohorts: [{ id: C, name: "Test cohort", is_test: true }] });
    expect((await run(CLOSE - HOUR)).sent).toBe(0);
    expect(notices()).toHaveLength(0);
  });

  it("a batch marked ended is never reminded", async () => {
    seed({ cohorts: [{ id: C, name: "Cohort 2", status: "ended", completed_at: "2026-12-01T00:00:00Z" }] });
    expect((await run(CLOSE - 20 * HOUR)).sent).toBe(0);
    expect(notices()).toHaveLength(0);
  });

  it("before the database step it does nothing and says so", async () => {
    seed({}, ["clinic_opd_rounds", "clinic_opd_round_prefs"]);
    const r = await run(CLOSE - HOUR);
    expect(r).toMatchObject({ ok: true, rounds: 0, sent: 0 });
    expect(r.note).toContain("not switched on");
  });
});
