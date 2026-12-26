import "server-only";
import type { AdminDeleteWarning } from "@/lib/app-api/contract";
import { ApiFail } from "@/lib/app-api/respond";
import { auditQuietly } from "@/lib/auth/audit";
import { allRows, allRowsIn, IN_CHUNK } from "@/lib/db/all-rows";
import { createAdminClient } from "@/lib/supabase/server";
import { countStudentWork, guardedDelete } from "./delete-guard";

/**
 * Deleting a lecture or a course from the phone, with the whole warning first:
 * who watched it and what students sent. A lecture takes everything with it
 * once the title is typed (Kavya, 26 Dec 2026). A course with work sent in is
 * refused: it can be set to draft. The website's delete keeps refusing both.
 */
type Kind = "lecture" | "course";
type Db = ReturnType<typeof createAdminClient>;
const TABLE = { lecture: "lessons", course: "courses" } as const;

const s = (n: number, one: string, many: string) => `${n} ${n === 1 ? one : many}`;

export async function deleteWarning(kind: Kind, id: string, db: Db = createAdminClient()): Promise<AdminDeleteWarning> {
  const { data: row, error } = await db.from(TABLE[kind]).select("id, title").eq("id", id).maybeSingle();
  if (error) throw new ApiFail("server_error");
  if (!row) throw new ApiFail("not_found");
  let lessons = [id];
  if (kind === "course") {
    const r = await allRows<{ id: string }>(() => db.from("lessons").select("id").eq("course_id", id).order("id"));
    if (r.error) throw new ApiFail("server_error");
    lessons = (r.data ?? []).map((l) => l.id);
  }
  const [work, seen] = await Promise.all([
    countStudentWork(db, kind, id),
    allRowsIn<{ user_id: string }>(lessons, (c) => db.from("progress").select("user_id, lesson_id").in("lesson_id", c).order("user_id").order("lesson_id")),
  ]);
  // A number that could not be read must never look like zero.
  if (!work.ok || seen.error) throw new ApiFail("server_error", "Could not check what students did here, so nothing can be deleted now. Try again.");
  const watched = new Set((seen.data ?? []).map((r) => r.user_id)).size;
  const allowed = kind === "lecture" || work.handIns === 0;
  const lines = [
    ...(kind === "course" && work.lectures ? [`${s(work.lectures, "lecture goes", "lectures go")} with it.`] : []),
    ...(watched ? [`${s(watched, "student", "students")} watched it. That record goes too.`] : []),
    ...(work.handIns ? [allowed ? `${s(work.handIns, "piece of work goes", "pieces of work go")} too.` : `Students sent ${s(work.handIns, "piece", "pieces")} of work. You can set the course to draft, not delete it.`] : []),
    ...(allowed ? ["It cannot come back."] : []),
  ];
  return { title: String(row.title ?? ""), watched, handIns: work.handIns, tasks: work.tasks, lectures: work.lectures, allowed, instead: kind === "lecture" ? "hide" : "draft", lines };
}

export async function deleteWithWarning(kind: Kind, id: string, b: { confirm: string; handIns: number }, me: { id: string; email: string | null }, db: Db = createAdminClient()): Promise<void> {
  const w = await deleteWarning(kind, id, db);
  if (b.confirm.trim() !== w.title.trim()) throw new ApiFail("bad_request", "Type the title exactly as it is.", { fields: ["confirm"] });
  if (!w.allowed) throw new ApiFail("conflict", w.lines.at(-1), { reason: "has_work" });
  if (b.handIns !== w.handIns) throw new ApiFail("conflict", "Students sent more work since you looked. Look again first.", { reason: "changed" });
  if (w.handIns) {
    const tasks = await allRows<{ id: string }>(() => db.from("assignments").select("id").eq("lesson_id", id).order("id"));
    if (tasks.error) throw new ApiFail("server_error", "Nothing was deleted. Try again.");
    const ids = (tasks.data ?? []).map((t) => t.id);
    // Written down before anything goes, so the list of changes has it even when this stops part way.
    await auditQuietly(db, { action: "lecture.work_deleted", targetType: "lessons", targetId: id, details: { title: w.title, handIns: w.handIns, watched: w.watched, via: "app" }, actor: me });
    for (let i = 0; i < ids.length; i += IN_CHUNK) {
      const { error } = await db.from("submissions").delete().in("assignment_id", ids.slice(i, i + IN_CHUNK)).select("id");
      if (error) throw new ApiFail("server_error", "Not everything was deleted. The lecture is still there. Try again.");
    }
  }
  const r = await guardedDelete(db, kind, id, { failed: "Could not delete it. Try again.", actor: me, details: { watched: w.watched, handInsDeleted: w.handIns, via: "app" } });
  if (r.error) throw new ApiFail("conflict", r.error);
}
