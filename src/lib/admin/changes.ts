import "server-only";
import type { AdminChange, AdminChanges } from "@/lib/app-api/contract";
import { ApiFail } from "@/lib/app-api/respond";
import { createAdminClient } from "@/lib/supabase/server";

/** What admins changed, in plain words, from the log every admin action writes (admin_audit_log). */
const PAGE = 40;
type D = Record<string, unknown>;
const t = (v: unknown) => (typeof v === "string" && v.trim() ? v.trim().slice(0, 80) : "");
const named = (words: string, d: D, ...keys: string[]) => {
  const n = keys.map((k) => t(d[k])).find(Boolean);
  return n ? `${words}: ${n}` : words;
};
const WORDS: Record<string, (d: D) => string> = {
  "admin.added": (d) => named("Added an admin", d, "email"),
  "admin.role_set": (d) => named(d.role === "admin" || d.to === "admin" ? "Gave full admin rights" : "Set an admin to only look", d, "email"),
  "admin.rights_removed": (d) => named("Took admin rights away", d, "email"),
  "admin.removed": (d) => named("Removed an admin", d, "email"),
  "app.closed": () => "Closed the app for students",
  "app.opened": () => "Opened the app again",
  "app_switch.set": (d) => `Switched a new rule ${d.on ? "on" : "off"}`,
  "flag.set": () => "Changed what students can open",
  "feature_flag.set": () => "Changed what students can open",
  "lab.experiment_mark": () => "Changed a lab experiment",
  "lesson.update": (d) => named("Changed a lecture", d, "title"),
  "lecture.deleted": (d) => named("Deleted a lecture", d, "title"),
  "lecture.work_deleted": (d) => named("Deleted the work students sent for a lecture", d, "title"),
  "course.deleted": (d) => named("Deleted a course", d, "title"),
  "task.deleted": (d) => named("Deleted a task", d, "title"),
  "cohort.create": (d) => named("Made a batch", d, "name"),
  "cohort.update": (d) => named("Changed a batch", d, "name"),
  "cohort.deleted": (d) => named("Deleted a batch", d, "name"),
  "student.details_edit": () => "Changed a student's details",
  "person.access_removed": (d) => named("Took a person's access away", d, "email"),
  "person.access_restored": (d) => named("Gave access back", d, "email"),
  "person.account_deleted": () => "Deleted an account",
  "person.deletion_declined": () => "Kept an account that was asked to be deleted",
  // The log is open to admins who only look, so it never says what the record is.
  "person.private_record": (d) => (d.what === "opened" ? "Opened a private file of a student" : "Changed a private record of a student"),
  "person.photo_set": () => "Set a student's photo",
  "person.photo_asked_again": () => "Asked a student for a new photo",
  "certificate.issued": (d) => named("Gave a certificate", d, "name", "title"),
  "certificate.custom_issued": (d) => named("Gave a certificate", d, "name", "title"),
  "certificate.resent": () => "Sent a certificate again",
  "certificate.draft_created": () => "Made a certificate draft",
  "certificate.signatories_saved": () => "Changed who signs certificates",
  "credential.revoked": () => "Took a certificate or badge back",
  "achievement.saved": (d) => named("Changed a certificate or badge kind", d, "title"),
  "signature.saved": () => "Changed a signature",
  "clinic.opd.prefs_cleared": () => "Cleared the OPD choices",
  "clinic.opd.prefs_clear_undone": () => "Brought the OPD choices back",
  "clinic.opd.list_add": () => "Put students on the OPD list",
  "clinic.opd.list_remove": () => "Took students off the OPD list",
  "wall_report.set_status": () => "Handled a report",
};

/** One line for one entry. An action with no words of its own still says something readable. */
export function changeLine(action: string, details: unknown): string {
  const d = details && typeof details === "object" ? (details as D) : {};
  const own = WORDS[action];
  if (own) return own(d);
  if (action.startsWith("course_request.")) return "Answered a letter or certificate request";
  const plain = action.replace(/[._-]+/g, " ").trim();
  return named(plain.charAt(0).toUpperCase() + plain.slice(1), d, "title", "name");
}

export async function loadChanges(me: string, q: { before: string | null; others: boolean }, db = createAdminClient()): Promise<AdminChanges> {
  let read = db.from("admin_audit_log").select("id, actor_id, actor_email, action, details, created_at").not("actor_id", "is", null).order("created_at", { ascending: false }).order("id").limit(PAGE + 1);
  if (q.before && Number.isFinite(Date.parse(q.before))) read = read.lt("created_at", new Date(Date.parse(q.before)).toISOString());
  if (q.others) read = read.neq("actor_id", me);
  const { data, error } = await read;
  if (error) throw new ApiFail("server_error");
  type Row = { id: string; actor_id: string; actor_email: string | null; action: string; details: unknown; created_at: string };
  const rows = (data ?? []) as Row[];
  const page = rows.slice(0, PAGE);
  const ids = [...new Set(page.map((r) => r.actor_id))];
  const names = ids.length ? await db.from("profiles").select("id, name").in("id", ids) : { data: [] };
  const by = new Map(((names.data ?? []) as { id: string; name: string | null }[]).map((p) => [p.id, p.name?.trim() || null]));
  const items = page.map((r): AdminChange => ({ id: r.id, at: r.created_at, who: by.get(r.actor_id) ?? r.actor_email ?? "An admin", me: r.actor_id === me, line: changeLine(r.action, r.details) }));
  return { v: 1, items, next: rows.length > PAGE ? page[page.length - 1]!.created_at : null };
}
