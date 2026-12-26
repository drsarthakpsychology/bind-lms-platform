import { NextResponse } from "next/server";
import { okTagged } from "@/lib/app-api/respond";
import { getSession } from "@/lib/auth/session";
import { isUuid } from "@/lib/clinic/schemas";
import { liveNumber } from "@/lib/live/number";
import { rateLimitFast } from "@/lib/rate-limit-fast";

export const runtime = "nodejs";

/** GET /api/live (?cohort= for an admin): the website's "has anything changed?" (src/components/live/live-refresh.tsx). */
export async function GET(req: Request): Promise<Response> {
  const s = await getSession();
  if (s.status !== "ok") return NextResponse.json({ ok: false }, { status: 401, headers: { "Cache-Control": "no-store" } });
  if (!rateLimitFast(`web:live:${s.profile.id}`, 60)) return NextResponse.json({ ok: false }, { status: 429, headers: { "Cache-Control": "no-store" } });
  try {
    const cohort = new URL(req.url).searchParams.get("cohort");
    return okTagged(req, await liveNumber(s.profile, cohort && isUuid(cohort) ? cohort : null));
  } catch (e) {
    console.warn("live number not read:", e instanceof Error ? e.message : e);
    return NextResponse.json({ ok: false }, { status: 500, headers: { "Cache-Control": "no-store" } });
  }
}
