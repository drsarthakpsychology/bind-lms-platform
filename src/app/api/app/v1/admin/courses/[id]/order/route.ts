import { z } from "zod";
import { saveLessonOrder } from "@/app/(dashboard)/admin/courses/[courseId]/actions";
import { appRoute } from "@/lib/app-api/route";
import { failFrom, idOrNotFound } from "../../builder";

export const runtime = "nodejs";

const schema = z.object({
  items: z
    .array(z.object({ id: z.string().uuid(), week: z.number().int().min(1).max(520), order: z.number().int().min(1).max(100000) }))
    .min(1)
    .max(2000),
});

/** PUT /api/app/v1/admin/courses/:id/order: the lectures that moved, with their week and number (the website's saveLessonOrder). Super Admin only. */
export const PUT = appRoute<{ id: string }>({ auth: "superAdmin" }, async ({ user, params, body, limitWrite }) => {
  const id = idOrNotFound(params.id);
  const b = await body(schema, 256 * 1024);
  await limitWrite(`app:course:${user.profile.id}`, 30);
  const r = await saveLessonOrder(id, b.items);
  if (r.error) failFrom(r.error);
  return { saved: b.items.length };
});
