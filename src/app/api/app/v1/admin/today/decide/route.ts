import type { TodayDecideResult } from "@/lib/app-api/contract-today";
import { appRoute } from "@/lib/app-api/route";
import { clinicDb } from "@/lib/clinic/db";
import { once } from "@/lib/idempotency";
import { askedLong } from "@/lib/notify/hold";
import { decideToday, todayDecideSchema } from "@/lib/today/decide";

export const runtime = "nodejs";
// The decision can move OPD days, and the notice waits ten seconds (thirty with a screen reader) after the answer.
export const maxDuration = 90;

/**
 * POST /api/app/v1/admin/today/decide { door: request | paper | course | place, ... }: the decisions of the cards, the student told after ten seconds.
 * Super Admin; papers also with the permission "opd.papers.review" (checked where each decision is made). `Idempotency-Key` makes a second tap count once.
 */
export const POST = appRoute({ auth: "admin", sandbox: true }, async ({ req, user, body, limitWrite }): Promise<TodayDecideResult> => {
  const b = await body(todayDecideSchema, 8192);
  await limitWrite(`app:clinic-admin:${user.profile.id}`, 240);
  return once({ req, userId: user.profile.id, scope: "admin-today-decide", input: b }, () => decideToday(clinicDb(), user.profile, b, Date.now(), { long: askedLong(req) }));
});
