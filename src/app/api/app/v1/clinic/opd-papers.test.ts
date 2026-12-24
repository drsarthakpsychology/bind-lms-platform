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
vi.mock("@/lib/clinic/papers/storage", async (orig) => {
  const real = await orig<typeof import("@/lib/clinic/papers/storage")>();
  const store = {
    signPut: async (key: string) => `https://r2.example/put/${key}`,
    head: async () => ({ size: 20, contentType: "application/pdf" }),
    read: async () => new Uint8Array(Buffer.from("%PDF-1.7 test file")),
    remove: async () => undefined,
    signGet: async (key: string) => `https://r2.example/get/${key}`,
  };
  return { ...real, paperStore: () => store };
});

import { GET as myCases } from "./opd/cases/route";
import { POST as upload } from "./opd/cases/[id]/papers/upload/route";
import { POST as done } from "./opd/papers/[id]/done/route";
import { GET as myFile } from "./opd/papers/[id]/file/route";
import { DELETE as removePaper } from "./opd/papers/[id]/route";
import { GET as adminCases, POST as addOffline } from "./admin/opd/cases/route";
import { GET as adminPapers } from "./admin/opd/papers/route";
import { GET as adminFile } from "./admin/opd/papers/[id]/file/route";
import { POST as review } from "./admin/opd/papers/[id]/review/route";
import { GET as getEmails, PUT as putEmails } from "./admin/opd/email-reminders/route";

const COHORT = "c0c0c0c0-0000-4000-8000-000000000001";
const PEER = "44444444-4444-4444-8444-444444444444";
const VIEW_ID = "99999999-9999-4999-8999-999999999999";
const CASE = "cacacaca-0000-4000-8000-000000000001";
const NOW = Date.parse("2026-11-16T04:30:00Z");
const tok = (name: string) => `${Buffer.from(name).toString("base64url")}xxxxxxxxxx.${Buffer.from(JSON.stringify({ exp: Math.floor(NOW / 1000) + 3 * 86400 })).toString("base64url")}.sig`;
let T: { student: string; peer: string; admin: string; view: string };

function seed(missing: string[] = []) {
  resetGuard(
    {
      profiles: [
        profileRow(),
        profileRow({ id: ADMIN_ID, email: "owner@example.com", name: "Owner", role: "admin", roll_number: null }),
        profileRow({ id: VIEW_ID, email: "view@example.com", name: "Viewer", role: "view_admin", roll_number: null }),
        profileRow({ id: PEER, email: "peer@example.com", name: "Peer", roll_number: "R2" }),
      ],
      app_devices: [STUDENT_ID, ADMIN_ID, VIEW_ID, PEER].map((u, i) => ({ id: `d${i}`, user_id: u, device_id: DEVICE, name: "Phone", platform: "android", push_token: null, active: true, activated_at: "2026-11-01T00:00:00.000Z", last_seen_at: null })),
      cohorts: [{ id: COHORT, name: "Cohort 2", created_at: "2026-10-01T00:00:00Z" }],
      cohort_members: [
        { cohort_id: COHORT, user_id: STUDENT_ID, added_at: "2026-11-01T00:00:00Z" },
        { cohort_id: COHORT, user_id: PEER, added_at: "2026-11-01T00:00:00Z" },
      ],
      clinic_opd_settings: [{ cohort_id: COHORT, seats: {}, cases_per_visit: 2 }],
      clinic_case_records: [{ id: CASE, cohort_id: COHORT, user_id: STUDENT_ID, source: "opd", case_date: "2026-11-13", completion: "completed", paper_due_on: "2026-11-15", slot: 1, created_at: "2026-11-13T00:00:00Z" }],
      clinic_case_papers: [],
      clinic_opd_events: [],
      clinic_opd_email_settings: [],
      staff_permissions: [],
      idempotency_keys: [],
    },
    missing,
  );
  T = { student: tok("s"), peer: tok("p"), admin: tok("a"), view: tok("v") };
  G.users[T.student] = { id: STUDENT_ID, email: "asha@example.com" };
  G.users[T.peer] = { id: PEER, email: "peer@example.com" };
  G.users[T.admin] = { id: ADMIN_ID, email: "owner@example.com" };
  G.users[T.view] = { id: VIEW_ID, email: "view@example.com" };
}

type Fn = (r: Request, c: never) => Promise<Response>;
const get = (fn: Fn, path: string, t: string, p?: Record<string, string>) => fn(appReq(path, { token: t }), (p ? params(p) : noParams) as never).then(read);
const send = (fn: Fn, path: string, t: string, body: unknown, method = "POST", p?: Record<string, string>) => fn(appReq(path, { token: t, body, method }), (p ? params(p) : noParams) as never).then(read);

beforeEach(() => {
  vi.useFakeTimers({ toFake: ["Date"] });
  vi.setSystemTime(NOW);
  seed();
});
afterEach(() => vi.useRealTimers());

async function uploadOne(): Promise<string> {
  const up = await send(upload, `/clinic/opd/cases/${CASE}/papers/upload`, T.student, { kind: "case", clientId: "0f0f0f0f-0000-4000-8000-000000000001", bytes: 20, name: "scan.pdf" }, "POST", { id: CASE });
  expect(up.status).toBe(200);
  const d = await send(done, `/clinic/opd/papers/${up.data.paperId}/done`, T.student, {}, "POST", { id: up.data.paperId });
  expect(d.status).toBe(200);
  expect(d.data.paper.status).toBe("submitted");
  return up.data.paperId as string;
}

describe("OPD papers routes", () => {
  it("a student uploads and reads their own paper; another student gets not found", async () => {
    const id = await uploadOne();
    expect((await get(myFile, `/clinic/opd/papers/${id}/file`, T.student, { id })).status).toBe(200);
    expect((await get(myFile, `/clinic/opd/papers/${id}/file`, T.peer, { id })).status).toBe(404);
    expect((await send(upload, `/clinic/opd/cases/${CASE}/papers/upload`, T.peer, { kind: "case", clientId: "0f0f0f0f-0000-4000-8000-000000000002", bytes: 20 }, "POST", { id: CASE })).status).toBe(404);
    expect((await get(myCases, "/clinic/opd/cases", T.peer)).data.cases).toEqual([]);
    expect((await get(myCases, "/clinic/opd/cases", T.student)).data.cases[0].papers[0].state).toBe("submitted");
    // Taking it back: only my own, only before anyone opens it.
    expect((await send(removePaper, `/clinic/opd/papers/${id}`, T.peer, undefined, "DELETE", { id })).status).toBe(404);
    const gone = await send(removePaper, `/clinic/opd/papers/${id}`, T.student, undefined, "DELETE", { id });
    expect(gone.status).toBe(200);
    expect(gone.data.papers[0].state).toBe("overdue");
  });

  it("students cannot use admin routes; a View Admin needs the review permission", async () => {
    const id = await uploadOne();
    expect((await get(adminPapers, "/clinic/admin/opd/papers", T.student)).status).toBe(403);
    expect((await get(adminPapers, "/clinic/admin/opd/papers", T.view)).status).toBe(403);
    expect((await get(adminFile, `/clinic/admin/opd/papers/${id}/file`, T.view, { id })).status).toBe(403);
    const list = await get(adminPapers, "/clinic/admin/opd/papers?state=waiting", T.admin);
    expect(list.data.papers.map((p: { id: string }) => p.id)).toEqual([id]);
    const r = await send(review, `/clinic/admin/opd/papers/${id}/review`, T.admin, { decision: "changes", note: "Add the date" }, "POST", { id });
    expect(r.data.status).toBe("changes_requested");
    // One to the student for the decision; the Super Admin had one when the PDF came in.
    const to = (u: string) => G.db.tables.notifications.filter((n) => n.user_id === u);
    expect(to(STUDENT_ID).length).toBe(1);
    expect(to(ADMIN_ID).map((n) => n.title)).toEqual([expect.stringMatching(/sent a case PDF$/)]);
  });

  it("offline cases: the Super Admin adds them, a student cannot", async () => {
    const body = { cohortId: COHORT, userId: PEER, count: 2 };
    expect((await send(addOffline, "/clinic/admin/opd/cases", T.student, body)).status).toBe(403);
    const r = await send(addOffline, "/clinic/admin/opd/cases", T.admin, body);
    expect(r.status).toBe(200);
    expect(r.data).toHaveLength(2);
    expect(r.data[0]).toMatchObject({ source: "offline", paperDueOn: "2026-11-30" });
    expect((await get(adminCases, `/clinic/admin/opd/cases?cohort=${COHORT}&student=${PEER}`, T.admin)).data.cases).toHaveLength(2);
  });

  it("paper details only for staff who may review papers; the storage key never", async () => {
    const id = await uploadOne();
    const q = `/clinic/admin/opd/cases?cohort=${COHORT}&student=${STUDENT_ID}`;
    expect((await get(adminCases, q, T.view)).status).toBe(403);
    // A View Admin who may enter cases but not review papers: answers without paper details.
    G.db.tables.staff_permissions.push({ user_id: VIEW_ID, permission: "opd.cases", cohort_id: null });
    const added = await send(addOffline, "/clinic/admin/opd/cases", T.view, { cohortId: COHORT, userId: STUDENT_ID, count: 1 });
    expect(added.status).toBe(200);
    expect(added.data[0].history).toEqual([]);
    expect((await get(adminCases, q, T.view)).status).toBe(403);
    G.db.tables.staff_permissions.push({ user_id: VIEW_ID, permission: "opd.papers.review", cohort_id: COHORT });
    const full = await get(adminCases, q, T.view);
    expect(full.status).toBe(200);
    expect(full.data.cases.find((c: { id: string }) => c.id === CASE).history[0].id).toBe(id);
    const answers = [full, await get(myCases, "/clinic/opd/cases", T.student), await get(adminPapers, "/clinic/admin/opd/papers", T.view)];
    for (const a of answers) expect(JSON.stringify(a.data)).not.toMatch(/r2_key|opd-papers\//);
  });

  it("works quietly before the database update", async () => {
    seed(["clinic_case_records", "clinic_case_papers", "clinic_opd_email_settings", "clinic_opd_events"]);
    const mine = await get(myCases, "/clinic/opd/cases", T.student);
    expect(mine.status).toBe(200);
    expect(mine.data.cases).toEqual([]);
    expect((await get(adminPapers, "/clinic/admin/opd/papers", T.admin)).status).toBe(503);
    expect((await get(getEmails, `/clinic/admin/opd/email-reminders?cohort=${COHORT}`, T.admin)).data).toMatchObject({ enabled: false });
    expect((await send(putEmails, "/clinic/admin/opd/email-reminders", T.admin, { cohortId: COHORT, enabled: true }, "PUT")).status).toBe(503);
    expect((await send(upload, `/clinic/opd/cases/${CASE}/papers/upload`, T.student, { kind: "case", clientId: "0f0f0f0f-0000-4000-8000-000000000001", bytes: 20 }, "POST", { id: CASE })).status).toBe(503);
  });
});
