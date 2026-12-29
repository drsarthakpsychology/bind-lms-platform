import "server-only";
import { createAdminClient } from "@/lib/supabase/server";
import { queuePush } from "@/lib/app-api/push";
import { sandboxRecipients } from "@/lib/test-mode/server";
import { formatDate, formatTime } from "@/lib/appointments/slots";

/**
 * Bell notifications (and phone push) for call bookings, both directions:
 * a student books a call: every admin gets one; the admin accepts or rejects:
 * the student gets one. Same rows as every other notice (src/lib/notify/doubts.ts):
 * each opens at /notifications/<id>. Never blocks the booking: any failure is swallowed.
 */

type Row = { id: string; user_id: string; type: "message"; credential_id: null; title: string; body: string; body_html: string; href: string; sent_by: string | null };

const esc = (s: string) => s.replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c] as string);

function row(userId: string, title: string, text: string, link: string, linkLabel: string, sentBy: string | null): Row {
  const id = crypto.randomUUID();
  return {
    id,
    user_id: userId,
    type: "message",
    credential_id: null,
    title: title.slice(0, 140),
    body: text.slice(0, 500),
    body_html: `<p>${esc(text.slice(0, 1000))}</p><p><a href="${link}">${linkLabel}</a></p>`,
    href: `/notifications/${id}`,
    sent_by: sentBy,
  };
}

async function insert(rows: Row[]): Promise<void> {
  if (!rows.length) return;
  try {
    // A test student's notice reaches only its own admin; real notices never reach a test account.
    const allowed = new Set(await sandboxRecipients(rows.map((r) => r.user_id)));
    const kept = rows.filter((r) => allowed.has(r.user_id));
    if (!kept.length) return;
    const written = await createAdminClient().from("notifications").insert(kept);
    if (!written?.error) queuePush(kept, "messages");
  } catch {
    // The booking already succeeded; a missed bell is not worth an error.
  }
}

async function admins(): Promise<string[]> {
  try {
    const { data } = await createAdminClient().from("profiles").select("id").in("role", ["admin", "view_admin"]).neq("status", "blocked");
    return (data ?? []).map((p) => String(p.id));
  } catch {
    return [];
  }
}

async function nameOf(userId: string): Promise<string> {
  try {
    const { data } = await createAdminClient().from("profiles").select("name").eq("id", userId).maybeSingle();
    const n = data?.name;
    return typeof n === "string" && n.trim() ? n.trim() : "A student";
  } catch {
    return "A student";
  }
}

/** A student booked a call: tell every admin. */
export async function notifyAdminsOfBooking(input: { studentId: string; date: string; time: string }) {
  try {
    const ids = (await admins()).filter((id) => id !== input.studentId);
    const who = await nameOf(input.studentId);
    const when = `${formatDate(input.date)} at ${formatTime(input.time)}`;
    await insert(ids.map((id) => row(id, "New call booking", `${who} asked for a call on ${when}.`, `/admin/appointments`, "Review the booking", input.studentId)));
  } catch {
    // ignore
  }
}

/** The admin decided: tell the student. */
export async function notifyStudentOfDecision(input: { userId: string; accepted: boolean; date: string; time: string; sentBy: string }) {
  try {
    const when = `${formatDate(input.date)} at ${formatTime(input.time)}`;
    const title = input.accepted ? "Your call is booked" : "Your call was not approved";
    const text = input.accepted ? `Your call on ${when} is scheduled. We will ring you then.` : `Your call on ${when} was not approved. Reply to this if you want to change it.`;
    await insert([row(input.userId, title, text, "/help", "Open your appointments", input.sentBy)]);
  } catch {
    // ignore
  }
}
