import { beforeEach, describe, expect, it, vi } from "vitest";

const saved = vi.hoisted(() => ({ rows: [] as unknown[], how: "saved", free: "allowed", keys: [] as [string, number][], full: "" }));
vi.mock("server-only", () => ({}));
vi.mock("@/lib/enquiry", () => ({ saveCallRequest: vi.fn(async (x: unknown) => (saved.rows.push(x), saved.how)) }));
vi.mock("./facts", () => ({ readFacts: async () => ({}), frontView: () => ({ whatsapp: "https://wa.me/919000000000", phone: { text: "+91 90000 00000", href: "tel:+919000000000" } }) }));
vi.mock("@/lib/rate-limit", () => ({ rateLimitResult: vi.fn(async (key: string, limit: number) => (saved.keys.push([key, limit]), saved.full && key.startsWith(saved.full) ? "limited" : saved.free)) }));

import { POST } from "@/app/api/front/call/route";
import { CALL } from "@/components/front/words";
import { readCall, tidyPhone, TRAP } from "./call-request";

describe("tidyPhone", () => {
  it.each([["9876543210", "+91 98765 43210"], ["098765 43210", "+91 98765 43210"], ["+91-98765-43210", "+91 98765 43210"], ["0091 9876543210", "+91 98765 43210"], ["919876543210", "+91 98765 43210"], ["+971 50 123 4567", "+971501234567"], ["+91 0 98765 43210", "+91 98765 43210"], ["+91-09876543210", "+91 98765 43210"], ["0091 098765 43210", "+91 98765 43210"], ["\u202a+91 98765\u201143210\u202c", "+91 98765 43210"], ["\u200e98765\u201343210", "+91 98765 43210"]])("%s", (a, b) => expect(tidyPhone(a)).toBe(b));
  it.each(["", "12345", "1234567890", "call me", "+91 98765", "+91 98765 432101", "+91 0 12345 67890", "+0123456789"])("refuses %s", (a) => expect(tidyPhone(a)).toBeNull());
});

const send = (body: Record<string, string>, headers: Record<string, string> = {}) => POST(new Request("https://vibhapsychology.com/api/front/call", { method: "POST", body: new URLSearchParams(body), headers: { accept: "application/json", host: "vibhapsychology.com", ...headers } }));
const good = { name: "Test Person", phone: "98765 43210", how: "online", [TRAP]: "" };

describe("Ask us to call you", () => {
  beforeEach(() => Object.assign(saved, { rows: [], how: "saved", free: "allowed", keys: [], full: "" }));
  it("keeps name, number and how they join, without an email", async () => {
    expect(await (await send(good)).json()).toEqual({ ok: true });
    expect(saved.rows).toEqual([{ name: "Test Person", phone: "+91 98765 43210", how: "online" }]);
  });
  it("keeps and marks a request whose hidden box was filled, and never thanks without keeping it", async () => {
    expect((await send({ ...good, [TRAP]: "http://x" })).status).toBe(200);
    expect(saved.rows).toEqual([{ name: "Test Person", phone: "+91 98765 43210", how: "online", suspicious: true }]);
    saved.full = "call-suspicious";
    const r = await send({ ...good, [TRAP]: "x".repeat(400) });
    expect(r.status).toBe(429);
    expect(await r.json()).toMatchObject({ ok: false, away: true });
    expect(saved.rows).toHaveLength(1);
    expect((await send(good)).status).toBe(200);
  });
  it("lets 60 an hour ask from one address, and one number three times a day", async () => {
    await send(good, { "x-forwarded-for": "10.0.0.1, 10.0.0.2" });
    expect(saved.keys).toEqual([["call:10.0.0.1", 60], ["call-number:919876543210", 3]]);
  });
  it("takes tags out of a name before it looks at its length", () => {
    expect(readCall({ ...good, name: "<Ravi>" })).toHaveProperty("fault.field", "name");
    expect(readCall({ ...good, name: "<b>Ravi</b>  Shah" })).toHaveProperty("input.name", "Ravi Shah");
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
    const r = await send(good);
    expect(r.status).toBe(429);
    expect(await r.json()).toEqual({ ok: false, away: true, error: CALL.tooMany });
  });
  it("answers a browser without a script with a page, and tells the truth when saving fails", async () => {
    const page = await send(good, { accept: "text/html" });
    expect(await page.text()).toContain("Thank you. Kavya will call you on a working day, 11 am to 5 pm.");
    saved.how = "away";
    const r = await send(good, { accept: "text/html" });
    expect(r.status).toBe(503);
    const html = await r.text();
    expect(html).toContain(CALL.away);
    expect(html).toContain('href="https://wa.me/919000000000"');
    expect(html).toContain('href="tel:+919000000000"');
  });
  it("database away: 503, and the way that still works", async () => {
    for (const s of [{ free: "unavailable" }, { free: "allowed", how: "away" }]) {
      Object.assign(saved, s);
      const r = await send(good);
      expect(r.status).toBe(503);
      expect(await r.json()).toEqual({ ok: false, away: true, error: CALL.away });
    }
  });
});
