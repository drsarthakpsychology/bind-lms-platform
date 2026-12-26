import { z } from "zod";
import { addToCourse, changeCohortMembership, loadCoursePeople, newCohortForCourse, removeFromCourse } from "@/app/(dashboard)/admin/courses/[courseId]/people-actions";
import { loadCourseCohorts } from "@/lib/cohorts/admin-data";
import type { CoursePeopleData, CoursePeopleResult } from "@/lib/app-api/contract";
import { appRoute } from "@/lib/app-api/route";
import { ApiFail } from "@/lib/app-api/respond";
import { allRowsIn } from "@/lib/db/all-rows";
import { createAdminClient } from "@/lib/supabase/server";
import { UUID, assertCourse, failFrom, idOrNotFound } from "../../builder";

export const runtime = "nodejs";

const uuid = z.string().regex(UUID);
/** What a batch held when they were taken out of it, sent back by Undo (checked again when it is saved). */
const kept = z.object({ addedAt: z.string().max(40), addedBy: z.string().max(40).nullable(), firstDay: z.string().max(10).optional() });
const schema = z.discriminatedUnion("action", [
  z.object({ action: z.literal("enroll"), userIds: z.array(uuid).min(1).max(1000), cohortId: uuid.nullable().optional() }),
  z.object({ action: z.literal("unenroll"), userId: uuid }),
  z.object({ action: z.literal("cohort"), userId: uuid, cohortId: uuid, op: z.enum(["add", "remove"]), was: kept.optional() }),
  z.object({ action: z.literal("move"), userId: uuid, from: uuid.nullable(), to: uuid }),
  z.object({ action: z.literal("newCohort"), name: z.string().trim().min(1).max(80), shareExisting: z.boolean().optional() }),
]);

const NOT_STUDENT = "That person is not a student any more. Pull down to refresh.";

/** Every id is a student's account (never an admin's, never a made-up id). */
async function assertStudents(ids: string[]): Promise<void> {
  const { data, error } = await allRowsIn(ids, (c) => createAdminClient().from("profiles").select("id, role").in("id", c).order("id"));
  if (error) throw new ApiFail("server_error");
  const students = new Set((data ?? []).filter((p) => p.role === "student").map((p) => String(p.id)));
  if (ids.some((id) => !students.has(id))) throw new ApiFail("not_found", NOT_STUDENT);
}

/** The cohort belongs to this course (and, to add anyone, is still running). */
async function courseCohort(courseId: string, cohortId: string, toAdd: boolean): Promise<void> {
  const r = await loadCourseCohorts(courseId);
  if (!r.ready) throw new ApiFail("bad_request", "Run the cohorts database step first.");
  const c = r.cohorts.find((x) => x.id === cohortId);
  if (!c) throw new ApiFail("not_found", "That batch isn't in this course. Pull down to refresh.");
  if (toAdd && c.status === "ended") throw new ApiFail("bad_request", `${c.name} has ended. Pick a running batch.`);
}

/** The cohorts of this course the student is in now (read here, never taken from the phone). */
async function cohortsOf(courseId: string, userId: string): Promise<string[]> {
  const r = await loadCourseCohorts(courseId);
  if (!r.ready || !r.cohorts.length) return [];
  const { data, error } = await createAdminClient().from("cohort_members").select("cohort_id").eq("user_id", userId);
  if (error) throw new ApiFail("server_error");
  const mine = new Set((data ?? []).map((m) => String(m.cohort_id)));
  return r.cohorts.filter((c) => mine.has(c.id)).map((c) => c.id);
}

/**
 * GET /api/app/v1/admin/courses/:id/people: everyone who could take the
 * course, who is in it, and its cohorts (the website's loadCoursePeople).
 * A View Admin can read.
 */
export const GET = appRoute<{ id: string }>({ auth: "admin" }, async ({ params }): Promise<CoursePeopleData> => {
  const id = idOrNotFound(params.id);
  await assertCourse(id);
  const r = await loadCoursePeople(id);
  return {
    cohortsReady: r.cohortsReady,
    cohorts: r.cohorts.map((c) => ({ id: c.id, name: c.name, status: c.status, members: c.members })),
    people: r.people.map((p) => ({ id: p.id, email: p.email, name: p.name, cohortIds: p.cohortIds, enrolled: p.enrolled })),
  };
});

/**
 * POST /api/app/v1/admin/courses/:id/people: enrol, unenrol, add to or take
 * out of a cohort, move between this course's cohorts, or make a new cohort
 * for the course. Each runs the website's own action (src/app/(dashboard)/
 * admin/courses/[courseId]/people-actions.ts). Every student and cohort id is
 * checked against this course first. Super Admin only.
 */
export const POST = appRoute<{ id: string }>({ auth: "superAdmin" }, async ({ user, params, body, limitWrite }): Promise<CoursePeopleResult> => {
  const courseId = idOrNotFound(params.id);
  const b = await body(schema, 64 * 1024);
  await limitWrite(`app:course-people:${user.profile.id}`, 60);
  await assertCourse(courseId);
  switch (b.action) {
    case "enroll": {
      const ids = [...new Set(b.userIds)];
      await assertStudents(ids);
      if (b.cohortId) await courseCohort(courseId, b.cohortId, true);
      const r = await addToCourse(courseId, ids, b.cohortId ?? null);
      if (r.error) failFrom(r.error);
      return { done: true, added: r.added };
    }
    case "unenroll": {
      await assertStudents([b.userId]);
      const cohortIds = await cohortsOf(courseId, b.userId);
      const r = await removeFromCourse(courseId, b.userId, cohortIds);
      if (r.error) failFrom(r.error);
      return { done: true, cohortIds, was: r.was ?? [] };
    }
    case "cohort": {
      await assertStudents([b.userId]);
      const r = await changeCohortMembership(courseId, b.userId, b.cohortId, b.op, b.op === "add" ? b.was : undefined);
      if (r.error) failFrom(r.error);
      return { done: true, ...(r.was ? { was: [{ cohortId: b.cohortId, ...r.was }] } : {}) };
    }
    case "move": {
      if (b.from === b.to) throw new ApiFail("bad_request", "They are already in that cohort.");
      await assertStudents([b.userId]);
      await courseCohort(courseId, b.to, true);
      // The first day and join date go with them into the new batch.
      let was: Awaited<ReturnType<typeof changeCohortMembership>>["was"];
      if (b.from) {
        await courseCohort(courseId, b.from, false);
        const out = await changeCohortMembership(courseId, b.userId, b.from, "remove");
        if (out.error) failFrom(out.error);
        was = out.was;
      }
      const into = await changeCohortMembership(courseId, b.userId, b.to, "add", was);
      if (into.error) {
        // Put them back where they were, so a failed move changes nothing.
        if (b.from) await changeCohortMembership(courseId, b.userId, b.from, "add", was);
        failFrom(into.error);
      }
      return { done: true };
    }
    case "newCohort": {
      if (b.name.startsWith("Test mode ")) throw new ApiFail("bad_request", "That name is kept for test mode. Pick another.");
      const r = await newCohortForCourse(courseId, b.name, b.shareExisting === true);
      if (r.error || !r.id) failFrom(r.error ?? "Could not make the cohort.");
      return { done: true, id: r.id };
    }
  }
});
