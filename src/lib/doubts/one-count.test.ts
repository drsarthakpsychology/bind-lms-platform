import { beforeEach, describe, expect, it, vi } from "vitest";
import { makeTestDb } from "@/lib/app-api/test-db";

const h = vi.hoisted(() => ({ db: null as unknown, unseen: [] as string[] }));
vi.mock("server-only", () => ({}));
vi.mock("react", async (orig) => ({ ...(await orig<typeof import("react")>()), cache: (f: unknown) => f }));
vi.mock("@/lib/supabase/server", () => ({ createAdminClient: () => h.db, createClient: async () => h.db }));
vi.mock("@/lib/people/hidden-ids", () => ({ loadStudentHiddenIds: async () => new Set<string>(["robot"]), loadHiddenIds: async () => new Set<string>(["robot"]) }));
vi.mock("@/lib/people/sight", () => ({ adminSight: async () => ({ hiddenPeople: new Set<string>(["robot", ...h.unseen]), hiddenCohorts: new Set<string>() }) }));
vi.mock("@/lib/test-mode/server", () => ({ currentTestScope: async () => null }));

import { loadInbox } from "@/app/(dashboard)/admin/inbox/data";
import { doubtQueue } from "@/lib/admin/queue";
import { loadDoubts, openComplaintCount, unansweredDoubtCount } from "./data";

const doubt = (id: string, over: object = {}) => ({ id, user_id: "asha", kind: "doubt", status: "open", title: id, body: "b", cohort_id: null, created_at: `2026-12-0${id.length}T00:00:00Z`, ...over });
const reply = (id: string, doubt_id: string, user_id: string, day: number) => ({ id, doubt_id, user_id, body: "x", hidden: false, created_at: `2026-12-1${day}T00:00:00Z` });

beforeEach(() => {
  h.unseen = [];
  h.db = makeTestDb({
    doubts: [doubt("new"), doubt("answered"), doubt("wroteback"), doubt("peer"), doubt("solved", { status: "solved" }), doubt("concern", { kind: "complaint" }), doubt("robots", { user_id: "robot" })],
    doubt_replies: [reply("r1", "answered", "boss", 1), reply("r2", "wroteback", "boss", 1), reply("r3", "wroteback", "asha", 2), reply("r4", "peer", "ravi", 1)],
    doubt_votes: [],
    doubt_reply_votes: [],
    profiles: [{ id: "asha", name: "Asha", email: "a@x.in", role: "student" }, { id: "ravi", name: "Ravi", email: "r@x.in", role: "student" }, { id: "boss", name: "Boss", email: "b@x.in", role: "admin" }],
    cohorts: [],
    email_inbound: [],
  });
});

describe("doubts waiting: one number", () => {
  it("the one who waits longest never falls off the end, however many came after", async () => {
    const day = (n: number) => new Date(Date.UTC(2026, 10, 1) + n * 60_000).toISOString();
    h.db = makeTestDb({
      doubts: [doubt("oldest", { created_at: day(0) }), doubt("mine", { user_id: "ravi", status: "solved", created_at: day(1) }), ...Array.from({ length: 450 }, (_, i) => doubt(`d${i}`, { status: i < 200 ? "open" : "solved", created_at: day(i + 2) }))],
      doubt_replies: [], doubt_votes: [], doubt_reply_votes: [],
      profiles: [{ id: "asha", name: "Asha", email: "a@x.in", role: "student" }, { id: "ravi", name: "Ravi", email: "r@x.in", role: "student" }],
      cohorts: [], email_inbound: [],
    });
    const all = await loadDoubts({ userId: "boss", isAdmin: true, cohortIds: [] });
    const open = all.filter((d) => d.status === "open").map((d) => d.id);
    expect(open).toHaveLength(201);
    expect(open.at(-1)).toBe("oldest");
    expect((await loadInbox({ withEmails: false })).threads).toHaveLength(201);
    // A student still finds the own old question under Mine.
    expect((await loadDoubts({ userId: "ravi", isAdmin: false, cohortIds: [] })).filter((d) => d.mine).map((d) => d.id)).toEqual(["mine"]);
  });

  it("Today, the Doubts page and installed apps' inbox count the same ones", async () => {
    const items = await loadDoubts({ userId: "boss", isAdmin: true, cohortIds: [] });
    const page = doubtQueue(items, { view: "open" });
    const inbox = await loadInbox({ withEmails: false });
    expect(page.list.map((d) => d.id).sort()).toEqual(["concern", "new", "peer", "wroteback"]);
    expect(inbox.threads.map((t) => t.id).sort()).toEqual(["concern", "new", "peer", "wroteback"]);
    expect([await openComplaintCount(), await unansweredDoubtCount()]).toEqual([1, 3]);
  });

  it("a private concern is listed whatever batch is unticked or picked; a doubt follows the batch", async () => {
    h.unseen = ["asha"];
    const who = { userId: "boss", isAdmin: true, cohortIds: [] };
    expect((await loadDoubts(who)).map((d) => d.id)).toEqual(["concern"]);
    expect((await loadInbox({ withEmails: false })).threads.map((t) => t.id)).toEqual(["concern"]);
    // The number says the same as the list.
    expect([await openComplaintCount(), await unansweredDoubtCount()]).toEqual([1, 0]);
    h.unseen = [];
    expect((await loadDoubts({ ...who, cohortFilter: "cccccccc-0000-4000-8000-000000000001" })).map((d) => d.id)).toEqual(["concern"]);
  });
});
