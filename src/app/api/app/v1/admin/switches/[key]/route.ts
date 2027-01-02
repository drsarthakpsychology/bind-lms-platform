import { z } from "zod";
import { createAdminClient } from "@/lib/supabase/server";
import { audit } from "@/lib/auth/audit";
import { isFlagKey } from "@/lib/app-api/admin-r2b";
import { plainState, type FlagStatus } from "@/lib/flags";
import { changedElsewhere } from "@/lib/ops/seen";
import { ApiFail } from "@/lib/app-api/respond";
import { appRoute } from "@/lib/app-api/route";

export const runtime = "nodejs";

const schema = z.object({ state: z.enum(["off", "live", "unlocked"]), /** What the page showed. Older apps leave it out. */ from: z.enum(["off", "live", "unlocked"]).optional() });

/** POST /api/app/v1/admin/switches/:key: hide, show locked, or open a feature for students (the website's /api/admin/flags). Super Admin only. */
export const POST = appRoute<{ key: string }>({ auth: "superAdmin" }, async ({ user, params, body, limitWrite }): Promise<{ key: string; state: string }> => {
  const key = String(params.key ?? "");
  if (!/^[a-z0-9_]{1,64}$/.test(key)) throw new ApiFail("not_found");
  const { state, from } = await body(schema, 512);
  await limitWrite(`app:switch:${user.profile.id}`, 30);
  const admin = createAdminClient();
  if (!(await isFlagKey(admin, key))) throw new ApiFail("not_found");
  if (from) {
    const now = (await admin.from("feature_flags").select("status").eq("key", key).maybeSingle()) as { data: { status: string | null } | null };
    // As the page shows them: a stored "live" reads as off for most switches.
    const plain = (x: string) => plainState(key, x as FlagStatus);
    if (now.data?.status && plain(now.data.status) !== plain(from) && plain(now.data.status) !== plain(state)) throw changedElsewhere();
  }
  const { error } = await admin.from("feature_flags").update({ status: state, enabled: state !== "off", updated_at: new Date().toISOString() }).eq("key", key);
  if (error) throw new ApiFail("server_error", "Could not change it. Try again.");
  await audit(admin, { action: "flag.set", targetType: "feature_flag", targetId: key, details: { status: state, via: "app" }, actor: { id: user.profile.id, email: user.profile.email ?? null } });
  return { key, state };
});
