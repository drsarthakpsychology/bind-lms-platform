import { createHmac } from "node:crypto";
import { beforeEach, describe, expect, it, vi } from "vitest";

const h = vi.hoisted(() => ({ updateError: null as { message: string } | null, updates: [] as unknown[] }));
vi.mock("@/lib/supabase/server", () => ({
  createAdminClient: () => ({
    from: () => ({
      update: (patch: unknown) => {
        h.updates.push(patch);
        const chain = { eq: () => chain, is: async () => ({ error: h.updateError }) };
        return chain;
      },
    }),
  }),
}));

import { POST } from "./route";

const secret = "whsec_" + Buffer.from("test-secret-key-123").toString("base64");
function req(body: string) {
  const id = "msg_1";
  const ts = String(Math.floor(Date.now() / 1000));
  const sig = "v1," + createHmac("sha256", Buffer.from(secret.replace(/^whsec_/, ""), "base64")).update(`${id}.${ts}.${body}`).digest("base64");
  return new Request("https://x.test/api/emails/resend", { method: "POST", body, headers: { "svix-id": id, "svix-timestamp": ts, "svix-signature": sig } });
}

beforeEach(() => {
  vi.stubEnv("RESEND_WEBHOOK_SECRET", secret);
  h.updateError = null;
  h.updates = [];
});

describe("Resend webhook", () => {
  const bounce = JSON.stringify({ type: "email.bounced", created_at: "2026-11-28T10:00:00Z", data: { email_id: "re_1" } });
  it("records a bounce", async () => {
    const r = await POST(req(bounce) as never);
    expect(r.status).toBe(200);
    expect(h.updates[0]).toEqual({ bounced_at: "2026-11-28T10:00:00Z" });
  });
  it("answers 500 when the database write fails, so the provider retries", async () => {
    h.updateError = { message: "connection reset" };
    const r = await POST(req(bounce) as never);
    expect(r.status).toBe(500);
  });
});
