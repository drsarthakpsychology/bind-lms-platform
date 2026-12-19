import type { PushData } from "./contract";
import type { Ticket } from "./push-receipts";

/**
 * One call to the Expo push service, and what it said. Shared by the first
 * send (push.ts) and the retry of failed sends (push-retry.ts).
 *
 * The three answers matter for "never send the same notice twice":
 *   - taken:   Expo answered 200 with a ticket per message;
 *   - refused: Expo itself said no (a 4xx such as "too many requests", or
 *              503 "not available"), or was never reached at all. Nothing
 *              was sent, so sending again later is safe;
 *   - unsure:  the call timed out or broke part way, or something in between
 *              answered for Expo (502, 504 and any other 5xx). Expo may have
 *              taken it, so it is recorded and never sent again.
 */
export const EXPO_URL = "https://exp.host/--/api/v2/push/send";
export const CHUNK = 100;

export type ExpoMessage = { to: string; title: string; body: string; sound: "default"; data: PushData; channelId: string; priority: "high" };
type Fetch = typeof fetch;

export type BatchOutcome =
  | { state: "taken"; accepted: number; tickets: Ticket[]; dead: string[]; refused: Record<string, number>; /** Messages Expo asked to be sent again later (rate limit). */ again: ExpoMessage[] }
  | { state: "refused"; why: string }
  | { state: "unsure"; why: string };

/** Errors that mean the request never left this server. */
const NEVER_SENT = new Set(["ENOTFOUND", "EAI_AGAIN", "ECONNREFUSED", "ENETUNREACH", "EHOSTUNREACH"]);

function neverSent(e: unknown): string | null {
  const cause = (e as { cause?: { code?: string } } | null)?.cause;
  const code = cause?.code ?? (e as { code?: string } | null)?.code;
  return typeof code === "string" && NEVER_SENT.has(code) ? code : null;
}

/** Send one batch (up to 100 messages). Never throws. */
export async function postBatch(batch: readonly ExpoMessage[], userOf: ReadonlyMap<string, string>, f: Fetch = fetch): Promise<BatchOutcome> {
  const headers: Record<string, string> = { "Content-Type": "application/json", Accept: "application/json" };
  if (process.env.EXPO_ACCESS_TOKEN) headers.Authorization = `Bearer ${process.env.EXPO_ACCESS_TOKEN}`;
  let res: Response;
  try {
    res = await f(EXPO_URL, { method: "POST", headers, body: JSON.stringify(batch), signal: AbortSignal.timeout(8000) });
  } catch (e) {
    const code = neverSent(e);
    if (code) return { state: "refused", why: code };
    return { state: "unsure", why: e instanceof Error ? e.name || "no answer" : "no answer" };
  }
  if (!res.ok) {
    // Only a clear "no" may be sent again. A gateway answer (502, 504) or any other 5xx says
    // nothing about whether Expo took the batch.
    const clearNo = (res.status >= 400 && res.status < 500) || res.status === 503;
    return { state: clearNo ? "refused" : "unsure", why: `HTTP ${res.status}` };
  }
  const json = (await res.json().catch(() => null)) as { data?: { status?: string; id?: string; details?: { error?: string } }[] } | null;
  if (!json || !Array.isArray(json.data)) return { state: "unsure", why: "unreadable answer" };
  const out = { state: "taken" as const, accepted: 0, tickets: [] as Ticket[], dead: [] as string[], refused: {} as Record<string, number>, again: [] as ExpoMessage[] };
  json.data.forEach((t, j) => {
    const m = batch[j];
    if (!m) return;
    if (t?.status === "ok") {
      out.accepted++;
      if (t.id) out.tickets.push({ ticketId: t.id, token: m.to, userId: userOf.get(m.to) ?? "" });
      return;
    }
    const why = t?.details?.error ?? "Unknown";
    out.refused[why] = (out.refused[why] ?? 0) + 1;
    if (why === "DeviceNotRegistered") out.dead.push(m.to);
    // "Too many at once": this one message was not sent, and may be sent later.
    if (why === "MessageRateExceeded") out.again.push(m);
  });
  return out;
}
