import { beforeEach, expect, it, vi } from "vitest";

vi.mock("server-only", () => ({}));
const h = vi.hoisted(() => ({ hidden: new Set<string>() }));
vi.mock("@/lib/people/sight", () => ({ adminSight: async () => ({ batches: [], hiddenCohorts: new Set(["old"]), hiddenPeople: h.hidden, hiddenEmails: new Set() }) }));
vi.mock("@/lib/db/counts", async (orig) => ({ ...(await orig<typeof import("@/lib/db/counts")>()), emailTotals: async () => new Map(), visitTotals: async () => new Map(), progressTotals: async () => new Map() }));
import { fakeDb } from "@/lib/certificates/fake-db";
import { loadPipeline } from "./people";

const student = (id: string, over: Record<string, unknown> = {}) => ({ id, email: `${id}@x.co`, role: "student", status: "active", is_test: false, block_reason: null, created_at: "2026-06-01T00:00:00Z", ...over });
beforeEach(() => void (h.hidden = new Set(["again", "before", "gone"])));

it("an ended batch's student who asks again stays in Admissions; one who only asked before joining does not", async () => {
  const db = fakeDb({
    profiles: [student("again"), student("before"), student("gone", { status: "blocked", block_reason: "[deleted]" })],
    enquiries: [
      { id: "1", name: "Again", email: "again@x.co", created_at: "2026-12-20T00:00:00Z" },
      { id: "2", name: "Before", email: "before@x.co", created_at: "2026-05-01T00:00:00Z" },
      { id: "3", name: "Gone", email: "gone@x.co", created_at: "2026-12-20T00:00:00Z" },
      { id: "4", name: "New", email: "new@x.co", created_at: "2026-12-20T00:00:00Z" },
    ],
    cohorts: [{ id: "old", name: "Cohort 1" }],
    cohort_members: [{ cohort_id: "old", user_id: "again" }],
    crm_contacts: [], credential_invites: [], email_inbound: [], crm_activities: [],
  });
  const { people } = await loadPipeline(db as never);
  expect(people.map((p) => p.email).sort()).toEqual(["again@x.co", "new@x.co"]);
  expect(people.find((p) => p.email === "again@x.co")).toMatchObject({ isEnquiry: true, stage: "new" });
});
