import "server-only";
import { after } from "next/server";
import { queueAdminPush } from "@/lib/app-api/admin-push";
import { waitingNoCases } from "@/lib/clinic/no-case-read";
import { NO_CASE_WORDS } from "@/lib/clinic/opd-day";
import { can } from "@/lib/clinic/perm";
import { waitingRequests } from "@/lib/clinic/requests-count";
import type { Db } from "@/lib/clinic/data";
import type { AdminPushKind } from "@/lib/app-api/contract";
import { adminSight } from "@/lib/people/sight";

/**
 * "Something waits for you" notices for the admins: student requests (leave, early leave, OPD
 * leave, online), case PDFs, tasks and written answers sent in, and posts a student reported. GROUPED: while an admin has not opened the last one, the next
 * request only changes its number ("3 requests waiting") instead of adding a row, and the phone
 * rings again only after QUIET_MS. Each kind has its own switch in Admin alerts (the phone part;
 * the bell always shows it, as for doubts).
 */
export type WaitingKind = "requests_waiting" | "case_pdfs" | "tasks_sent" | "written_sent" | "posts_reported";
/** Which phone notice each one is, so which switch decides. */
const PUSH_KIND: Record<WaitingKind, AdminPushKind> = { requests_waiting: "requests_waiting", case_pdfs: "case_pdfs", tasks_sent: "work_sent", written_sent: "work_sent", posts_reported: "new_doubt" };

/** The phone stays quiet this long after it rang for the same kind and batch. */
const QUIET_MS = 10 * 60_000;
/** An unopened notice older than this is left alone and a new one starts. */
const STALE_MS = 14 * 24 * 60 * 60_000;

const PLACE: Record<WaitingKind, { link: string; label: string; many: (n: number) => string; one: (who: string, what: string) => string }> = {
  requests_waiting: { link: "/admin/clinic/requests", label: "Open the requests", many: (n) => `${n} requests waiting`, one: (who, what) => `${who} asked: ${what}` },
  case_pdfs: { link: "/admin/clinic/opd-board/papers", label: "Open the case PDFs", many: (n) => `${n} case papers to accept`, one: (who, what) => (what === NO_CASE_WORDS.admin ? `${who} went to the OPD and got no case` : `${who} sent a case PDF`) },
  tasks_sent: { link: "/admin/submissions", label: "Open the work", many: (n) => `${n} tasks to check`, one: (who) => `${who} sent a task` },
  written_sent: { link: "/admin/submissions/written", label: "Open the answers", many: (n) => `${n} written answers to mark`, one: (who) => `${who} sent a written answer` },
  // Who reported it is not said, here or anywhere.
  posts_reported: { link: "/admin/doubts?view=reported", label: "Open the reports", many: (n) => `${n} posts reported`, one: () => "A student reported a post" },
};

const esc = (s: string) => s.replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c] as string);

type Input = { kind: WaitingKind; /** Only what is kept by batch has one. */ cohortId?: string; userId: string; /** What was asked, in two or three words: "OPD leave". */ what: string };

/** After the answer has gone to the student. Never blocks and never fails what they sent. */
export function tellAdminsWaiting(db: Db, input: Input): void {
  const run = () => sendWaiting(db, input, Date.now()).then(() => undefined, () => undefined);
  try {
    after(run);
  } catch {
    void run();
  }
}

/** Work of students in batches the admin does not see is in no list of his, so it rings no bell either. */
async function workWaiting(db: Db, table: string, status: string, sender: string): Promise<number> {
  const [r, sight] = await Promise.all([db.from(table).select("user_id").eq("status", status).limit(1000) as unknown as Promise<{ data: { user_id: string }[] | null }>, adminSight()]);
  return sight.hiddenPeople.has(sender) ? 0 : (r.data ?? []).filter((x) => !sight.hiddenPeople.has(x.user_id)).length;
}

/** How many wait now: the same number the page shows. */
async function countOf(db: Db, kind: WaitingKind, cohortId: string, sender: string): Promise<number> {
  if (kind === "tasks_sent") return workWaiting(db, "submissions", "pending_review", sender);
  if (kind === "written_sent") return workWaiting(db, "answer_reviews", "sent", sender);
  if (kind === "posts_reported") return ((await db.from("wall_reports").select("id").eq("status", "open").limit(1000)) as { data: unknown[] | null }).data?.length ?? 0;
  if (kind === "requests_waiting") return waitingRequests(db, cohortId);
  const r = (await db.from("clinic_case_papers").select("id").eq("cohort_id", cohortId).eq("kind", "case").in("status", ["submitted", "under_review"]).limit(1000)) as { data: unknown[] | null };
  return (r.data?.length ?? 0) + (await waitingNoCases(db, [cohortId]).catch(() => [])).length;
}

type Unread = { id: string; user_id: string; body_html: string | null; created_at: string };

export async function sendWaiting(db: Db, input: Input, now: number): Promise<{ added: number; updated: number; rang: number }> {
  const none = { added: 0, updated: 0, rang: 0 };
  const [me, staff] = await Promise.all([
    db.from("profiles").select("name, is_test").eq("id", input.userId).maybeSingle() as unknown as Promise<{ data: { name?: string | null; is_test?: boolean | null } | null }>,
    db.from("profiles").select("id, role").in("role", ["admin", "view_admin"]).neq("status", "blocked") as unknown as Promise<{ data: { id: string; role: string }[] | null }>,
  ]);
  if (me.data?.is_test) return none;
  const to: string[] = [];
  for (const s of staff.data ?? []) {
    // Only someone who can answer it: the Super Admin, and for PDFs a View Admin allowed to accept them.
    if (s.id !== input.userId && (s.role === "admin" || (input.kind === "case_pdfs" && (await can(db, s, "opd.papers.review", input.cohortId ?? ""))))) to.push(s.id);
  }
  if (!to.length) return none;

  const n = await countOf(db, input.kind, input.cohortId ?? "", input.userId);
  if (!n) return none; // taken back, or already answered
  const place = PLACE[input.kind];
  const who = String(me.data?.name ?? "").trim() || "A student";
  const title = (n === 1 ? place.one(who, input.what) : place.many(n)).slice(0, 140);
  const text = input.kind === "posts_reported" ? "Read it and decide." : n === 1 ? "Waiting for your answer." : `Newest: ${who}${input.kind === "requests_waiting" ? `, ${input.what}` : ""}.`;
  const link = input.cohortId ? `${place.link}?cohort=${encodeURIComponent(input.cohortId)}` : place.link;
  const words = { title, body: text, body_html: `<p>${esc(text)}</p><p><a href="${link}">${place.label}</a></p>` };

  const open = (await db.from("notifications").select("id, user_id, body_html, created_at").in("user_id", to).is("read_at", null).gte("created_at", new Date(now - STALE_MS).toISOString()).order("created_at", { ascending: false }).limit(500)) as { data: Unread[] | null };
  const unread = new Map<string, Unread>();
  for (const r of open.data ?? []) if (!unread.has(r.user_id) && r.body_html?.includes(`href="${link}"`)) unread.set(r.user_id, r);

  const at = new Date(now).toISOString();
  const out = { ...none };
  const ring: { id: string; user_id: string; type: string; title: string; body: string; href: string; link: string }[] = [];
  const fresh: Record<string, unknown>[] = [];
  for (const userId of to) {
    const had = unread.get(userId);
    const loud = !had || now - Date.parse(had.created_at) >= QUIET_MS;
    const id = had?.id ?? crypto.randomUUID();
    if (had) {
      // The time moves only when the phone rings, so a busy hour rings every ten minutes, not never.
      const r = await db.from("notifications").update({ ...words, ...(loud ? { created_at: at } : {}) }).eq("id", id).is("read_at", null);
      if (r.error) continue;
      out.updated++;
    } else fresh.push({ id, user_id: userId, type: "message", credential_id: null, ...words, href: `/notifications/${id}`, sent_by: null, created_at: at });
    if (loud) ring.push({ id, user_id: userId, type: "message", title, body: text, href: `/notifications/${id}`, link });
  }
  if (fresh.length) {
    const r = await db.from("notifications").insert(fresh);
    if (r.error) return out;
    out.added = fresh.length;
  }
  if (ring.length) await queueAdminPush(ring, PUSH_KIND[input.kind], input.cohortId ?? null);
  out.rang = ring.length;
  return out;
}
