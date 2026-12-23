import { z } from "zod";
import { submitMyDetails } from "@/app/(dashboard)/details-actions";
import type { MyDetails } from "@/lib/app-api/contract";
import { ApiFail } from "@/lib/app-api/respond";
import { appRoute } from "@/lib/app-api/route";
import { detailsDraft, detailsWaiting } from "@/lib/profile-details/ask";
import { createAdminClient } from "@/lib/supabase/server";

export const runtime = "nodejs";

const line = z.string().max(200);
const schema = z.object({ full_name: line, phone: line, city: line, state: line, country: line, qualification: line, institution: line, occupation: line, confirmed: z.literal(true) });

/** GET /api/app/v1/me/details: the first details after joining: still to give? With what is known already. */
export const GET = appRoute({ auth: "bearer" }, async ({ user }): Promise<MyDetails> => {
  const db = createAdminClient();
  const needed = user.profile.role === "student" && (await detailsWaiting(db, user.profile.id));
  return { v: 1, needed, values: needed ? await detailsDraft(db, user.profile) : null };
});

/** POST /api/app/v1/me/details: send them, checked and ticked as correct (the website's own save). */
export const POST = appRoute({ auth: "bearer" }, async ({ user, body, limitWrite }) => {
  const { confirmed, ...values } = await body(schema);
  if (user.profile.role !== "student") throw new ApiFail("forbidden");
  await limitWrite(`app:me:${user.profile.id}`, 20);
  const r = await submitMyDetails(values, confirmed);
  if (r.errors) throw new ApiFail("bad_request", r.error ?? undefined, { errors: r.errors });
  if (r.error) throw new ApiFail("server_error", r.error);
  return { ok: true };
});
