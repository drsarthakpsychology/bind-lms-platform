import "server-only";
import type { SupabaseClient } from "@supabase/supabase-js";
import { sendCredentialEmails, sendResendEmail, logEmailSend, PREVIEW_GATE } from "@/lib/auth/roster";
import { isPreviewSite } from "./drain-gate";
import { dailyEmailLimit } from "@/lib/certificates/email-plan";
import { emailConfigured, emailsSentToday } from "@/lib/certificates/server";
import { explainFailure, isQuotaStop } from "./pace";
import { claimRow, claimable, finishRow, recoverStuck, releaseRow, rowSendKey, waitingStatus } from "./claim";
import { SKIPPED_BOUNCED, isSuppressed, suppressedAddresses } from "./suppress";
import { byImportance, emailRank, repeatedWaiting } from "./rank";
import { appUrl } from "@/lib/app-url";
import { escapeHtml, richToEmailHtml, textToHtml } from "./rich-html";
import { mergeVars, planPersonal, renderMerge, type PersonalTarget } from "./personal-plan";
import { fillDesigned } from "./designed-html";
import { allRows } from "@/lib/db/all-rows";
import { endedCohortIds } from "@/lib/cohorts/ended";

/**
 * Send one personal email to each person in a group, through the same Resend
 * sender and the same daily allowance as every other VIBHA email. What the
 * allowance does not cover today waits in email_sends as "pending" (subject,
 * text and HTML already merged for that person) and goes out from "Send
 * waiting" later, oldest first. Every send is logged in email_sends with the
 * template id the caller gives (e.g. "form:<id>"), which is how the screens
 * know who was emailed.
 *
 * Every email is saved as "pending" BEFORE anything is sent, then claimed
 * (see ./claim) and sent. So a run that dies half-way leaves the rest
 * waiting (nothing lost), and pressing Send twice (a phone app that gave up
 * waiting, two tabs, two admins) never emails anyone twice: a person who
 * already has the same email (same template and subject) sent, waiting or
 * being sent in the last 24 hours is skipped and reported as already sent.
 */

export type PersonalReport = {
  error: string | null;
  sent: string[];
  queued: string[];
  failed: Array<{ name: string; reason: string }>;
  noEmail: string[];
  duplicates: number;
  /** Emails left today after this batch. */
  remainingToday: number;
  /** Queued emails could not be saved: they were not kept. */
  queueFailed: boolean;
  /** Already had this same email in the last 24 hours (sent, waiting or being sent): not sent again. */
  alreadySent?: string[];
  /** Not sent on purpose, with the plain reason (already sent, already waiting, being sent by another send). Not failures. */
  skipped?: Array<{ name: string; reason: string }>;
  /** The same outcomes by email address (for callers that list addresses). */
  byEmail?: Array<{ email: string; outcome: "sent" | "queued" | "failed" | "skipped"; reason?: string }>;
};

/**
 * A designed (HTML) email, already cleaned by prepareDesigned on the server.
 * {{name}} and {{first_name}} are filled per person; the HTML is sent as
 * designed, without the VIBHA shell.
 */
export type DesignedBody = { html: string; text: string };

export type ComposeInput = { subject: string; body: string; templateId: string; sentBy: string; replyName?: string; designed?: DesignedBody };

const nameOf = (t: PersonalTarget, email: string) => String(t.name ?? "").trim() || email;

/** The subject, plain text and HTML for one person. */
export function composeFor(t: PersonalTarget, subject: string, body: string, designed?: DesignedBody): { subject: string; text: string; html: string } {
  const vars = mergeVars(t);
  if (designed) {
    return {
      subject: fillDesigned(subject, vars, "text").replace(/[\r\n]+/g, " ").trim(),
      text: fillDesigned(designed.text, vars, "text").trim(),
      html: fillDesigned(designed.html, vars, "html"),
    };
  }
  const s = renderMerge(subject, vars).replace(/[\r\n]+/g, " ").trim();
  const text = renderMerge(body, vars).trim();
  return { subject: s, text, html: richToEmailHtml(textToHtml(text), { preheader: text.slice(0, 120) }) };
}

/** The repeat window: the same email to the same person within this time is not sent again. */
export const REPEAT_WINDOW_MS = 24 * 3600_000;
export const ALREADY_SENT = "Already sent today with this subject. Change the subject to send again.";
export const ALREADY_WAITING = "Already waiting to go out (the same email is in the queue).";
export const BEING_SENT = "Being sent by another send.";

/** Why a person was skipped, from the status of the row that already holds this email. */
export function skipReason(holderStatus: string | null | undefined): string {
  if (holderStatus === "pending") return ALREADY_WAITING;
  if (holderStatus === "sending") return BEING_SENT;
  return ALREADY_SENT;
}
/** Statuses that mean "this person has (or is about to get) this email". */
const HELD = ["pending", "sending", "sent", "delivered"];

type SavedRow = { id: string; recipient: string; subject: string; created_at?: string };
const pairKey = (recipient: string, subject: string) => `${recipient.trim().toLowerCase()}\u0000${subject.trim()}`;

/**
 * For each (recipient, subject) of `mine`, the id of the FIRST row in the
 * repeat window holding it. Every concurrent run saves its rows before
 * asking, and all agree on the oldest (created_at, then id), so exactly one
 * run owns each email. Exported for tests.
 */
export async function firstHolders(admin: SupabaseClient, templateId: string, mine: SavedRow[], now: Date = new Date()): Promise<Map<string, { id: string; status: string }> | null> {
  const since = new Date(now.getTime() - REPEAT_WINDOW_MS).toISOString();
  const out = new Map<string, { id: string; at: string; status: string }>();
  const recips = [...new Set(mine.flatMap((r) => [r.recipient, r.recipient.toLowerCase()]))];
  const subjects = [...new Set(mine.map((r) => r.subject))];
  for (let i = 0; i < recips.length; i += 200) {
    const { data, error } = await allRows(() =>
      admin
        .from("email_sends")
        .select("id, recipient, subject, created_at, status, retried_at")
        .eq("template_id", templateId)
        .in("status", HELD)
        .in("recipient", recips.slice(i, i + 200))
        .in("subject", subjects.slice(0, 200))
        .gte("created_at", since)
        .order("id"),
    );
    if (error) return null;
    for (const r of data ?? []) {
      const k = pairKey(String(r.recipient), String(r.subject));
      const at = String(r.created_at ?? "");
      const id = String(r.id);
      // Before the database step a claimed row stays "pending" with a mark: it is being sent.
      const status = r.status === "pending" && r.retried_at ? "sending" : String(r.status);
      const cur = out.get(k);
      if (!cur || at < cur.at || (at === cur.at && id < cur.id)) out.set(k, { id, at, status });
    }
  }
  return new Map([...out].map(([k, v]) => [k, { id: v.id, status: v.status }]));
}

/** The finished email for one person, when the caller composes it itself (the campaign composer). */
export type ComposeFn = (t: PersonalTarget & { email: string }) => { subject: string; text: string; html: string };

export async function sendPersonalEmails(admin: SupabaseClient, targets: PersonalTarget[], input: ComposeInput, compose?: ComposeFn): Promise<PersonalReport> {
  const make: ComposeFn = compose ?? ((t) => composeFor(t, input.subject, input.body, input.designed));
  const empty: PersonalReport = { error: null, sent: [], queued: [], failed: [], noEmail: [], duplicates: 0, remainingToday: 0, queueFailed: false, alreadySent: [], skipped: [] };
  if (!emailConfigured()) return { ...empty, error: "Email isn't set up on this site." };
  const sentToday = await emailsSentToday(admin);
  const plan = planPersonal(targets, { limit: dailyEmailLimit(), sentToday });
  const report: PersonalReport = { ...empty, alreadySent: [], skipped: [], byEmail: [], noEmail: plan.noEmail.map((t) => String(t.name ?? "").trim() || "No name"), duplicates: plan.duplicates, remainingToday: plan.remaining };

  // Addresses that bounced or marked us as spam recently are skipped.
  const blocked = await suppressedAddresses(admin, [...plan.send, ...plan.queue].map((t) => t.email));
  const skip = (t: PersonalTarget & { email: string }) => isSuppressed(blocked, t.email);
  for (const t of [...plan.send, ...plan.queue].filter(skip)) {
    const m = make(t);
    report.failed.push({ name: nameOf(t, t.email), reason: SKIPPED_BOUNCED });
    report.byEmail!.push({ email: t.email, outcome: "failed", reason: SKIPPED_BOUNCED });
    await logEmailSend(admin, { recipient: t.email, name: String(t.name ?? "").trim() || null, subject: m.subject, templateId: input.templateId, status: "failed", errorReason: SKIPPED_BOUNCED, sentAt: null, sentBy: input.sentBy, bodyText: m.text, html: m.html }).catch(() => {});
  }
  const nowList = plan.send.filter((t) => !skip(t));
  const laterList = plan.queue.filter((t) => !skip(t));
  if (!nowList.length && !laterList.length) return report;

  // A preview site may share the live database: it saves nothing (so the live
  // site's nightly drain can never email these people) and sends only to the
  // approved test address. Skipped sends are never shown as failures.
  if (isPreviewSite()) {
    for (const t of [...nowList, ...laterList]) {
      const label = nameOf(t, t.email);
      const m = make(t);
      // The sender itself refuses anyone but the approved test address here.
      const res = await sendResendEmail(t.email, m.subject, m.text, m.html);
      if (res.ok) {
        report.sent.push(label);
        report.byEmail!.push({ email: t.email, outcome: "sent" });
      } else if (res.error === PREVIEW_GATE) {
        report.skipped!.push({ name: label, reason: PREVIEW_GATE });
        report.byEmail!.push({ email: t.email, outcome: "skipped", reason: PREVIEW_GATE });
        continue;
      } else {
        report.failed.push({ name: label, reason: res.error ?? "Send failed." });
        report.byEmail!.push({ email: t.email, outcome: "failed", reason: res.error ?? "Send failed." });
      }
      await logEmailSend(admin, { recipient: t.email, name: String(t.name ?? "").trim() || null, subject: m.subject, templateId: input.templateId, status: res.ok ? "sent" : "failed", errorReason: res.ok ? null : (res.error ?? "Send failed."), sentAt: res.ok ? new Date().toISOString() : null, sentBy: input.sentBy, providerId: res.id ?? null, bodyText: m.text, html: m.html }).catch(() => {});
    }
    return report;
  }

  // 1. Save every email as waiting first.
  type Item = { t: PersonalTarget & { email: string }; row: SavedRow & { name: string | null; template_id: string; status: string; sent_by: string; body_text: string; html: string }; now: boolean };
  const items: Item[] = [...nowList.map((t) => ({ t, now: true })), ...laterList.map((t) => ({ t, now: false }))].map(({ t, now }) => {
    const m = make(t);
    return { t, now, row: { id: crypto.randomUUID(), recipient: t.email, name: String(t.name ?? "").trim() || null, subject: m.subject, template_id: input.templateId, status: "pending", sent_by: input.sentBy, body_text: m.text, html: m.html } };
  });
  for (let i = 0; i < items.length; i += 500) {
    const { error } = await admin.from("email_sends").insert(items.slice(i, i + 500).map((x) => x.row));
    if (error) {
      // Nothing of this part was saved: say so and send nothing of it.
      await admin.from("email_sends").delete().in("id", items.slice(0, i).map((x) => x.row.id));
      return { ...report, error: "Couldn't save the emails before sending, so nothing was sent. Try again in a minute.", queueFailed: true };
    }
  }

  // 2. Same email already held by someone else's (or an earlier) send: drop ours.
  const holders = await firstHolders(admin, input.templateId, items.map((x) => x.row));
  const mine: Item[] = [];
  const dropped: string[] = [];
  for (const x of items) {
    const owner = holders?.get(pairKey(x.row.recipient, x.row.subject));
    if (holders && owner && owner.id !== x.row.id) {
      dropped.push(x.row.id);
      const reason = skipReason(owner.status);
      report.alreadySent!.push(nameOf(x.t, x.t.email));
      report.skipped!.push({ name: nameOf(x.t, x.t.email), reason });
      report.byEmail!.push({ email: x.t.email, outcome: "skipped", reason });
    } else mine.push(x);
  }
  if (dropped.length) await admin.from("email_sends").delete().in("id", dropped);

  // 3. Send the ones today allows; the rest stay waiting.
  let stopped = false;
  for (const x of mine) {
    const label = nameOf(x.t, x.t.email);
    if (!x.now || stopped) {
      report.queued.push(label);
      report.byEmail!.push({ email: x.t.email, outcome: "queued" });
      continue;
    }
    const claim = await claimRow(admin, "email_sends", x.row.id, null);
    if (!claim.claimed) {
      if (claim.error) {
        // The claim could not be made: it stays waiting and goes out later.
        report.queued.push(label);
        report.byEmail!.push({ email: x.t.email, outcome: "queued" });
      } else {
        // Another run (the nightly send, or another admin) already took it.
        report.skipped!.push({ name: label, reason: BEING_SENT });
        report.byEmail!.push({ email: x.t.email, outcome: "skipped", reason: BEING_SENT });
      }
      continue;
    }
    const res = await sendResendEmail(x.row.recipient, x.row.subject, x.row.body_text, x.row.html, undefined, { idempotencyKey: rowSendKey("email_sends", x.row.id) });
    if (!res.ok && (isQuotaStop(res) || explainFailure(res.error).kind === "network")) {
      // Allowance used up, or the provider could not be reached: it waits (sent later with the same key).
      await releaseRow(admin, "email_sends", x.row.id, claim.mode);
      if (isQuotaStop(res)) {
        stopped = true;
        report.remainingToday = 0;
      }
      const reason = `${res.error ?? "Network error."} It is waiting and goes out with Send waiting emails.`;
      if (isQuotaStop(res)) report.queued.push(label);
      else report.failed.push({ name: label, reason });
      report.byEmail!.push(isQuotaStop(res) ? { email: x.t.email, outcome: "queued" } : { email: x.t.email, outcome: "failed", reason });
      continue;
    }
    const now = new Date().toISOString();
    await finishRow(admin, "email_sends", x.row.id, claim.mode, res.ok ? { status: "sent", sent_at: now, provider_id: res.id ?? null, error_reason: null } : { status: "failed", error_reason: res.error ?? "Send failed." });
    if (res.ok) {
      report.sent.push(label);
      report.byEmail!.push({ email: x.t.email, outcome: "sent" });
      report.remainingToday = Math.max(0, report.remainingToday - 1);
    } else {
      report.failed.push({ name: label, reason: res.error ?? "Send failed." });
      report.byEmail!.push({ email: x.t.email, outcome: "failed", reason: res.error ?? "Send failed." });
    }
  }
  return report;
}

export type WaitingResult = { error: string | null; sent: number; failed: number; left: number };

/** Which waiting emails a drain picks up: exact template ids and/or template id prefixes ("form:"). */
export type WaitingScope = { templateIds?: string[]; prefixes?: string[]; all?: boolean; /** Only emails this important or more (see ./rank): 0 is login. */ maxRank?: number; /** Stop starting new emails at this time (ms), the rest stay waiting. */ until?: number; /** Only rows saved within this many days. */ maxAgeDays?: number };

type Filterable = { in(c: string, v: string[]): Filterable; or(e: string): Filterable; like(c: string, v: string): Filterable; gte(c: string, v: string): Filterable };

/** Not sent because the email was automatic and its batch has since been marked ended. */
export const SKIPPED_ENDED = "Not sent: this batch has ended.";

/**
 * The batch an automatic email belongs to (OPD reminder and OPD change emails
 * carry it in their template id), or null for an email a person chose to send.
 */
export function automaticCohortOf(templateId: string | null | undefined): string | null {
  const m = /^opd-(?:reminder|change):([^:]+):/.exec(String(templateId ?? ""));
  return m ? m[1]! : null;
}

/** Narrow a query on email_sends to the waiting emails a scope covers. */
function scoped<T>(query: T, scope: WaitingScope): T {
  let q = query as unknown as Filterable;
  if (scope.maxAgeDays) q = q.gte("created_at", new Date(Date.now() - scope.maxAgeDays * 86_400_000).toISOString());
  if (!scope.all) {
    const ids = scope.templateIds ?? [];
    const pre = scope.prefixes ?? [];
    if (!pre.length) q = q.in("template_id", ids);
    else if (!ids.length && pre.length === 1) q = q.like("template_id", `${pre[0]}%`);
    else q = q.or([...ids.map((i) => `template_id.eq.${i}`), ...pre.map((p) => `template_id.like.${p}%`)].join(","));
  }
  return q as unknown as T;
}

/**
 * Send what is waiting for these template ids (e.g. one form's emails, or
 * all pipeline emails), oldest first, up to what today allows. Each row is
 * claimed before it is sent, so two runs at once send it once.
 */
export async function sendWaitingPersonal(admin: SupabaseClient, templateIds: string[] | WaitingScope, now: () => Date = () => new Date()): Promise<WaitingResult> {
  const scope: WaitingScope = Array.isArray(templateIds) ? { templateIds } : templateIds;
  if (!emailConfigured()) return { error: "Email isn't set up on this site.", sent: 0, failed: 0, left: 0 };
  await recoverStuck(admin, "email_sends", now());
  const { data, error } = await scoped(
    admin.from("email_sends").select("id, recipient, subject, body_text, html, retried_at, template_id, created_at").eq("status", waitingStatus("email_sends")),
    scope,
  )
    .order("created_at", { ascending: true })
    .limit(1000);
  if (error) return { error: "Couldn't read the waiting emails.", sent: 0, failed: 0, left: 0 };
  // The most important first (login, then schedule and day changes); the same email waiting twice goes once.
  const ready = (data ?? []).filter((r) => claimable(r, "email_sends", now()));
  const repeats = repeatedWaiting(ready);
  const rows = byImportance(ready.filter((r) => !repeats.has(String(r.id)) && emailRank(r.template_id as string, r.subject as string) <= (scope.maxRank ?? 99)));
  for (const id of repeats) {
    const claim = await claimRow(admin, "email_sends", id, (ready.find((r) => String(r.id) === id)?.retried_at as string | null) ?? null, now());
    if (claim.claimed) await admin.from("email_sends").delete().eq("id", id);
  }
  const blocked = await suppressedAddresses(admin, rows.map((r) => String(r.recipient)));
  // Automatic emails of a batch marked ended since they were saved are not sent.
  const autoCohorts = [...new Set(rows.map((r) => automaticCohortOf(r.template_id as string | null)).filter((c): c is string => Boolean(c)))];
  const endedBatches = autoCohorts.length ? await endedCohortIds(admin, autoCohorts) : new Set<string>();
  let sent = 0;
  let failed = 0;
  for (const row of rows) {
    if (scope.until && Date.now() > scope.until) break;
    // Read the allowance again each time: another run may be sending too.
    if (dailyEmailLimit() - (await emailsSentToday(admin)) <= 0) break;
    const claim = await claimRow(admin, "email_sends", String(row.id), (row.retried_at as string | null) ?? null, now());
    if (!claim.claimed) continue; // another run has it
    if (isSuppressed(blocked, String(row.recipient))) {
      await finishRow(admin, "email_sends", String(row.id), claim.mode, { status: "failed", error_reason: SKIPPED_BOUNCED });
      failed++;
      continue;
    }
    const batch = automaticCohortOf(row.template_id as string | null);
    if (batch && endedBatches.has(batch)) {
      await finishRow(admin, "email_sends", String(row.id), claim.mode, { status: "failed", error_reason: SKIPPED_ENDED });
      failed++;
      continue;
    }
    if (row.template_id === "credential") {
      // A login email keeps no text (its link is secret): it goes with a fresh link, unless they have set up since.
      const { data: invite } = await admin.from("credential_invites").select("setup_completed_at").eq("email", String(row.recipient)).maybeSingle();
      if (invite?.setup_completed_at) {
        await admin.from("email_sends").delete().eq("id", row.id);
        continue;
      }
      const r = await sendCredentialEmails([String(row.recipient)], { admin, appUrl: appUrl(), sendEmail: sendResendEmail, alreadyWaiting: true });
      if (r.queued || r.results.some((x) => x.reason === PREVIEW_GATE)) {
        await releaseRow(admin, "email_sends", String(row.id), claim.mode);
        break;
      }
      // The sender logged its own row (sent, or failed with the reason): this waiting one is done.
      await admin.from("email_sends").delete().eq("id", row.id);
      if (r.sent) sent++;
      else failed++;
      continue;
    }
    const text = String(row.body_text ?? "");
    if (!text.trim() && !row.html) {
      // Nothing to send (an old row with no copy kept): never send an empty email.
      await finishRow(admin, "email_sends", String(row.id), claim.mode, { status: "failed", error_reason: "No copy of this email was kept, so it was not sent." });
      failed++;
      continue;
    }
    const html = (row.html as string | null) || richToEmailHtml(`<p>${escapeHtml(text)}</p>`);
    const res = await sendResendEmail(String(row.recipient), String(row.subject ?? ""), text, html, undefined, { idempotencyKey: rowSendKey("email_sends", String(row.id)) });
    if (!res.ok && (isQuotaStop(res) || explainFailure(res.error).kind === "network" || explainFailure(res.error).kind === "preview")) {
      await releaseRow(admin, "email_sends", String(row.id), claim.mode);
      if (isQuotaStop(res) || explainFailure(res.error).kind === "preview") break;
      failed++;
      continue;
    }
    const at = new Date().toISOString();
    await finishRow(admin, "email_sends", String(row.id), claim.mode, res.ok ? { status: "sent", sent_at: at, provider_id: res.id ?? null, error_reason: null } : { status: "failed", error_reason: res.error ?? "Send failed." });
    if (res.ok) sent++;
    else failed++;
  }
  const { count } = await scoped(admin.from("email_sends").select("id", { count: "exact", head: true }).eq("status", waitingStatus("email_sends")), scope);
  return { error: null, sent, failed, left: count ?? 0 };
}

/** Everything waiting: people, forms and campaign emails (the nightly drain). */
export const ALL_WAITING: WaitingScope = { all: true, maxAgeDays: 30 };

/** Today's allowance, for the compose screen. */
export async function emailAllowance(admin: SupabaseClient): Promise<{ configured: boolean; limit: number; left: number }> {
  const configured = emailConfigured();
  const limit = dailyEmailLimit();
  const used = configured ? await emailsSentToday(admin).catch(() => 0) : 0;
  return { configured, limit, left: Math.max(0, limit - used) };
}
