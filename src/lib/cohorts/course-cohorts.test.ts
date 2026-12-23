import { expect, it, vi } from "vitest";

vi.mock("server-only", () => ({}));
import { fakeDb, type FakeDb } from "@/lib/certificates/fake-db";
let db: FakeDb;
vi.mock("@/lib/supabase/server", () => ({ createAdminClient: () => db }));
import { loadCourseCohorts } from "./admin-data";

it("a course keeps an unticked running batch (its students get the lectures); only an ended one stays out", async () => {
  db = fakeDb({
    cohorts: [{ id: "run", name: "Cohort 2", status: "active", course_id: "c" }, { id: "old", name: "Cohort 1", status: "ended", course_id: "c" }],
    feature_flags: [{ key: "batch:run", status: "off" }],
    profiles: [], cohort_members: [], lessons: [], lesson_cohorts: [],
  });
  expect((await loadCourseCohorts("c")).cohorts.map((c) => c.id)).toEqual(["run"]);
});
