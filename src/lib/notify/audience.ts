import "server-only";
import { z } from "zod";
import { ApiFail } from "@/lib/app-api/respond";
import { fmtDay } from "@/lib/clinic/opd-day-memory";
import { isDate } from "@/lib/clinic/time";
import { allRows } from "@/lib/db/all-rows";
import { adminSight } from "@/lib/people/sight";
import { createAdminClient } from "@/lib/supabase/server";

/**
 * Who a message goes to, worked out on the server from what the admin picked:
 * everyone, a batch, a course, one or some students, an OPD team, or everybody
 * on one OPD day. The same people as the website's compose tab: students only,
 * nobody who was removed and nobody whose every batch has ended. Callers check
 * the admin first; the clock (messages for tomorrow) has no admin to check.
 */
const uuid = z.string().uuid();
export const targetShape = {
  to: z.enum(["everyone", "cohort", "course", "student", "students", "team", "opd_day"]),
  toId: uuid.optional(),
  userIds: z.array(uuid).max(5000).optional(),
  date: z.string().refine(isDate, "date").optional(),
  batch: z.enum(["morning", "evening"]).optional(),
};
export type Target = { to: "everyone" | "cohort" | "course" | "student" | "students" | "team" | "opd_day"; toId?: string; userIds?: string[]; date?: string; batch?: "morning" | "evening" };
export const targetOk = (b: Target) => (b.to === "students" ? Boolean(b.userIds?.length) : b.to === "everyone" || (Boolean(b.toId) && (b.to !== "opd_day" || Boolean(b.date))));
export const targetOf = (b: Target): Target => ({ to: b.to, ...(b.toId ? { toId: b.toId } : {}), ...(b.userIds?.length ? { userIds: b.userIds } : {}), ...(b.date ? { date: b.date } : {}), ...(b.batch ? { batch: b.batch } : {}) });

type Db = ReturnType<typeof createAdminClient>;
type Read = { data: unknown; error: { message?: string } | null };
const rowsOf = <T,>(r: Read): T[] => {
  // A failed read must never look like "nobody": the message would silently go to fewer people.
  if (r.error) throw new ApiFail("server_error", "Could not read who gets this. Nothing was sent. Try again.");
  return (r.data ?? []) as T[];
};

export async function audienceOf(t: Target, db: Db = createAdminClient()): Promise<{ ids: string[]; label: string }> {
  const nameOf = async (table: string, id: string, col: "name" | "title") => {
    const r = (await db.from(table).select(col).eq("id", id).maybeSingle()) as { data: Record<string, string> | null; error: { message?: string } | null };
    if (r.error || !r.data) throw new ApiFail("not_found", "That group was not found. Reload and pick again.");
    return r.data[col] ?? "";
  };
  type U = { user_id: string };
  let ids: string[];
  let label: string;
  if (t.to === "student" || t.to === "students") {
    ids = t.to === "student" ? [t.toId!] : (t.userIds ?? []);
    label = ids.length === 1 ? "1 student" : `${ids.length} students`;
  } else if (t.to === "everyone") {
    ids = rowsOf<{ id: string }>(await allRows(() => db.from("profiles").select("id").eq("role", "student").eq("is_test", false).order("id"))).map((r) => r.id);
    label = "Everyone";
  } else if (t.to === "course") {
    label = await nameOf("courses", t.toId!, "title");
    ids = rowsOf<U>(await allRows(() => db.from("course_enrollments").select("user_id").eq("course_id", t.toId!).order("user_id"))).map((r) => r.user_id);
  } else if (t.to === "team") {
    const name = await nameOf("clinic_teams", t.toId!, "name");
    label = /^team /i.test(name) ? name : `Team ${name}`;
    ids = rowsOf<U>(await db.from("clinic_team_members").select("user_id").eq("team_id", t.toId!)).map((r) => r.user_id);
  } else {
    const batch = await nameOf("cohorts", t.toId!, "name");
    if (t.to === "cohort") {
      label = batch;
      ids = rowsOf<U>(await allRows(() => db.from("cohort_members").select("user_id").eq("cohort_id", t.toId!).order("user_id"))).map((r) => r.user_id);
    } else {
      label = `OPD on ${fmtDay(t.date!)}${t.batch ? `, ${t.batch}` : ""}`;
      const q = db.from("clinic_opd_assignments").select("user_id").eq("cohort_id", t.toId!).eq("date", t.date!).eq("state", "published");
      ids = rowsOf<U>(await (t.batch ? q.eq("batch", t.batch) : q)).map((r) => r.user_id);
    }
  }
  // Picked by name: they go to whoever was picked, as today. Groups leave ended and removed people out.
  if (t.to !== "student" && t.to !== "students") {
    const sight = await adminSight();
    ids = ids.filter((id) => !sight.noSendPeople.has(id));
  }
  return { ids: [...new Set(ids)], label: label.slice(0, 200) };
}
