import { beforeEach, describe, expect, it, vi } from "vitest";
import { makeTestDb } from "@/lib/app-api/test-db";

const h = vi.hoisted(() => ({ db: null as unknown }));
vi.mock("server-only", () => ({}));
vi.mock("react", async (orig) => ({ ...(await orig<typeof import("react")>()), cache: (f: unknown) => f }));
vi.mock("@/lib/supabase/server", () => ({ createAdminClient: () => h.db, createClient: async () => h.db }));
vi.mock("@/lib/people/hidden-ids", () => ({ loadStudentHiddenIds: async () => new Set<string>(["robot"]), loadHiddenIds: async () => new Set<string>(["robot"]) }));
vi.mock("@/lib/people/sight", () => ({ adminSight: async () => ({ hiddenPeople: new Set<string>(["robot"]), hiddenCohorts: new Set<string>() }) }));
vi.mock("@/lib/test-mode/server", () => ({ currentTestScope: async () => null }));

import { loadInbox } from "@/app/(dashboard)/admin/inbox/data";
import { doubtQueue } from "@/lib/admin/queue";
import { loadDoubts, openComplaintCount, unansweredDoubtCount } from "./data";

const doubt = (id: string, over: object = {}) => ({ id, user_id: "asha", kind: "doubt", status: "open", title: id, body: "b", cohort_id: null, created_at: `2026-12-0${id.length}T00:00:00Z`, ...over });
const reply = (id: string, doubt_id: string, user_id: string, day: number) => ({ id, doubt_id, user_id, body: "x", hidden: false, created_at: `2026-12-1${day}T00:00:00Z` });

beforeEach(() => {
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
  it("Today, the Doubts page and installed apps' inbox count the same ones", async () => {
    const items = await loadDoubts({ userId: "boss", isAdmin: true, cohortIds: [] });
    const page = doubtQueue(items, { view: "open" });
    const inbox = await loadInbox({ withEmails: false });
    expect(page.list.map((d) => d.id).sort()).toEqual(["concern", "new", "peer", "wroteback"]);
    expect(inbox.threads.map((t) => t.id).sort()).toEqual(["concern", "new", "peer", "wroteback"]);
    expect([await openComplaintCount(), await unansweredDoubtCount()]).toEqual([1, 3]);
  });
});
