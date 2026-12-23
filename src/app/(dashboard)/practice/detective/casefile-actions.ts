"use server";

import { currentPlayer } from "@/lib/games/server";
import { sign, verify } from "@/lib/games/token";
import { loadHistory, record, requestRng } from "@/lib/history/server";
import { cleanItem, mergeHistory, type HistoryRow } from "@/lib/history/order";
import { arrangeCases, freshRound, type CaseMark } from "@/lib/cases/fresh";
import { ownerTag } from "@/lib/cases/progress";
import { CASE_FILES, caseFileById } from "@/lib/learn/casefiles";
import { caseFileXp, closeCase, grade, openGuarded, startToken, tokenExpired, tokenOk, viewOf, type CfStore, type CfToken } from "@/lib/learn/casefiles/engine";
import { claimStep, oncePerStep, storedStep } from "@/lib/games-sims/server/run-steps";
import { payXpOnce } from "@/lib/games-sims/server/results";
import type { CaseDoc, CaseFileResult, CaseFileView, ClaimView } from "@/lib/learn/casefiles/types";

/**
 * Clinic detective, case files, on the server. Document text, the claims
 * and the answer stay here until the student opens, closes or submits; the
 * signed token carries the documents opened, so the move limit holds.
 * Answer history is recorded here on submit (the browser notes it locally
 * with `server: false`).
 */

const FAIL = "This did not load on our side. Try again in a minute.";
const EXPIRED = "This case file has expired. Open a new one.";

function newRun() {
  return `${Date.now().toString(36)}${Math.floor(Math.random() * 1e9).toString(36)}`;
}

async function session(token: unknown) {
  const me = await currentPlayer();
  if (!me || typeof token !== "string") return null;
  const t = verify<CfToken>(token);
  const f = caseFileById(t?.id);
  return tokenOk(t, me.id, f) && f ? { me, t, f } : null;
}

export type CaseFileDeal = { ok: true; token: string; file: CaseFileView; mark: CaseMark; recycled: boolean } | { ok: false; error: string };

/** The next case file: never-done first, then the hardest again. `seen` is this browser's copy of the history. */
export async function dealCaseFile(seen: unknown = []): Promise<CaseFileDeal> {
  const me = await currentPlayer();
  if (!me) return { ok: false, error: "Please sign in again." };
  const ids = CASE_FILES.filter((f) => !f.retired).map((f) => f.id);
  const book = await loadHistory(me.id, "detective", ids).catch(() => ({ ready: false, map: new Map<string, HistoryRow>() }));
  const local = new Map<string, HistoryRow>();
  for (const x of Array.isArray(seen) ? seen.slice(0, 200) : []) {
    const item = cleanItem(x);
    if (item && ids.includes(item)) local.set(item, { item, seen: 1, ok: null, at: 0, due: null });
  }
  const opts = { history: mergeHistory(local, book.map), now: Date.now(), student: ownerTag(me.id), rng: requestRng(me.id) };
  const picked = freshRound(ids, (x) => x, 1, opts);
  const f = caseFileById(picked.round[0]);
  if (!f) return { ok: false, error: FAIL };
  const mark = arrangeCases(ids, (x) => x, opts).list.find((x) => x.id === f.id)?.mark ?? "new";
  return { ok: true, token: sign(startToken(me.id, newRun(), f)), file: viewOf(f), mark, recycled: picked.recycled };
}

/**
 * The run's memory on the server (games2_run_steps): which document holds
 * each move, and whether the run is closed. The token alone is not enough,
 * because an older token could be sent again. Fails closed: if the store
 * can't be read or written, the open is refused ("Please try again").
 */
function storeFor(userId: string, run: string): CfStore {
  return {
    slot: async (n, docId) => {
      const r = await claimStep(userId, "casefile", run, `open:${n}`, docId);
      return r && typeof r.result === "string" ? r.result : null;
    },
    closed: async () => {
      const v = await storedStep<number[]>(userId, "casefile", run, "close", { strict: true });
      return v === null ? null : v !== undefined;
    },
  };
}

const OPEN_ERROR = {
  moves: "No moves left. Close the case to name the diagnosis.",
  closed: "The case is closed.",
  used: "That move was already used. Reload the case to carry on.",
  missing: FAIL,
  store: "This case did not load on our side. Try again in a minute.",
  expired: EXPIRED,
} as const;

/** Open one document (costs a move unless it is already open). Safe to retry. */
export async function openCaseDoc(token: string, docId: string): Promise<{ ok: true; token: string; doc: CaseDoc; left: number } | { ok: false; error: string }> {
  const s = await session(token);
  if (!s || typeof docId !== "string") return { ok: false, error: FAIL };
  const r = await openGuarded(s.f, s.t, docId, storeFor(s.me.id, s.t.run));
  if ("error" in r) return { ok: false, error: OPEN_ERROR[r.error] };
  return { ok: true, token: sign(r.token), doc: r.doc, left: s.f.moves - r.token.o.length };
}

/** Close the investigation: the findings to cite come out, no more documents. A retry gets the same order. */
export async function closeCaseFile(token: string): Promise<{ ok: true; token: string; claims: ClaimView[] } | { ok: false; error: string }> {
  const s = await session(token);
  if (!s) return { ok: false, error: FAIL };
  if (tokenExpired(s.t, Date.now(), false)) return { ok: false, error: EXPIRED };
  const rng = requestRng(s.me.id);
  const shuffled = (n: number) => {
    const a = [...Array(n).keys()];
    for (let i = a.length - 1; i > 0; i--) {
      const j = Math.floor(rng() * (i + 1));
      [a[i], a[j]] = [a[j], a[i]];
    }
    return a;
  };
  const { result: order } = await oncePerStep(s.me.id, "casefile", s.t.run, "close", () => shuffled(s.f.claims.length));
  const r = closeCase(s.f, s.t, () => (Array.isArray(order) ? order : shuffled(s.f.claims.length)));
  return { ok: true, token: sign(r.token), claims: r.claims };
}

export type CaseFileSubmit = ({ ok: true; xp: number } & CaseFileResult) | { ok: false; error: string };

/**
 * Name the diagnosis and the evidence. Graded here; the debrief comes back.
 *
 * The run's first graded submit is final (stored as its "submit" step): a
 * resubmit, with the same answer or a new one, gets that first result back
 * and pays nothing and records nothing more, even when the first payout was
 * 0 (daily cap reached, or the ledger write failed). XP is also paid at most
 * once per case per student (the ledger ref is the case id), so the case
 * again on a later run shows the debrief but pays nothing.
 */
export async function submitCaseFile(token: string, dx: string, claims: unknown, hypotheses: unknown): Promise<CaseFileSubmit> {
  const s = await session(token);
  if (!s || !s.t.c) return { ok: false, error: FAIL };
  if (tokenExpired(s.t, Date.now(), false)) return { ok: false, error: EXPIRED };
  const { result } = await oncePerStep(s.me.id, "casefile", s.t.run, "submit", async (): Promise<CaseFileSubmit> => {
    const res = grade(s.f, s.t, dx, claims, hypotheses);
    // Answer history only on the run's first submit (this step runs once per run).
    const [xp] = await Promise.all([payXpOnce(s.me.id, "casefile", caseFileXp(res.score), s.f.id).catch(() => 0), record(s.me.id, "detective", s.f.id, res.right && res.parts.evidence >= 20).catch(() => false)]);
    return { ok: true, xp, ...res };
  });
  return result;
}
