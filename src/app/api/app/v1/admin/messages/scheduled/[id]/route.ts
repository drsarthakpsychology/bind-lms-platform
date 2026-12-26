import { ApiFail } from "@/lib/app-api/respond";
import { appRoute } from "@/lib/app-api/route";
import { uuid } from "@/lib/app-api/schemas";
import { cancelScheduled } from "@/lib/notify/scheduled";

export const runtime = "nodejs";

/** DELETE: take a waiting message back. Nobody was told. */
export const DELETE = appRoute<{ id: string }>({ auth: "superAdmin" }, async ({ params }) => {
  if (!uuid.safeParse(params.id).success) throw new ApiFail("not_found");
  await cancelScheduled(params.id, Date.now());
  return { cancelled: true };
});
