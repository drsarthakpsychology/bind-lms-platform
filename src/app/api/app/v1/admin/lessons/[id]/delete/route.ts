import { revalidatePath } from "next/cache";
import { z } from "zod";
import { deleteWarning, deleteWithWarning } from "@/lib/admin/delete-content";
import type { AdminDeleteWarning } from "@/lib/app-api/contract";
import { ApiFail } from "@/lib/app-api/respond";
import { appRoute } from "@/lib/app-api/route";
import { uuid } from "@/lib/app-api/schemas";

export const runtime = "nodejs";

/** GET: what goes with this lecture, in plain lines, before anything is deleted. */
export const GET = appRoute<{ id: string }>({ auth: "superAdmin" }, async ({ params }): Promise<AdminDeleteWarning> => {
  if (!uuid.safeParse(params.id).success) throw new ApiFail("not_found");
  return deleteWarning("lecture", params.id);
});

/** POST { confirm: the title, handIns: the number that was shown }: deletes it for good. */
export const POST = appRoute<{ id: string }>({ auth: "superAdmin" }, async ({ user, params, body, limitWrite }) => {
  if (!uuid.safeParse(params.id).success) throw new ApiFail("not_found");
  const b = await body(z.object({ confirm: z.string().max(500), handIns: z.number().int().min(0) }).strict(), 2048);
  await limitWrite(`app:delete-content:${user.profile.id}`, 10);
  await deleteWithWarning("lecture", params.id, b, { id: user.profile.id, email: user.profile.email });
  revalidatePath("/admin/courses");
  revalidatePath("/dashboard");
  return { deleted: true };
});
