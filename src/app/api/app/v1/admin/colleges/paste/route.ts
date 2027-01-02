import { done } from "@/lib/app-api/admin-colleges";
import type { CollegePasted } from "@/lib/app-api/contract-crm";
import { appRoute } from "@/lib/app-api/route";
import { collegePasteShape, pasteColleges } from "@/lib/crm/colleges-store";
import { createAdminClient } from "@/lib/supabase/server";

export const runtime = "nodejs";

/** POST { text, save }: what a pasted list would add, or adds it (Super Admin). */
export const POST = appRoute({ auth: "superAdmin", once: true }, async ({ user, body, limitWrite }): Promise<CollegePasted> => {
  const b = await body(collegePasteShape, 900 * 1024);
  await limitWrite(`app:colleges:${user.profile.id}`, 60);
  const { rows, fresh, saved, cut } = done(await pasteColleges(createAdminClient(), user.profile.id, b));
  return { rows, fresh, saved, cut };
});
