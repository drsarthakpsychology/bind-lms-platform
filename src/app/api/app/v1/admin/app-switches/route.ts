import { revalidateTag } from "next/cache";
import { z } from "zod";
import type { AppSwitches, AppSwitchKey } from "@/lib/app-api/contract";
import { ApiFail } from "@/lib/app-api/respond";
import { appRoute } from "@/lib/app-api/route";
import { auditQuietly } from "@/lib/auth/audit";
import { readSetting, saveSetting, SETTING } from "@/lib/ops/app-settings";
import { createAdminClient } from "@/lib/supabase/server";

export const runtime = "nodejs";

const NAMES: Record<AppSwitchKey, string> = {
  session_notices: "Tell students when a session starts",
  attendance_sessions_only: "Attendance counts sessions only",
  points_v2: "New points rule",
};
const KEYS = Object.keys(NAMES) as [AppSwitchKey, ...AppSwitchKey[]];

async function load(): Promise<AppSwitches> {
  const [on, points] = await Promise.all([readSetting(SETTING.switches), createAdminClient().from("weekly_points_v2").select("week").limit(1)]);
  return { v: 1, switches: KEYS.map((key) => ({ key, on: on[key] === true, name: NAMES[key], ready: key !== "points_v2" || !points.error })) };
}

/** GET: the switches that start off, and whether each can be switched on yet. */
export const GET = appRoute({ auth: "admin" }, async (): Promise<AppSwitches> => load());

/** PUT { key, on }: students see the difference within about ten seconds (points: five minutes). */
export const PUT = appRoute({ auth: "superAdmin" }, async ({ user, body, limitWrite }): Promise<AppSwitches> => {
  const b = await body(z.object({ key: z.enum(KEYS), on: z.boolean() }).strict(), 256);
  await limitWrite(`app:switch:${user.profile.id}`, 30);
  const now = await load();
  if (b.on && !now.switches.find((s) => s.key === b.key)?.ready) throw new ApiFail("unavailable", "This starts once the database update is run.", { reason: "not_ready" });
  // Read fresh and strictly: a failed or old read must never switch another one back.
  const was = await createAdminClient().from("admin_settings").select("value").eq("key", SETTING.switches).maybeSingle();
  if (was.error) throw new ApiFail("server_error", "Not saved. Try again.");
  if (await saveSetting(SETTING.switches, { ...((was.data?.value as Record<string, unknown> | undefined) ?? {}), [b.key]: b.on }, user.profile.id)) throw new ApiFail("server_error", "Not saved. Try again.");
  await auditQuietly(createAdminClient(), { action: "app_switch.set", targetType: "app_switch", targetId: b.key, details: { on: b.on }, actor: { id: user.profile.id, email: user.profile.email } });
  if (b.key === "points_v2") revalidateTag("points", { expire: 0 });
  return load();
});
