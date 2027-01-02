import { useQuery } from "@tanstack/react-query";

import { adminsFrom, useSwitches, type AdminPerson } from "@/admin/live";
import type { AdminAddResult, AdminChanges, AdminClosed, AdminClosedBody, AdminLabMarks, AppConfig, AppSwitches, ClinicOpdOldPapers, ClinicOpdRemoveOldPapersBody, ClinicOpdRemoveOldPapersResult } from "@/api/contract";
import { ApiFailure } from "@/api/errors";
import { qo } from "@/api/queries";
import { api } from "@/auth";

/**
 * More and Settings on the real server. What it does not have yet is `false` in `has`, and the screen leaves that
 * part out. `src/next/mock/settings.ts` answers the same addresses in the build with invented people.
 */
const mock = process.env.EXPO_PUBLIC_API_MODE === "mock";

/** Switch a part on here when its route is live. */
export const has = {
  /** GET /admin/use: AI helpers, where visitors stop, the Monday line, video and paper storage. */
  use: mock,
  /** POST /test-mode/login-reset and DELETE /test-mode/account. */
  testAccount: mock,
};

function ask<T>(method: "GET" | "POST" | "PUT" | "DELETE", path: string, body?: unknown): Promise<T> {
  if (method === "GET") return api.get<T>(path);
  if (method === "PUT") return api.put<T>(path, body);
  if (method === "DELETE") return api.del<T>(path);
  return api.post<T>(path, body ?? {});
}
const k = (...part: string[]) => ["next", "settings", ...part];

/* ------------------------------------------------------------ close the app */

/** What every phone reads (GET /config). Null: open. `backAt` is only said, the app never opens by itself. */
export type Closed = { since: string; message: string; backAt: string | null };
/** GET and PUT /admin/closed (Super Admin). `running` warns him, it never stops him. */
export type ClosedAdmin = { closed: Closed | null; message: string; students: number; online: number; running: string[] };
export function closedFrom(r: AdminClosed): ClosedAdmin {
  return { closed: r.closed === true ? { since: r.since ?? new Date().toISOString(), message: r.message ?? "", backAt: r.backAt ?? null } : null, message: r.message ?? "", students: r.students ?? 0, online: r.usingNow ?? 0, running: (r.warnings ?? []).map((w) => w.replace(/\.$/, "")) };
}
export const closedKey = k("closed");
export const useClosedAdmin = () => useQuery({ queryKey: closedKey, queryFn: async () => closedFrom(await ask<AdminClosed>("GET", "/admin/closed")) });
/** `anyway`: he has read what runs now. Without it the server refuses while something runs. */
export const setClosed = async (b: AdminClosedBody) => closedFrom(await ask<AdminClosed>("PUT", "/admin/closed", b));

/**
 * Is the app closed for students right now? The pages that show what others change learn it from the small number they
 * ask for anyway, and then the settings are read at once (src/lib/live.ts). A page without it, such as a lecture,
 * learns it here within five minutes.
 */
export const CLOSED_EVERY = 5 * 60_000;
/** The build with invented people has no such number. */
const MOCK_EVERY = 30_000;
export function useClosed(signedIn: boolean): { closed: Closed | null; again: () => Promise<unknown> } {
  const cfg = useQuery({ ...qo.config(), refetchInterval: signedIn && !mock ? CLOSED_EVERY : false });
  const own = useQuery({ queryKey: k("closed", "everybody"), queryFn: () => api.get<{ closed: Closed | null }>("/config/closed"), enabled: mock && signedIn, refetchInterval: MOCK_EVERY });
  const live = (cfg.data as (AppConfig & { closed?: Closed | null }) | undefined)?.closed ?? null;
  return mock ? { closed: own.data?.closed ?? null, again: own.refetch } : { closed: live && typeof live.message === "string" ? live : null, again: cfg.refetch };
}

/* ------------------------------------------------------------------- admins */

export type NewAdminRole = "admin" | "view_admin";
/** POST /admin/admins. An email that belongs to a student is refused (`is_student`), until `studentToo` is sent. */
export type AddAdminBody = { email: string; role: NewAdminRole; studentToo?: true };
export type AddAdminResult = { needs: "student"; name: string } | { needs: null; email: string; link: string | null };
export async function addAdmin(b: AddAdminBody): Promise<AddAdminResult> {
  try {
    const r = await ask<AdminAddResult>("POST", "/admin/admins", b);
    return { needs: null, email: b.email, link: r.setupUrl ?? null };
  } catch (e) {
    if (e instanceof ApiFailure && e.details.reason === "is_student") return { needs: "student", name: typeof e.details.name === "string" ? e.details.name : b.email };
    throw e;
  }
}
/** A new link goes by email only. */
export async function resendAdmin(p: { id: string; email: string }): Promise<{ email: string; link: string | null }> {
  await ask<{ sent: true }>("POST", `/admin/admins/${encodeURIComponent(p.id)}/resend`);
  return { email: p.email, link: null };
}

export type TeamAdmin = AdminPerson & { /** The link was sent, they never came in. */ waiting?: string | null };
export const useAdminTeam = (on: boolean) =>
  useQuery({
    queryKey: ["admin", "admins", "next"],
    enabled: on,
    queryFn: async (): Promise<{ me: string; items: TeamAdmin[] }> => {
      const raw = await ask<{ items?: { id?: string; waiting?: unknown }[] }>("GET", "/admin/admins");
      const d = adminsFrom(raw);
      const sent = new Map((raw.items ?? []).map((x) => [x.id, x.waiting]));
      return { me: d.me, items: d.items.map((p) => ({ ...p, waiting: typeof sent.get(p.id) === "string" ? String(sent.get(p.id)) : null })) };
    },
  });
export const setAdminRole = (id: string, role: "admin" | "view_admin" | "student" | "none", confirmSelf: boolean) => ask<{ id: string }>("POST", `/admin/admins/${encodeURIComponent(id)}/role`, { role, confirmSelf });

/** GET /admin/changes: what the other admins changed, newest first. The website's admin log already keeps it. */
export type AdminChange = { id: string; who: string; what: string; at: string };
export const useAdminChanges = () =>
  useQuery({ queryKey: k("changes"), queryFn: async (): Promise<{ items: AdminChange[] }> => ({ items: ((await ask<AdminChanges>("GET", "/admin/changes?others=1")).items ?? []).map((x) => ({ id: x.id, who: x.who, what: x.line, at: x.at })) }) });

/* ---------------------------------------------------------------- my hours */

/** "Kavya replies between 11 and 5, sometimes later." The server puts it under what students send him. */
export type ReplyHours = { from: string; to: string };
export const useReplyHours = () => useQuery({ queryKey: k("reply"), queryFn: () => ask<ReplyHours>("GET", "/admin/reply-hours") });
export const saveReplyHours = (b: ReplyHours) => ask<ReplyHours>("PUT", "/admin/reply-hours", b);

/* ------------------------------------------------- what students can open */

/** The two old design switches leave with the old app. */
const GONE = new Set(["ui_v2", "look_blocks"]);
export function useParts() {
  const q = useSwitches();
  return { ...q, data: q.data?.map((g) => ({ ...g, items: g.items.filter((i) => !GONE.has(i.key)) })).filter((g) => g.items.length) } as typeof q;
}
export const setPart = (key: string, on: boolean, from?: string) => ask<{ key: string }>("POST", `/admin/switches/${encodeURIComponent(key)}`, { state: on ? "unlocked" : "off", ...(from ? { from } : {}) });
/** New rules that start off. `ready` false: the database step is not in yet, so it cannot be switched on. */
export const rulesKey = ["admin", "switches", "rules"];
export const useNewRules = () => useQuery({ queryKey: rulesKey, queryFn: () => ask<AppSwitches>("GET", "/admin/app-switches") });
export const setNewRule = (key: AppSwitches["switches"][number]["key"], on: boolean) => ask<AppSwitches>("PUT", "/admin/app-switches", { key, on });
export const labKey = ["admin", "sections", "lab-marks"];
export const useLabMarks = (on: boolean) => useQuery({ queryKey: labKey, queryFn: () => api.get<AdminLabMarks>("/admin/lab/experiments"), enabled: on });
export const setLabMark = (id: string, b: { hidden?: boolean; checked?: boolean }) => api.post<AdminLabMarks["items"][number]>("/admin/lab/experiments", { id, ...b });

/* -------------------------------------------------------- storage and keys */

/** GET /admin/use. `pct` is how full; `word` says it in plain words. */
export type Fill = { id: "videos" | "papers" | "database" | "emails"; name: string; word: string; pct: number };
export type UseData = {
  fill: Fill[];
  /** The helpers that answer by themselves (practice patients, reading aloud). */
  ai: { name: string; job: string; ok: boolean; week: number; share: number | null }[];
  /** Visitors of the website in the last 30 days, step by step. */
  stops: { step: string; people: number }[];
  /** The one line he gets every Monday. */
  monday: { at: string; ok: boolean; text: string } | null;
};
export const useUse = () => useQuery({ queryKey: k("use"), queryFn: () => ask<UseData>("GET", "/admin/use"), enabled: has.use });

/** Papers of a batch that ended more than three years ago. The server has both routes. */
export const useOldPapers = (cohort: string | null) =>
  useQuery({ queryKey: k("old-papers", cohort ?? ""), enabled: !!cohort, queryFn: () => ask<ClinicOpdOldPapers>("GET", `/clinic/admin/opd/papers/remove-old?cohort=${encodeURIComponent(cohort ?? "")}`) });
export const removeOldPapers = (b: ClinicOpdRemoveOldPapersBody) => ask<ClinicOpdRemoveOldPapersResult>("POST", "/clinic/admin/opd/papers/remove-old", b);

/* ------------------------------------------------------------ test student */

export const resetTestLogin = () => ask<{ done: true }>("POST", "/test-mode/login-reset");
export const deleteTestAccount = () => ask<{ done: true }>("DELETE", "/test-mode/account");
