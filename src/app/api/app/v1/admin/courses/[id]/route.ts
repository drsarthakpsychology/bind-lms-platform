import { z } from "zod";
import { renameCourse, setCoursePublished } from "@/app/(dashboard)/admin/courses/actions";
import type { CourseEditResult } from "@/lib/app-api/contract";
import { appRoute } from "@/lib/app-api/route";
import { assertCourse, failFrom, idOrNotFound } from "../builder";

export const runtime = "nodejs";

const schema = z
  .object({ title: z.string().trim().min(1).max(200).optional(), published: z.boolean().optional() })
  .refine((b) => b.title !== undefined || b.published !== undefined, "empty");

/** PATCH /api/app/v1/admin/courses/:id: rename, publish or set to draft (the website's renameCourse and setCoursePublished). Super Admin only. */
export const PATCH = appRoute<{ id: string }>({ auth: "superAdmin" }, async ({ user, params, body, limitWrite }): Promise<CourseEditResult> => {
  const id = idOrNotFound(params.id);
  const b = await body(schema, 2048);
  await limitWrite(`app:course:${user.profile.id}`, 30);
  await assertCourse(id);
  if (b.title !== undefined) {
    const r = await renameCourse(id, b.title);
    if (r.error) failFrom(r.error);
  }
  if (b.published !== undefined) {
    const r = await setCoursePublished(id, b.published);
    if (r.error) failFrom(r.error);
  }
  return { id, ...(b.title !== undefined ? { title: b.title.trim() } : {}), ...(b.published !== undefined ? { published: b.published } : {}) };
});
