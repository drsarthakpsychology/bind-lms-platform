import { beforeEach, describe, expect, it, vi } from "vitest";

const { send, creds } = vi.hoisted(() => ({
  send: vi.fn<(...a: unknown[]) => Promise<{ ok: boolean; id?: string; error?: string }>>(),
  creds: vi.fn(async () => ({ sent: 1, results: [{ email: "c@x.co", ok: true }] })),
}));
vi.mock("server-only", () => ({}));
vi.mock("next/cache", () => ({ revalidatePath: vi.fn() }));
vi.mock("@/lib/auth/guards", () => ({ requireSuperAdmin: async () => ({ id: "admin-1", email: "o@x.co", role: "admin" }) }));
vi.mock("@/lib/auth/roster", () => ({
  sendResendEmail: send,
  sendCredentialEmails: creds,
  PREVIEW_GATE: "preview",
  logEmailSend: vi.fn(async (admin: { from: (t: string) => { insert: (r: unknown) => unknown } }, log: { recipient: string; status: string }) => {
    await admin.from("email_sends").insert({ recipient: log.recipient, status: log.status, subject: "x", template_id: "retry" });
  }),
}));
import { fakeDb, type FakeDb } from "@/lib/certificates/fake-db";
let db: FakeDb;
vi.mock("@/lib/supabase/server", () => ({ createAdminClient: () => db }));

import { retryFailedEmails } from "./retry-actions";

const failed = (id: string, recipient: string, template_id = "custom") => ({ id, recipient, subject: `S-${id}`, template_id, status: "failed", error_reason: "Too many requests", body_text: "hi", html: "<p>hi</p>", created_at: "2026-11-27T10:00:00Z", dismissed_at: null, retried_at: null });

beforeEach(() => {
  vi.stubEnv("RESEND_API_KEY", "k");
  send.mockReset();
  send.mockImplementation(async () => {
    await new Promise((r) => setTimeout(r, 1));
    return { ok: true, id: "re" };
  });
  creds.mockClear();
  db = fakeDb({ email_sends: [failed("a", "a@x.co"), failed("b", "b@x.co"), failed("c", "c@x.co", "credential")] });
});

describe("Retry failed emails", () => {
  it("two retries at once send each email once and issue one new login link", async () => {
    const [one, two] = await Promise.all([retryFailedEmails(null), retryFailedEmails(null)]);
    expect(send).toHaveBeenCalledTimes(2);
    expect(creds).toHaveBeenCalledTimes(1);
    expect(one.sent + two.sent).toBe(3);
  });
});
