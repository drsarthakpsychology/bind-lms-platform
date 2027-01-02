/**
 * What Kavya's Today costs: how many reads one answer makes, and how many of them wait for each
 * other. The real route against the stand-in Supabase server of perf.test.ts (every request
 * answers after DELAY ms), with one, two and four running batches and something waiting of most
 * kinds. The limits are the numbers measured on 26 December 2026 with a little room: a new reader
 * that asks for the whole batch again breaks them. Set PERF_OUT=<file> to write the table there.
 */
import { writeFileSync } from "node:fs";
import { afterAll, beforeAll, describe, expect, it, vi } from "vitest";

vi.mock("server-only", () => ({}));
vi.mock("next/headers", () => ({ headers: async () => new Headers(), cookies: async () => ({ getAll: () => [], get: () => undefined, set: () => undefined }) }));
vi.mock("next/cache", () => ({ unstable_cache: (fn: unknown) => fn, revalidatePath: () => undefined, revalidateTag: () => undefined, updateTag: () => undefined }));

import { installFakeSupabase, type Harness } from "@/lib/app-api/perf-harness";
import { ADMIN_ID, DEVICE, STUDENT_ID, profileRow } from "@/lib/app-api/test-kit";
import { addDays, localDate } from "@/lib/clinic/time";

const URL_ = "http://sb.perf-today.test";
const DELAY = 15;
// One more read each since the colleges to call are on Today.
const CASES = [
  // Measured with free seats, cancelled OPDs, days over and leavings: 104, 135 and 195 reads. Before those kinds and without the shared client
  // (src/lib/db/read-once.ts) it was 271, 472 and 874, up to 46 one after another.
  // The switches of the app are read afresh here; the real server keeps them for ten seconds.
  // One more per batch since "I did not get a case" (2 January 2027): asked beside the others, so nothing waits for it.
  { batches: 1, reads: 121, depth: 16 },
  { batches: 2, reads: 154, depth: 17 },
  { batches: 4, reads: 220, depth: 19 },
];

let h: Harness;
let token = "";
const rows: Record<string, Record<string, unknown>[]> = {};
const results: string[] = [];
const uid = (p: string, n: number) => `${p}-0000-4000-8000-${String(n).padStart(12, "0")}`;

/** The stand-in server does not filter by batch, so every batch gets every row: the worst case of one batch, times the batches. */
function fill(batches: number): void {
  const today = localDate(Date.now());
  const ids = Array.from({ length: batches }, (_, i) => uid("c0c0c0c0", i + 1));
  const at = new Date().toISOString();
  const session = (n: number, date: string, kind: string) => ({ id: uid("5e5e5e5e", n), cohort_ids: ids, slot_id: null, date, start_time: "17:00:00", end_time: "20:00:00", kind, title: "S", place: null, online_link: null, compulsory: true, status: "scheduled", origin: "one_off", note: null, moved_from: null, tracking_started_at: null });
  Object.assign(rows, {
    cohorts: ids.map((id, i) => ({ id, name: `Batch ${i + 1}`, status: "active", created_at: at })),
    cohort_members: ids.map((cohort_id) => ({ cohort_id, user_id: STUDENT_ID, added_at: "2026-10-01T00:00:00Z" })),
    clinic_sessions: [session(1, today, "class"), session(2, today, "opd_evening"), session(3, addDays(today, 1), "class"), session(4, addDays(today, 6), "opd_evening")],
    clinic_opd_assignments: [{ id: uid("a5a5a5a5", 1), cohort_id: ids[0], user_id: STUDENT_ID, date: addDays(today, -5), batch: "evening", state: "published" }, { id: uid("a5a5a5a5", 2), cohort_id: ids[0], user_id: STUDENT_ID, date: today, batch: "evening", state: "published" }],
    clinic_case_records: [{ id: uid("cccccccc", 1), cohort_id: ids[0], user_id: STUDENT_ID, source: "opd", assignment_id: uid("a5a5a5a5", 1), slot: 1, case_date: addDays(today, -5), completion: "completed", paper_due_on: null }],
    clinic_case_papers: [{ id: uid("eeeeeeee", 1), case_id: uid("cccccccc", 1), cohort_id: ids[0], user_id: STUDENT_ID, kind: "case", version: 1, status: "submitted", original_name: "a.pdf", uploaded_at: at }],
    clinic_leave_requests: [{ id: uid("1eaf0000", 1), user_id: STUDENT_ID, cohort_id: ids[0], kind: "leave", session_ids: [uid("5e5e5e5e", 2)], reason: "x", status: "pending", created_at: at }],
    clinic_day_requests: [{ id: uid("0c000000", 1), cohort_id: ids[0], user_id: STUDENT_ID, weekday: null, kind: "date", from_date: today, to_batch: null, status: "pending", created_at: at }],
    clinic_online_requests: [{ id: uid("01000000", 1), cohort_id: ids[0], user_id: STUDENT_ID, session_id: uid("5e5e5e5e", 3), reason: "x", status: "pending", created_at: at, updated_at: at }],
    call_bookings: [{ id: uid("ca000000", 1), user_id: STUDENT_ID, starts_at: "2026-12-01T05:00:00Z", ends_at: "2026-12-01T05:15:00Z", topic: "opd", reason: "x", phone: "9000000000", status: "booked" }],
    course_requests: [{ id: uid("ce000000", 1), user_id: STUDENT_ID, kind: "letter", status: "waiting", created_at: at, updated_at: at }],
    submissions: [{ id: uid("50b00000", 1), assignment_id: "a", user_id: STUDENT_ID, status: "pending_review", submitted_at: at }],
    answer_reviews: [{ id: uid("a2500000", 1), user_id: STUDENT_ID, kind: "short", item: "q", n: 1, question: "Q", points: [], marks: [], body: "x", status: "sent", sent_at: at }],
    email_sends: [{ id: uid("e0000000", 1), recipient: "asha@example.com", subject: "x", status: "failed", created_at: at }],
    app_deletion_requests: [{ id: uid("de000000", 1), user_id: STUDENT_ID, status: "open", created_at: at }],
    doubts: [{ id: uid("d0000000", 1), user_id: STUDENT_ID, kind: "complaint", status: "open", created_at: at }],
  });
}

beforeAll(async () => {
  process.env.NEXT_PUBLIC_SUPABASE_URL = URL_;
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY = "anon";
  process.env.SUPABASE_SERVICE_ROLE_KEY = "service";
  rows.profiles = [profileRow(), profileRow({ id: ADMIN_ID, email: "owner@example.com", name: "Owner", role: "admin", roll_number: null })];
  const mine = { device_id: DEVICE, name: "Pixel", platform: "android", push_token: null, active: true, activated_at: "2026-11-01T00:00:00.000Z", last_seen_at: new Date().toISOString() };
  rows.app_devices = [{ id: "d1", user_id: STUDENT_ID, ...mine }, { id: "d2", user_id: ADMIN_ID, ...mine }];
  h = installFakeSupabase({ url: URL_, delayMs: DELAY, user: { id: ADMIN_ID, email: "owner@example.com" }, rows });
  token = await h.token(ADMIN_ID, "owner@example.com");
});

afterAll(() => {
  h.restore();
  if (process.env.PERF_OUT) writeFileSync(process.env.PERF_OUT, ["| batches | reads | one after another | ms at 15 ms a read | bytes | cards |", "|---|---|---|---|---|---|", ...results].join("\n") + "\n");
});

describe("admin Today: reads", () => {
  it.each(CASES)("$batches running", async ({ batches, reads, depth }) => {
    fill(batches);
    vi.resetModules();
    const { GET } = await import("./admin/today/route");
    const req = () => new Request("http://test.local/api/app/v1/admin/today", { headers: { authorization: `Bearer ${token}`, "x-app-device-id": DEVICE, "x-app-platform": "android" } });
    await (await GET(req(), { params: Promise.resolve({}) })).text();
    // What the first request still sends after its answer is not counted with the second.
    await new Promise((r) => setTimeout(r, 200));
    h.reset();
    const t = performance.now();
    const res = await GET(req(), { params: Promise.resolve({}) });
    const body = await res.text();
    const ms = Math.round(performance.now() - t);
    const hits = h.hits.length;
    const deep = h.serialDepth();
    const data = JSON.parse(body).data as { cards: unknown[]; missing: unknown[] };
    results.push(`| ${batches} | ${hits} | ${deep} | ${ms} | ${body.length} | ${data.cards.length} |`);
    if (process.env.PERF_TABLES) console.log(Object.entries(h.hits.reduce<Record<string, number>>((o, x) => ({ ...o, [`${x.method} ${x.table}`]: (o[`${x.method} ${x.table}`] ?? 0) + 1 }), {})).sort((a, b) => b[1] - a[1]).map(([k, n]) => `${n} ${k}`).join("\n"));
    expect(res.status, body.slice(0, 300)).toBe(200);
    expect(data.missing).toEqual([]);
    expect(data.cards.length).toBeGreaterThan(8);
    expect(hits).toBeLessThanOrEqual(reads);
    expect(deep).toBeLessThanOrEqual(depth);
  }, 90_000);
});

describe("admin Today: who may ask", () => {
  it("a student is refused at every address, and nothing is written", async () => {
    fill(1);
    const student = await h.token(STUDENT_ID, "asha@example.com");
    const headers = { authorization: `Bearer ${student}`, "x-app-device-id": DEVICE, "x-app-platform": "android" };
    const ctx = { params: Promise.resolve({}) };
    h.reset();
    expect((await (await import("./admin/today/route")).GET(new Request("http://test.local/api/app/v1/admin/today", { headers }), ctx)).status).toBe(403);
    for (const mod of [() => import("./admin/today/later/route"), () => import("./admin/today/decide/route"), () => import("./admin/today/undo/route")]) {
      expect((await (await mod()).POST(new Request("http://test.local/api/app/v1/admin/today/x", { method: "POST", headers, body: "{}" }), ctx)).status).toBe(403);
    }
    expect(h.hits.filter((x) => x.method !== "GET" && x.table !== "app_devices")).toEqual([]);
  }, 90_000);
});
