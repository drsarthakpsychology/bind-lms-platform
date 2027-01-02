import { z } from "zod";
import { ApiFail } from "@/lib/app-api/respond";
import { appRoute } from "@/lib/app-api/route";
import { markReview, reviewById } from "@/lib/prep/written-server";

export const runtime = "nodejs";

/** GET /api/app/v1/admin/written/:id: one answer with its point list. */
export const GET = appRoute<{ id: string }>({ auth: "admin" }, async ({ params }) => {
  const r = await reviewById(params.id);
  if (!r) throw new ApiFail("not_found");
  return r;
});

const schema = z.object({ ticks: z.array(z.number().int().min(0).max(100)).max(100), comment: z.string().max(2000), sentAt: z.string().max(40).optional() });

/** POST /api/app/v1/admin/written/:id {ticks, comment, sentAt}: the teacher's marks (super admin only). */
export const POST = appRoute<{ id: string }>({ auth: "superAdmin", once: true }, async ({ user, params, body, limitWrite }) => {
  const b = await body(schema, 16_000);
  await limitWrite(`app:review:${user.profile.id}`, 120);
  const r = await markReview(params.id, user.profile.id, b.ticks, b.comment, b.sentAt);
  if (r.error) throw new ApiFail("conflict", r.error);
  return { marked: true };
});
