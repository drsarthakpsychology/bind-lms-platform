import "server-only";
import type { AdminScheduledMessage, AdminScheduledMessages } from "@/lib/app-api/contract";
import { tableMissing } from "@/lib/app-api/devices";
import { ApiFail } from "@/lib/app-api/respond";
import { addDays, instant, localDate } from "@/lib/clinic/time";
import { textToHtml } from "@/lib/email/rich-html";
import { createAdminClient } from "@/lib/supabase/server";
import { audienceOf, type Target } from "./audience";
import { sendNotifications, type NotifyInput, type NotifyReport } from "./send";

/**
 * Messages written now that go tomorrow at 9 (table message_schedule). The
 * clock sends them (task start-reminders, every 5 minutes). No doubles: one run
 * takes a message by turning "waiting" into "sending" in one step, and the
 * message's own id is the once-only key of its notices, so a second try after a
 * stop part way reaches only those who did not get it.
 */
export const MESSAGE_AT = "09:00";
export const nextNine = (now: number) => new Date(instant(addDays(localDate(now), 1), MESSAGE_AT)).toISOString();
/** A run that stopped part way is taken over after this. */
const STUCK_MS = 10 * 60_000;
/** Later than this it is not sent any more: "tomorrow" words would be wrong. */
const TOO_LATE_MS = 12 * 3_600_000;

// The Supabase client, or a stand-in in tests.
// eslint-disable-next-line @typescript-eslint/no-explicit-any
type Db = { from: (t: string) => any };
type Row = { id: string; send_at: string; status: string; target: Target; to_label: string; title: string; body: string; also_email: boolean; ask_read: boolean; error: string | null; taken_at: string | null; created_by: string | null };
const notReady = () => new ApiFail("unavailable", "Messages for tomorrow are not switched on yet.", { reason: "not_ready" });

export async function schedule(input: { target: Target; label: string; title: string; body: string; alsoEmail: boolean; askRead: boolean; by: string }, now: number, db: Db = createAdminClient()): Promise<{ id: string; at: string }> {
  const at = nextNine(now);
  const id = crypto.randomUUID();
  const { error } = await db.from("message_schedule").insert({ id, send_at: at, status: "waiting", target: input.target, to_label: input.label, title: input.title, body: input.body, also_email: input.alsoEmail, ask_read: input.askRead, created_by: input.by });
  if (error) throw tableMissing(error) ? notReady() : new ApiFail("server_error", "Not saved. Your words are kept. Try again.");
  return { id, at };
}

const wire = (r: Row): AdminScheduledMessage => ({ id: r.id, title: r.title, text: r.body, to: r.to_label, at: new Date(r.send_at).toISOString(), alsoEmail: r.also_email, askRead: r.ask_read, error: r.error });

export async function listScheduled(db: Db = createAdminClient()): Promise<AdminScheduledMessages> {
  const { data, error } = await db.from("message_schedule").select("*").in("status", ["waiting", "sending", "failed"]).order("send_at").limit(200);
  if (error) {
    if (tableMissing(error)) return { v: 1, ready: false, items: [] };
    throw new ApiFail("server_error");
  }
  return { v: 1, ready: true, items: ((data ?? []) as Row[]).map(wire) };
}

/** Take one back while it still waits (or put a failed one away). */
export async function cancelScheduled(id: string, now: number, db: Db = createAdminClient()): Promise<void> {
  const { data, error } = await db.from("message_schedule").update({ status: "cancelled", updated_at: new Date(now).toISOString() }).eq("id", id).in("status", ["waiting", "failed"]).select("id");
  if (error) throw tableMissing(error) ? notReady() : new ApiFail("server_error");
  if (!(data ?? []).length) throw new ApiFail("conflict", "It was already sent or taken back.");
}

export type ScheduledRun = { due: number; sent: number; errors: string[] };
export async function sendDue(now: number, deps: { db?: Db; notify?: (i: NotifyInput) => Promise<NotifyReport>; audience?: typeof audienceOf } = {}): Promise<ScheduledRun> {
  const db = deps.db ?? (createAdminClient() as Db);
  const { data, error } = await db.from("message_schedule").select("*").in("status", ["waiting", "sending"]).lte("send_at", new Date(now).toISOString()).order("send_at").limit(20);
  if (error) return { due: 0, sent: 0, errors: tableMissing(error) ? [] : [`scheduled messages: ${error.message ?? "not read"}`] };
  const out: ScheduledRun = { due: 0, sent: 0, errors: [] };
  const stamp = new Date(now).toISOString();
  for (const r of (data ?? []) as Row[]) {
    if (r.status === "sending" && r.taken_at && now - Date.parse(r.taken_at) < STUCK_MS) continue;
    // Only one run gets it: the row must still be as it was read.
    const q = db.from("message_schedule").update({ status: "sending", taken_at: stamp, updated_at: stamp }).eq("id", r.id).eq("status", r.status);
    const took = await (r.taken_at ? q.eq("taken_at", r.taken_at) : q.is("taken_at", null)).select("id");
    if (took.error || !(took.data ?? []).length) continue;
    out.due++;
    const end = (patch: Record<string, unknown>) => db.from("message_schedule").update({ ...patch, updated_at: new Date().toISOString() }).eq("id", r.id);
    if (now - Date.parse(r.send_at) > TOO_LATE_MS) {
      await end({ status: "failed", error: "It was too late to send this. Send it again yourself." });
      continue;
    }
    try {
      const { ids } = await (deps.audience ?? audienceOf)(r.target);
      if (!ids.length) {
        await end({ status: "failed", error: "Nobody is in that group any more." });
        continue;
      }
      const n = await (deps.notify ?? sendNotifications)({ userIds: ids, title: r.title, html: textToHtml(r.body), alsoEmail: r.also_email, askRead: r.ask_read, sentBy: r.created_by, batchId: r.id });
      if (n.error) throw new Error(n.error);
      out.sent += n.created;
      // The notices went, so the message counts as sent: "failed" reads as "It did not go" in the phone app, and an
      // admin would send it to everyone a second time. Emails that did not go are listed in Messages, Failed.
      // (An address known to bounce is listed by itself there. Emails that wait for tomorrow are not failures.)
      const lost = n.emailFailed - (n.emailBounced ?? 0);
      await end({ status: "sent", error: lost > 0 ? `${lost} ${lost === 1 ? "email" : "emails"} did not go out. The message in the app did. See Messages, Failed.` : null });
    } catch (e) {
      const why = e instanceof Error ? e.message : "failed";
      out.errors.push(`message ${r.id}: ${why}`);
      // Back in the list: the next run tries again until it is too late.
      await end({ status: "waiting", taken_at: null, error: why.slice(0, 300) });
    }
  }
  return out;
}
