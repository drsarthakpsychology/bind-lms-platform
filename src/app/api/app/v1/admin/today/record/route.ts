import type { TodayRecords } from "@/lib/app-api/contract-today";
import { ApiFail } from "@/lib/app-api/respond";
import { appRoute } from "@/lib/app-api/route";
import { uuid } from "@/lib/app-api/schemas";
import { clinicDb } from "@/lib/clinic/db";
import { isRecordKey, noticeRecords, readRecords, type NoticeRow } from "@/lib/today/record";

export const runtime = "nodejs";

/**
 * GET /api/app/v1/admin/today/record?key=leave:<id> : one request, paper, letter or call as it stands now, open or decided long ago.
 * ?notice=<id> : all that one of this admin's own notices is about. An empty list: it is deleted.
 */
export const GET = appRoute({ auth: "admin" }, async ({ user, query }): Promise<TodayRecords> => {
  const db = clinicDb();
  const now = Date.now();
  const key = query.get("key");
  const notice = query.get("notice");
  if (key && isRecordKey(key)) return { v: 1, records: await readRecords(db, user.profile, [key], now) };
  if (!notice || !uuid.safeParse(notice).success) throw new ApiFail("bad_request");
  const r = (await db.from("notifications").select("id, title, created_at, read_at").eq("id", notice).eq("user_id", user.profile.id).maybeSingle()) as { data: NoticeRow | null };
  if (!r.data) return { v: 1, records: [] };
  return { v: 1, records: (await noticeRecords(db, user.profile, [r.data], now)).get(r.data.id) ?? [] };
});
