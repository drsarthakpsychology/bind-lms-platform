import { z } from "zod";
import { createCourseRecord } from "@/app/(dashboard)/admin/courses/actions";
import type { CourseCreateResult } from "@/lib/app-api/contract";
import { ApiFail } from "@/lib/app-api/respond";
import { appRoute } from "@/lib/app-api/route";
import { failFrom } from "./builder";

export const runtime = "nodejs";

const schema = z.object({ title: z.string().trim().min(1).max(200), published: z.boolean().optional() });

/** POST /api/app/v1/admin/courses: a new course (the website's "New course"). Drafts are hidden from students. Super Admin only. */
export const POST = appRoute({ auth: "superAdmin", once: true }, async ({ user, body, limitWrite }): Promise<CourseCreateResult> => {
  const b = await body(schema, 2048);
  await limitWrite(`app:course:${user.profile.id}`, 20);
  const published = b.published === true;
  const r = await createCourseRecord(b.title, published);
  if (r.error) failFrom(r.error);
  if (!r.id) throw new ApiFail("server_error");
  return { id: r.id, title: b.title.trim(), published };
});
