import { beforeEach, describe, expect, it, vi } from "vitest";

const saved = vi.hoisted(() => ({ rows: [] as unknown[], how: "saved", free: "allowed" }));
vi.mock("server-only", () => ({}));
vi.mock("@/lib/enquiry", () => ({ saveCallRequest: vi.fn(async (x: unknown) => (saved.rows.push(x), saved.how)) }));
vi.mock("./facts", () => ({ readFacts: async () => ({}), frontView: () => ({ phone: { text: "+91 90000 00000" } }) }));
vi.mock("@/lib/rate-limit", () => ({ rateLimitResult: vi.fn(async () => saved.free) }));

import { POST } from "@/app/api/front/call/route";
import { readCall, tidyPhone } from "./call-request";

describe("tidyPhone", () => {
  it.each([["9876543210", "+91 98765 43210"], ["098765 43210", "+91 98765 43210"], ["+91-98765-43210", "+91 98765 43210"], ["0091 9876543210", "+91 98765 43210"], ["919876543210", "+91 98765 43210"], ["+971 50 123 4567", "+971501234567"]])("%s", (a, b) => expect(tidyPhone(a)).toBe(b));
  it.each(["", "12345", "1234567890", "call me", "+91 98765"])("refuses %s", (a) => expect(tidyPhone(a)).toBeNull());
});

const send = (body: Record<string, string>, headers: Record<string, string> = {}) => POST(new Request("https://vibhapsychology.com/api/front/call", { method: "POST", body: new URLSearchParams(body), headers: { accept: "application/json", host: "vibhapsychology.com", ...headers } }));
const good = { name: "Test Person", phone: "98765 43210", how: "online", website: "" };

describe("Ask us to call you", () => {
  beforeEach(() => Object.assign(saved, { rows: [], how: "saved", free: "allowed" }));
  it("keeps name, number and how they join, without an email", async () => {
    expect(await (await send(good)).json()).toEqual({ ok: true });
    expect(saved.rows).toEqual([{ name: "Test Person", phone: "+91 98765 43210", how: "online" }]);
  });
  it("thanks a robot and keeps nothing", async () => {
    expect((await send({ ...good, website: "http://x" })).status).toBe(200);
    expect(saved.rows).toEqual([]);
  });
  it("says which box is wrong", async () => {
    expect(readCall({ ...good, name: " " })).toHaveProperty("fault.field", "name");
    const r = await send({ ...good, phone: "12" });
    expect(r.status).toBe(400);
    expect(await r.json()).toMatchObject({ ok: false, field: "phone" });
  });
  it("refuses other websites and too many tries", async () => {
    expect((await send(good, { origin: "https://evil.example" })).status).toBe(403);
    expect((await send(good, { origin: "https://vibhapsychology.com" })).status).toBe(200);
    saved.free = "limited";
    expect((await send(good)).status).toBe(429);
  });
  it("answers a browser without a script with a page, and tells the truth when saving fails", async () => {
    const page = await send(good, { accept: "text/html" });
    expect(await page.text()).toContain("Thank you. Kavya will call you.");
    saved.how = "away";
    const r = await send(good, { accept: "text/html" });
    expect(r.status).toBe(503);
    expect(await r.text()).toContain("Please write on WhatsApp");
  });
  it("database away: 503, and the way that still works", async () => {
    for (const s of [{ free: "unavailable" }, { free: "allowed", how: "away" }]) {
      Object.assign(saved, s);
      const r = await send(good);
      expect(r.status).toBe(503);
      expect(await r.json()).toEqual({ ok: false, away: true, error: "That did not send. Please write on WhatsApp, or call" });
    }
  });
});
