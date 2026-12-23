import { beforeEach, expect, it, vi } from "vitest";

const h = vi.hoisted(() => ({ send: vi.fn() }));
vi.mock("server-only", () => ({}));
import { fakeDb, type FakeDb } from "@/lib/certificates/fake-db";
import { sendCredentialEmails } from "@/lib/auth/roster";
vi.mock("@/lib/auth/roster", async (orig) => {
  const real = await orig<typeof import("@/lib/auth/roster")>();
  return { ...real, sendCredentialEmails: vi.fn((emails: string[], deps: Parameters<typeof real.sendCredentialEmails>[1]) => real.sendCredentialEmails(emails, { ...deps, sendEmail: h.send })) };
});
import { correctAddress } from "./waiting";

let db: FakeDb;
const client = () => Object.assign(db, { auth: { admin: { updateUserById: async () => ({ error: null }) } } }) as never;
const tokens = () => db.tables.account_setup_tokens;

beforeEach(() => {
  vi.stubEnv("VERCEL_ENV", "production");
  h.send.mockReset().mockResolvedValue({ ok: true, id: "p" });
  vi.mocked(sendCredentialEmails).mockClear();
  db = fakeDb({
    profiles: [{ id: "u1", email: "wrong@x.co", role: "student" }],
    credential_invites: [{ id: "i1", email: "wrong@x.co", name: "Asha", setup_completed_at: null }],
    account_setup_tokens: [{ id: "t1", user_id: "u1", email: "wrong@x.co", used_at: null, revoked_at: null }],
    email_sends: [
      { id: "m1", recipient: "wrong@x.co", status: "pending", template_id: "credential", subject: "Set up" },
      { id: "m2", recipient: "wrong@x.co", status: "pending", template_id: "notification", subject: "OPD" },
    ],
    certificate_email_queue: [],
  });
});

it("cancels the link sent to the wrong inbox and sends one new one to the right address", async () => {
  expect(await correctAddress(client(), "u1", "Right@x.co", "me")).toEqual({ error: null });
  expect(tokens().find((t) => t.id === "t1")!.revoked_at).toBeTruthy();
  expect(tokens().filter((t) => !t.revoked_at)).toMatchObject([{ user_id: "u1", email: "right@x.co" }]);
  expect(h.send).toHaveBeenCalledTimes(1);
  expect(h.send.mock.calls[0][0]).toBe("right@x.co");
  // The login email that waited is replaced; the other one follows the person.
  expect(db.tables.email_sends.filter((m) => m.status === "pending")).toMatchObject([{ id: "m2", recipient: "right@x.co" }]);
});

it("sends no login link to someone who has set up already", async () => {
  db.tables.credential_invites[0].setup_completed_at = "2026-12-01T00:00:00Z";
  db.tables.account_setup_tokens = [];
  expect(await correctAddress(client(), "u1", "right@x.co")).toEqual({ error: null });
  expect(h.send).not.toHaveBeenCalled();
});

it("says so when the new link did not go out", async () => {
  h.send.mockResolvedValue({ ok: false, error: "The address does not exist." });
  expect((await correctAddress(client(), "u1", "right@x.co")).error).toMatch(/address is changed.*link did not go out/);
});
