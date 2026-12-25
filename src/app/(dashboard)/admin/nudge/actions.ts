"use server";

import type { Res } from "@/components/clinic/result";
import type { CallResult } from "@/lib/app-api/contract";
import { ApiFail, MESSAGE } from "@/lib/app-api/respond";
import { requireSuperAdmin } from "@/lib/auth/guards";
import { nudgeSchema, sendNudge } from "@/lib/people/nudge";
import { rateLimitWrite } from "@/lib/rate-limit";

/** The website's own way to the same send as the app (Super Admin only). */
export async function nudge(body: unknown): Promise<Res<CallResult>> {
  try {
    const me = await requireSuperAdmin();
    if (!me) throw new ApiFail("forbidden");
    if (!(await rateLimitWrite(`nudge:${me.id}`, 6))) throw new ApiFail("rate_limited");
    const b = nudgeSchema.safeParse(body);
    if (!b.success) throw new ApiFail("bad_request", "Pick a student and write the message.");
    return { ok: true, data: await sendNudge(me.id, b.data, Date.now()) };
  } catch (e) {
    if (e instanceof ApiFail) return { ok: false, code: e.code, error: e.message };
    console.error("nudge failed:", e instanceof Error ? e.message : e);
    return { ok: false, code: "server_error", error: MESSAGE.server_error };
  }
}
