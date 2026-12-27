import { beforeEach, describe, expect, it, vi } from "vitest";

const h = vi.hoisted(() => ({ answers: {} as Record<string, { data: unknown; error: unknown }>, access: vi.fn() }));
vi.mock("server-only", () => ({}));
vi.mock("@/lib/cohorts/access", () => ({ loadStudentAccess: h.access }));
vi.mock("@/lib/supabase/server", () => {
  const client = () => ({
    from: (table: string) => {
      const q: Record<string, unknown> = {};
      for (const k of ["select", "eq"]) q[k] = () => q;
      q.single = q.maybeSingle = async () => h.answers[table];
      return q;
    },
  });
  return { createAdminClient: client, createClient: async () => client() };
});

import { authorizeAndResolveLesson } from "./proxy-client";

const none = { cohortIds: [], cohortLessonIds: new Set(), grantedLessonIds: new Set() };
const ask = () => authorizeAndResolveLesson({ userId: "u", role: "student", scope: "full", lessonId: "l", serviceRole: true });

beforeEach(() => {
  h.answers = {
    lessons: { data: { course_id: "c", status: "published", video_storage_path: "v.mp4", courses: { is_published: true } }, error: null },
    course_enrollments: { data: { course_id: "c" }, error: null },
  };
  h.access.mockResolvedValue({ ...none, status: "ready" });
});

describe("may this person watch", () => {
  it("yes when enrolled, no when not", async () => {
    expect((await ask()).authorized).toBe(true);
    h.answers.course_enrollments = { data: null, error: null };
    expect(await ask()).toMatchObject({ authorized: false });
    expect((await ask()).retry).toBeUndefined();
  });

  it("never the older, wider rule when the batches could not be read", async () => {
    h.access.mockResolvedValue({ ...none, status: "unavailable" });
    expect(await ask()).toEqual({ authorized: false, resolved: null, retry: true });
  });

  it("a database that does not answer is no 'no'; a lecture that is not there is", async () => {
    h.answers.lessons = { data: null, error: { code: "57014" } };
    expect(await ask()).toMatchObject({ authorized: false, retry: true });
    h.answers.lessons = { data: null, error: { code: "PGRST116" } };
    expect((await ask()).retry).toBeUndefined();
    h.answers.lessons = { data: { course_id: "c", status: "published", courses: { is_published: true } }, error: null };
    h.answers.course_enrollments = { data: null, error: { code: "57014" } };
    expect(await ask()).toMatchObject({ authorized: false, retry: true });
  });
});
