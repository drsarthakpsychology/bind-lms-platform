import { ApiFail } from "@/lib/app-api/respond";
import { appRoute, GATES } from "@/lib/app-api/route";
import { uuid } from "@/lib/app-api/schemas";
import { createAdminClient } from "@/lib/supabase/server";

export const runtime = "nodejs";

/** POST: "I have read it", on my own notice that asked for it. The first tap counts; a second one answers the same time. */
export const POST = appRoute<{ id: string }>({ auth: "bearer", gates: GATES.notifications }, async ({ user, params, limitWrite }): Promise<{ readAt: string }> => {
  if (!uuid.safeParse(params.id).success) throw new ApiFail("not_found");
  await limitWrite(`app:have-read:${user.profile.id}`, 30);
  const db = createAdminClient();
  const { data: n, error } = await db.from("notifications").select("*").eq("id", params.id).eq("user_id", user.profile.id).maybeSingle();
  if (error) throw new ApiFail("server_error");
  if (!n) throw new ApiFail("not_found");
  if (n.ask_read !== true) throw new ApiFail("conflict", "This message does not ask for it.");
  if (n.have_read_at) return { readAt: n.have_read_at as string };
  const at = new Date().toISOString();
  const r = await db.from("notifications").update({ have_read_at: at, read_at: n.read_at ?? at, opened_at: n.opened_at ?? at }).eq("id", params.id).is("have_read_at", null);
  if (r.error) throw new ApiFail("server_error");
  return { readAt: at };
});
