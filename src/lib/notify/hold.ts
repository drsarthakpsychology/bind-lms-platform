import "server-only";
import { after } from "next/server";
import { ApiFail } from "@/lib/app-api/respond";
import type { Db } from "@/lib/clinic/data";
import { captureNotices, type HeldNotice } from "./capture";

/**
 * Ten seconds of Undo: the decision is saved at once, only the notices wait (table notice_holds,
 * 2026_12_26_admin_today.sql).
 *
 *   holdDecision  runs a decision and keeps its notices for HOLD_MS instead of sending them
 *   undoHeld      within that time: the decision is taken back and the student never hears of it
 *   sendHeld      sends one hold, once, also when two servers try
 *   sendDueHeld   sends what a stopped server left behind (admin Today and the clinic job call it)
 *
 * The hold lives on the server because the app may be closed in these seconds: the yes then still
 * counts and the student is still told. Before the database step there is nowhere to keep a notice,
 * so it goes at once, as always, and the answer says there is no Undo.
 */

/** What the phone shows. */
export const UNDO_SECONDS = 10;
/** The server waits a little longer, so an Undo tapped in the last second still arrives in time. */
export const HOLD_MS = 12_000;
/** With a screen reader on the phone asks for this long: the bar has to be read out and reached. */
export const LONG_UNDO_SECONDS = 30;
export const askedLong = (req: Request): boolean => new URL(req.url).searchParams.get("undo") === String(LONG_UNDO_SECONDS);
/** Older than this the server that held it has stopped. */
const LOST_MS = 8_000;
const KEEP_MS = 2 * 86_400_000;

export const TOLD = "The student was told already. Take it back instead: they are told that too.";

type Err = { code?: string; message?: string } | null;
type HoldRow = { id: string; admin_id: string; item_key: string; user_id: string | null; notices: HeldNotice[]; undo: unknown; state: string; send_after: string };
export type Hold = { id: string; seconds: number };
export type Send = (n: HeldNotice) => Promise<unknown>;

const sendNow: Send = async (n) => (n.via === "clinic" ? (await import("./clinic")).notifyClinicResult(n.input) : (await import("./send")).sendNotifications(n.input));

async function sendAll(list: readonly HeldNotice[], send: Send): Promise<void> {
  // One after another, in the order they were made; one that fails never stops the next.
  for (const n of list) await send(n).catch((e: unknown) => console.error("held notice not sent:", e instanceof Error ? e.message : e));
}

const later = (work: () => Promise<unknown>) => {
  const run = () => work().then(() => undefined, (e: unknown) => console.error("held notices:", e instanceof Error ? e.message : e));
  try {
    after(run);
  } catch {
    void run();
  }
};
const wait = (ms: number) => new Promise<void>((r) => setTimeout(r, ms));

export type HoldDeps = { send?: Send; schedule?: (id: string, ms: number) => void; /** The phone shows Undo for 30 seconds. */ long?: boolean };

export async function holdDecision<T>(db: Db, who: { adminId: string; itemKey: string; /** The student it is about, read from the result. */ userId: (r: T) => string | null; /** How it is taken back, kept with the hold. Null: it cannot be, so nothing is held. */ undo: (r: T) => unknown }, work: () => Promise<T>, now: number, deps: HoldDeps = {}): Promise<{ result: T; hold: Hold | null }> {
  const send = deps.send ?? sendNow;
  const got = await captureNotices(work);
  if (!got.ok) {
    // It stopped half way: what it had to say goes out as it always did.
    await sendAll(got.notices, send);
    throw got.error;
  }
  const undo = who.undo(got.result);
  if (undo === null) {
    // No exact way back: nothing to wait for.
    await sendAll(got.notices, send);
    return { result: got.result, hold: null };
  }
  const id = crypto.randomUUID();
  const seconds = deps.long ? LONG_UNDO_SECONDS : UNDO_SECONDS;
  const ms = HOLD_MS + (seconds - UNDO_SECONDS) * 1000;
  const kept = (await db.from("notice_holds").insert({ id, admin_id: who.adminId, item_key: who.itemKey, user_id: who.userId(got.result), notices: got.notices, undo, state: "held", send_after: new Date(now + ms).toISOString(), created_at: new Date(now).toISOString() }).then((r: { error: Err }) => r, (e: unknown) => ({ error: { message: e instanceof Error ? e.message : String(e) } }))) as { error: Err };
  if (kept.error) {
    await sendAll(got.notices, send);
    return { result: got.result, hold: null };
  }
  (deps.schedule ?? ((x, hold) => later(async () => (await wait(hold), sendHeld(db, x)))))(id, ms);
  return { result: got.result, hold: { id, seconds } };
}

/** Takes the row out of "held". Only one caller ever gets it. */
async function claim(db: Db, id: string, state: "sent" | "undone", adminId?: string): Promise<HoldRow | null> {
  // The words are read first: the claim empties them.
  const was = (await db.from("notice_holds").select("*").eq("id", id).maybeSingle()) as { data: HoldRow | null; error: Err };
  if (was.error) throw new ApiFail("server_error");
  if (!was.data || was.data.state !== "held" || (adminId && was.data.admin_id !== adminId)) return null;
  const row = { ...was.data };
  const got = (await db.from("notice_holds").update({ state, notices: [] }).eq("id", id).eq("state", "held").select("id")) as { data: { id: string }[] | null; error: Err };
  if (got.error) throw new ApiFail("server_error");
  return got.data?.length ? row : null;
}

export async function sendHeld(db: Db, id: string, send: Send = sendNow): Promise<boolean> {
  const row = await claim(db, id, "sent");
  if (!row) return false;
  await sendAll(row.notices ?? [], send);
  return true;
}

/** Holds whose server stopped before their time was over. Quiet: 0 before the database step. */
export async function sendDueHeld(db: Db, now: number, send: Send = sendNow, opts: { /** Also drop finished lines older than two days (the clinic job). */ clean?: true } = {}): Promise<number> {
  const r = (await db.from("notice_holds").select("id").eq("state", "held").lt("send_after", new Date(now - LOST_MS).toISOString()).order("send_after").limit(100)) as { data: { id: string }[] | null; error: Err };
  if (r.error) return 0;
  let sent = 0;
  for (const x of r.data ?? []) if (await sendHeld(db, x.id, send)) sent++;
  if (opts.clean) await db.from("notice_holds").delete().neq("state", "held").lt("created_at", new Date(now - KEEP_MS).toISOString());
  return sent;
}
/** The same after the answer has gone out. */
export const sendDueHeldSoon = (db: Db, now: number) => later(() => sendDueHeld(db, now));

/**
 * Undo in time. `takeBack` puts the decision back; the notices it makes are dropped too, because the
 * student never heard of the first one. `everyone`: all people moved by the decision are put back, so
 * nobody is told. Otherwise only this student is: a notice to someone else whose day really changed still goes.
 */
export async function undoHeld<T>(db: Db, adminId: string, id: string, takeBack: (undo: unknown) => Promise<{ result: T; everyone: boolean }>, send: Send = sendNow): Promise<{ result: T; itemKey: string }> {
  const row = await claim(db, id, "undone", adminId);
  if (!row) throw new ApiFail("conflict", TOLD, { told: true });
  const got = await captureNotices(() => takeBack(row.undo));
  const list = row.notices ?? [];
  if (!got.ok) {
    // It could not be taken back, so it stands: the student is told after all.
    await sendAll(list, send);
    throw got.error;
  }
  if (!got.result.everyone) {
    const others = (n: HeldNotice): HeldNotice | null => {
      const userIds = [...n.input.userIds].filter((u) => u !== row.user_id);
      return !userIds.length ? null : n.via === "clinic" ? { via: "clinic", input: { ...n.input, userIds } } : { via: "send", input: { ...n.input, userIds } };
    };
    await sendAll([...list, ...got.notices].map(others).filter((n) => n !== null), send);
  }
  return { result: got.result.result, itemKey: row.item_key };
}
