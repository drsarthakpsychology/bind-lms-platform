import "server-only";
import { createHash } from "node:crypto";
import type { Profile } from "@/lib/auth/session";
import { createAdminClient } from "@/lib/supabase/server";
import { stripMarkup } from "@/lib/sanitize";
import { queuePush, type BellRow } from "./push";
import { tableMissing } from "./devices";

/** Where such a request is answered. */
const DELETIONS = "/admin/remove";
const esc = (s: string) => s.replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c] as string);

/**
 * "Ask to delete my account" from the app. Nothing is deleted here: the
 * request is stored (app_deletion_requests, once the database step is run)
 * and the super admin gets a bell notice (and push) so a person handles it.
 * Answers ok when at least one of the two was written.
 *
 * One open request for each person: asked again while it is open, the first one is the answer, and nobody is told
 * twice. After it was answered a new one can be made.
 */
export async function requestDeletion(profile: Profile, name: string | null, reason: string | null, now = new Date()): Promise<{ ok: boolean; stored: boolean; at: string }> {
  const db = createAdminClient();
  const had = await requestsOf(profile.id);
  const open = had?.find((r) => r.status === "open");
  if (open) return { ok: true, stored: true, at: open.created_at };
  const clean = reason ? stripMarkup(reason).trim().slice(0, 1000) || null : null;
  const at = now.toISOString();

  const ins = await db.from("app_deletion_requests").insert({ ...(had ? { id: requestId(profile.id, had.length) } : {}), user_id: profile.id, email: profile.email, reason: clean, status: "open", created_at: at });
  // Two at the same moment: the other one is stored and told.
  if (had && ins.error?.code === "23505") return { ok: true, stored: true, at };
  if (ins.error && !tableMissing(ins.error)) console.error("app_deletion_requests insert failed:", ins.error.code, ins.error.message);
  const stored = !ins.error;

  let told = false;
  try {
    const { data: admins } = await db.from("profiles").select("id").eq("role", "admin").neq("status", "blocked");
    const who = name || profile.email || "A student";
    const text = `${who}${profile.email && name ? ` (${profile.email})` : ""} asked for their account to be deleted, from the app.${clean ? ` Reason: ${clean}` : ""}`;
    const rows = (admins ?? []).map((a) => {
      const id = crypto.randomUUID();
      const html = `<p>${esc(text)}</p><p><a href="${DELETIONS}">Answer it</a></p>`;
      return { id, user_id: String(a.id), type: "message", credential_id: null, title: "Account deletion request", body: text.slice(0, 500), body_html: html, href: `/notifications/${id}`, sent_by: profile.id };
    });
    if (rows.length) {
      const r = await db.from("notifications").insert(rows);
      told = !r?.error;
      // A locked phone shows no name, no address and no reason.
      if (told) queuePush(rows.map((r): BellRow => ({ ...r, link: DELETIONS, lock: { body: "Open it to read and answer." } })), "messages");
    }
  } catch (e) {
    console.error("deletion request notice failed:", e instanceof Error ? e.message : e);
  }
  return { ok: stored || told, stored, at };
}

type Kept = { status: string; created_at: string };
/** What this person asked before, newest first. Null: it could not be read, or the database step has not run. */
async function requestsOf(userId: string): Promise<Kept[] | null> {
  const r = await createAdminClient().from("app_deletion_requests").select("status, created_at").eq("user_id", userId).order("created_at", { ascending: false });
  if (r.error && !tableMissing(r.error)) console.error("app_deletion_requests read failed:", r.error.code, r.error.message);
  return r.error ? null : ((r.data ?? []) as Kept[]);
}

/** The same for two sends at the same moment, another one after the last was answered. */
function requestId(userId: string, before: number): string {
  const h = createHash("sha256").update(`deletion-request|${userId}|${before}`).digest("hex");
  return `${h.slice(0, 8)}-${h.slice(8, 12)}-4${h.slice(13, 16)}-${((parseInt(h[16]!, 16) & 3) | 8).toString(16)}${h.slice(17, 20)}-${h.slice(20, 32)}`;
}

/** Is a request of this person open, and since when? */
export async function openDeletion(userId: string): Promise<{ askedAt: string | null }> {
  return { askedAt: (await requestsOf(userId))?.find((r) => r.status === "open")?.created_at ?? null };
}
