import type { RosterRow } from "@/clinic/contract";
import { sessionCalls, sessionKey, type SessionPage } from "@/next/api/teaching";
import { laterHeld } from "@/next/held";
import { later, open } from "@/next/kit";
import { attempt, patch } from "./shared";
import { firstName } from "./words";

/** Everything Kavya does while a session runs. Every tap shows at once and can be taken back. */

export function useStart() {
  return {
    /** Start and open the code: one tap. */
    start: async (id: string) => {
      await attempt(() => sessionCalls.track(id, "start"), "session.start");
      open(`/admin/session/${id}/code`);
    },
  };
}

export type Mark = "present" | "in" | "out" | "none" | "online" | "onTime" | "lateRule";
const WORD: Record<Mark, (who: string, many: boolean) => string> = {
  present: (w, m) => `${w} ${m ? "are" : "is"} in`,
  in: (w, m) => `${w} ${m ? "are" : "is"} in`,
  out: (w) => `${w} left`,
  none: (w, m) => `${w} ${m ? "are" : "is"} not here`,
  online: (w, m) => `${w} ${m ? "count" : "counts"} as online`,
  onTime: (w, m) => `${w} ${m ? "count" : "counts"} as on time`,
  lateRule: (w, m) => `${w} ${m ? "go" : "goes"} by the clock again`,
};
const shown = (r: RosterRow, m: Mark, at: string): RosterRow => {
  if (m === "none") return { ...r, state: "missing", inAt: null, outAt: null, late: false, online: false, onlineHeld: false, manual: false };
  if (m === "out") return r.inAt ? { ...r, state: "out", outAt: at, manual: true } : r;
  if (m === "online") return { ...r, onlineHeld: true };
  if (m === "onTime") return { ...r, onTime: true };
  if (m === "lateRule") return { ...r, onTime: false };
  return r.inAt && m === "present" ? r : { ...r, state: "in", inAt: at, manual: true, onTime: m === "present" ? true : r.onTime };
};

/** Puts rows back exactly as they were: the time in, the time out, on time or not. */
async function putBack(id: string, rows: RosterRow[]): Promise<void> {
  const none = rows.filter((r) => !r.inAt).map((r) => r.studentId);
  if (none.length) await sessionCalls.bulk(id, { userIds: none, action: "clear" });
  for (const r of rows.filter((x) => x.inAt)) {
    const userIds = [r.studentId];
    await sessionCalls.bulk(id, { userIds, action: "in", at: r.inAt!, onTime: !!r.onTime, ...(r.note ? { note: r.note } : {}) });
    if (r.outAt) await sessionCalls.bulk(id, { userIds, action: "out", at: r.outAt });
    else await sessionCalls.bulk(id, { userIds, action: "clear_out" });
  }
}

/** One mark for one or many names. `at`: a time that is not now. */
export function mark(d: SessionPage, rows: RosterRow[], what: Mark, at?: string): void {
  if (!rows.length) return;
  const id = d.session.id;
  const ids = rows.map((r) => r.studentId);
  const many = rows.length > 1;
  const who = many ? `${rows.length} students` : firstName(rows[0]!.name);
  const key = sessionKey(id);
  const now = at ?? new Date().toISOString();
  let back = () => {};
  let batch: string | null = null;
  const run = async () => {
    if (what === "online") {
      batch = (await sessionCalls.online({ cohortId: d.session.cohortIds[0] ?? "", userIds: ids, sessionIds: [id] })).batchId;
      return;
    }
    const action = what === "none" ? "clear" : what === "onTime" ? "on_time" : what === "lateRule" ? "late_rule" : what === "out" ? "out" : "in";
    await sessionCalls.bulk(id, { userIds: ids, action, ...(at ? { at } : {}), ...(what === "present" ? { onTime: true } : {}) });
  };
  later({
    policy: "session.mark",
    word: WORD[what](who, many),
    show: () => {
      back = patch<SessionPage>(key, (x) => ({ ...x, roster: x.roster.map((r) => (ids.includes(r.studentId) ? shown(r, what, now) : r)) }));
    },
    back: () => back(),
    run,
    undo: async () => (what === "online" ? (batch ? sessionCalls.onlineUndo(batch) : undefined) : putBack(id, rows)),
    changes: "session.mark",
  });
}

/** Fine, or make it absent. Refusing can also be done later, and can be taken back. */
export function decideLeaving(d: SessionPage, r: RosterRow, decision: "fine" | "left_early" | "absent"): void {
  const key = sessionKey(d.session.id);
  const before = d.leaving?.[r.studentId]?.decision ?? null;
  let back = () => {};
  const name = firstName(r.name);
  const o = {
    policy: "early.decide" as const,
    word: decision === "fine" ? "Fine" : decision === "absent" ? `Counts as missed for ${name}` : `${name} left early, and it counts`,
    note: decision === "absent" ? `${name} is told` : undefined,
    show: () => {
      back = patch<SessionPage>(key, (x) => ({ ...x, leaving: { ...x.leaving, [r.studentId]: { ...x.leaving![r.studentId]!, decision } } }));
    },
    back: () => back(),
    changes: decision === "absent" ? ("early.refuse" as const) : ("early.fine" as const),
  };
  // A first answer: the server holds the notice, and Undo makes it unanswered again. Changing an answer goes at once and
  // is changed back, only "absent" waits on the phone, because the student is told.
  if (!before) laterHeld(o, { door: "leaving", sessionId: d.session.id, userId: r.studentId, decision });
  else if (decision === "absent") later({ ...o, keep: [{ method: "POST", path: `/clinic/admin/sessions/${encodeURIComponent(d.session.id)}/leaving`, body: { userId: r.studentId, decision } }] });
  else later({ ...o, run: () => sessionCalls.leaving(d.session.id, r.studentId, decision), undo: () => sessionCalls.leaving(d.session.id, r.studentId, before) });
}
