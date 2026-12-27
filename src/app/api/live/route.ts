import { NextResponse } from "next/server";
import { okTagged } from "@/lib/app-api/respond";
import { isUuid } from "@/lib/clinic/schemas";
import { closedOnly, liveNumber } from "@/lib/live/number";
import { webLiveUser } from "@/lib/live/web-user";
import { rateLimitFast } from "@/lib/rate-limit-fast";

export const runtime = "nodejs";

/** GET /api/live (?cohort= for an admin; ?quiet=1: only closed or not): the website's "has anything changed?" (src/components/live/live-refresh.tsx). */
export async function GET(req: Request): Promise<Response> {
  const who = await webLiveUser();
  // Could not be checked just now: the page asks again, nobody is sent away.
  if (who === "retry") return NextResponse.json({ ok: false }, { status: 503, headers: { "Cache-Control": "no-store", "Retry-After": "30" } });
  if (!who) return NextResponse.json({ ok: false }, { status: 401, headers: { "Cache-Control": "no-store" } });
  if (!rateLimitFast(`web:live:${who.id}`, 60)) return NextResponse.json({ ok: false }, { status: 429, headers: { "Cache-Control": "no-store" } });
  try {
    const q = new URL(req.url).searchParams;
    if (q.get("quiet") === "1") return okTagged(req, await closedOnly(who.role));
    const cohort = q.get("cohort");
    return okTagged(req, await liveNumber(who, cohort && isUuid(cohort) ? cohort : null));
  } catch (e) {
    console.warn("live number not read:", e instanceof Error ? e.message : e);
    return NextResponse.json({ ok: false }, { status: 500, headers: { "Cache-Control": "no-store" } });
  }
}
