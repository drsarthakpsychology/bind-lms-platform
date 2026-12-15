import { describe, expect, it, vi } from "vitest";

vi.mock("server-only", () => ({}));
vi.mock("next/cache", () => ({ revalidatePath: () => undefined }));
const h = vi.hoisted(() => ({ db: null as unknown }));
vi.mock("@/lib/supabase/server", () => ({ createAdminClient: () => h.db, createClient: async () => h.db }));
vi.mock("@/lib/auth/guards", () => ({
  requireAdmin: async () => ({ id: "me", role: "admin" }),
  requireSuperAdmin: async () => ({ id: "me", role: "admin" }),
}));

import { fakeDb } from "@/lib/test-mode/fake-db";
import { loadRemovedIdsFrom, type RemovalDb } from "@/lib/people/removal";
import { loadOpenFailures } from "@/lib/email/failed";
import { loadRecipientData } from "@/app/(dashboard)/admin/emails/actions";

/**
 * Reads that used to ask for more than 1000 rows in one go. The fake answers
 * at most 1000 rows per read, like the real database API, so each test fails
 * if its read is not paged.
 */
const many = <T,>(n: number, make: (i: number) => T): T[] => Array.from({ length: n }, (_, i) => make(i));

describe("reads past 1000 rows", () => {
  it("removed accounts: every one is found", async () => {
    const db = fakeDb({ profiles: many(1200, (i) => ({ id: `p${i}`, status: "blocked", block_reason: "[removed] left" })) }, { cap: 1000 });
    const ids = await loadRemovedIdsFrom(db as unknown as RemovalDb);
    expect(ids.size).toBe(1200);
    expect(ids.has("p1199")).toBe(true);
  });

  it("failed emails: a later good send past row 1000 still clears the failure", async () => {
    const sends = [
      { id: "f1", recipient: "a@x.co", subject: "Hi", status: "failed", created_at: "2026-12-10T00:00:00Z", dismissed_at: null },
      ...many(1100, (i) => ({ id: `ok${String(i).padStart(5, "0")}`, recipient: "a@x.co", subject: "Old", status: "sent", created_at: "2026-12-01T00:00:00Z" })),
      { id: "ok99999", recipient: "a@x.co", subject: "Hi", status: "delivered", created_at: "2026-12-11T00:00:00Z" },
    ];
    const db = fakeDb({ email_sends: sends }, { cap: 1000 });
    // eslint-disable-next-line @typescript-eslint/no-explicit-any -- the fake stands in for the client
    expect(await loadOpenFailures(db as any)).toEqual([]);
  });

  it("email audiences: every enrolment and cohort member is counted", async () => {
    h.db = fakeDb(
      {
        courses: [{ id: "c1", title: "Course", is_published: true }],
        profiles: many(1300, (i) => ({ id: `s${i}`, email: `s${i}@x.co`, is_test: false, role: "student" })),
        course_enrollments: many(1300, (i) => ({ course_id: "c1", user_id: `s${i}` })),
        cohorts: [{ id: "co1", name: "Cohort 1", status: "active", created_at: "2026-01-01" }],
        cohort_members: many(1300, (i) => ({ cohort_id: "co1", user_id: `s${i}` })),
      },
      { cap: 1000 },
    );
    const r = await loadRecipientData();
    expect(r.students).toHaveLength(1300);
    expect(r.enrolledByCourse.c1).toHaveLength(1300);
    expect(r.membersByCohort.co1).toHaveLength(1300);
  });
});
