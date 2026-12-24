// @vitest-environment node
/** The photo gate in the app's API guard, who may see a picture, and what the admin may do: the real routes on an in-memory database. */
import { beforeEach, describe, expect, it, vi } from "vitest";
import { G, resetGuard } from "@/lib/app-api/test-guard";
import { ADMIN_TOKEN, STUDENT_ID, STUDENT_TOKEN, appReq, noParams, params, read } from "@/lib/app-api/test-kit";

const h = vi.hoisted(() => ({ files: new Map<string, Uint8Array>(), down: false }));

vi.mock("server-only", () => ({}));
vi.mock("next/cache", () => ({ revalidatePath: () => undefined }));
vi.mock("@/lib/supabase/server", () => ({
  createAdminClient: () => ({
    from: (t: string) => G.db.from(t),
    storage: {
      from: () => ({
        upload: async (p: string, b: Uint8Array) => (h.down ? { error: { message: "down" } } : (h.files.set(p, b), { error: null })),
        remove: async (ps: string[]) => (ps.forEach((p) => h.files.delete(p)), { error: null }),
        download: async (p: string) => (h.files.has(p) ? { data: new Blob([h.files.get(p) as BlobPart]), error: null } : { data: null, error: { message: "none" } }),
      }),
    },
  }),
  createClient: async () => ({ from: (t: string) => G.db.from(t) }),
}));
vi.mock("@/lib/app-api/supabase", async () => (await import("@/lib/app-api/test-guard")).statelessMock());
vi.mock("@/lib/flags", async () => (await import("@/lib/app-api/test-guard")).flagsMock());
vi.mock("@/lib/access/blocks", async () => (await import("@/lib/app-api/test-guard")).blocksMock());
vi.mock("@/lib/rate-limit", async () => (await import("@/lib/app-api/test-guard")).rateMock());
vi.mock("@/lib/rate-limit-fast", async () => (await import("@/lib/app-api/test-guard")).fastRateMock());
vi.mock("@/lib/cohorts/ended", () => ({ isEndedOnly: async () => false }));
vi.mock("@/lib/test-mode/server", () => ({ scopeForProfile: async () => null }));
vi.mock("./image", () => ({ cleanPhoto: async () => ({ ok: true, full: Buffer.from("full"), small: Buffer.from("small") }) }));

import { clearDeviceCache } from "@/lib/app-api/devices";
import { requireAppUser } from "@/lib/app-api/guard";
import { ApiFail } from "@/lib/app-api/respond";
import { GET as picture, PUT as put } from "@/app/api/app/v1/people/[id]/photo/route";
import { GET as index } from "@/app/api/app/v1/people/photos/route";
import { POST as later } from "@/app/api/app/v1/me/photo/later/route";
import { POST as again } from "@/app/api/app/v1/admin/people/[key]/photo-again/route";
import { forgetPhotoCheck, photoForPage } from "./store";

const MATE = "33333333-3333-4333-8333-333333333333";
const OTHER = "44444444-4444-4444-8444-444444444444";
const NEW_APP = { "x-app-can": "photo" };
const image = "a".repeat(200);
const pic = (id: string) => ({ user_id: id, path: `${id}/v1`, version: "v1", ask_again_at: null, later_on: null, later_count: 0 });

async function open(path: string, headers: Record<string, string> = NEW_APP, method = "GET") {
  try {
    await requireAppUser(appReq(path, { method, token: STUDENT_TOKEN, headers }));
    return "ok";
  } catch (e) {
    return e instanceof ApiFail ? e.code : String(e);
  }
}

beforeEach(() => {
  resetGuard({
    profile_photos: [pic(MATE), pic(OTHER)],
    clinic_team_members: [
      { cohort_id: "c", team_id: "t1", user_id: STUDENT_ID },
      { cohort_id: "c", team_id: "t1", user_id: MATE },
      { cohort_id: "c", team_id: "t2", user_id: OTHER },
    ],
    clinic_opd_pairs: [],
    prep_mock_attempts: [],
    admin_audit_log: [],
  });
  h.files.clear();
  for (const id of [MATE, OTHER]) for (const s of ["", "-s"]) h.files.set(`${id}/v1${s}.jpg`, Buffer.from(`pic${s}`));
  h.down = false;
  clearDeviceCache();
  forgetPhotoCheck();
});

describe("the app's API without a photo", () => {
  it("answers photo_needed to a new app, and lets an old app carry on", async () => {
    expect(await open("/home")).toBe("photo_needed");
    expect(await open("/home", {})).toBe("ok");
  });
  it("never stops the account, a scan, sending work or an exam", async () => {
    for (const p of ["/me", "/clinic/today", "/prep/mock"]) expect(await open(p)).toBe("ok");
    for (const p of ["/clinic/scan", "/save", "/assignments/a/uploads"]) expect(await open(p, NEW_APP, "POST")).toBe("ok");
  });
  it("asks nobody while the database step has not been run", async () => {
    resetGuard({}, ["profile_photos"]);
    expect(await open("/home")).toBe("ok");
  });
  it("opens once the photo is in", async () => {
    const r = await read(await put(appReq(`/people/${STUDENT_ID}/photo`, { method: "PUT", token: STUDENT_TOKEN, headers: NEW_APP, body: { image } }), params({ id: STUDENT_ID })));
    expect(r.ok).toBe(true);
    expect(await open("/home")).toBe("ok");
  });
  it("a failed upload keeps nothing, says so, and lets them carry on for today", async () => {
    h.down = true;
    const r = await read(await put(appReq(`/people/${STUDENT_ID}/photo`, { method: "PUT", token: STUDENT_TOKEN, body: { image } }), params({ id: STUDENT_ID })));
    expect(r.status).toBe(500);
    expect(await open("/home")).toBe("photo_needed");
    expect((await read(await later(appReq("/me/photo/later", { method: "POST", token: STUDENT_TOKEN, body: {} }), noParams))).ok).toBe(true);
    expect(await open("/home")).toBe("ok");
  });
});

describe("the website's pages", () => {
  const me = { id: STUDENT_ID, role: "student", scope: "full" };
  const visit = (pathname: string) => photoForPage(me, { pathname, dest: "document", referer: null });
  it("asks on a normal page and waits on the scan page", async () => {
    expect(await visit("/dashboard")).toEqual({ ask: { why: "first" }, wait: false });
    expect((await visit("/attendance/scan"))?.wait).toBe(true);
  });
  it("an exam waits only while one of theirs is open", async () => {
    expect((await visit("/prep/mock/full"))?.wait).toBe(false);
    G.db.tables.prep_mock_attempts.push({ id: "m", user_id: STUDENT_ID, submitted_at: null });
    expect((await visit("/prep/mock/full"))?.wait).toBe(true);
  });
});

describe("who sees and changes a picture", () => {
  const get = async (token: string, id: string) => (await picture(appReq(`/people/${id}/photo`, { token }), params({ id }))).status;
  it("a student: their team's, never another student's; an admin: everyone's", async () => {
    expect(await get(STUDENT_TOKEN, MATE)).toBe(200);
    expect(await get(STUDENT_TOKEN, OTHER)).toBe(404);
    expect(await get(ADMIN_TOKEN, OTHER)).toBe(200);
    expect(await get("", MATE)).toBe(401);
    const mine = await read(await index(appReq("/people/photos", { token: STUDENT_TOKEN }), noParams));
    expect(Object.keys(mine.data.photos)).toEqual([MATE]);
  });
  it("a student cannot change someone else's photo or ask for a clearer one", async () => {
    expect((await put(appReq(`/people/${MATE}/photo`, { method: "PUT", token: STUDENT_TOKEN, body: { image } }), params({ id: MATE }))).status).toBe(403);
    expect((await again(appReq(`/admin/people/${MATE}/photo-again`, { method: "POST", token: STUDENT_TOKEN, body: {} }), params({ key: MATE }))).status).toBe(403);
  });
  it("an admin adds one, then asks for a clearer one: the old stays until the new is in, then goes", async () => {
    const admin = (id: string) => put(appReq(`/people/${id}/photo`, { method: "PUT", token: ADMIN_TOKEN, body: { image } }), params({ id }));
    expect((await admin(STUDENT_ID)).status).toBe(200);
    expect(await open("/home")).toBe("ok");
    expect((await again(appReq(`/admin/people/${STUDENT_ID}/photo-again`, { method: "POST", token: ADMIN_TOKEN, body: {} }), params({ key: STUDENT_ID }))).status).toBe(200);
    expect(await open("/home")).toBe("photo_needed");
    const mine = () => [...h.files.keys()].filter((k) => k.startsWith(STUDENT_ID));
    const old = mine();
    expect(old).toHaveLength(2);
    expect((await admin(STUDENT_ID)).status).toBe(200);
    expect(mine()).toHaveLength(2);
    expect(mine()).not.toEqual(old);
    expect(await open("/home")).toBe("ok");
  });
});
