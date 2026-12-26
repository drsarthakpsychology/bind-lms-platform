import "server-only";
import { z } from "zod";
import type { AdminClosed, AdminClosedBody } from "@/lib/app-api/contract";
import { ApiFail } from "@/lib/app-api/respond";
import { audit } from "@/lib/auth/audit";
import { clockWords } from "@/lib/calls/words";
import { hhmm, localDate } from "@/lib/clinic/time";
import { sessionTimes, trackingOf } from "@/lib/clinic/tracking";
import { batchIdFor, sendNotifications } from "@/lib/notify/send";
import { stripMarkup } from "@/lib/sanitize";
import { createAdminClient } from "@/lib/supabase/server";
import { saveSetting, SETTING } from "./app-settings";
import { CLOSED_TEXT, savedClosed } from "./closed";

/** Closing and opening the app (closed.ts says what it does to a student). */
export const closedBodySchema = z.union([
  z.object({ closed: z.literal(false) }).strict(),
  z.object({ closed: z.literal(true), message: z.string().trim().min(5).max(400), backAt: z.string().datetime({ offset: true }).nullable().optional(), anyway: z.boolean().optional() }).strict(),
]);

type Db = ReturnType<typeof createAdminClient>;
type SessionLike = { id: string; title: string; kind: string; date: string; start_time: string; end_time: string; status: "scheduled" | "cancelled" };

/** What runs now or starts within three hours. */
async function warningsOf(db: Db, now: number): Promise<string[]> {
  const { data } = await db.from("clinic_sessions").select("*").eq("date", localDate(now)).eq("status", "scheduled");
  const opd = new Set<string>();
  const out: string[] = [];
  for (const s of (data ?? []) as SessionLike[]) {
    const t = sessionTimes({ date: s.date, start: hhmm(s.start_time), end: hhmm(s.end_time) });
    if (now > t.endsAt || now < t.startsAt - 3 * 3_600_000) continue;
    const isOpd = s.kind.startsWith("opd_");
    const name = isOpd ? "OPD" : s.title;
    const k = trackingOf(s);
    const line = k.startedAt && !k.endedAt && !k.stoppedAt ? `Scanning is open in ${name}.` : now >= t.startsAt ? `${name} is running until ${clockWords(hhmm(s.end_time))}.` : `${name} starts at ${clockWords(hhmm(s.start_time))}.`;
    if (isOpd && opd.has(line)) continue;
    opd.add(line);
    out.push(line);
  }
  return out;
}

export async function loadClosed(now: number, db: Db = createAdminClient()): Promise<AdminClosed> {
  const since = new Date(now - 5 * 60_000).toISOString();
  const [s, warnings, students, app, web] = await Promise.all([
    savedClosed(),
    warningsOf(db, now).catch(() => []),
    db.from("profiles").select("id", { count: "exact", head: true }).eq("role", "student").eq("status", "active"),
    db.from("app_devices").select("user_id").eq("active", true).gte("last_seen_at", since).limit(1000),
    db.from("page_visits").select("user_id").gte("entered_at", since).limit(1000),
  ]);
  const using = new Set([...((app.data ?? []) as { user_id: string }[]), ...((web.data ?? []) as { user_id: string }[])].map((r) => r.user_id));
  return { v: 1, ...s, students: students.count ?? 0, usingNow: using.size, warnings };
}

export async function setClosed(me: { id: string; email: string | null }, b: AdminClosedBody, now: number, db: Db = createAdminClient()): Promise<AdminClosed> {
  if (b.closed) {
    const backAt = b.backAt ?? null;
    if (backAt && Date.parse(backAt) <= now) throw new ApiFail("bad_request", "Pick a time that is still to come.", { fields: ["backAt"] });
    const warnings = await warningsOf(db, now).catch(() => []);
    if (warnings.length && !b.anyway) throw new ApiFail("conflict", `${warnings.join(" ")} Close anyway?`, { reason: "running", warnings });
    const was = await savedClosed();
    const err = await saveSetting(SETTING.closed, { closed: true, message: stripMarkup(b.message).trim() || CLOSED_TEXT, backAt, since: was.closed && was.since ? was.since : new Date(now).toISOString() }, me.id);
    if (err) throw new ApiFail("server_error", "Not saved. The app is still open.");
  } else {
    const was = await savedClosed();
    const err = await saveSetting(SETTING.closed, { closed: false, message: was.message, backAt: null, since: null }, me.id);
    if (err) throw new ApiFail("server_error", "Not saved. The app is still closed.");
  }
  await audit(db, { action: b.closed ? "app.closed" : "app.opened", actor: me, details: b.closed ? { backAt: b.backAt ?? null } : null }).catch(() => undefined);
  return loadClosed(now, db);
}

/** At the time he wrote, one notice: it never opens by itself. Called by the clock. */
export async function remindToOpen(now: number, db: Db = createAdminClient()): Promise<number> {
  const s = await savedClosed();
  if (!s.closed || !s.backAt || Date.parse(s.backAt) > now) return 0;
  const { data } = await db.from("profiles").select("id, is_test").eq("role", "admin").neq("status", "blocked");
  const ids = ((data ?? []) as { id: string; is_test?: boolean | null }[]).filter((p) => !p.is_test).map((p) => p.id);
  if (!ids.length) return 0;
  const r = await sendNotifications({ userIds: ids, title: "Open the app again?", html: "<p>The app is still closed for students. You wanted to open it now.</p>", sentBy: null, batchId: batchIdFor(`app-closed:${s.since}:${s.backAt}`) });
  return r.created;
}
