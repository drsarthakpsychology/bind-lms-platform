/**
 * Remove people from VIBHA: the server's answer shapes (copied from
 * src/lib/people/removal.ts and src/lib/people/removal-rules.ts), a tolerant
 * reader, the query and the four writes. The server checks every rule again.
 */
import { useQuery } from "@tanstack/react-query";

import { keys } from "@/api/queries";
import { api } from "@/auth";
import { arr, obj } from "./safe";

export type RemovalPerson = {
  id: string;
  name: string;
  email: string | null;
  role: "admin" | "view_admin" | "student" | "alumni";
  rollNumber: string | null;
  state: "active" | "locked" | "removed";
  note: string | null;
  removedAt: string | null;
  confirmWord: string;
  /** Issued certificates that still check as real: deleting asks whether to keep them. */
  certificates: number;
  isYou: boolean;
  /** Deleted, but its clean-up did not finish: the sheet opens on Delete (to finish), never Restore. */
  unfinished?: boolean;
};

export type RemovalRequest = {
  id: string;
  userId: string;
  name: string;
  email: string | null;
  reason: string | null;
  status: "open" | "done" | "declined";
  createdAt: string;
  handledAt: string | null;
  accountGone: boolean;
  confirmWord: string;
  certificates: number;
};

export type RemovalData = { people: RemovalPerson[]; requests: RemovalRequest[]; requestsReady: boolean; activeSupers: number; canWrite: boolean; /** Every batch, running ones first. Empty from an older server. */ batches: EndBatch[] };

/** The words on the sheet: the same as the website (REMOVE_WORDS in src/lib/people/removal-rules.ts). */
export const REMOVE_WORDS = {
  remove: {
    title: "End, keep certificates and records",
    short: "Can be undone with Reopen",
    does: ["Signs them out on every phone and browser.", "Stops them signing in.", "Takes them out of every list, count, search, notice and leaderboard, for you and for students."],
    keeps: ["Their records, marks and attendance.", "Their certificates, which still check as real."],
    after: "Reopen brings them back exactly as they were.",
  },
  delete: {
    title: "End and delete everything for good",
    short: "Cannot be undone",
    does: [
      "Removes their sign-in, name, email, phone and personal details.",
      "Removes their attendance, OPD days, case papers, leave, team place and team lead role.",
      "Removes their marks, answers, files, recordings, notes and doubts.",
      "Removes their certificates. The check page then finds nothing.",
      "Removes notices and emails kept for them, waiting emails, and their phones.",
    ],
    keeps: ["Payment records, without their name. The law asks for these."],
    after: "This cannot be undone.",
  },
  restore: {
    title: "Reopen",
    short: "Undo an end",
    does: ["Lets them sign in again with their old email and password.", "Shows them in students' lists again."],
    keeps: [] as string[],
    after: "They will need to sign in again.",
  },
} as const;

/** The same two choices for a whole batch (BATCH_WORDS on the website). */
export const BATCH_WORDS = {
  remove: {
    title: REMOVE_WORDS.remove.title,
    short: REMOVE_WORDS.remove.short,
    does: ["Takes the batch and its students out of every list, count, search, notice and leaderboard.", "Stops every automatic reminder, email and notice."],
    keeps: ["Every record, mark and case.", "Certificates, which still check as real.", "The students' own sign in, lectures and resources."],
    after: "Reopen brings the batch back exactly as it was.",
  },
  delete: {
    title: REMOVE_WORDS.delete.title,
    short: REMOVE_WORDS.delete.short,
    does: ["Deletes every student who is only in this batch: their account, records, files and certificates.", "Deletes the batch itself: sessions, OPD plan, teams and settings.", "Deletes what everyone else did in this batch too: attendance, cases, logs, OPD days, papers and leave."],
    keeps: ["The accounts of students who are also in another batch, and of staff, with everything from their other batches.", "Payment records, without names. The law asks for these."],
    after: "This cannot be undone.",
  },
  restore: {
    title: "Reopen",
    short: "Undo an end",
    does: ["Shows the batch and its students in every list again.", "Automatic reminders and notices start again."],
    keeps: [] as string[],
    after: "Everything is there as it was.",
  },
} as const;

/** Who stays but would lose records with the batch (STAYING_WORDS and stayingLine on the website). */
export type Staying = { id: string; name: string; attendance: number; cases: number; logs: number; papers: number };
export const STAYING_WORDS = {
  title: "These students stay, but would lose their records from this batch",
  safe: "To keep them, end the batch and keep the records.",
  ended: "The batch has already ended and its records are kept. You can leave it like this.",
  keep: "End, keep records",
  tick: "Also erase the attendance and cases of the people named above. They cannot be brought back.",
} as const;
export function stayingLine(s: Staying): string {
  const one = (n: number, a: string, b: string) => (n ? [`${n} ${n === 1 ? a : b}`] : []);
  return [...one(s.attendance, "attendance mark", "attendance marks"), ...one(s.cases, "case", "cases"), ...one(s.logs, "case log", "case logs"), ...one(s.papers, "case paper", "case papers")].join(", ");
}

/** What a delete would remove, in counts. */
export type EndPreview = { word: string; students: number; stay: number; counts: { label: string; n: number }[]; staying: Staying[] };
export function previewFrom(raw: unknown): EndPreview {
  const r = obj(raw);
  const n = (v: unknown) => (typeof v === "number" && Number.isFinite(v) ? v : 0);
  return { word: s(r.word), students: n(r.students), stay: n(r.stay), counts: arr<unknown>(r.counts).map((x) => ({ label: s(obj(x).label), n: n(obj(x).n) })).filter((x) => x.label && x.n > 0), staying: arr<unknown>(r.staying).map((x) => ({ id: s(obj(x).id), name: s(obj(x).name) || "No name", attendance: n(obj(x).attendance), cases: n(obj(x).cases), logs: n(obj(x).logs), papers: n(obj(x).papers) })).filter((x) => x.id) };
}

/** A batch on the End screen. */
export type EndBatch = { id: string; name: string; ended: boolean; people: number };

export const ROLE_LABEL: Record<RemovalPerson["role"], string> = { admin: "Super Admin", view_admin: "View Admin", student: "Student", alumni: "Alumni" };
export const STATE_LABEL: Record<RemovalPerson["state"], string> = { active: "Has access", locked: "Paused", removed: "Ended" };

const norm = (s: string) => s.normalize("NFKC").replace(/\s+/g, " ").trim().toLowerCase();
/** The same check as the server: capitals and extra spaces do not matter, an empty word never matches. */
export const nameMatches = (typed: string, word: string) => norm(word).length > 0 && norm(typed) === norm(word);

const s = (v: unknown, d = "") => (typeof v === "string" ? v : d);
const sn = (v: unknown) => (typeof v === "string" && v ? v : null);
const one = <V extends string>(v: unknown, list: readonly V[], d: V): V => (list.includes(v as V) ? (v as V) : d);

export function removalFrom(raw: unknown): RemovalData {
  const r = obj(raw);
  return {
    people: arr<unknown>(r.people).map((x) => {
      const p = obj(x);
      return {
        id: s(p.id),
        name: s(p.name) || s(p.email).split("@")[0] || "No name",
        email: sn(p.email),
        role: one(p.role, ["admin", "view_admin", "student", "alumni"] as const, "student"),
        rollNumber: sn(p.rollNumber),
        state: one(p.state, ["active", "locked", "removed"] as const, "active"),
        note: sn(p.note),
        removedAt: sn(p.removedAt),
        confirmWord: s(p.confirmWord),
        certificates: typeof p.certificates === "number" ? p.certificates : 0,
        isYou: p.isYou === true,
        unfinished: p.unfinished === true,
      };
    }).filter((p) => p.id),
    requests: arr<unknown>(r.requests).map((x) => {
      const q = obj(x);
      return {
        id: s(q.id),
        userId: s(q.userId),
        name: s(q.name) || "No name",
        email: sn(q.email),
        reason: sn(q.reason),
        status: one(q.status, ["open", "done", "declined"] as const, "open"),
        createdAt: s(q.createdAt),
        handledAt: sn(q.handledAt),
        accountGone: q.accountGone === true,
        confirmWord: s(q.confirmWord),
        certificates: typeof q.certificates === "number" ? q.certificates : 0,
      };
    }).filter((q) => q.id),
    requestsReady: r.requestsReady !== false,
    activeSupers: typeof r.activeSupers === "number" ? r.activeSupers : 0,
    canWrite: r.canWrite === true,
    batches: arr<unknown>(r.batches).map((x) => ({ id: s(obj(x).id), name: s(obj(x).name) || "Batch", ended: obj(x).ended === true, people: typeof obj(x).people === "number" ? (obj(x).people as number) : 0 })).filter((b) => b.id),
  };
}

const enc = encodeURIComponent;

export const useRemoval = () => useQuery({ queryKey: keys.admin("removal"), queryFn: async () => removalFrom(await api.get<unknown>("/admin/removal")) });

export const removalCalls = {
  remove: (id: string, note?: string) => api.post<{ removed: true }>(`/admin/removal/${enc(id)}/remove`, { note: note || undefined }),
  restore: (id: string) => api.post<{ restored: true }>(`/admin/removal/${enc(id)}/restore`, {}),
  delete: (id: string, confirmName: string, requestId?: string | null, keepCertificates?: boolean) => api.post<{ deleted: true; warning?: string }>(`/admin/removal/${enc(id)}/delete`, { confirmName, requestId: requestId ?? null, ...(keepCertificates === undefined ? {} : { keepCertificates }) }),
  preview: async (kind: "student" | "batch", id: string) => previewFrom(await api.get<unknown>(kind === "batch" ? `/admin/removal/batches/${enc(id)}/preview` : `/admin/removal/${enc(id)}/preview`)),
  /** The same ending and reopening the batch's own page uses. */
  endBatch: (id: string) => api.patch<unknown>(`/admin/cohorts/${enc(id)}`, { complete: true }),
  reopenBatch: (id: string) => api.patch<unknown>(`/admin/cohorts/${enc(id)}`, { reopen: true }),
  /** Works in short runs: goes on until everything is gone, or something could not be deleted. */
  deleteBatch: async (id: string, confirmName: string, eraseStaying: boolean, onLeft: (left: number) => void): Promise<{ warning?: string }> => {
    for (;;) {
      const r = await api.post<{ done: boolean; left: number; warning?: string }>(`/admin/removal/batches/${enc(id)}/delete`, { confirmName, ...(eraseStaying ? { eraseStaying: true } : {}) });
      if (r.done || r.warning) return { warning: r.warning };
      onLeft(r.left);
    }
  },
  /** The student is told, with the reason when there is one. `warning`: declined, but they were not told. */
  decline: (requestId: string, reason?: string) => api.post<{ declined: true; warning?: string }>(`/admin/removal/requests/${enc(requestId)}/decline`, reason ? { reason } : {}),
};
