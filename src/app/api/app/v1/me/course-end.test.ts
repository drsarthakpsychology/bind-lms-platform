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
const mail = vi.hoisted(() => ({ sent: [] as { userIds: string[]; title: string; html: string; alsoEmail?: boolean }[] }));
vi.mock("@/lib/notify/send", () => ({ batchIdFor: (k: string) => k, sendNotifications: async (x: (typeof mail.sent)[number]) => (mail.sent.push(x), { error: null }) }));

import { clearDeviceCache } from "@/lib/app-api/devices";
import { GET as list, POST as ask } from "./requests/route";
import { DELETE as cancel } from "./requests/[id]/route";
import { GET as dataFile } from "./requests/[id]/file/route";
import { GET as myRecord } from "./record/route";
import { GET as myRecordPdf } from "./record/pdf/route";
import { GET as adminList } from "../admin/course-requests/route";
import { POST as decide } from "../admin/course-requests/decide/route";
import { GET as getLetter, PUT as putLetter } from "../admin/course-requests/[id]/letter/route";
import { GET as letterPdf } from "../admin/course-requests/[id]/letter/pdf/route";
import { GET as studentRecord } from "../admin/students/[id]/record/route";
import { GET as studentRecordPdf } from "../admin/students/[id]/record/pdf/route";

/**
 * The end of the course through the app routes: one student can never see,
 * cancel or download another's; the letter and the address stay with the
 * admin; the data copy opens only once approved, closes by itself and holds
 * only the student's own rows; and everything is quiet before the database step.
 */
const COHORT = "c0c0c0c0-0000-4000-8000-000000000001";
const PEER = "44444444-4444-4444-8444-444444444444";
const VIEW = "99999999-9999-4999-8999-999999999999";
const NOW = Date.parse("2026-12-23T06:00:00Z");
const DAY = 86_400_000;
const TABLES = ["course_requests", "course_request_addresses", "course_request_letters"];
const token = (n: string) => `${Buffer.from(n).toString("base64url")}xxxxxxxxxx.${Buffer.from(JSON.stringify({ exp: Math.floor(NOW / 1000) + 40 * 86400 })).toString("base64url")}.sig`;
const T = { student: token("s"), peer: token("p"), admin: token("a"), view: token("v") };
const SECRET = "Patient Ramesh hears voices";

const session = (n: number, date: string) => ({ id: `5e5e5e5e-0000-4000-8000-00000000000${n}`, cohort_ids: [COHORT], slot_id: null, date, start_time: "10:00:00", end_time: "12:00:00", kind: "class", title: `Class ${n}`, place: null, online_link: null, compulsory: true, status: "scheduled", origin: "one_off", note: null, moved_from: null });

function seed(missing: string[] = []) {
  mail.sent = [];
  resetGuard(
    {
      profiles: [
        profileRow({ is_test: false }),
        profileRow({ id: ADMIN_ID, email: "owner@school.org", name: "Owner", role: "admin", roll_number: null }),
        profileRow({ id: VIEW, email: "view@school.org", name: "Viewer", role: "view_admin", roll_number: null }),
        profileRow({ id: PEER, email: "peer@gmail.com", name: "Peer Two", roll_number: "R2" }),
      ].map((p) => (p.id === STUDENT_ID ? { ...p, email: "asha@gmail.com" } : p)),
      app_devices: [STUDENT_ID, ADMIN_ID, VIEW, PEER].map((u, i) => ({ id: `d${i}`, user_id: u, device_id: DEVICE, name: "Phone", platform: "android", push_token: "push-secret", active: true, activated_at: "2026-11-01T00:00:00.000Z", last_seen_at: null })),
      cohorts: [{ id: COHORT, name: "Cohort 2", starts_on: null, ends_on: null, completed_at: null }],
      cohort_members: [STUDENT_ID, PEER].map((u) => ({ cohort_id: COHORT, user_id: u, added_at: "2026-11-05T00:00:00Z" })),
      clinic_sessions: [session(1, "2026-12-01"), session(2, "2026-12-02")],
      clinic_attendance: [{ id: "a1", session_id: session(1, "").id, user_id: STUDENT_ID, in_at: "2026-12-01T04:30:00Z", out_at: "2026-12-01T06:30:00Z", in_method: "manual", out_method: "manual", note: null, marked_by: ADMIN_ID, updated_at: "2026-12-01T06:30:00Z" }],
      clinic_opd_settings: [{ cohort_id: COHORT, seats: {}, cases_per_visit: 2, start_date: null, end_date: null, late_minutes: 10, holidays: [], freeze_days: 7 }],
      clinic_case_quotas: [{ user_id: STUDENT_ID, cohort_id: COHORT, base: 8 }],
      clinic_case_extras: [{ id: "e1", user_id: STUDENT_ID, cohort_id: COHORT, count: 2, note: null, created_at: "2026-12-01T00:00:00Z" }],
      clinic_case_logs: [
        { id: "l1", assignment_id: "as1", user_id: STUDENT_ID, cohort_id: COHORT, date: "2026-12-03", cases: 3, absent: false, note: SECRET, created_at: "2026-12-03T00:00:00Z", updated_at: "2026-12-03T00:00:00Z" },
        { id: "l2", assignment_id: "as2", user_id: PEER, cohort_id: COHORT, date: "2026-12-03", cases: 7, absent: false, note: "Peer note", created_at: "2026-12-03T00:00:00Z", updated_at: "2026-12-03T00:00:00Z" },
      ],
      clinic_case_papers: [{ id: "p1", user_id: STUDENT_ID, cohort_id: COHORT, original_name: "Ramesh.pdf", r2_key: "opd/secret-key", kind: "case", status: "approved", uploaded_at: "2026-12-03T00:00:00Z" }],
      submissions: [
        { id: "s1", user_id: STUDENT_ID, assignment_id: "x1", status: "approved", text_content: "My answer <script>alert(1)</script>" },
        { id: "s2", user_id: STUDENT_ID, assignment_id: "x2", status: "pending_review", text_content: "Second" },
        { id: "s3", user_id: PEER, assignment_id: "x1", status: "approved", text_content: "Peer answer" },
      ],
      competencies: [{ id: "k1", name: "Risk assessment" }],
      competency_events: [{ id: "ev1", user_id: STUDENT_ID, competency_id: "k1" }],
      credentials: [{ id: "c1", credential_id: "VIBHA-1", user_id: STUDENT_ID, recipient_email: null, type: "certificate", status: "issued", revoked_at: null, created_at: "2026-12-20T00:00:00Z" }],
      journal_entries: [{ id: "j1", user_id: PEER, content: "Peer journal" }],
      email_sends: [{ id: "m1", user_id: STUDENT_ID, recipient: "asha@gmail.com", subject: "Welcome", text: "Your password is hunter2", status: "sent" }],
      course_requests: [],
      course_request_addresses: [],
      course_request_letters: [],
      notifications: [],
    },
    missing,
  );
  G.db.unique = { course_requests: [["user_id", "client_id"]] };
  G.users[T.student] = { id: STUDENT_ID, email: "asha@gmail.com" };
  G.users[T.peer] = { id: PEER, email: "peer@gmail.com" };
  G.users[T.admin] = { id: ADMIN_ID, email: "owner@school.org" };
  G.users[T.view] = { id: VIEW, email: "view@school.org" };
}

type Route = (r: Request, c: never) => Promise<Response>;
const call = (fn: Route, tok: string, o: { id?: string; body?: unknown; method?: string } = {}) => fn(appReq("/x", { token: tok, body: o.body, method: o.method }), (o.id ? params({ id: o.id }) : noParams) as never).then(read);
let n = 0;
const askFor = async (body: Record<string, unknown>, tok = T.student) => call(ask, tok, { body: { clientId: `form-${++n}`, ...body } });
const LETTER = { kind: "letter", purpose: "a master's course", addressedTo: "The admissions office", about: "I want to study further." };
const act = (id: string, decision: string, note?: string, tok = T.admin) => call(decide, tok, { body: { id, decision, ...(note ? { note } : {}) } });

beforeEach(() => {
  vi.useFakeTimers({ toFake: ["Date"] });
  vi.setSystemTime(NOW);
  clearDeviceCache();
  seed();
});
afterEach(() => vi.useRealTimers());

describe("the one page record", () => {
  it("shows only saved numbers, with the extra cases beside the 8", async () => {
    const r = await call(myRecord, T.student);
    expect(r.data).toMatchObject({ name: "Asha Rao", batch: "Cohort 2", from: "2026-11-05", to: null, cases: { done: 3, base: 8, extra: 2 }, attendance: { percent: 50, came: 1, counted: 2 }, assignments: { sent: 2, accepted: 1 }, tests: null, skills: [{ name: "Risk assessment", times: 1 }] });
    expect(JSON.stringify(r.data)).not.toContain("Ramesh");
  });
  it("is the caller's own, and another student's only for an admin", async () => {
    expect((await call(myRecord, T.peer)).data).toMatchObject({ name: "Peer Two", cases: { done: 7 } });
    for (const route of [studentRecord, studentRecordPdf]) {
      expect((await call(route, T.peer, { id: STUDENT_ID })).status).toBe(403);
      expect((await call(route, T.view, { id: STUDENT_ID })).status).toBe(200);
    }
  });
  it("comes as a real PDF", async () => {
    const r = await call(myRecordPdf, T.student);
    expect(Buffer.from(r.data.base64, "base64").subarray(0, 5).toString()).toBe("%PDF-");
    expect(r.data.fileName).toBe("vibha-record-asha-rao.pdf");
  });
  it("fails rather than show a wrong zero when a part cannot be read", async () => {
    const from = G.db.from;
    G.db.from = ((t: string) => (t === "submissions" ? { select: () => ({ eq: () => ({ order: () => ({ range: async () => ({ data: null, error: { message: "timeout" } }) }) }) }) } : from(t))) as typeof from;
    expect((await call(myRecord, T.student)).status).toBe(500);
  });
});

describe("another student", () => {
  it("cannot see, cancel or download someone's request", async () => {
    const id = (await askFor({ kind: "data" })).data.id as string;
    await act(id, "approve");
    expect((await call(list, T.peer)).data.items).toEqual([]);
    expect((await call(dataFile, T.peer, { id })).status).toBe(404);
    expect((await call(cancel, T.peer, { id, method: "DELETE" })).status).toBe(404);
    expect((await call(dataFile, T.student, { id })).status).toBe(200);
  });
  it("cannot reach any admin part, and nobody else's data opens for an admin", async () => {
    const id = (await askFor(LETTER)).data.id as string;
    const data = (await askFor({ kind: "data" })).data.id as string;
    await act(data, "approve");
    for (const [route, o] of [[adminList, {}], [getLetter, { id }], [letterPdf, { id }], [putLetter, { id, body: { body: "x" }, method: "PUT" }], [decide, { body: { id, decision: "approve" } }]] as const) expect((await call(route as Route, T.peer, o)).status).toBe(403);
    expect((await call(dataFile, T.admin, { id: data })).status).toBe(404);
  });
});

describe("the data copy", () => {
  const open = async () => {
    const id = (await askFor({ kind: "data" })).data.id as string;
    return id;
  };
  it("opens only after approval and closes after 7 days, and when taken back", async () => {
    const id = await open();
    expect((await call(dataFile, T.student, { id })).status).toBe(403);
    await act(id, "approve");
    expect((await call(list, T.student)).data.items[0]).toMatchObject({ status: "ready", canDownload: true });
    vi.setSystemTime(NOW + 7 * DAY + 1000);
    expect((await call(dataFile, T.student, { id })).status).toBe(403);
    expect((await call(list, T.student)).data.items[0].canDownload).toBe(false);
    vi.setSystemTime(NOW);
    await act(id, "take_back");
    expect((await call(dataFile, T.student, { id })).status).toBe(403);
  });
  it("holds only their own rows, no keys, no passwords and nothing about patients", async () => {
    const id = await open();
    await act(id, "approve");
    const html = Buffer.from((await call(dataFile, T.student, { id })).data.base64, "base64").toString("utf8");
    expect(html).toContain("Asha Rao");
    expect(html).toContain("Second");
    expect(html).toContain("Class 1, 1 December 2026");
    for (const bad of ["Peer", "R2<", "hunter2", "push-secret", "web-token", "secret-key", "Ramesh", "<script>", ADMIN_ID, STUDENT_ID]) expect(html, bad).not.toContain(bad);
    expect(html).toContain("&lt;script&gt;");
  });
  it("asks once at a time", async () => {
    await open();
    expect((await askFor({ kind: "data" })).status).toBe(409);
  });
});

describe("the letter", () => {
  it("with a blank left in it can be saved, but not printed or marked ready", async () => {
    const id = (await askFor(LETTER)).data.id as string;
    await act(id, "approve");
    const body = (await call(getLetter, T.admin, { id })).data.body as string;
    expect((await call(putLetter, T.admin, { id, body: { body }, method: "PUT" })).data.saved).toBe(true);
    expect((await call(letterPdf, T.admin, { id })).error?.message).toContain("square brackets");
    expect((await act(id, "ready")).status).toBe(409);
    const full = body.replace(/\[Write the hours[^\]]*\]/, "20 hours.").replace(/\[Write the last day\]/, "20 December 2026");
    await call(putLetter, T.admin, { id, body: { body: full }, method: "PUT" });
    expect((await call(letterPdf, T.admin, { id })).status).toBe(200);
    expect((await act(id, "ready")).data.status).toBe("ready");
  });
  it("is a draft of real facts, edited and printed by the admin, and never leaves the admin side", async () => {
    const id = (await askFor(LETTER)).data.id as string;
    expect((await call(putLetter, T.admin, { id, body: { body: "Too early" }, method: "PUT" })).status).toBe(409);
    await act(id, "approve");
    const draft = (await call(getLetter, T.view, { id })).data;
    expect(draft.saved).toBe(false);
    // The internship letter first; the recommendation is the other choice.
    expect(draft.body).toBe(draft.drafts.internship);
    expect(draft.body).toContain("saw 3 OPD cases and sent 2 assignments");
    // 2 hours of class are recorded; the OPD day with cases has no times, so the admin writes the hours.
    expect(draft.body).toContain("Hours: [Write the hours. The record has 2 hours, and no times for 1 more day or class]");
    expect(draft.drafts.recommendation).toContain("saw 3 OPD cases, attended 50% of the sessions and sent 2 assignments");
    expect((await call(letterPdf, T.admin, { id })).status).toBe(409);
    expect((await act(id, "ready")).status).toBe(409);
    expect((await call(putLetter, T.view, { id, body: { body: "No" }, method: "PUT" })).status).toBe(403);
    expect((await call(putLetter, T.admin, { id, body: { body: "Dear committee,\n\nAsha worked well." }, method: "PUT" })).data.saved).toBe(true);
    expect(Buffer.from((await call(letterPdf, T.admin, { id })).data.base64, "base64").subarray(0, 5).toString()).toBe("%PDF-");
    expect((await act(id, "ready")).data.status).toBe("ready");
    const seen = JSON.stringify([(await call(list, T.student)).data, mail.sent]);
    expect(seen).not.toContain("Asha worked well");
  });
});

describe("the printed certificate", () => {
  const POST = { kind: "certificate", delivery: "post", address: "12 Example Road, Ahmedabad 380001", phone: "9876543210" };
  it("goes printed then posted, and only the Super Admin sees the address", async () => {
    const r = await askFor(POST);
    const id = r.data.id as string;
    expect(JSON.stringify([r.data, (await call(list, T.student)).data])).not.toContain("Example Road");
    expect((await call(adminList, T.admin)).data.waiting[0]).toMatchObject({ address: { phone: "9876543210" }, credentialId: "VIBHA-1" });
    expect((await call(adminList, T.view)).data.waiting[0].address).toBeNull();
    await act(id, "approve");
    expect((await act(id, "posted")).status).toBe(409);
    await act(id, "printed");
    expect((await act(id, "collected")).status).toBe(409);
    expect((await act(id, "posted")).data).toMatchObject({ status: "ready", step: "posted" });
    expect((await call(adminList, T.admin)).data.done).toHaveLength(1);
  });
  it("can be asked for at any time, with what is done so far; only the admin gives it, at any level", async () => {
    // 10 asked (8 and 2 extra), 3 done; came to 1 of 2 sessions; no standard saved, so 80.
    const standing = { cases: { done: 3, needed: 10 }, attendance: { percent: 50, needed: 80 }, ready: false };
    expect((await call(list, T.student)).data).toMatchObject({ certificate: true, given: true, standing });
    expect((await call(list, T.peer)).data).toMatchObject({ certificate: true, given: false });
    const id = (await askFor(POST, T.peer)).data.id as string;
    expect((await call(adminList, T.admin)).data.waiting[0]).toMatchObject({ credentialId: null, standing: { cases: { done: 7 } } });
    // Under the standard, and still the admin may say yes. Saying yes gives nothing by itself.
    expect((await act(id, "approve")).data).toMatchObject({ status: "preparing" });
    expect(G.db.tables.credentials).toHaveLength(1);
    expect((await act(id, "printed")).error?.message).toBe("Give the certificate first, then mark it printed.");
    G.db.tables.credentials!.push({ id: "c9", credential_id: "VIBHA-9", user_id: PEER, recipient_email: null, type: "certificate", status: "issued", revoked_at: null, created_at: "2026-12-21T00:00:00Z" });
    expect((await act(id, "printed")).data).toMatchObject({ status: "ready", step: "printed" });
    expect((await call(adminList, T.admin)).data.working[0]).toMatchObject({ credentialId: "VIBHA-9" });
  });
  it("cancelling removes the address; a started one cannot be cancelled", async () => {
    const id = (await askFor(POST)).data.id as string;
    expect((await call(cancel, T.student, { id, method: "DELETE" })).status).toBe(200);
    expect(G.db.tables.course_request_addresses).toEqual([]);
    const next = (await askFor(POST)).data.id as string;
    await act(next, "approve");
    expect((await call(cancel, T.student, { id: next, method: "DELETE" })).status).toBe(409);
  });
});

describe("notices and safety", () => {
  it("tells the student at each step and emails only when ready", async () => {
    const id = (await askFor({ kind: "certificate", delivery: "collect" })).data.id as string;
    await act(id, "approve");
    await act(id, "printed");
    await act(id, "collected");
    await act(id, "take_back");
    const mine = mail.sent.filter((m) => m.userIds.includes(STUDENT_ID));
    expect(mail.sent.filter((m) => !mine.includes(m)).map((m) => [m.userIds, m.title, Boolean(m.alsoEmail)])).toEqual([[[ADMIN_ID], "Asha Rao asked: Certificate", false]]);
    expect(mine.map((m) => [m.title.split(": ")[1], Boolean(m.alsoEmail)])).toEqual([["being prepared", false], ["ready", true], ["collected", false]]);
    expect(mine.every((m) => m.userIds.length === 1)).toBe(true);
  });
  it("declining needs a reason, and the student sees it", async () => {
    const id = (await askFor(LETTER)).data.id as string;
    expect((await act(id, "decline")).status).toBe(400);
    await act(id, "decline", "Finish your OPD cases first.");
    expect((await call(list, T.student)).data.items[0]).toMatchObject({ status: "declined", note: "Finish your OPD cases first." });
  });
  it("only the Super Admin decides, and the same form twice is one request", async () => {
    const id = (await askFor(LETTER)).data.id as string;
    expect((await act(id, "approve", undefined, T.view)).status).toBe(403);
    const twice = [await askFor({ ...LETTER, clientId: "same-form" }), await askFor({ ...LETTER, clientId: "same-form" })];
    expect(twice[0]!.data.id).toBe(twice[1]!.data.id);
  });
  it("is quiet before the database step", async () => {
    seed(TABLES);
    expect((await call(list, T.student)).data).toMatchObject({ ready: false, items: [] });
    expect((await call(adminList, T.admin)).data.ready).toBe(false);
    expect((await askFor(LETTER)).status).toBe(503);
    expect((await call(myRecord, T.student)).status).toBe(200);
  });
});
