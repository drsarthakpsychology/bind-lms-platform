import { describe, expect, it, vi } from "vitest";

vi.mock("server-only", () => ({}));
vi.mock("@/lib/test-mode/server", () => ({ currentTestScope: async () => null }));

import { makeTestDb } from "@/lib/app-api/test-db";
import type { ComposeInput, PersonalReport } from "@/lib/email/personal";
import type { PersonalTarget } from "@/lib/email/personal-plan";
import { DEFAULT_BODY, TEST_TO_REFUSED, CHANGE_NOT_READY, daysLine, nextSendAt, periodDueAt, periodToRun, switchedOnAt, composeReminder, getReminders, papersLine, putReminders, runOpdEmails, type ComposeFn } from "./email-reminders";

const COHORT = "c0c0c0c0-0000-4000-8000-000000000001";
const ASHA = "11111111-1111-4111-8111-111111111111";
const RAVI = "44444444-4444-4444-8444-444444444444";
const MEERA = "55555555-5555-4555-8555-555555555555";
const ADMIN = "22222222-2222-4222-8222-222222222222";
/** Monday 16 Nov 2026, 18:30 in India. */
const EVENING = Date.parse("2026-11-16T13:00:00Z");
/** Sunday 15 Nov 2026 (first day of a 3-day period), 17:00 in India. */
const BEFORE_SIX = Date.parse("2026-11-15T11:30:00Z");

function db(missing: string[] = [], enabled = true) {
  return makeTestDb(
    {
      cohorts: [{ id: COHORT, name: "Cohort 2" }],
      cohort_members: [ASHA, RAVI, MEERA].map((u) => ({ cohort_id: COHORT, user_id: u })),
      profiles: [
        { id: ASHA, name: "Asha", email: "asha@example.com", role: "student" },
        { id: RAVI, name: "Ravi", email: "ravi@example.com", role: "student" },
        { id: MEERA, name: "Meera", email: "meera@example.com", role: "student" },
        { id: ADMIN, name: "Owner", email: "owner@example.com", role: "admin" },
      ],
      clinic_opd_settings: [{ cohort_id: COHORT }],
      clinic_opd_email_settings: [{ cohort_id: COHORT, enabled, every_days: 3, send_time: "18:00:00", audience: "active", subject: null, body: null, last_run_on: null, updated_by: ADMIN }],
      clinic_opd_email_sends: [],
      clinic_opd_students: [{ cohort_id: COHORT, user_id: MEERA, status: "finished_by_admin" }],
      clinic_opd_assignments: [{ id: "a1", cohort_id: COHORT, user_id: ASHA, date: "2026-11-18", batch: "morning", state: "published" }],
      clinic_case_records: [
        // Asha: overdue paper. Ravi: paper approved. Meera: overdue but finished by the admin.
        { id: "r1", cohort_id: COHORT, user_id: ASHA, completion: "completed", paper_due_on: "2026-11-15", case_date: "2026-11-13" },
        { id: "r2", cohort_id: COHORT, user_id: RAVI, completion: "completed", paper_due_on: "2026-11-15", case_date: "2026-11-13" },
        { id: "r3", cohort_id: COHORT, user_id: MEERA, completion: "completed", paper_due_on: "2026-11-15", case_date: "2026-11-13" },
      ],
      clinic_case_papers: [{ id: "p2", case_id: "r2", cohort_id: COHORT, user_id: RAVI, kind: "case", version: 1, status: "approved" }],
    },
    missing,
    { clinic_opd_email_sends: [["cohort_id", "user_id", "period_key"]] },
  );
}

function fakeSend() {
  const calls: { targets: PersonalTarget[]; input: ComposeInput; out: { subject: string; text: string; html: string }[] }[] = [];
  const send = async (targets: PersonalTarget[], input: ComposeInput, compose: ComposeFn): Promise<PersonalReport> => {
    calls.push({ targets, input, out: targets.map((t) => compose({ ...t, email: String(t.email) })) });
    return { error: null, sent: targets.map((t) => String(t.name)), queued: [], failed: [], noEmail: [], duplicates: 0, remainingToday: 90, queueFailed: false, byEmail: targets.map((t) => ({ email: String(t.email), outcome: "sent" as const })) };
  };
  return { send, calls };
}

describe("OPD reminder emails", () => {
  it("reminds every student still doing OPD after 6 pm; papers needing attention add one line with the count", async () => {
    const d = db();
    const s = fakeSend();
    // Before 6 pm on the first day of a period, the previous period is the one due.
    expect(periodToRun(BEFORE_SIX, 3, "18:00")).toBe(105);
    const r = await runOpdEmails({ db: d, now: EVENING, send: s.send });
    // Meera is finished: not doing OPD.
    expect(r).toMatchObject({ claimed: 2, sent: 2, errors: [] });
    expect(s.calls[0].targets.map((t) => t.email).sort()).toEqual(["asha@example.com", "ravi@example.com"]);
    const asha = s.calls[0].targets.find((t) => t.email === "asha@example.com")!;
    const ravi = s.calls[0].targets.find((t) => t.email === "ravi@example.com")!;
    expect(asha.vars!.papers).toBe(papersLine(1));
    expect(ravi.vars!.papers).toBe("");
    expect(s.calls[0].input.body.startsWith(DEFAULT_BODY)).toBe(true);
    expect(DEFAULT_BODY).toMatch(/OPD schedule is planned ahead and can change/);
    expect(s.calls[0].input.subject + s.calls[0].input.body + papersLine(3)).not.toMatch(/[\u2013\u2014]/);
    expect(papersLine(3)).toMatch(/^3 of your case papers need your attention/);
    expect(d.tables.clinic_opd_email_sends.map((x) => x.status)).toEqual(["sent", "sent"]);
  });

  it("on hold students are left out; the papers audience sends only to students with papers needing attention", async () => {
    const d = db();
    d.tables.clinic_opd_students.push({ cohort_id: COHORT, user_id: RAVI, status: "on_hold" });
    const s = fakeSend();
    await runOpdEmails({ db: d, now: EVENING, send: s.send });
    expect(s.calls[0].targets.map((t) => t.email)).toEqual(["asha@example.com"]);
    const d2 = db();
    (d2.tables.clinic_opd_email_settings[0] as { audience: string }).audience = "papers";
    const s2 = fakeSend();
    await runOpdEmails({ db: d2, now: EVENING, send: s2.send });
    expect(s2.calls[0].targets.map((t) => t.email)).toEqual(["asha@example.com"]);
  });

  it("never sends twice in a period, even when switched off and on again", async () => {
    const d = db();
    const s = fakeSend();
    await runOpdEmails({ db: d, now: EVENING, send: s.send });
    await runOpdEmails({ db: d, now: EVENING + 3_600_000, send: s.send });
    (d.tables.clinic_opd_email_settings[0] as { enabled: boolean }).enabled = false;
    await runOpdEmails({ db: d, now: EVENING + 2 * 3_600_000, send: s.send });
    (d.tables.clinic_opd_email_settings[0] as { enabled: boolean }).enabled = true;
    await runOpdEmails({ db: d, now: EVENING + 86_400_000, send: s.send });
    expect(s.calls).toHaveLength(1);
    // The next period (three days later) sends again.
    await runOpdEmails({ db: d, now: EVENING + 3 * 86_400_000, send: s.send });
    expect(s.calls).toHaveLength(2);
  });

  it("never sends when switched off", async () => {
    const s = fakeSend();
    const r = await runOpdEmails({ db: db([], false), now: EVENING, send: s.send });
    expect(r.cohorts).toBe(0);
    expect(s.calls).toHaveLength(0);
  });

  it("a bounced address is recorded as skipped, not sent", async () => {
    const d = db();
    const send = async (targets: PersonalTarget[]): Promise<PersonalReport> => ({ error: null, sent: [], queued: [], failed: [{ name: "Asha", reason: "Skipped: this address bounced." }], noEmail: [], duplicates: 0, remainingToday: 90, queueFailed: false, byEmail: targets.map((t) => ({ email: String(t.email), outcome: "failed" as const, reason: "Skipped: this address bounced." })) });
    const r = await runOpdEmails({ db: d, now: EVENING, send });
    expect(r.failed).toBe(2);
    expect(d.tables.clinic_opd_email_sends[0]).toMatchObject({ status: "failed" });
  });

  it("does nothing before the SQL is pasted", async () => {
    const s = fakeSend();
    const r = await runOpdEmails({ db: db(["clinic_opd_email_settings"]), now: EVENING, send: s.send });
    expect(r.note).toMatch(/not switched on/);
    expect(s.calls).toHaveLength(0);
    expect(await getReminders(db(["clinic_opd_email_settings"]), COHORT)).toMatchObject({ enabled: false, everyDays: 7, sendTime: "18:00", changeEmails: false });
  });
});

describe("when reminders are due", () => {
  it("a late run still sends the period it missed, once; nothing at night", async () => {
    // Every day at 18:00. Monday 16 Nov: the 18:00 run never happened.
    const d = db();
    (d.tables.clinic_opd_email_settings[0] as { every_days: number }).every_days = 1;
    const s = fakeSend();
    const night = Date.parse("2026-11-16T19:00:00Z"); // 00:30 Tuesday in India
    expect(periodToRun(night, 1, "18:00")).toBeNull();
    await runOpdEmails({ db: d, now: night, send: s.send });
    expect(s.calls).toHaveLength(0);
    const morning = Date.parse("2026-11-17T02:00:00Z"); // 07:30 Tuesday: Monday's period is sent now
    await runOpdEmails({ db: d, now: morning, send: s.send });
    expect(s.calls).toHaveLength(1);
    await runOpdEmails({ db: d, now: morning + 3_600_000, send: s.send });
    expect(s.calls).toHaveLength(1);
    // Tuesday 18:30: Tuesday's own period.
    await runOpdEmails({ db: d, now: Date.parse("2026-11-17T13:00:00Z"), send: s.send });
    expect(s.calls).toHaveLength(2);
  });

  it("due at the first day of the period at the send time; send time only 6 am to 10 pm", async () => {
    expect(new Date(periodDueAt(106, 3, "18:00")).toISOString()).toBe("2026-11-15T12:30:00.000Z");
    const { remindersSchema } = await import("./email-reminders");
    expect(remindersSchema.safeParse({ cohortId: COHORT, sendTime: "05:59" }).success).toBe(false);
    expect(remindersSchema.safeParse({ cohortId: COHORT, sendTime: "22:00" }).success).toBe(true);
  });
});

describe("who can get a reminder", () => {
  it("a student whose required cases are all done (OPD and offline) is no longer doing OPD", async () => {
    const d = db();
    d.tables.clinic_case_quotas = [{ cohort_id: COHORT, user_id: RAVI, base: 2 }, { cohort_id: COHORT, user_id: ASHA, base: 7 }];
    d.tables.clinic_case_records.push(
      { id: "o1", cohort_id: COHORT, user_id: RAVI, source: "offline", completion: "verified", paper_due_on: null, case_date: "2026-11-01" },
      { id: "o2", cohort_id: COHORT, user_id: RAVI, source: "offline", completion: "verified", paper_due_on: null, case_date: "2026-11-01" },
    );
    const s = fakeSend();
    await runOpdEmails({ db: d, now: EVENING, send: s.send });
    expect(s.calls[0].targets.map((t) => t.email)).toEqual(["asha@example.com"]);
  });

  it("students only; blocked, paused, ended and test accounts never", async () => {
    for (const over of [{ role: "admin" }, { role: "view_admin" }, { status: "blocked" }, { status: "paused" }, { expires_at: "2026-11-01T00:00:00Z" }, { is_test: true }]) {
      const d = db();
      Object.assign(d.tables.profiles.find((p) => p.id === ASHA)!, over);
      const s = fakeSend();
      await runOpdEmails({ db: d, now: EVENING, send: s.send });
      expect(s.calls[0].targets.map((t) => t.email), JSON.stringify(over)).toEqual(["ravi@example.com"]);
    }
  });
});

describe("reminder settings", () => {
  it("the Super Admin saves them; dashes are taken out; a test goes to the admin only", async () => {
    const d = db();
    const s = fakeSend();
    const r = await putReminders(d, { id: ADMIN, role: "admin" }, { cohortId: COHORT, enabled: true, everyDays: 4, body: "Hi {first_name} \u2014 check OPD", test: true }, EVENING, s.send);
    expect(r).toMatchObject({ enabled: true, everyDays: 4, body: "Hi {first_name}, check OPD", test: { sent: true } });
    expect(s.calls[0].targets.map((t) => t.email)).toEqual(["owner@example.com"]);
    expect(s.calls[0].out[0].text).toBe(`Hi Owner, check OPD\n\n${papersLine(2)}`);
  });

  it("only {first_name} and {link} can be used", async () => {
    const s = fakeSend();
    await expect(putReminders(db(), { id: ADMIN, role: "admin" }, { cohortId: COHORT, body: "Hi {name}, your next day is {next_day}" }, EVENING, s.send)).rejects.toMatchObject({ code: "bad_request" });
  });

  it("everything typed is escaped, a plain text copy goes too, unknown fields are dropped", () => {
    const m = composeReminder({ email: "a@example.com", name: "<b>Asha</b> K", vars: { link: "https://vibhapsychology.com/opd", papers: "" } }, "Hi {first_name}", "<script>x</script> {first_name} {secret} open {link}");
    expect(m.html).not.toContain("<script>");
    expect(m.html).not.toContain("<b>");
    expect(m.html).toContain('href="https://vibhapsychology.com/opd"');
    expect(m.text).toContain("open https://vibhapsychology.com/opd");
    expect(m.subject).not.toContain("{");
    expect(m.text).not.toContain("{secret}");
  });

  it("a View Admin without opd.settings cannot change them; before the SQL it answers 503", async () => {
    const s = fakeSend();
    const d = db();
    d.tables.staff_permissions = [];
    await expect(putReminders(d, { id: "99999999-9999-4999-8999-999999999999", role: "view_admin" }, { cohortId: COHORT, enabled: true }, EVENING, s.send)).rejects.toMatchObject({ code: "forbidden" });
    await expect(putReminders(db(["clinic_opd_email_settings"]), { id: ADMIN, role: "admin" }, { cohortId: COHORT, enabled: true }, EVENING, s.send)).rejects.toMatchObject({ code: "unavailable" });
  });
});

describe("switching emails on", () => {
  // Wednesday 18 Nov 2026, 10:00 in India: the first day of period 107 (every 3 days), before 18:00.
  const MORNING = Date.parse("2026-11-18T04:30:00Z");

  it("before the send time does not send the previous period at once; the first email goes at the send time", async () => {
    // Period 106 fell due on Sun 15 Nov 18:00, long before the switch on.
    expect(periodToRun(MORNING, 3, "18:00", MORNING - 60_000)).toBeNull();
    // Without a switch on moment (older rows) the old catch up stays.
    expect(periodToRun(MORNING, 3, "18:00")).toBe(106);
    // A period that fell due after the switch on is still caught up by a late run.
    expect(periodToRun(MORNING, 3, "18:00", periodDueAt(106, 3, "18:00") - 1)).toBe(106);

    const d = db([], false);
    const s = fakeSend();
    await putReminders(d, { id: ADMIN, role: "admin" }, { cohortId: COHORT, enabled: true }, MORNING, s.send);
    const row = d.tables.clinic_opd_email_settings[0] as { enabled_at?: string };
    expect(row.enabled_at).toBe(new Date(MORNING).toISOString());
    await runOpdEmails({ db: d, now: MORNING + 60_000, send: s.send });
    expect(s.calls).toHaveLength(0);
    // 18:30 the same day: period 107 goes out.
    await runOpdEmails({ db: d, now: Date.parse("2026-11-18T13:00:00Z"), send: s.send });
    expect(s.calls).toHaveLength(1);
  });

  it("saving again while on keeps the first switch on moment; switching off and on moves it", async () => {
    const d = db([], false);
    const s = fakeSend();
    await putReminders(d, { id: ADMIN, role: "admin" }, { cohortId: COHORT, enabled: true }, MORNING, s.send);
    await putReminders(d, { id: ADMIN, role: "admin" }, { cohortId: COHORT, subject: "OPD" }, MORNING + 3_600_000, s.send);
    expect((d.tables.clinic_opd_email_settings[0] as { enabled_at?: string }).enabled_at).toBe(new Date(MORNING).toISOString());
    await putReminders(d, { id: ADMIN, role: "admin" }, { cohortId: COHORT, enabled: false }, MORNING + 2 * 3_600_000, s.send);
    await putReminders(d, { id: ADMIN, role: "admin" }, { cohortId: COHORT, enabled: true }, MORNING + 3 * 3_600_000, s.send);
    expect((d.tables.clinic_opd_email_settings[0] as { enabled_at?: string }).enabled_at).toBe(new Date(MORNING + 3 * 3_600_000).toISOString());
  });

  it("before the enabled_at column exists the save still works and the last save time stands in", async () => {
    const d = db([], false);
    const real = d.from.bind(d);
    let refused = 0;
    d.from = ((t: string) => {
      const q = real(t);
      if (t !== "clinic_opd_email_settings") return q;
      const up = q.upsert.bind(q);
      q.upsert = ((row: Record<string, unknown>, o?: unknown) => {
        if ("enabled_at" in row) {
          refused++;
          return Promise.resolve({ data: null, error: { code: "PGRST204", message: "Could not find the 'enabled_at' column" } });
        }
        return up(row, o as never);
      }) as typeof q.upsert;
      return q;
    }) as typeof d.from;
    const s = fakeSend();
    const r = await putReminders(d, { id: ADMIN, role: "admin" }, { cohortId: COHORT, enabled: true }, MORNING, s.send);
    expect(refused).toBe(1);
    expect(r.enabled).toBe(true);
    const row = d.tables.clinic_opd_email_settings[0] as { enabled_at?: string; updated_at?: string };
    expect(row.enabled_at).toBeUndefined();
    expect(switchedOnAt(row)).toBe(MORNING);
    await runOpdEmails({ db: d, now: MORNING + 60_000, send: s.send });
    expect(s.calls).toHaveLength(0);
  });
});

describe("the current period follows the same switch on rule", () => {
  // Wednesday 18 Nov 2026 (first day of period 107, every 3 days). Due 18:00 India time.
  const SEVEN_PM = Date.parse("2026-11-18T13:30:00Z");
  it("switched on after today's send time: nothing now; the first email at the next period", async () => {
    expect(periodToRun(SEVEN_PM, 3, "18:00", SEVEN_PM - 60_000)).toBeNull();
    expect(periodToRun(SEVEN_PM, 3, "18:00", periodDueAt(107, 3, "18:00") - 1)).toBe(107);
    expect(new Date(nextSendAt(SEVEN_PM, 3, "18:00", SEVEN_PM)!).toISOString()).toBe(new Date(periodDueAt(108, 3, "18:00")).toISOString());
    // Switched on in the morning: today at 18:00.
    const morning = Date.parse("2026-11-18T04:30:00Z");
    expect(nextSendAt(morning, 3, "18:00", morning)).toBe(periodDueAt(107, 3, "18:00"));
    expect(nextSendAt(morning, 3, "18:00", morning, false)).toBeNull();

    const d = db([], false);
    const s = fakeSend();
    const r = await putReminders(d, { id: ADMIN, role: "admin" }, { cohortId: COHORT, enabled: true }, SEVEN_PM, s.send);
    expect(r.nextSendAt).toBe(new Date(periodDueAt(108, 3, "18:00")).toISOString());
    await runOpdEmails({ db: d, now: SEVEN_PM + 60_000, send: s.send });
    expect(s.calls).toHaveLength(0);
  });
});

describe("the schedule email lists the student's next OPD days (owner, 20 Dec)", () => {
  it("each student gets their own next days with the time of day; a student with none is told so", async () => {
    const d = db();
    const s = fakeSend();
    await runOpdEmails({ db: d, now: EVENING, send: s.send });
    const out = s.calls[0].out;
    const asha = out[s.calls[0].targets.findIndex((t) => t.email === "asha@example.com")]!;
    const ravi = out[s.calls[0].targets.findIndex((t) => t.email === "ravi@example.com")]!;
    expect(asha.text).toContain("Your next OPD days: Wed 18 Nov, morning, 11 am to 2 pm.");
    expect(ravi.text).toContain("No OPD days are planned for you right now.");
    for (const o of out) expect(o.text).not.toMatch(/[\u2013\u2014]/);
  });

  it("lists at most six days and says how many more", () => {
    const times = { morning: { start: "09:00", end: "13:00" }, evening: { start: "14:00", end: "18:00" } };
    const days = Array.from({ length: 8 }, (_, i) => ({ date: `2026-12-${String(i + 1).padStart(2, "0")}`, batch: "morning" as const }));
    expect(daysLine(days, times)).toMatch(/And 2 more in OPD\.$/);
  });
});

describe("the changed days email settings and tests (same panel)", () => {
  it("switches on with the time it was switched on; before the update it answers in plain words", async () => {
    const d = db();
    const s = fakeSend();
    const r = await putReminders(d, { id: ADMIN, role: "admin" }, { cohortId: COHORT, changeEmails: true }, EVENING, s.send);
    expect(r.changeEmails).toBe(true);
    expect(d.tables.clinic_opd_email_settings[0]).toMatchObject({ change_emails: true, change_emails_at: new Date(EVENING).toISOString() });
    // Saving something else keeps the switch-on time.
    await putReminders(d, { id: ADMIN, role: "admin" }, { cohortId: COHORT, everyDays: 7 }, EVENING + 60_000, s.send);
    expect(d.tables.clinic_opd_email_settings[0]!.change_emails_at).toBe(new Date(EVENING).toISOString());

    // Before the update: the columns are not there.
    const old = db();
    const upsert = old.from.bind(old);
    old.from = ((t: string) => {
      const q = upsert(t) as unknown as { upsert: (row: Record<string, unknown>, o: unknown) => unknown };
      if (t !== "clinic_opd_email_settings") return q as never;
      const orig = q.upsert.bind(q);
      q.upsert = (row: Record<string, unknown>, o: unknown) => ("change_emails" in row ? Promise.resolve({ data: null, error: { code: "PGRST204", message: "Could not find the 'change_emails' column of 'clinic_opd_email_settings' in the schema cache" } }) : orig(row, o));
      return q as never;
    }) as typeof old.from;
    await expect(putReminders(old, { id: ADMIN, role: "admin" }, { cohortId: COHORT, changeEmails: true }, EVENING, s.send)).rejects.toMatchObject({ code: "unavailable", message: CHANGE_NOT_READY });
    // Switching it off (already off) still saves the rest.
    const off = await putReminders(old, { id: ADMIN, role: "admin" }, { cohortId: COHORT, changeEmails: false, everyDays: 5 }, EVENING, s.send);
    expect(off.everyDays).toBe(5);
  });

  it("sends the changed days email as a test, filled with a chosen student's days, to me", async () => {
    const d = db();
    const s = fakeSend();
    const r = await putReminders(d, { id: ADMIN, role: "admin" }, { cohortId: COHORT, test: true, testKind: "change", testAs: ASHA }, EVENING, s.send);
    expect(r.test).toEqual({ sent: true, reason: null });
    expect(s.calls[0].targets.map((t) => t.email)).toEqual(["owner@example.com"]);
    expect(s.calls[0].out[0].subject).toBe("Your OPD days changed");
    expect(s.calls[0].out[0].text).toContain("Hello Asha");
    expect(s.calls[0].out[0].text).toContain("New OPD day: Wed 18 Nov, morning, 11 am to 2 pm.");
  });

  it("sends the schedule email as a test with the chosen student's real days", async () => {
    const d = db();
    const s = fakeSend();
    await putReminders(d, { id: ADMIN, role: "admin" }, { cohortId: COHORT, test: true, testKind: "schedule", testAs: ASHA }, EVENING, s.send);
    expect(s.calls[0].targets.map((t) => t.email)).toEqual(["owner@example.com"]);
    expect(s.calls[0].out[0].text).toContain("Your next OPD days: Wed 18 Nov, morning");
  });

  it("sends to a student only when that student is a test account with a real address", async () => {
    const d = db();
    const s = fakeSend();
    await expect(putReminders(d, { id: ADMIN, role: "admin" }, { cohortId: COHORT, test: true, testAs: ASHA, testTo: "student" }, EVENING, s.send)).rejects.toMatchObject({ code: "bad_request", message: TEST_TO_REFUSED });
    Object.assign(d.tables.profiles.find((p) => p.id === ASHA)!, { is_test: true });
    await putReminders(d, { id: ADMIN, role: "admin" }, { cohortId: COHORT, test: true, testAs: ASHA, testTo: "student" }, EVENING, s.send);
    expect(s.calls[0].targets.map((t) => t.email)).toEqual(["asha@example.com"]);
    Object.assign(d.tables.profiles.find((p) => p.id === ASHA)!, { email: "test-student-x@test.vibha.invalid" });
    await expect(putReminders(d, { id: ADMIN, role: "admin" }, { cohortId: COHORT, test: true, testAs: ASHA, testTo: "student" }, EVENING, s.send)).rejects.toMatchObject({ code: "bad_request" });
    // Someone outside the cohort: refused.
    await expect(putReminders(d, { id: ADMIN, role: "admin" }, { cohortId: COHORT, test: true, testAs: ADMIN }, EVENING, s.send)).rejects.toMatchObject({ code: "not_found" });
  });
});
