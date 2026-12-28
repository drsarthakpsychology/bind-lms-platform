// @vitest-environment node
/** The page about the number in the app's guard and on the website, Continue, and the admin's switch: the real routes on an in-memory database. */
import { beforeEach, describe, expect, it, vi } from "vitest";
import { G, resetGuard } from "@/lib/app-api/test-guard";
import { ADMIN_TOKEN, STUDENT_ID, STUDENT_TOKEN, appReq, noParams, params, read } from "@/lib/app-api/test-kit";

const w = vi.hoisted(() => ({ ended: false, test: null as unknown, starts: null as string | null, told: vi.fn(async (_i: Record<string, unknown>) => undefined) }));
vi.mock("@/lib/notify/doubts", () => ({ notifyAdminsOfDoubt: w.told }));
vi.mock("server-only", () => ({}));
vi.mock("next/cache", () => ({ revalidatePath: () => undefined }));
vi.mock("@/lib/supabase/server", async () => (await import("@/lib/app-api/test-guard")).supabaseMock());
vi.mock("@/lib/app-api/supabase", async () => (await import("@/lib/app-api/test-guard")).statelessMock());
vi.mock("@/lib/flags", async () => (await import("@/lib/app-api/test-guard")).flagsMock());
vi.mock("@/lib/access/blocks", async () => (await import("@/lib/app-api/test-guard")).blocksMock());
vi.mock("@/lib/rate-limit", async () => (await import("@/lib/app-api/test-guard")).rateMock());
vi.mock("@/lib/rate-limit-fast", async () => (await import("@/lib/app-api/test-guard")).fastRateMock());
vi.mock("@/lib/cohorts/ended", () => ({ isEndedOnly: async () => w.ended }));
vi.mock("@/lib/cohorts/joining", async (orig) => ({ ...(await orig<object>()), waitingUntil: async () => w.starts }));
vi.mock("@/lib/test-mode/server", () => ({ scopeForProfile: async () => w.test }));

import { POST as hide } from "@/app/api/app/v1/admin/students/[id]/team-number/route";
import { GET as me } from "@/app/api/app/v1/me/route";
import { POST as go } from "@/app/api/app/v1/me/number/route";
import { clearDeviceCache } from "@/lib/app-api/devices";
import { requireAppUser } from "@/lib/app-api/guard";
import { ApiFail } from "@/lib/app-api/respond";
import { POST as decide } from "@/app/api/app/v1/admin/doubts/[id]/number/route";
import { POST as reason } from "@/app/api/app/v1/me/number/reason/route";
import { forgetNumberCheck, forgetOldApps, numberForPage, numbersSettled, unseen } from "./store";

type Row = Record<string, unknown>;
const NEW_APP = { "x-app-can": "number" };
const table = (t: string) => G.db.tables[t] as Row[];
const mine = () => table("profiles").find((p) => p.id === STUDENT_ID)!;
const sharing = () => table("clinic_phone_sharing").find((p) => p.user_id === STUDENT_ID);
const ask = async () => (await read(await me(appReq("/me", { token: STUDENT_TOKEN }), noParams))).data.numberAsk;
const press = async (number: string, team = true) => read(await go(appReq("/me/number", { method: "POST", token: STUDENT_TOKEN, headers: NEW_APP, body: { number, team } }), noParams));
const flip = async (hidden: boolean, token = ADMIN_TOKEN) => read(await hide(appReq("/admin/students/x/team-number", { method: "POST", token, body: { hidden } }), params({ id: STUDENT_ID })));
async function open(path: string, headers: Record<string, string> = NEW_APP, method = "GET") {
  try {
    await requireAppUser(appReq(path, { method, token: STUDENT_TOKEN, headers }));
    return "ok";
  } catch (e) {
    return e instanceof ApiFail ? e.code : String(e);
  }
}
const world = (missing: string[] = []) => {
  resetGuard({ clinic_phone_sharing: [], clinic_attendance: [], student_details: [], prep_mock_attempts: [], admin_audit_log: [], doubts: [], notifications: [] }, missing);
  G.db.unique.doubts = [["id"]];
  Object.assign(mine(), { mobile_number: "9876543210", mobile_prompt_skipped_at: null });
  clearDeviceCache();
  forgetNumberCheck();
};
beforeEach(() => {
  Object.assign(w, { ended: false, test: null, starts: null });
  w.told.mockClear();
  world();
});

describe("the page about the number", () => {
  it("a stored number: once, then never again; an old yes or no changes nothing", async () => {
    table("clinic_phone_sharing").push({ user_id: STUDENT_ID, share: true, told_at: null, hidden_at: null });
    expect(await ask()).toEqual({ why: "told", hidden: false });
    expect(await open("/home")).toBe("number_needed");
    const r = await press("98765 43210");
    expect(r.data).toMatchObject({ mobileNumber: "9876543210", numberAsk: null });
    expect(sharing()!.told_at).toEqual(expect.any(String));
    expect(await open("/home")).toBe("ok");
  });

  it("no number: also for those who pressed Later; a wrong one is refused, one from abroad is taken", async () => {
    Object.assign(mine(), { mobile_number: null, mobile_prompt_skipped_at: "2026-12-01T00:00:00Z" });
    expect(await ask()).toEqual({ why: "missing", hidden: false });
    expect((await press("12345")).status).toBe(400);
    expect(sharing()?.told_at ?? null).toBeNull();
    expect(await open("/home")).toBe("number_needed");
    expect((await press("+65 9123 4567")).data).toMatchObject({ mobileNumber: "+6591234567", numberAsk: null });
  });

  it("words without a team are not the words about the team: in the full course the page comes before any number shows", async () => {
    Object.assign(mine(), { mobile_number: null, scope: "lectures_only" });
    expect(await ask()).toEqual({ why: "missing", hidden: false });
    expect((await press("9876543210", false)).data.numberAsk).toBeNull();
    expect(sharing()?.told_at ?? null).toBeNull();
    // Even if a page said it by mistake.
    await press("9876543210", true);
    expect(sharing()?.told_at ?? null).toBeNull();
    mine().scope = "full";
    forgetNumberCheck();
    expect(await ask()).toEqual({ why: "told", hidden: false });
    // The page without a team was open while the scope changed: still nothing agreed.
    expect((await press("9876543210", false)).data.numberAsk).toEqual({ why: "told", hidden: false });
    expect((await press("9876543210", true)).data.numberAsk).toBeNull();
  });

  it("an older app that opens is written down, so the team reads why there is no number; it is told nothing and shows nothing", async () => {
    await open("/me");
    expect(sharing()).toBeUndefined();
    forgetOldApps();
    await open("/home", {});
    expect(sharing()).toBeUndefined();
    await open("/me", {});
    await new Promise((r) => setTimeout(r, 0));
    expect(sharing()).toMatchObject({ old_app_at: expect.any(String) });
    expect(sharing()!.told_at ?? null).toBeNull();
    // The website, a newer app, or the page itself: the mark goes.
    const visit = () => numberForPage({ id: STUDENT_ID, role: "student", scope: "full", mobile_number: "9876543210" }, { pathname: "/dashboard", dest: "document", referer: null });
    for (const come of [visit, () => open("/home"), () => press("9876543210")]) {
      sharing()!.old_app_at = "2026-12-27T00:00:00Z";
      await come();
      await new Promise((r) => setTimeout(r, 0));
      expect(sharing()!.old_app_at).toBeNull();
    }
  });

  it("an older app is never stopped, and nothing that sends work, scans or is open as work", async () => {
    expect(await open("/home", {})).toBe("ok");
    expect(await open("/home", { "x-app-can": "photo" })).not.toBe("number_needed");
    expect(await open("/home", { "x-app-can": "photo, number" })).toBe("number_needed");
    for (const p of ["/me", "/clinic/today", "/study/a", "/lectures/a"]) expect(await open(p)).toBe("ok");
    expect(await open("/doubts", NEW_APP, "POST")).toBe("ok");
  });

  it("not in a class that runs, not after the course, not before the first day, not the test student", async () => {
    table("clinic_attendance").push({ id: "a", user_id: STUDENT_ID, in_at: new Date(Date.now() - 3_600_000).toISOString(), out_at: null });
    expect(await ask()).toBeNull();
    table("clinic_attendance")[0]!.out_at = new Date().toISOString();
    expect(await ask()).not.toBeNull();
    for (const x of [{ ended: true }, { test: { as: "student" } }]) {
      Object.assign(w, { ended: false, test: null }, x);
      expect(await ask()).toBeNull();
    }
  });

  it("before the database step nobody with a number is asked, and Continue still keeps a new one", async () => {
    world(["clinic_phone_sharing"]);
    expect(await ask()).toBeNull();
    mine().mobile_number = null;
    forgetNumberCheck();
    expect(await ask()).toEqual({ why: "missing", hidden: false });
    expect((await press("9876543210")).data).toMatchObject({ mobileNumber: "9876543210", numberAsk: null });
  });

  it("the website: a new visit is asked, a page that refreshes itself or marks attendance waits", async () => {
    const p = { id: STUDENT_ID, role: "student", scope: "full", mobile_number: "9876543210" };
    expect(await numberForPage(p, { pathname: "/dashboard", dest: "document", referer: null })).toMatchObject({ why: "told", wait: false });
    expect(await numberForPage(p, { pathname: "/doubts", dest: "empty", referer: "https://x.in/doubts" })).toMatchObject({ wait: true });
    expect(await numberForPage(p, { pathname: "/attendance/scan", dest: "document", referer: null })).toMatchObject({ wait: true });
  });
});

describe("a reason instead of Continue", () => {
  const tell = async (number: string) => read(await reason(appReq("/me/number/reason", { method: "POST", token: STUDENT_TOKEN, headers: NEW_APP, body: { number, reason: "Somebody there calls me at night", clientId: "one-reason-1" } }), noParams));
  const choose = async (keep: boolean) => read(await decide(appReq("/admin/doubts/x/number", { method: "POST", token: ADMIN_TOKEN, body: { keep } }), params({ id: String(table("doubts")[0]!.id) })));

  it("they go on at once, it is hidden at once, and he hears of it once, privately", async () => {
    expect((await tell("9876543210")).data.numberAsk).toBeNull();
    expect((await tell("9876543210")).ok).toBe(true);
    expect(await open("/home")).toBe("ok");
    expect(sharing()).toMatchObject({ hidden_at: expect.any(String), told_at: null, asked_doubt: table("doubts")[0]!.id });
    expect(table("doubts")).toMatchObject([{ kind: "complaint", status: "open", user_id: STUDENT_ID }]);
    // One notice, of the kind that shows neither the name nor the words on a locked phone.
    expect(w.told.mock.calls.map((c) => [c[0].doubtId, c[0].kind])).toEqual([[table("doubts")[0]!.id, "complaint"]]);
  });

  it("when hiding failed after the message was written, the next try hides it and tells him, once", async () => {
    const from = G.db.from;
    G.db.from = ((t: string) => {
      const q = from(t) as unknown as Record<string, unknown>;
      return t === "clinic_phone_sharing" ? Object.assign(q, { upsert: async () => ({ error: { message: "down" } }) }) : q;
    }) as unknown as typeof from;
    const first = await tell("9876543210");
    G.db.from = from;
    expect([first.ok, w.told.mock.calls.length]).toEqual([false, 0]);
    await tell("9876543210");
    await tell("9876543210");
    expect(sharing()!.hidden_at).toEqual(expect.any(String));
    expect(w.told).toHaveBeenCalledTimes(1);
  });

  it("without a complete number they are asked only for that, and no team is named", async () => {
    mine().mobile_number = null;
    expect((await tell("123")).data.numberAsk).toEqual({ why: "missing", hidden: true });
    expect((await press("9876543210")).data.numberAsk).toBeNull();
    expect(sharing()!.told_at).toBeNull();
  });

  it("Keep hidden: decided, nothing waits, they are not asked again", async () => {
    await tell("9876543210");
    expect((await choose(true)).ok).toBe(true);
    expect(sharing()).toMatchObject({ hidden_at: expect.any(String), asked_doubt: null });
    expect(table("doubts")[0]!.status).toBe("solved");
    expect(await ask()).toBeNull();
    expect((await choose(false)).status).toBe(409);
  });

  it("Show it: the page comes first, and until then nobody sees it", async () => {
    await tell("9876543210");
    await choose(false);
    expect(sharing()).toMatchObject({ hidden_at: null, told_at: null, asked_doubt: null });
    expect(await ask()).toEqual({ why: "told", hidden: false });
  });
});

describe("the admin hides one number", () => {
  it("the student goes on without the page; shown again, the page comes first", async () => {
    expect((await flip(true)).data).toEqual({ ready: true, hidden: true, told: false, asked: null });
    expect(await ask()).toBeNull();
    expect(table("admin_audit_log")).toHaveLength(1);
    mine().mobile_number = null;
    forgetNumberCheck();
    // Without any number he is still asked for one, and is not told that the team sees it.
    expect(await ask()).toEqual({ why: "missing", hidden: true });
    await press("9876543210");
    expect(sharing()!.told_at).toBeNull();
    expect((await flip(false)).data).toEqual({ ready: true, hidden: false, told: false, asked: null });
    expect(await ask()).toEqual({ why: "told", hidden: false });
  });

  it("only the Super Admin", async () => {
    expect((await flip(true, STUDENT_TOKEN)).status).toBe(403);
    expect(table("clinic_phone_sharing")).toEqual([]);
  });

  it("counts who has not seen the page", async () => {
    table("clinic_phone_sharing").push({ user_id: "a", told_at: "2026-12-27T00:00:00Z", hidden_at: null }, { user_id: "b", told_at: null, hidden_at: "2026-12-27T00:00:00Z" });
    const r = (id: string, over = {}) => ({ id, account: "active", mobile: "9876543210", scope: "full", ...over });
    const settled = (await numbersSettled())!;
    expect([r("a"), r("b"), r("c"), r("d", { mobile: null }), r("e", { scope: "lectures_only" })].filter((x) => unseen(x, settled)).map((x) => x.id)).toEqual(["c"]);
  });
});
