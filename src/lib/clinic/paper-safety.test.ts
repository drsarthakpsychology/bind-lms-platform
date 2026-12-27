import { describe, expect, it, vi } from "vitest";

vi.mock("server-only", () => ({}));
vi.mock("@/lib/test-mode/server", () => ({ currentTestScope: async () => null, sandboxRecipients: async (x: string[]) => x }));
vi.mock("@/lib/notify/clinic", () => ({ notifyClinic: async () => 1, notifyClinicResult: async () => ({ notified: 1, failed: 0 }) }));

import { makeTestDb } from "@/lib/app-api/test-db";
import { publishPlan } from "./admin";
import { sweepStuckUploads } from "./papers/docs";
import { reviewerFile } from "./papers/review";
import type { PaperStore } from "./papers/storage";
import { getMyOpd } from "./student";
import { adminVisitCases, decideVisit, sendVisit, startVisitUpload } from "./visit-cases";

/** Papers when the internet goes, the app closes or two things happen at once. */
const COHORT = "c0c0c0c0-0000-4000-8000-000000000001";
const S = "11111111-1111-4111-8111-111111111111";
const ADMIN = { id: "aaaaaaaa-0000-4000-8000-000000000001", role: "admin" };
const DAY = "a5a5a5a5-0000-4000-8000-000000000001";
const NOW = Date.parse("2026-11-13T05:30:00Z");
const pdf = (text: string) => new Uint8Array(Buffer.from(`%PDF-1.7\n${text}\n%%EOF`));

function world() {
  const db = makeTestDb(
    {
      cohorts: [{ id: COHORT, name: "Cohort 2", created_at: "2026-10-01T00:00:00Z" }],
      profiles: [{ id: S, name: "Student", roll_number: "R1", role: "student", email: "s@example.com" }],
      cohort_members: [{ cohort_id: COHORT, user_id: S, added_at: "2026-11-01T00:00:00Z" }],
      clinic_sessions: [{ id: "5e5e5e5e-0000-4000-8000-000000000001", cohort_ids: [COHORT], slot_id: null, date: "2026-11-13", start_time: "08:00:00", end_time: "10:00:00", kind: "opd_morning", title: "OPD Morning", place: null, online_link: null, compulsory: false, status: "scheduled", origin: "one_off", note: null, moved_from: null, tracking_started_at: null }],
      clinic_opd_assignments: [{ id: DAY, cohort_id: COHORT, user_id: S, date: "2026-11-13", batch: "morning", state: "published", source: "new", published_at: null }],
      clinic_case_quotas: [{ user_id: S, cohort_id: COHORT, base: 8 }],
      clinic_leave_allowances: [{ user_id: S, cohort_id: COHORT, allowance: 2 }],
      clinic_attendance: [],
      clinic_case_logs: [],
      clinic_opd_events: [],
    },
    ["clinic_opd_rounds", "clinic_online_marks"],
    { clinic_attendance: [["session_id", "user_id"]] },
  );
  const files = new Map<string, Uint8Array>();
  const store: PaperStore = {
    signPut: async (key) => `https://r2.example/${key}`,
    head: async (key) => (files.has(key) ? { size: files.get(key)!.length, contentType: "application/pdf" } : null),
    read: async (key) => files.get(key) ?? null,
    remove: async (key) => void files.delete(key),
    signGet: async (key) => `https://r2.example/get/${key}`,
  };
  const t = () => db.tables as Record<string, Record<string, unknown>[]>;
  const upload = async (name: string, caseNo: number, now = NOW) => {
    const clientId = `eeeeeeee-0000-4000-8000-${Buffer.from(name.padEnd(6, "x")).toString("hex").slice(0, 12)}`;
    const up = await startVisitUpload(db, store, S, DAY, { clientId, bytes: 30, name: `${name}.pdf`, caseNo }, now);
    files.set(up.uploadUrl.replace("https://r2.example/", ""), pdf(name));
    return up.paperId;
  };
  const send = (paperIds: string[], now = NOW) => sendVisit(db, store, S, DAY, { paperIds, cases: paperIds.length, detailsRemoved: true }, now);
  const waiting = async () => (await adminVisitCases(db, ADMIN, COHORT, NOW)).waiting[0]!;
  const done = async () => (await getMyOpd(db, S, COHORT, NOW)).quota.done;
  return { db, store, t, upload, send, waiting, done };
}

describe("papers that were only half sent", () => {
  it("a third case begun and never sent is not one of the cases: he sees two, accepts two, two count", async () => {
    const w = world();
    const two = [await w.upload("a", 1), await w.upload("b", 2)];
    await w.send(two);
    await w.upload("c", 3);
    const v = await w.waiting();
    expect(v).toMatchObject({ cases: 2 });
    expect(v.files).toHaveLength(2);
    await decideVisit(w.db, ADMIN, v.paperId!, { decision: "accept", cases: 2 }, NOW);
    expect(await w.done()).toBe(2);
    expect(w.t().clinic_case_records!.filter((r) => r.completion !== "void")).toHaveLength(2);
    // Taken back, the student can still send all three.
    await decideVisit(w.db, ADMIN, v.paperId!, { decision: "take_back" }, NOW + 1000);
    expect(await w.done()).toBe(0);
    expect(await w.send([...two, await w.upload("d", 3)])).toMatchObject({ state: "waiting", cases: 3 });
    expect(await w.waiting()).toMatchObject({ cases: 3 });
  });

  it("the third case also stays out after the nightly cleaning, and an upload that ran out says so", async () => {
    const w = world();
    const two = [await w.upload("a", 1), await w.upload("b", 2)];
    await w.send(two);
    const third = await w.upload("c", 3);
    for (const p of w.t().clinic_case_papers!) p.created_at = new Date(NOW).toISOString();
    expect((await sweepStuckUploads(w.db, w.store, NOW + 30 * 3_600_000)).abandoned).toBe(1);
    expect(await w.waiting()).toMatchObject({ cases: 2 });
    await expect(w.send([...two, third])).rejects.toMatchObject({ code: "conflict", details: { expired: true } });
  });
});

describe("a paper replaced while he reads", () => {
  it("another PDF of the day can not be exchanged once he opened one, so nothing is accepted unread", async () => {
    const w = world();
    const [one, two] = [await w.upload("a", 1), await w.upload("b", 2)];
    await w.send([one, two]);
    const v = await w.waiting();
    await reviewerFile(w.db, w.store, ADMIN, one, false, NOW);
    const other = await w.upload("z", 2);
    await expect(w.send([one, other])).rejects.toThrow("looking at your PDF now");
    expect((await w.waiting()).files!.map((f) => f.paperId)).toEqual([one, two]);
    await decideVisit(w.db, ADMIN, v.paperId!, { decision: "send_back", note: "Case 2 is not clear" }, NOW);
    expect(await w.send([one, other])).toMatchObject({ state: "waiting", cases: 2 });
  });

  it("two phones: the later one stands, one day, and the other phone hears that it changed", async () => {
    const w = world();
    const a = await w.upload("a", 1);
    const b = await w.upload("b", 1);
    await w.send([a]);
    await w.send([b]);
    await expect(w.send([a])).rejects.toThrow("This day changed");
    expect(await w.waiting()).toMatchObject({ cases: 1, paperId: b });
  });

  it("sent twice in the same moment: one paper, one case", async () => {
    const w = world();
    const a = await w.upload("a", 1);
    await Promise.all([w.send([a]), w.send([a])]);
    const v = await w.waiting();
    await Promise.allSettled([1, 2].map(() => decideVisit(w.db, ADMIN, v.paperId!, { decision: "accept", cases: 1 }, NOW)));
    expect(await w.done()).toBe(1);
    expect(w.t().clinic_attendance).toHaveLength(1);
    expect(w.t().clinic_case_logs).toHaveLength(1);
  });
});

it("a new schedule published while papers wait to be read never takes that day away", async () => {
  const w = world();
  await w.send([await w.upload("a", 1)]);
  w.t().clinic_opd_assignments!.push({ id: "a5a5a5a5-0000-4000-8000-000000000009", cohort_id: COHORT, user_id: S, date: "2026-11-20", batch: "morning", state: "draft", source: "new", published_at: null });
  await publishPlan(w.db, { cohortId: COHORT, notify: false }, ADMIN.id, NOW);
  expect(w.t().clinic_opd_assignments!.map((a) => `${a.date} ${a.state}`).sort()).toEqual(["2026-11-13 published", "2026-11-20 published"]);
  expect(await w.waiting()).toMatchObject({ cases: 1, state: "waiting" });
});
