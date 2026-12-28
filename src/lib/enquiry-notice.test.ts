import { beforeEach, describe, expect, it, vi } from "vitest";

const h = vi.hoisted(() => ({ after: [] as (() => Promise<void>)[], mail: [] as string[][], push: vi.fn(async () => {}), res: { ok: true } as { ok: boolean; error?: string }, full: [] as string[], free: "allowed" }));
vi.mock("server-only", () => ({}));
vi.mock("next/server", () => ({ after: (f: () => Promise<void>) => void h.after.push(f) }));
vi.mock("@/lib/app-api/admin-push", () => ({ pushNewEnquiry: h.push }));
vi.mock("@/lib/auth/roster", () => ({ PREVIEW_GATE: "preview", sendResendEmail: async (...a: string[]) => (h.mail.push(a), h.res) }));
vi.mock("@/lib/rate-limit", () => ({ rateLimitResult: async (key: string) => (h.full.includes(key) ? "limited" : h.free) }));

import { tellTeam } from "./enquiry-notice";
import { phoneOnlyEmail } from "./people/phone-only";

const PHONE = "+91 98765 43210";
const asked = { name: "Riya Shah", email: phoneOnlyEmail(PHONE), phone: PHONE, how: "online" as const, at: Date.parse("2026-12-28T20:35:00Z") };
const tell = async (over: object = {}) => {
  tellTeam({ ...asked, ...over });
  await Promise.all(h.after.splice(0).map((f) => f()));
};
const log = vi.spyOn(console, "error").mockImplementation(() => {});
beforeEach(() => {
  Object.assign(h, { after: [], mail: [], res: { ok: true }, full: [], free: "allowed" });
  h.push.mockClear();
  log.mockClear();
});

describe("the email to the team", () => {
  it("goes out after the answer, only to the school, with all that is needed to call", async () => {
    tellTeam(asked);
    expect(h.mail).toEqual([]);
    expect(h.after).toHaveLength(1);
    await h.after[0]!();
    expect(h.mail).toHaveLength(1);
    const [to, subject, text] = h.mail[0]!;
    expect(to).toBe("kavya@vibhapsychology.com");
    expect(subject).toBe("New request: Riya Shah");
    for (const x of ["Name: Riya Shah", `Phone: ${PHONE}`, "Wants to join: online", "29 December", "2:05"]) expect(text).toContain(x);
    expect(text).toMatch(/https?:\/\/\S+\/admin\/enquiries$/);
    expect(text).not.toMatch(/invalid|[–—]/);
    expect(h.push).toHaveBeenCalledTimes(1);
  });
  it("shows the email of somebody who gave one, and that somebody asked again", async () => {
    await tell({ email: "riya@gmail.com", again: true });
    expect(h.mail[0]![1]).toBe("Asked again: Riya Shah");
    expect(h.mail[0]![2]).toContain("Email: riya@gmail.com");
  });
  it("marks what may be a robot, and leaves the phone quiet", async () => {
    await tell({ suspicious: true });
    expect(h.mail[0]![1]).toBe("May be a robot: New request: Riya Shah");
    expect(h.push).not.toHaveBeenCalled();
  });
  it("cannot flood the inbox: past the limit one email says that more wait, then none", async () => {
    for (const [key, over] of [["team-mail:hour", {}], ["team-mail:day", {}], ["team-mail:suspicious", { suspicious: true }]] as const) {
      h.mail = [];
      h.full = [key];
      await tell(over);
      expect(h.mail.map((m) => m[1]), key).toEqual(["More requests are waiting"]);
      h.full.push("team-mail:more");
      await tell(over);
      expect(h.mail, key).toHaveLength(1);
    }
  });
  it("still goes when the counter does not answer", async () => {
    h.free = "unavailable";
    await tell();
    expect(h.mail).toHaveLength(1);
  });
  it("writes a failed email in the log, without the person; a preview site is no failure", async () => {
    h.res = { ok: false, error: "quota" };
    await tell();
    expect(log.mock.calls).toEqual([["[enquiry] email to the team not sent:", "quota"]]);
    h.res = { ok: false, error: "preview" };
    await tell();
    expect(log).toHaveBeenCalledTimes(1);
  });
});
