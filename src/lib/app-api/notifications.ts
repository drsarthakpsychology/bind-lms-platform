import "server-only";
import { createClient } from "@/lib/supabase/server";
import type { NotificationList, NotificationRow } from "./contract";
import { clinicDb } from "@/lib/clinic/db";
import { aboutOf, noticeRecords } from "@/lib/today/record";
import { toAppTarget } from "./target";

/**
 * The bell list for the app: the same rows as the website's /notifications
 * page (the student's own, newest first, read with their own client so row
 * level security applies), paged by offset.
 */
type Row = { id: string; type: string | null; title: string | null; body: string | null; href: string | null; read_at: string | null; created_at: string };

export function notificationRow(r: Row): NotificationRow {
  return {
    id: r.id,
    type: r.type ?? "message",
    title: r.title ?? "",
    body: String(r.body ?? "").slice(0, 500),
    createdAt: r.created_at,
    readAt: r.read_at,
    // A bell row opens its own page unless it points somewhere else (achievements, a certificate).
    target: toAppTarget(r.href && !r.href.startsWith("/notifications") ? r.href : `/notifications/${r.id}`),
  };
}

/** `admin`: each row also says what it is about and how that stands now. */
export async function listNotifications(userId: string, limit: number, cursor: string | null, admin?: { id: string; role: string }): Promise<NotificationList> {
  const supabase = await createClient();
  const start = cursor && /^\d{1,6}$/.test(cursor) ? Number(cursor) : 0;
  const [{ data }, { count }] = await Promise.all([
    supabase
      .from("notifications")
      .select("id, type, title, body, href, read_at, created_at")
      .eq("user_id", userId)
      .order("created_at", { ascending: false })
      .range(start, start + limit),
    supabase.from("notifications").select("id", { count: "exact", head: true }).eq("user_id", userId).is("read_at", null),
  ]);
  const rows = (data ?? []) as Row[];
  const shown = rows.slice(0, limit);
  // The bell never fails because of it: without it a row opens its own page.
  const about = admin && shown.length ? await noticeRecords(clinicDb(), admin, shown, Date.now()).catch((e: unknown) => (console.error("notices: records not read:", e instanceof Error ? e.message : e), null)) : null;
  return { items: shown.map((r) => ({ ...notificationRow(r), ...(about?.has(r.id) ? { about: aboutOf(about.get(r.id)!) } : {}) })), nextCursor: rows.length > limit ? String(start + limit) : null, unread: count ?? 0 };
}
