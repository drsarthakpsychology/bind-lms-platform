import { beforeEach, describe, expect, it, vi } from "vitest";

const h = vi.hoisted(() => ({ send: vi.fn() }));
vi.mock("server-only", () => ({}));
vi.mock("@/lib/app-api/push", () => ({ queuePush: vi.fn() }));
vi.mock("@/lib/test-mode/server", () => ({ sandboxRecipients: async (ids: string[]) => ids }));
vi.mock("@/lib/auth/roster", async (orig) => ({ ...(await orig<typeof import("@/lib/auth/roster")>()), sendResendEmail: h.send }));
import { fakeDb, type FakeDb } from "@/lib/certificates/fake-db";
let db: FakeDb;
vi.mock("@/lib/supabase/server", () => ({ createAdminClient: () => db }));
import { SKIPPED_BOUNCED } from "@/lib/email/suppress";
import { emailCustomCertificate, notifyCredential } from "./notify";

const badge = (email: string) => notifyCredential({ userId: "u1", email, name: "Asha", type: "badge", title: "First case", credentialId: "c1" });
const row = (r: string) => db.tables.email_sends.filter((x) => x.recipient === r && x.id !== "old");

beforeEach(() => {
  vi.stubEnv("VERCEL_ENV", "production");
  h.send.mockReset().mockResolvedValue({ ok: true, id: "p" });
  db = fakeDb({ notifications: [], email_sends: [{ id: "old", recipient: "gone@x.co", status: "sent", subject: "x", complained_at: new Date().toISOString() }] });
});

describe("badge and certificate emails", () => {
  it("skip an address that bounced or marked us as spam, say so in the log, and the bell still rings", async () => {
    await badge("gone@x.co");
    const r = await emailCustomCertificate({ userId: null, email: "gone@x.co", name: "Asha", title: "T", credentialId: "c2-00000000", issuedOn: "2026-12-01", paragraph: null, pdf: Buffer.from("x"), sentBy: null });
    expect(h.send).not.toHaveBeenCalled();
    expect(r).toEqual({ sent: false, error: SKIPPED_BOUNCED });
    expect(row("gone@x.co").map((x) => [x.status, x.error_reason])).toEqual([["failed", SKIPPED_BOUNCED], ["failed", SKIPPED_BOUNCED]]);
    expect(db.tables.notifications).toHaveLength(1);
  });
  it("still go to a good address", async () => {
    await badge("asha@x.co");
    expect(h.send).toHaveBeenCalledTimes(1);
    expect(row("asha@x.co")[0]).toMatchObject({ status: "sent" });
  });
});
