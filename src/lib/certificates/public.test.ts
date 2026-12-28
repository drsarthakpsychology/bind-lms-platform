import { beforeEach, describe, expect, it, vi } from "vitest";

const h = vi.hoisted(() => ({ db: null as unknown }));
vi.mock("server-only", () => ({}));
vi.mock("@/lib/supabase/server", () => ({ createAdminClient: () => h.db }));
vi.mock("@/lib/auth/roster", () => ({ sendResendEmail: vi.fn(async () => ({ ok: true })), logEmailSend: vi.fn(async () => {}), PREVIEW_GATE: "" }));
vi.mock("@/lib/achievements/storage", () => ({ credentialDownloadUrl: vi.fn() }));
vi.mock("@/lib/app-api/push", () => ({ queuePush: () => undefined }));

import { verifyCertificate } from "@/lib/app-api/achievements";
import { BEFORE_DB_STEP, fakeDb, type FakeDb } from "./fake-db";
import { publicCredential } from "./public";
import { drainEmailQueue, loadCredential } from "./server";

const ID = "VIBHA-7K3M-9Q2P-XW4T";
const cred = (over: Record<string, unknown> = {}) => ({ id: "c", credential_id: ID, user_id: "u1", type: "certificate", status: "issued", kind: "provisional", student_name: "Aanya Rao", title: "T", expires_at: "2026-01-01T00:00:00Z", ...over });
const db = (c = cred(), owner: Record<string, unknown> = {}) => fakeDb({ credentials: [c], profiles: [{ id: "u1", email: "aanya@gmail.com", is_test: false, ...owner }] });
/** Reads of one table answer an error (every time, or only the first). */
function failing(d: FakeDb, table: string, error: { message: string; code?: string }, times = Infinity): FakeDb {
  const from = d.from;
  let n = 0;
  d.from = ((t: string) => (t === table && n++ < times ? { select: () => ({ eq: () => ({ maybeSingle: async () => ({ data: null, error }) }) }) } : from(t))) as never;
  return d;
}
const check = (d: FakeDb, id = ID) => publicCredential(d as never, id);

beforeEach(() => void vi.spyOn(console, "error").mockImplementation(() => undefined));

describe("the public check", () => {
  it("finds one, and says none only when the database answered", async () => {
    expect(await check(db())).toMatchObject({ state: "found", cred: { credential_id: ID } });
    expect(await check(db(), "VIBHA-0000-0000-0000")).toEqual({ state: "none" });
  });
  it("a failed read is failed, never none, and never the short read without an end date", async () => {
    // Only the first read fails: the short one would have worked and shown an ended certificate as good.
    expect(await check(failing(db(), "credentials", { message: "fetch failed" }, 1))).toEqual({ state: "failed" });
    expect(await check(failing(db(), "credentials", { code: "57014", message: "canceling statement due to statement timeout" }))).toEqual({ state: "failed" });
  });
  it("uses the short read only when the columns are not there yet", async () => {
    const d = fakeDb({ credentials: [cred({ user_id: null })] }, BEFORE_DB_STEP);
    expect((await loadCredential(d as never, ID))?.credential_id).toBe(ID);
  });
  it("never confirms a test account's or a deleted person's certificate", async () => {
    expect(await check(db(cred(), { is_test: true }))).toEqual({ state: "none" });
    expect(await check(db(cred(), { email: "e2e-1@gmail.com" }))).toEqual({ state: "none" });
    expect(await check(db(cred({ status: "revoked", revoke_reason: "[deleted]" })))).toEqual({ state: "none" });
    // Whose it is could not be read: not confirmed, and not denied.
    expect(await check(failing(db(), "profiles", { message: "fetch failed" }))).toEqual({ state: "failed" });
  });
  it("the app's check follows the same rules", async () => {
    h.db = db();
    expect(await verifyCertificate(ID.toLowerCase())).toMatchObject({ found: true, status: "expired" });
    h.db = db(cred(), { is_test: true });
    expect(await verifyCertificate(ID)).toMatchObject({ found: false, recipientName: null });
    h.db = failing(db(), "credentials", { message: "fetch failed" });
    await expect(verifyCertificate(ID)).rejects.toThrow("We could not check this just now");
  });
});

describe("the waiting certificate emails", () => {
  it("a read that failed leaves the email waiting; it is not cancelled", async () => {
    vi.stubEnv("RESEND_API_KEY", "re_test");
    const d = db();
    d.tables.certificate_email_queue = [{ id: "q1", credential_id: ID, user_id: "u1", recipient: "aanya@gmail.com", name: "Aanya", status: "queued", attempts: 0, sent_at: null, created_at: "2026-12-01T00:00:00Z" }];
    await drainEmailQueue(failing(d, "credentials", { message: "fetch failed" }) as never, null);
    expect(d.tables.certificate_email_queue[0].status).toBe("queued");
    vi.unstubAllEnvs();
  });
});
