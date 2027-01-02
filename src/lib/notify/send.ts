import "server-only";
import { batchIdFor, onceId } from "./once-id";
import { createAdminClient } from "@/lib/supabase/server";
import { htmlToPlain, sanitizeRich } from "@/lib/email/rich-html";
import { queuePush, type BellRow } from "@/lib/app-api/push";
import type { PushKind } from "@/lib/app-api/prefs";
import type { PushData } from "@/lib/app-api/contract";
import { sandboxRecipients } from "@/lib/test-mode/server";
import { allRows } from "@/lib/db/all-rows";
import { keepNotice } from "./capture";
import { sendEmailCopies, withoutCopy, type CopyPerson, type CopyResult } from "./email-copies";

export type NotifyInput = {
  userIds: string[];
  title: string;
  /** Formatted message (cleaned again here). */
  html: string;
  type?: "message" | "nudge";
  sentBy: string | null;
  /** Also send it as an email (the owner's choice each time). */
  alsoEmail?: boolean;
  /**
   * A fixed batch id (e.g. from batchIdFor("standing:2026-11-28")) for sends
   * a scheduled job may repeat: anyone who already has a notice in this batch
   * is skipped, so a re-run never gives them a second notice or push.
   */
  batchId?: string;
  /** Ask for "I have read it" (needs 2026_12_27_live.sql). */
  askRead?: boolean;
  /** Extra fields on the phone notice (an admin notice that opens a given screen). */
  pushExtra?: Partial<PushData>;
  /** What it is about, as a website path: a tap on the phone opens it (src/lib/app-api/push.ts). */
  link?: string;
  /** What a locked phone may show instead. */
  lock?: BellRow["lock"];
  /** Which switch of the student decides about the phone notice. Without it: Messages. */
  pushAs?: PushKind;
};

export { batchIdFor, onceId };
type Person = CopyPerson;

export type NotifyReport = {
  error: string | null;
  created: number;
  emailed: number;
  emailFailed: number;
  /** How many of emailFailed were not tried: their address bounced before. */
  emailBounced?: number;
  /** Past today's allowance: saved, and sent later from Messages, Waiting. */
  emailQueued?: number;
  batchId: string | null;
  /** The database step hasn't been run yet. */
  needsDbStep?: boolean;
  /** Everyone already had this batch's notice: nothing new was sent. */
  alreadySent?: boolean;
};

export const ASK_READ_NOT_READY = "Asking for I have read it is not switched on yet. Send it without.";
export const NOTIFY_DB_STEP = "Run the database step 2026_11_admin_redesign.sql first (Supabase → SQL Editor). Until then students can't receive typed notifications.";

/**
 * In-app notifications from the admin (and nudges). One row per student; the
 * student sees a bell count, opens it at /notifications/<id>, and it is
 * marked read when opened. Optional email copy goes through the one paced
 * email sender and shows in Messages → Sent.
 */
export async function sendNotifications(input: NotifyInput): Promise<NotifyReport> {
  const admin = createAdminClient();
  const title = input.title.trim().slice(0, 140);
  const clean = sanitizeRich(input.html);
  const text = htmlToPlain(clean);
  if (!title) return { error: "Add a title.", created: 0, emailed: 0, emailFailed: 0, batchId: null };
  if (!text) return { error: "Write the message.", created: 0, emailed: 0, emailFailed: 0, batchId: null };

  // Held for Undo (./hold.ts): it is sent, or dropped, a few seconds later.
  if (keepNotice({ via: "send", input })) return { error: null, created: new Set(input.userIds).size, emailed: 0, emailFailed: 0, batchId: input.batchId ?? null };

  // Test mode: an admin's send reaches only their test student; real sends never reach a test account.
  const allowed = await sandboxRecipients([...new Set(input.userIds)].slice(0, 5000));
  const { data: people } = allowed.length ? await admin.from("profiles").select("id, email, name, status, is_test, role").in("id", allowed) : { data: [] };
  let targets = (people ?? []).filter((p) => p.status !== "blocked");
  if (!targets.length) return { error: "Pick at least one student.", created: 0, emailed: 0, emailFailed: 0, batchId: null };

  const batchId = input.batchId ?? crypto.randomUUID();
  const templateId = input.type === "nudge" ? "nudge" : "notification";
  let resumed: Person[] = [];
  const emailCopies = (people: Person[]): Promise<CopyResult> =>
    input.alsoEmail ? sendEmailCopies(admin, people, { batchId, title, text, html: clean, templateId, sentBy: input.sentBy }) : Promise.resolve({ emailed: 0, emailFailed: 0, emailBounced: 0, emailQueued: 0 });
  if (input.batchId) {
    // Once per batch: drop anyone who already has this notice (a re-run of a scheduled job).
    const { data: had, error: hadErr } = await admin.from("notifications").select("user_id, created_at").eq("batch_id", batchId).in("user_id", targets.map((p) => p.id as string));
    if (hadErr) return { error: hadErr.message, created: 0, emailed: 0, emailFailed: 0, batchId };
    const done = new Set((had ?? []).map((r) => r.user_id as string));
    if (input.alsoEmail && done.size) {
      // An earlier run may have stopped between the notices and the last email: those without a copy still get it.
      const left = await withoutCopy(admin, { batchId, title, templateId, people: targets.filter((p) => done.has(p.id as string)) as Person[], had: had ?? [] });
      if (!left) return { error: "Could not check who already got the email. It is tried again.", created: 0, emailed: 0, emailFailed: 0, batchId };
      resumed = left;
    }
    targets = targets.filter((p) => !done.has(p.id as string));
    if (!targets.length && !resumed.length) return { error: null, created: 0, emailed: 0, emailFailed: 0, batchId, alreadySent: true };
  }
  let rows = targets.map((p) => {
    const id = onceId(batchId, p.id as string);
    return {
      id,
      user_id: p.id as string,
      type: input.type ?? "message",
      credential_id: null,
      title,
      body: text.slice(0, 500),
      body_html: clean,
      href: `/notifications/${id}`,
      sent_by: input.sentBy,
      batch_id: batchId,
      ...(input.askRead ? { ask_read: true } : {}),
    };
  });
  // In a once-only batch the row's id is fixed, so of two runs at the same moment the database takes only one
  // of the two rows. Only the rows this run wrote get a phone notice or an email.
  const wrote = new Set<string>();
  for (let i = 0; i < rows.length; i += 500) {
    const part = rows.slice(i, i + 500);
    const res = input.batchId ? await admin.from("notifications").upsert(part, { onConflict: "id", ignoreDuplicates: true }).select("id") : await admin.from("notifications").insert(part);
    const { error } = res;
    if (!error && input.batchId) for (const r of (res.data ?? []) as { id: string }[]) wrote.add(r.id);
    if (error) {
      if (/ask_read/.test(error.message)) return { error: ASK_READ_NOT_READY, created: i, emailed: 0, emailFailed: 0, batchId, needsDbStep: true };
      const dbStep = /violates check constraint|null value in column "credential_id"|column .* does not exist|body_html|batch_id|sent_by/i.test(error.message);
      return { error: dbStep ? NOTIFY_DB_STEP : error.message, created: i, emailed: 0, emailFailed: 0, batchId, needsDbStep: dbStep };
    }
  }
  if (input.batchId) {
    rows = rows.filter((r) => wrote.has(r.id));
    if (!rows.length && !resumed.length) return { error: null, created: 0, emailed: 0, emailFailed: 0, batchId, alreadySent: true };
    const mine = new Set(rows.map((r) => r.user_id));
    targets = targets.filter((p) => mine.has(p.id as string));
  }
  // The same notice on the student's phone (Vibha Psychology app). Never blocks or fails this send.
  if (rows.length) queuePush(rows.map((r) => ({ ...r, ...(input.link ? { link: input.link } : {}), ...(input.lock ? { lock: input.lock } : {}) })), input.pushAs ?? "messages", input.pushExtra);

  const mail = await emailCopies([...(targets as Person[]), ...resumed]);
  return { error: null, created: rows.length, ...mail, batchId, ...(rows.length ? {} : { alreadySent: true }) };
}

export type NotifyBatch = { batchId: string; title: string; sentAt: string; total: number; opened: number; type: string };

/** Recent notification sends with how many students opened them. */
export async function loadNotifyBatches(limit = 30): Promise<{ batches: NotifyBatch[]; ready: boolean }> {
  const admin = createAdminClient();
  // One row per recipient, so one read (1000 rows) held only a few sends.
  // Read newest first, page by page, up to 20000 rows (well past `limit` sends).
  const { data, error } = await allRows(
    () => admin.from("notifications").select("batch_id, title, type, created_at, read_at, opened_at").not("batch_id", "is", null).order("created_at", { ascending: false }).order("id"),
    20_000,
  );
  if (error) return { batches: [], ready: false };
  const by = new Map<string, NotifyBatch>();
  for (const r of data ?? []) {
    const id = r.batch_id as string;
    const b = by.get(id) ?? { batchId: id, title: r.title as string, sentAt: r.created_at as string, total: 0, opened: 0, type: r.type as string };
    b.total++;
    if (r.opened_at || r.read_at) b.opened++;
    by.set(id, b);
  }
  return { batches: [...by.values()].slice(0, limit), ready: true };
}
