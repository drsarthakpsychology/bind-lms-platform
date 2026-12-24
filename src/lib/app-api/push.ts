import "server-only";
import { after } from "next/server";
import { activePushTargets, dropPushTokens } from "./devices";
import { CHUNK, postBatch, type ExpoMessage } from "./push-expo";
import { keepTickets, type Ticket } from "./push-receipts";
import { recordFailedPush } from "./push-retry";
import { loadPrefsMany, type PushKind } from "./prefs";
import { sendWebNotices, webTargets } from "@/lib/web-push/server";
import { toAppTarget } from "./target";
import type { PushData } from "./contract";

/**
 * Phone push for bell notifications, through the Expo push service
 * (https://exp.host/--/api/v2/push/send). Called right after every place
 * that writes a bell row (admin messages, nudges, doubts, achievements,
 * certificates).
 *
 * It never blocks and never fails the notification: it runs after the
 * response (next/server `after`) where there is one, swallows every error,
 * and does nothing before the app_devices database step (no phones known).
 * A student gets push only on their active phone, only when their
 * preferences allow that kind. Expo's "DeviceNotRegistered" answers clear
 * the dead token at once; the other tickets are kept and their receipts
 * checked later by the cron (push-receipts.ts), which clears tokens Google or
 * Apple say are dead. A batch Expo did not take is kept and sent again by the
 * cron (push-retry.ts), a few times, then given up.
 */
export type BellRow = { id?: string | null; user_id: string; type?: string | null; title: string; body?: string | null; href?: string | null };

export type { ExpoMessage };

type Prefs = ReadonlyMap<string, { push: boolean; messages: boolean; doubtReplies: boolean; achievements: boolean }>;
const hrefOf = (r: BellRow) => r.href ?? (r.id ? `/notifications/${r.id}` : "/notifications");
/** The rows whose person wants this kind. Reminders have their own switches (checked by the reminder runner); here only the master switch. */
const wanted = (rows: readonly BellRow[], kind: PushKind, prefs: Prefs) =>
  rows.filter((r) => {
    const p = prefs.get(r.user_id);
    return !p || (p.push && (kind === "reminders" || p[kind]));
  });

/** The messages to send, after the preference filter. Pure apart from its inputs. */
export function buildMessages(
  rows: readonly BellRow[],
  kind: PushKind,
  targets: readonly { userId: string; token: string }[],
  prefs: Prefs,
  extra?: Partial<PushData>,
): ExpoMessage[] {
  const byUser = new Map<string, string[]>();
  for (const t of targets) byUser.set(t.userId, [...(byUser.get(t.userId) ?? []), t.token]);
  const out: ExpoMessage[] = [];
  for (const r of wanted(rows, kind, prefs)) {
    const href = hrefOf(r);
    for (const to of byUser.get(r.user_id) ?? []) {
      out.push({
        to,
        title: r.title.slice(0, 140),
        body: String(r.body ?? "").slice(0, 300),
        sound: "default",
        priority: "high",
        channelId: kind === "achievements" ? "achievements" : kind === "reminders" ? "reminders" : "messages",
        data: { notificationId: r.id ?? "", type: r.type ?? "message", target: toAppTarget(href), ...extra },
      });
    }
  }
  return out;
}

type Fetch = typeof fetch;

/** Send now. Answers how many were accepted. Never throws. */
export async function sendPush(rows: readonly BellRow[], kind: PushKind, opts: { fetchImpl?: Fetch; extra?: Partial<PushData> } = {}): Promise<number> {
  try {
    if (!rows.length || process.env.APP_PUSH_DISABLED === "1") return 0;
    const users = [...new Set(rows.map((r) => r.user_id))];
    const targets = await activePushTargets(users);
    // Someone without the app gets it in the phone's browser, when they switched that on. Never both.
    const withApp = new Set(targets.map((t) => t.userId));
    const web = await webTargets(users.filter((u) => !withApp.has(u)));
    if (!targets.length && !web.length) return 0;
    const prefs = await loadPrefsMany(users);
    const messages = buildMessages(rows, kind, targets, prefs, opts.extra);
    const f = opts.fetchImpl ?? fetch;
    // Late reminders are worse than none; anything else may wait half a day for the phone to be on.
    let accepted = web.length ? await sendWebNotices(wanted(rows, kind, prefs).map((r) => ({ userId: r.user_id, title: r.title, body: String(r.body ?? ""), href: hrefOf(r) })), web, kind === "reminders" ? 3600 : 43_200, opts.fetchImpl) : 0;
    if (!targets.length) return accepted;
    const dead: string[] = [];
    const tickets: Ticket[] = [];
    const refused: Record<string, number> = {};
    const userOf = new Map(targets.map((t) => [t.token, t.userId]));
    for (let i = 0; i < messages.length; i += CHUNK) {
      const batch = messages.slice(i, i + CHUNK);
      const out = await postBatch(batch, userOf, f);
      if (out.state !== "taken") {
        console.warn("push: Expo did not take the batch:", out.why);
        // Kept for the cron to send again. A send that may have gone through is kept for the record only.
        await recordFailedPush({ kind, messages: batch, userOf, why: out.why, retry: out.state === "refused" });
        continue;
      }
      accepted += out.accepted;
      tickets.push(...out.tickets);
      dead.push(...out.dead);
      for (const [why, n] of Object.entries(out.refused)) refused[why] = (refused[why] ?? 0) + n;
      if (out.again.length) await recordFailedPush({ kind, messages: out.again, userOf, why: "MessageRateExceeded", retry: true });
    }
    if (dead.length) await dropPushTokens(dead);
    await keepTickets(tickets.filter((t) => t.userId));
    console.info(`push ${kind}: ${messages.length} to send, ${accepted} taken by Expo${Object.keys(refused).length ? `, refused ${JSON.stringify(refused)}` : ""}`);
    return accepted;
  } catch (e) {
    console.warn("sendPush failed:", e instanceof Error ? e.message : e);
    return 0;
  }
}

/**
 * Send after the response. Outside a request (scripts, tests) it simply
 * starts the send without waiting.
 */
export function queuePush(rows: readonly BellRow[], kind: PushKind, extra?: Partial<PushData>): void {
  if (!rows.length) return;
  const run = () => sendPush(rows, kind, { extra }).then(() => undefined);
  try {
    after(run);
  } catch {
    void run().catch(() => undefined);
  }
}
