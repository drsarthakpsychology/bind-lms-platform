import "server-only";

/**
 * Every decision about a hand-in (table submission_decisions, 2027_01_02_task_decisions.sql), and which of its files
 * belong to an earlier try. Without the table nothing here fails: the newest decision on the hand-in itself is all
 * there is, and it is enough to keep the files of a "Do it again" apart until the next decision.
 */
export type TaskDecisionKind = "accepted" | "redo" | "rejected" | "returned" | "reopened" | "taken_back";
export type TaskDecision = { at: string; decision: TaskDecisionKind; note: string | null };
type Db = { from: (table: string) => unknown };
type Row = { submission_id: string; decision: TaskDecisionKind; note: string | null; decided_at: string };

/** Keeps one decision. Never fails the decision itself. */
export async function keepDecision(db: unknown, d: { submissionId: string; decision: TaskDecisionKind; note?: string | null; by: string; at?: string }): Promise<void> {
  try {
    const t = (db as Db).from("submission_decisions") as { insert: (v: Record<string, unknown>) => PromiseLike<{ error: { code?: string; message?: string } | null }> };
    const r = await t.insert({ submission_id: d.submissionId, decision: d.decision, note: d.note ?? null, decided_by: d.by, decided_at: d.at ?? new Date().toISOString() });
    if (r.error && r.error.code !== "42P01" && r.error.code !== "PGRST205") console.error("keepDecision:", r.error.code, r.error.message);
  } catch (e) {
    console.error("keepDecision:", e instanceof Error ? e.message : e);
  }
}

/** The decisions of these hand-ins, newest first. Empty without the table. */
export async function readDecisions(db: unknown, submissionIds: readonly string[]): Promise<Map<string, TaskDecision[]>> {
  const out = new Map<string, TaskDecision[]>();
  try {
    for (let i = 0; i < submissionIds.length; i += 100) {
      const t = (db as Db).from("submission_decisions") as { select: (c: string) => { in: (c: string, v: string[]) => { order: (c: string, o: { ascending: boolean }) => PromiseLike<{ data: Row[] | null; error: unknown }> } } };
      const r = await t.select("submission_id, decision, note, decided_at").in("submission_id", submissionIds.slice(i, i + 100)).order("decided_at", { ascending: false });
      if (r.error) return new Map();
      for (const d of r.data ?? []) out.set(d.submission_id, [...(out.get(d.submission_id) ?? []), { at: d.decided_at, decision: d.decision, note: d.note?.trim() || null }]);
    }
  } catch {
    return new Map();
  }
  return out;
}

type Standing = { status: string | null | undefined; redoCount: number; reviewedAt: string | null };
/** When the newest try began: the last "Do it again" (also after a decision was opened again). Null: this is the first try, or it is not known. */
export function tryBegan(s: Standing, decisions: readonly TaskDecision[] = []): string | null {
  // A "Do it again" that was taken back at once began nothing: the work before it still stands.
  const last = decisions.find((d, i) => (d.decision === "redo" || d.decision === "reopened") && decisions[i - 1]?.decision !== "taken_back");
  if (last) return last.at;
  return s.redoCount > 0 && (s.status === "redo" || s.status === "pending_review") ? s.reviewedAt : null;
}
/** The files of the newest try, and the ones of earlier tries. Nothing is ever taken away. */
export function splitTries<F extends { created_at?: string | null }>(files: readonly F[], began: string | null): { now: F[]; earlier: F[] } {
  const t = began ? Date.parse(began) : NaN;
  const old = (f: F) => Number.isFinite(t) && !!f.created_at && Date.parse(f.created_at) <= t;
  return { now: files.filter((f) => !old(f)), earlier: files.filter(old) };
}

const STANDS: Record<string, readonly TaskDecisionKind[]> = { approved: ["accepted"], rejected: ["rejected"], returned: ["returned"], redo: ["redo", "reopened"] };
/** The decisions before the one that stands. */
export function earlierDecisions(status: string | null | undefined, decisions: readonly TaskDecision[] = []): TaskDecision[] {
  const now = STANDS[status ?? ""];
  return decisions[0] && now?.includes(decisions[0].decision) ? decisions.slice(1) : [...decisions];
}
