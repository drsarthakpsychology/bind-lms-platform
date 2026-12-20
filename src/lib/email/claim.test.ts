import { beforeEach, describe, expect, it, vi } from "vitest";

const { send } = vi.hoisted(() => ({
  send: vi.fn<(...args: unknown[]) => Promise<{ ok: boolean; id?: string; error?: string; status?: number; code?: string }>>(async () => ({ ok: true, id: "re_1" })),
}));

vi.mock("server-only", () => ({}));
vi.mock("@/lib/achievements/storage", () => ({ putCredentialAsset: vi.fn(), credentialDownloadUrl: vi.fn(async () => "https://files.example/x") }));
vi.mock("@/lib/media/r2", () => ({ getObjectBufferR2: vi.fn(async () => null) }));
vi.mock("@/lib/auth/roster", () => ({
  PREVIEW_GATE: "Not sent: this is a preview site, so email only goes to the approved test address.",
  sendResendEmail: send,
  logEmailSend: vi.fn(async (admin: { from: (t: string) => { insert: (r: unknown) => unknown } }, log: { recipient: string; status: string; errorReason?: string | null; templateId?: string }) => {
    await admin.from("email_sends").insert({ recipient: log.recipient, status: log.status, error_reason: log.errorReason ?? null, template_id: log.templateId ?? null, subject: "x" });
  }),
}));

import { BEFORE_EMAIL_STEP, fakeDb, type FakeDb } from "@/lib/certificates/fake-db";
import { deliverEmails, drainEmailQueue } from "@/lib/certificates/server";
import { CLAIM_STALE_MS, resetClaimMode, rowSendKey } from "./claim";
import { ALREADY_SENT, ALREADY_WAITING, BEING_SENT, SKIPPED_ENDED, automaticCohortOf, sendPersonalEmails, sendWaitingPersonal } from "./personal";
import { SKIPPED_BOUNCED } from "./suppress";

const as = (db: FakeDb) => db as never;
const old = (ms: number) => new Date(Date.now() - ms).toISOString();

const pending = (id: string, recipient: string, extra: Record<string, unknown> = {}) => ({
  id,
  recipient,
  subject: "Welcome",
  template_id: "pipeline",
  status: "pending",
  body_text: "Hello",
  html: "<p>Hello</p>",
  created_at: old(60_000),
  ...extra,
});

beforeEach(() => {
  resetClaimMode();
  send.mockReset();
  send.mockImplementation(async () => {
    await new Promise((r) => setTimeout(r, 1));
    return { ok: true, id: "re_1" };
  });
  vi.stubEnv("RESEND_API_KEY", "k");
  vi.stubEnv("RESEND_DAILY_LIMIT", "100");
});

const modes = [
  ["after the database step", {}],
  ["before the database step", BEFORE_EMAIL_STEP],
] as const;

describe.each(modes)("Send waiting emails (%s)", (_label, opts) => {
  it("two presses at once send each waiting email once", async () => {
    const db = fakeDb({ email_sends: [pending("a", "a@x.co"), pending("b", "b@x.co"), pending("c", "c@x.co")] }, opts);
    const [one, two] = await Promise.all([sendWaitingPersonal(as(db), ["pipeline"]), sendWaitingPersonal(as(db), ["pipeline"])]);
    expect(send).toHaveBeenCalledTimes(3);
    expect(one.sent + two.sent).toBe(3);
    expect(db.tables.email_sends.map((r) => r.status)).toEqual(["sent", "sent", "sent"]);
    // Each row is sent with its own idempotency key.
    expect(send.mock.calls.map((c) => (c[5] as { idempotencyKey: string }).idempotencyKey).sort()).toEqual([rowSendKey("email_sends", "a"), rowSendKey("email_sends", "b"), rowSendKey("email_sends", "c")]);
  });

  it("an automatic OPD email of a batch marked ended is not sent from the queue; a person's email still goes", async () => {
    const db = fakeDb(
      {
        cohorts: [{ id: "co-end", status: "ended", completed_at: old(86_400_000) }, { id: "co-run", status: "active" }],
        email_sends: [
          pending("a", "a@x.co", { template_id: "opd-reminder:co-end:2026-12" }),
          pending("b", "b@x.co", { template_id: "opd-change:co-end:u1:k" }),
          pending("c", "c@x.co", { template_id: "opd-reminder:co-run:2026-12" }),
          pending("d", "d@x.co", { template_id: "pipeline" }),
        ],
      },
      opts,
    );
    const r = await sendWaitingPersonal(as(db), { all: true });
    expect(r).toMatchObject({ sent: 2, failed: 2 });
    expect(send.mock.calls.map((c) => c[0]).sort()).toEqual(["c@x.co", "d@x.co"]);
    expect(db.tables.email_sends.filter((x) => x.error_reason === SKIPPED_ENDED).map((x) => x.id).sort()).toEqual(["a", "b"]);
    expect(automaticCohortOf("form:1")).toBeNull();
    expect(automaticCohortOf("opd-reminder-test:co:1")).toBeNull();
  });

  it("a used-up allowance puts the row back to waiting (not failed)", async () => {
    send.mockResolvedValueOnce({ ok: false, status: 429, code: "daily_quota_exceeded", error: "You have reached your daily email sending quota." });
    const db = fakeDb({ email_sends: [pending("a", "a@x.co"), pending("b", "b@x.co")] }, opts);
    const r = await sendWaitingPersonal(as(db), ["pipeline"]);
    expect(r).toMatchObject({ sent: 0, left: 2 });
    expect(send).toHaveBeenCalledTimes(1);
    expect(db.tables.email_sends.every((x) => x.status === "pending")).toBe(true);
    // The row can be claimed again right away.
    send.mockResolvedValue({ ok: true, id: "re_2" });
    expect((await sendWaitingPersonal(as(db), ["pipeline"])).sent).toBe(2);
  });

  it("a provider timeout leaves the row waiting (no silent loss)", async () => {
    send.mockResolvedValueOnce({ ok: false, error: "Timed out: the email provider did not answer within 15 seconds." });
    const db = fakeDb({ email_sends: [pending("a", "a@x.co")] }, opts);
    const r = await sendWaitingPersonal(as(db), ["pipeline"]);
    expect(r).toMatchObject({ sent: 0, left: 1 });
    expect(db.tables.email_sends[0].status).toBe("pending");
  });

  it("skips an address that bounced recently and says so", async () => {
    const db = fakeDb({ email_sends: [{ id: "old", recipient: "a@x.co", subject: "Before", status: "sent", bounced_at: old(86_400_000), created_at: old(86_400_000) }, pending("a", "A@x.co")] }, opts);
    const r = await sendWaitingPersonal(as(db), ["pipeline"]);
    expect(send).not.toHaveBeenCalled();
    expect(r.failed).toBe(1);
    expect(db.tables.email_sends[1]).toMatchObject({ status: "failed", error_reason: SKIPPED_BOUNCED });
  });

});

describe("allowance with two runs at once", () => {
  // After the database step a row being sent counts against the day, so two
  // runs together stay inside it. (Before it, the provider's own limit
  // answer stops the extra send.)
  it("reads the allowance again before each send", async () => {
    vi.stubEnv("RESEND_DAILY_LIMIT", "1");
    const db = fakeDb({ email_sends: [pending("a", "a@x.co"), pending("b", "b@x.co")] });
    const [one, two] = await Promise.all([sendWaitingPersonal(as(db), ["pipeline"]), sendWaitingPersonal(as(db), ["pipeline"])]);
    expect(one.sent + two.sent).toBe(1);
  });
});

describe("rows left by a run that died", () => {
  it("after the database step: 'sending' for more than 10 minutes goes back and is sent with the same key", async () => {
    const db = fakeDb({ email_sends: [pending("a", "a@x.co", { status: "sending", claimed_at: old(CLAIM_STALE_MS + 1000) }), pending("b", "b@x.co", { status: "sending", claimed_at: old(60_000) })] });
    const r = await sendWaitingPersonal(as(db), ["pipeline"]);
    expect(r.sent).toBe(1);
    expect(send.mock.calls[0][0]).toBe("a@x.co");
    expect((send.mock.calls[0][5] as { idempotencyKey: string }).idempotencyKey).toBe(rowSendKey("email_sends", "a"));
    // The fresh claim (another run is sending it right now) is left alone.
    expect(db.tables.email_sends[1].status).toBe("sending");
  });
  it("before the database step: an abandoned claim mark is taken over, a fresh one is not", async () => {
    const db = fakeDb({ email_sends: [pending("a", "a@x.co", { retried_at: old(CLAIM_STALE_MS + 1000) }), pending("b", "b@x.co", { retried_at: old(60_000) })] }, BEFORE_EMAIL_STEP);
    const r = await sendWaitingPersonal(as(db), ["pipeline"]);
    expect(r.sent).toBe(1);
    expect(send.mock.calls[0][0]).toBe("a@x.co");
    expect(db.tables.email_sends[0]).toMatchObject({ status: "sent", retried_at: null });
  });
});

describe("Send a group email (website composers and the phone app)", () => {
  const targets = [
    { email: "a@x.co", name: "Aanya" },
    { email: "b@x.co", name: "Dev" },
  ];
  const input = { subject: "Hello {first_name}", body: "Hi {first_name}", templateId: "form:f1", sentBy: "admin-1" };

  it.each(modes)("two sends at once (the app gave up and Send was pressed again) email each person once (%s)", async (_l, opts) => {
    const db = fakeDb({ email_sends: [] }, opts);
    const [one, two] = await Promise.all([sendPersonalEmails(as(db), targets, input), sendPersonalEmails(as(db), targets, input)]);
    expect(send).toHaveBeenCalledTimes(2);
    expect(new Set(send.mock.calls.map((c) => c[0]))).toEqual(new Set(["a@x.co", "b@x.co"]));
    expect([...one.sent, ...two.sent].sort()).toEqual(["Aanya", "Dev"]);
    expect([...(one.alreadySent ?? []), ...(two.alreadySent ?? [])].sort()).toEqual(["Aanya", "Dev"]);
    expect(db.tables.email_sends).toHaveLength(2);
  });

  it("pressing Send again later the same day sends nothing new and reports already sent", async () => {
    const db = fakeDb({ email_sends: [] });
    await sendPersonalEmails(as(db), targets, input);
    send.mockClear();
    const again = await sendPersonalEmails(as(db), targets, input);
    expect(send).not.toHaveBeenCalled();
    expect(again.sent).toEqual([]);
    expect(again.alreadySent).toEqual(["Aanya", "Dev"]);
    // Not a failure: shown as "Already sent", with how to send again.
    expect(again.failed).toEqual([]);
    expect(again.skipped?.[0].reason).toBe(ALREADY_SENT);
    expect(ALREADY_SENT).toMatch(/Change the subject/);
    expect(db.tables.email_sends).toHaveLength(2);
  });

  it("someone whose same email is still waiting is told it is already waiting", async () => {
    vi.stubEnv("RESEND_DAILY_LIMIT", "1");
    const db = fakeDb({ email_sends: [] });
    await sendPersonalEmails(as(db), targets, input); // Dev waits
    vi.stubEnv("RESEND_DAILY_LIMIT", "100");
    const again = await sendPersonalEmails(as(db), targets.slice(1), input);
    expect(again.skipped).toEqual([{ name: "Dev", reason: ALREADY_WAITING }]);
  });

  it("someone whose same email another send is sending right now is told so", async () => {
    const db = fakeDb({ email_sends: [{ id: "0", recipient: "a@x.co", subject: "Hello Aanya", template_id: "form:f1", status: "sending", claimed_at: old(1000), created_at: old(2000) }] });
    const r = await sendPersonalEmails(as(db), targets.slice(0, 1), input);
    expect(send).not.toHaveBeenCalled();
    expect(r.skipped).toEqual([{ name: "Aanya", reason: BEING_SENT }]);
  });

  it("on a preview site nothing is saved (the live nightly send can never email these people) and skips are not failures", async () => {
    vi.stubEnv("VERCEL_ENV", "preview");
    vi.stubEnv("RESEND_DAILY_LIMIT", "1");
    send.mockResolvedValue({ ok: false, error: "Not sent: this is a preview site, so email only goes to the approved test address." });
    const db = fakeDb({ email_sends: [] });
    const r = await sendPersonalEmails(as(db), targets, input);
    expect(db.tables.email_sends).toHaveLength(0);
    expect(r.queued).toEqual([]);
    expect(r.failed).toEqual([]);
    expect(r.skipped?.map((x) => x.name)).toEqual(["Aanya", "Dev"]);
    vi.stubEnv("VERCEL_ENV", "");
  });

  it("a different subject is a different email and goes out", async () => {
    const db = fakeDb({ email_sends: [] });
    await sendPersonalEmails(as(db), targets, input);
    send.mockClear();
    const r = await sendPersonalEmails(as(db), targets, { ...input, subject: "Second note" });
    expect(r.sent).toHaveLength(2);
  });

  it("the same email more than 24 hours ago does not block", async () => {
    const db = fakeDb({ email_sends: [{ id: "x", recipient: "a@x.co", subject: "Hello Aanya", template_id: "form:f1", status: "sent", created_at: old(25 * 3600_000) }] });
    const r = await sendPersonalEmails(as(db), targets.slice(0, 1), input);
    expect(r.sent).toEqual(["Aanya"]);
  });

  it("skips a bounced address", async () => {
    const db = fakeDb({ email_sends: [{ id: "x", recipient: "a@x.co", subject: "Old", status: "sent", complained_at: old(3600_000), created_at: old(3600_000) }] });
    const r = await sendPersonalEmails(as(db), targets, input);
    expect(send).toHaveBeenCalledTimes(1);
    expect(r.failed).toEqual([{ name: "Aanya", reason: SKIPPED_BOUNCED }]);
  });

  it("over today's allowance the rest waits, already saved", async () => {
    vi.stubEnv("RESEND_DAILY_LIMIT", "1");
    const db = fakeDb({ email_sends: [] });
    const r = await sendPersonalEmails(as(db), targets, input);
    expect(r.sent).toEqual(["Aanya"]);
    expect(r.queued).toEqual(["Dev"]);
    expect(db.tables.email_sends.map((x) => x.status)).toEqual(["sent", "pending"]);
  });
});

describe.each(modes)("Certificate email queue (%s)", (_label, opts) => {
  const setup = () =>
    fakeDb(
      {
        credentials: [
          { id: "c1", credential_id: "VB-1", status: "issued", student_name: "Aanya", type: "completion", created_at: old(1000), revoked_at: null },
          { id: "c2", credential_id: "VB-2", status: "issued", student_name: "Dev", type: "completion", created_at: old(1000), revoked_at: null },
        ],
        certificate_email_queue: [
          { id: "q1", credential_id: "VB-1", recipient: "a@x.co", name: "Aanya", status: "queued", attempts: 0, created_at: old(5000) },
          { id: "q2", credential_id: "VB-2", recipient: "b@x.co", name: "Dev", status: "queued", attempts: 0, created_at: old(4000) },
        ],
        email_sends: [],
      },
      opts,
    );

  it("two drains at once (nightly + an admin) send each certificate once", async () => {
    const db = setup();
    const [one, two] = await Promise.all([drainEmailQueue(as(db), null), drainEmailQueue(as(db), null)]);
    expect(send).toHaveBeenCalledTimes(2);
    expect(one.sent + two.sent).toBe(2);
    expect(db.tables.certificate_email_queue.map((q) => q.status)).toEqual(["sent", "sent"]);
  });

  it("a timeout puts it back in the queue instead of losing it", async () => {
    send.mockResolvedValueOnce({ ok: false, error: "Timed out: the email provider did not answer within 15 seconds." });
    const db = setup();
    const r = await drainEmailQueue(as(db), null);
    expect(r.sent).toBe(1);
    expect(db.tables.certificate_email_queue[0].status).toBe("queued");
    expect(db.tables.certificate_email_queue[0].sent_at ?? null).toBeNull();
    expect((send.mock.calls[0][5] as { idempotencyKey: string }).idempotencyKey).toBe(rowSendKey("certificate_email_queue", "q1"));
  });
});

describe("certificate emails on a preview site", () => {
  it("never queue real addresses (the live nightly send would email them)", async () => {
    vi.stubEnv("VERCEL_ENV", "preview");
    vi.stubEnv("RESEND_DAILY_LIMIT", "0");
    const db = fakeDb({ certificate_email_queue: [], email_sends: [], credentials: [] });
    const info = new Map([["VB-1", { title: "T", kind: "completion" as const, expiresOn: null }]]);
    const r = await deliverEmails(as(db), [{ credentialId: "VB-1", email: "a@x.co", name: "Aanya", userId: "u1" }], info, null);
    expect(db.tables.certificate_email_queue).toHaveLength(0);
    expect(r.queued).toEqual([]);
    vi.stubEnv("VERCEL_ENV", "");
  });
});
