import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { G, resetGuard } from "@/lib/app-api/test-guard";
import { ADMIN_ID, DEVICE, STUDENT_ID, appReq, noParams, params, profileRow, read } from "@/lib/app-api/test-kit";

vi.mock("server-only", () => ({}));
vi.mock("next/cache", () => ({ revalidatePath: () => undefined, unstable_cache: (fn: unknown) => fn }));
vi.mock("next/server", async (orig) => ({ ...(await orig<typeof import("next/server")>()), after: (fn: () => unknown) => void fn() }));
vi.mock("@/lib/supabase/server", async () => (await import("@/lib/app-api/test-guard")).supabaseMock());
vi.mock("@/lib/app-api/supabase", async () => (await import("@/lib/app-api/test-guard")).statelessMock());
vi.mock("@/lib/flags", async () => (await import("@/lib/app-api/test-guard")).flagsMock());
vi.mock("@/lib/access/blocks", async () => (await import("@/lib/app-api/test-guard")).blocksMock());
vi.mock("@/lib/rate-limit", async () => (await import("@/lib/app-api/test-guard")).rateMock());
vi.mock("@/lib/rate-limit-fast", async () => (await import("@/lib/app-api/test-guard")).fastRateMock());
vi.mock("@/lib/app-api/push", () => ({ queuePush: () => undefined }));

import { clearDeviceCache } from "@/lib/app-api/devices";
import { GET as page } from "./team/route";
import { PUT as share } from "./team/share/route";
import { POST as post } from "./team/updates/route";
import { DELETE as del, PATCH as edit } from "./team/updates/[id]/route";
import { POST as reply } from "./team/updates/[id]/replies/route";
import { GET as adminList } from "./admin/team-updates/route";
import { DELETE as adminRemoveUpdate } from "./admin/team-updates/[id]/route";
import { POST as adminReply } from "./admin/team-updates/[id]/replies/route";
import { DELETE as adminRemoveReply } from "./admin/team-updates/replies/[id]/route";
import { POST as markOne } from "./admin/sessions/[id]/attendance/route";
import { POST as markBulk } from "./admin/sessions/[id]/attendance/bulk/route";
import { POST as markFull } from "./admin/sessions/[id]/attendance/full/route";
import { POST as markOnTime } from "./admin/sessions/[id]/attendance/on-time/route";
import { POST as checkOutAll } from "./admin/sessions/[id]/attendance/check-out-all/route";

const COHORT = "c0c0c0c0-0000-4000-8000-000000000001";
const TEAM_A = "aaaaaaaa-0000-4000-8000-000000000001";
const TEAM_B = "bbbbbbbb-0000-4000-8000-000000000002";
const sid = (i: number) => `5a5a5a5a-0000-4000-8000-${String(i).padStart(12, "0")}`;
const LEAD = sid(1);
const MATE = sid(2);
const LEAD_B = sid(3);
const OTHER = sid(4);
/** STUDENT_ID is a plain member of team A. */
const NOW = Date.parse("2026-12-23T04:00:00Z");
const tok = (name: string) => `${Buffer.from(name).toString("base64url")}xxxxxxxxxx.${Buffer.from(JSON.stringify({ exp: Math.floor(NOW / 1000) + 3 * 86400 })).toString("base64url")}.sig`;
const WHO = { me: STUDENT_ID, lead: LEAD, mate: MATE, leadB: LEAD_B, other: OTHER, admin: ADMIN_ID } as const;
type Who = keyof typeof WHO;
const T = Object.fromEntries(Object.keys(WHO).map((k) => [k, tok(k)])) as Record<Who, string>;

type Row = Record<string, unknown>;
const table = (t: string) => (G.db.tables[t] ?? []) as Row[];

function seed(missing: string[] = []) {
  const students = [STUDENT_ID, LEAD, MATE, LEAD_B, OTHER];
  const names = ["Meera", "Lata", "Nikhil", "Bina", "Omar"];
  resetGuard(
    {
      profiles: [
        ...students.map((id, i) => (id === STUDENT_ID ? profileRow({ name: names[i], mobile_number: "9000000000" }) : profileRow({ id, email: `s${i}@example.com`, name: names[i], mobile_number: `900000000${i}` }))),
        profileRow({ id: ADMIN_ID, email: "owner@example.com", name: "Owner", role: "admin" }),
      ],
      app_devices: [...students, ADMIN_ID].map((u, i) => ({ id: `d${i}`, user_id: u, device_id: DEVICE, name: "Phone", platform: "android", push_token: null, active: true, activated_at: "2026-11-01T00:00:00.000Z", last_seen_at: null })),
      cohorts: [{ id: COHORT, name: "Cohort 2", created_at: "2026-10-01T00:00:00Z" }],
      cohort_members: students.map((u) => ({ cohort_id: COHORT, user_id: u, added_at: "2026-11-01T00:00:00Z" })),
      clinic_opd_settings: [],
      clinic_teams: [
        { id: TEAM_A, cohort_id: COHORT, batch: "morning", name: "Team A", position: 0, lead_id: LEAD, created_at: "2026-11-01T00:00:00Z", archived_at: null },
        { id: TEAM_B, cohort_id: COHORT, batch: "evening", name: "Team B", position: 1, lead_id: LEAD_B, created_at: "2026-11-01T00:00:00Z", archived_at: null },
      ],
      clinic_team_members: [
        ...[STUDENT_ID, LEAD, MATE].map((u) => ({ cohort_id: COHORT, user_id: u, team_id: TEAM_A })),
        ...[LEAD_B, OTHER].map((u) => ({ cohort_id: COHORT, user_id: u, team_id: TEAM_B })),
      ],
      clinic_phone_sharing: [],
      clinic_team_updates: [],
      clinic_team_replies: [],
      notifications: [],
    },
    missing,
  );
  for (const [k, id] of Object.entries(WHO)) G.users[T[k as Who]] = { id, email: `${k}@example.com` };
}

const get = (who: Who, path = "/clinic/team", fn: (r: Request, c: never) => Promise<Response> = page) => fn(appReq(path, { token: T[who] }), noParams as never).then(read);
const send = (fn: (r: Request, c: never) => Promise<Response>, who: Who, body: unknown, method = "POST", p?: Record<string, string>) =>
  fn(appReq("/clinic/team", { token: T[who], body, method }), (p ? params(p) : noParams) as never).then(read);
const write = (who: Who, text: string) => send(post, who, { text });
const lastUpdate = () => String(table("clinic_team_updates").at(-1)!.id);
const answer = (who: Who, id: string, text: string, memberId?: string) => send(reply, who, { text, ...(memberId ? { memberId } : {}) }, "POST", { id });
const texts = (data: { updates: { text: string; replies: { text: string }[] }[] }) => data.updates.map((u) => [u.text, ...u.replies.map((r) => r.text)]);
const later = (ms: number) => vi.setSystemTime(NOW + ms);

beforeEach(() => {
  vi.useFakeTimers({ toFake: ["Date"] });
  vi.setSystemTime(NOW);
  clearDeviceCache();
  seed();
});
afterEach(() => vi.useRealTimers());

describe("My team and numbers", () => {
  it("shows every member by name, lead first, and no number until its owner says yes", async () => {
    const r = await get("me");
    expect(r.data.team).toMatchObject({ name: "Team A", time: "11 am to 2 pm" });
    expect(r.data.members.map((m: Row) => m.name)).toEqual(["Lata", "Meera", "Nikhil"]);
    expect(r.data.members[0]).toMatchObject({ lead: true, phone: null });
    expect(r.data.share).toBeNull();
    // Nothing anywhere in the answer carries a teammate's number.
    expect(JSON.stringify(r.data)).not.toMatch(/900000000\d/);
  });

  it("sends a number only for yes, takes it back on no, and never to another team", async () => {
    await send(share, "lead", { share: true }, "PUT");
    await send(share, "mate", { share: false }, "PUT");
    const r = await get("me");
    expect(r.data.members.map((m: Row) => m.phone)).toEqual(["9000000001", null, null]);
    expect(JSON.stringify((await get("other")).data)).not.toContain("9000000001");
    await send(share, "lead", { share: false }, "PUT");
    expect(JSON.stringify((await get("me")).data)).not.toContain("9000000001");
  });

  it("an answer is only ever for the caller", async () => {
    await send(share, "me", { share: true, userId: LEAD }, "PUT");
    expect(table("clinic_phone_sharing")).toMatchObject([{ user_id: STUDENT_ID, share: true }]);
  });

  it("before the database step: names show, numbers never, writes say not switched on", async () => {
    seed(["clinic_phone_sharing", "clinic_team_updates", "clinic_team_replies"]);
    const r = await get("me");
    expect(r.status).toBe(200);
    expect(r.data).toMatchObject({ updatesReady: false, share: null, updates: [] });
    expect(r.data.members).toHaveLength(3);
    expect(JSON.stringify(r.data)).not.toMatch(/900000000\d/);
    expect((await send(share, "me", { share: true }, "PUT")).status).toBe(503);
    expect((await write("lead", "Hello")).status).toBe(503);
    expect((await get("admin", "/clinic/admin/team-updates", adminList)).data.ready).toBe(false);
  });
});

describe("lead updates: who can write and see", () => {
  it("only the lead writes; the team sees it, another team does not", async () => {
    expect((await write("me", "I am not the lead")).status).toBe(403);
    expect((await write("lead", "Come at 11")).status).toBe(200);
    expect(texts((await get("me")).data)).toEqual([["Come at 11"]]);
    expect(texts((await get("other")).data)).toEqual([]);
    expect(texts((await get("leadB")).data)).toEqual([]);
  });

  it("tells the team, without the words, and no email", async () => {
    await write("lead", "Secret words");
    const n = table("notifications");
    expect(n.map((x) => x.user_id).sort()).toEqual([STUDENT_ID, MATE].sort());
    expect(JSON.stringify(n)).not.toContain("Secret words");
    expect(String(n[0]!.body_html)).toContain('href="/team"');
  });

  it("another team cannot reply to, edit or delete it, even with its id", async () => {
    await write("lead", "Ours");
    const id = lastUpdate();
    expect((await answer("other", id, "Hi")).status).toBe(404);
    expect((await answer("leadB", id, "Hi", STUDENT_ID)).status).toBe(404);
    expect((await send(edit, "leadB", { text: "x" }, "PATCH", { id })).status).toBe(404);
    expect((await send(del, "leadB", undefined, "DELETE", { id })).status).toBe(404);
    expect((await send(edit, "me", { text: "x" }, "PATCH", { id })).status).toBe(403);
    expect((await send(del, "me", undefined, "DELETE", { id })).status).toBe(403);
  });

  it("a reply is seen by that student, the lead and the admin only", async () => {
    await write("lead", "Update");
    const id = lastUpdate();
    await answer("me", id, "From Meera", MATE);
    later(500);
    expect((await answer("mate", id, "From Nikhil")).status).toBe(200);
    expect(texts((await get("me")).data)).toEqual([["Update", "From Meera"]]);
    expect(texts((await get("mate")).data)).toEqual([["Update", "From Nikhil"]]);
    expect(texts((await get("lead")).data)).toEqual([["Update", "From Meera", "From Nikhil"]]);
    expect(texts((await get("admin", "/clinic/admin/team-updates", adminList)).data)).toEqual([["Update", "From Meera", "From Nikhil"]]);
    // The lead answers one student: only that student sees the answer.
    later(1000);
    expect((await answer("lead", id, "To Meera", STUDENT_ID)).status).toBe(200);
    expect(texts((await get("me")).data)).toEqual([["Update", "From Meera", "To Meera"]]);
    expect(texts((await get("mate")).data)).toEqual([["Update", "From Nikhil"]]);
    expect((await answer("lead", id, "To a stranger", OTHER)).status).toBe(404);
  });

  it("a moved member sees only the new team's updates", async () => {
    await write("lead", "Old team");
    const old = lastUpdate();
    await write("leadB", "New team");
    table("clinic_team_members").find((m) => m.user_id === STUDENT_ID)!.team_id = TEAM_B;
    expect(texts((await get("me")).data)).toEqual([["New team"]]);
    expect((await answer("me", old, "Still there?")).status).toBe(404);
  });

  it("a new lead: members see only the new lead's updates, the old lead cannot write", async () => {
    await write("lead", "By Lata");
    const old = lastUpdate();
    table("clinic_teams")[0]!.lead_id = MATE;
    expect(texts((await get("me")).data)).toEqual([]);
    expect(texts((await get("lead")).data)).toEqual([]);
    expect((await write("lead", "Again")).status).toBe(403);
    expect((await send(del, "lead", undefined, "DELETE", { id: old })).status).toBe(404);
    await write("mate", "By Nikhil");
    expect(texts((await get("me")).data)).toEqual([["By Nikhil"]]);
  });

  it("edit for ten minutes, delete any time; the admin still sees a deleted one", async () => {
    await write("lead", "Frist");
    const id = lastUpdate();
    later(9 * 60_000);
    expect((await send(edit, "lead", { text: "First" }, "PATCH", { id })).status).toBe(200);
    expect(texts((await get("me")).data)).toEqual([["First"]]);
    later(11 * 60_000);
    expect((await send(edit, "lead", { text: "Late" }, "PATCH", { id })).status).toBe(409);
    expect((await send(del, "lead", undefined, "DELETE", { id })).status).toBe(200);
    expect(texts((await get("me")).data)).toEqual([]);
    expect((await get("admin", "/clinic/admin/team-updates", adminList)).data.updates[0]).toMatchObject({ text: "First", removed: true });
  });

  it("limits length and how many a day", async () => {
    expect((await write("lead", "x".repeat(1001))).status).toBe(400);
    expect((await write("lead", "   ")).status).toBe(400);
    for (let i = 0; i < 10; i++) expect((await write("lead", `n${i}`)).status).toBe(200);
    expect((await write("lead", "one more")).status).toBe(429);
  });
});

describe("a team lead is still a student", () => {
  it("cannot mark anyone's attendance by any admin route", async () => {
    const id = "99999999-0000-4000-8000-000000000001";
    for (const fn of [markOne, markBulk, markFull, markOnTime, checkOutAll]) expect((await send(fn, "lead", { userId: MATE, userIds: [MATE], action: "in" }, "POST", { id })).status).toBe(403);
  });
});

describe("admin Team updates", () => {
  it("lists every team, filters by team and searches", async () => {
    await write("lead", "Morning news");
    await write("leadB", "Evening news");
    const all = (await get("admin", "/clinic/admin/team-updates", adminList)).data;
    expect(all.updates).toHaveLength(2);
    expect(all.teams.map((t: Row) => t.name)).toEqual(["Team A", "Team B"]);
    expect(texts((await get("admin", `/clinic/admin/team-updates?team=${TEAM_B}`, adminList)).data)).toEqual([["Evening news"]]);
    expect(texts((await get("admin", "/clinic/admin/team-updates?q=morning", adminList)).data)).toEqual([["Morning news"]]);
    expect(texts((await get("admin", "/clinic/admin/team-updates?q=bina", adminList)).data)).toEqual([["Evening news"]]);
  });

  it("students cannot use any admin route", async () => {
    await write("lead", "U");
    const id = lastUpdate();
    for (const who of ["me", "lead"] as const) {
      expect((await get(who, "/clinic/admin/team-updates", adminList)).status).toBe(403);
      expect((await send(adminReply, who, { text: "x" }, "POST", { id })).status).toBe(403);
      expect((await send(adminRemoveUpdate, who, undefined, "DELETE", { id })).status).toBe(403);
      expect((await send(adminRemoveReply, who, undefined, "DELETE", { id })).status).toBe(403);
    }
  });

  it("answers one student or the whole team, and removes messages", async () => {
    await write("lead", "U");
    const id = lastUpdate();
    await answer("me", id, "Question");
    later(1000);
    expect((await send(adminReply, "admin", { text: "Only you", memberId: STUDENT_ID }, "POST", { id })).status).toBe(200);
    later(2000);
    expect((await send(adminReply, "admin", { text: "Everyone" }, "POST", { id })).status).toBe(200);
    expect(texts((await get("me")).data)).toEqual([["U", "Question", "Only you", "Everyone"]]);
    expect(texts((await get("mate")).data)).toEqual([["U", "Everyone"]]);
    const q = table("clinic_team_replies")[0]!;
    await send(adminRemoveReply, "admin", undefined, "DELETE", { id: String(q.id) });
    expect(texts((await get("me")).data)).toEqual([["U", "Only you", "Everyone"]]);
    expect(texts((await get("lead")).data)).toEqual([["U", "Only you", "Everyone"]]);
    await send(adminRemoveUpdate, "admin", undefined, "DELETE", { id });
    expect(texts((await get("me")).data)).toEqual([]);
  });
});
