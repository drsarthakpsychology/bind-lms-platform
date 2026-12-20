import { describe, expect, it, vi } from "vitest";

vi.mock("server-only", () => ({}));
vi.mock("@/lib/test-mode/server", () => ({ currentTestScope: async () => null }));

import { makeTestDb } from "@/lib/app-api/test-db";
import type { ComposeInput, PersonalReport } from "@/lib/email/personal";
import type { PersonalTarget } from "@/lib/email/personal-plan";
import type { ComposeFn } from "../papers/email-reminders";
import { CHANGE_SUBJECT, MAX_PER_DAY, NOT_EMAILED, runChangeEmails, suddenChanges } from "./change-emails";
import type { EventRow } from "./notify";

const COHORT = "c0c0c0c0-0000-4000-8000-000000000001";
const ASHA = "11111111-1111-4111-8111-111111111111";
const RAVI = "44444444-4444-4444-8444-444444444444";
const ADMIN = "22222222-2222-4222-8222-222222222222";
/** Monday 14 Dec 2026, 10:00 India time. */
const NOW = Date.parse("2026-12-14T04:30:00Z");
const MADE = "2026-12-14T04:00:00Z";

let n = 0;
const ev = (over: Partial<EventRow>): EventRow & Record<string, unknown> => ({
  id: `e${++n}`,
  cohort_id: COHORT,
  user_id: ASHA,
  entity: "assignment",
  action: "added",
  code: "added_need",
  from_date: null,
  from_batch: null,
  to_date: "2026-12-15",
  to_batch: "morning",
  created_at: MADE,
  notified_at: null,
  emailed_at: null,
  email_key: null,
  ...over,
});

function db(events: EventRow[], settings: Record<string, unknown> = {}) {
  return makeTestDb({
    cohorts: [{ id: COHORT, name: "Cohort 2" }],
    profiles: [
      { id: ASHA, name: "Asha", email: "asha@example.com", role: "student" },
      { id: RAVI, name: "Ravi", email: "ravi@example.com", role: "student" },
      { id: ADMIN, name: "Owner", email: "owner@example.com", role: "admin" },
    ],
    clinic_opd_settings: [{ cohort_id: COHORT }],
    clinic_opd_email_settings: [{ cohort_id: COHORT, enabled: false, change_emails: true, change_emails_at: "2026-12-13T00:00:00Z", updated_by: ADMIN, ...settings }],
    clinic_opd_events: events,
  });
}

function fakeSend(outcome: "sent" | "queued" | "failed" = "sent") {
  const calls: { targets: PersonalTarget[]; input: ComposeInput; out: { subject: string; text: string; html: string }[] }[] = [];
  const send = async (targets: PersonalTarget[], input: ComposeInput, compose: ComposeFn): Promise<PersonalReport> => {
    calls.push({ targets, input, out: targets.map((t) => compose({ ...t, email: String(t.email) })) });
    return { error: outcome === "failed" ? "Resend said no" : null, sent: [], queued: [], failed: [], noEmail: [], duplicates: 0, remainingToday: 90, queueFailed: false, byEmail: targets.map((t) => ({ email: String(t.email), outcome })) };
  };
  return { send, calls };
}

describe("your OPD days changed: which changes are sudden", () => {
  it("a day given or taken away within the next 2 days of the change; the end state only", () => {
    const today = "2026-12-14";
    const r = suddenChanges(
      [
        ev({ to_date: "2026-12-15", to_batch: "evening" }),
        ev({ to_date: "2026-12-16", to_batch: "morning" }),
        ev({ to_date: "2026-12-17" }), // three days ahead: not sudden
        ev({ action: "removed", from_date: "2026-12-14", from_batch: "evening", to_date: null, to_batch: null }),
        // Given then taken back in the same batch: not mentioned.
        ev({ to_date: "2026-12-15", to_batch: "morning", created_at: "2026-12-14T04:01:00Z" }),
        ev({ action: "removed", from_date: "2026-12-15", from_batch: "morning", to_date: null, to_batch: null, created_at: "2026-12-14T04:02:00Z" }),
      ],
      today,
    );
    expect(r.added).toEqual([
      { date: "2026-12-15", batch: "evening" },
      { date: "2026-12-16", batch: "morning" },
    ]);
    expect(r.removed).toEqual([{ date: "2026-12-14", batch: "evening" }]);
  });

  it("a change made a week ahead is not sudden even when its day is now close", () => {
    expect(suddenChanges([ev({ to_date: "2026-12-15", created_at: "2026-12-08T04:00:00Z" })], "2026-12-14")).toEqual({ added: [], removed: [] });
  });
});

describe("your OPD days changed: the sweep", () => {
  it("one designed email per student with every sudden change, sent once, through the email path", async () => {
    const d = db([ev({}), ev({ action: "moved", from_date: "2026-12-16", from_batch: "evening", to_date: "2026-12-15", to_batch: "evening" }), ev({ user_id: RAVI, to_date: "2026-12-20" })]);
    const s = fakeSend();
    const r = await runChangeEmails({ db: d, now: NOW, send: s.send });
    expect(r).toMatchObject({ cohorts: 1, students: 1, sent: 1, errors: [] });
    expect(s.calls).toHaveLength(1);
    expect(s.calls[0]!.targets.map((t) => t.email)).toEqual(["asha@example.com"]);
    const mail = s.calls[0]!.out[0]!;
    expect(mail.subject).toBe(CHANGE_SUBJECT);
    expect(mail.text).toContain("New OPD days: Tue 15 Dec, morning, 11 am to 2 pm; Tue 15 Dec, evening");
    expect(mail.text).toContain("No longer an OPD day for you: Wed 16 Dec, evening.");
    expect(mail.text).not.toMatch(/[\u2013\u2014]/);
    expect(mail.html).toContain("Hello Asha");
    // Ravi's day is a week away: told in the app only, and set aside for good.
    expect(d.tables.clinic_opd_events!.find((e) => e.user_id === RAVI)!.email_key).toBe(NOT_EMAILED);
    // Run again: nothing new.
    await runChangeEmails({ db: d, now: NOW + 600_000, send: s.send });
    expect(s.calls).toHaveLength(1);
  });

  it("a send that fails gives the changes back for the next sweep", async () => {
    const d = db([ev({})]);
    const bad = fakeSend("failed");
    const r = await runChangeEmails({ db: d, now: NOW, send: bad.send });
    expect(r.failed).toBe(1);
    expect(d.tables.clinic_opd_events![0]!.emailed_at).toBeNull();
    const ok = fakeSend("queued");
    expect((await runChangeEmails({ db: d, now: NOW + 600_000, send: ok.send })).queued).toBe(1);
  });

  it(`at most ${MAX_PER_DAY} a day per student; the rest wait`, async () => {
    const d = db([]);
    const s = fakeSend();
    for (let i = 0; i < MAX_PER_DAY + 1; i++) {
      d.tables.clinic_opd_events!.push(ev({ to_date: "2026-12-15", to_batch: i % 2 ? "evening" : "morning", created_at: new Date(NOW - 60_000 + i * 1000).toISOString() }));
      d.tables.clinic_opd_events!.push(ev({ action: "removed", from_date: "2026-12-15", from_batch: i % 2 ? "evening" : "morning", to_date: null, to_batch: null, created_at: new Date(NOW - 50_000 + i * 1000).toISOString() }));
      d.tables.clinic_opd_events!.push(ev({ to_date: "2026-12-16", to_batch: i % 2 ? "evening" : "morning", created_at: new Date(NOW - 40_000 + i * 1000).toISOString() }));
      await runChangeEmails({ db: d, now: NOW + i * 600_000, send: s.send });
    }
    expect(s.calls).toHaveLength(MAX_PER_DAY);
  });

  it("nothing when switched off, for changes before it was switched on, for test cohorts, or before the update", async () => {
    const s = fakeSend();
    await runChangeEmails({ db: db([ev({})], { change_emails: false }), now: NOW, send: s.send });
    await runChangeEmails({ db: db([ev({})], { change_emails_at: "2026-12-14T04:15:00Z" }), now: NOW, send: s.send });
    const t = db([ev({})]);
    t.tables.cohorts![0]!.is_test = true;
    await runChangeEmails({ db: t, now: NOW, send: s.send });
    expect(s.calls).toHaveLength(0);
    const before = makeTestDb({ clinic_opd_email_settings: [] }, []);
    const from = before.from.bind(before);
    before.from = ((tb: string) => {
      const q = from(tb) as unknown as { eq: (c: string, v: unknown) => unknown };
      if (tb === "clinic_opd_email_settings") q.eq = () => Promise.resolve({ data: null, error: { code: "42703", message: "column clinic_opd_email_settings.change_emails does not exist" } });
      return q as never;
    }) as typeof before.from;
    const r = await runChangeEmails({ db: before, now: NOW, send: s.send });
    expect(r.note).toMatch(/database update/);
    expect(r.errors).toEqual([]);
  });

  it("students only: blocked accounts and admins are never emailed", async () => {
    const d = db([ev({})]);
    Object.assign(d.tables.profiles!.find((p) => p.id === ASHA)!, { status: "blocked" });
    const s = fakeSend();
    await runChangeEmails({ db: d, now: NOW, send: s.send });
    expect(s.calls).toHaveLength(0);
    expect(d.tables.clinic_opd_events![0]!.email_key).toBe(NOT_EMAILED);
  });
});
