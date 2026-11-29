/**
 * Case files, pure rules. A run is a signed token holding the student, the
 * case id, the documents opened so far and whether the case is closed (the
 * claims are out). The server re-signs it after every move. Because an
 * older token could be sent again, the server also remembers the run
 * (openGuarded with a CfStore): each move slot holds one document and a
 * closed run takes no more opens.
 */
import type { CaseFile, CaseFileResult, CaseFileView, ClaimView } from "./types";
import { CF_CLAIM_POINTS, CF_DX_POINTS, CF_KEY_POINTS, CF_MAX_CLAIMS, CF_MAX_HYPOTHESES } from "./types";

export type CfToken = { u: string; run: string; id: string; o: string[]; c: 0 | 1 };

export function viewOf(f: CaseFile): CaseFileView {
  return {
    id: f.id,
    title: f.title,
    patient: f.patient,
    setting: f.setting,
    opening: [...f.opening],
    docs: f.docs.map((d) => ({ id: d.id, kind: d.kind, title: d.title, from: d.from })),
    moves: f.moves,
    options: f.options.map((o) => ({ id: o.id, label: o.label })),
  };
}

export function startToken(userId: string, run: string, f: CaseFile): CfToken {
  return { u: userId, run, id: f.id, o: [], c: 0 };
}

/** A token is usable for this student and this case. */
export function tokenOk(t: CfToken | null, userId: string, f: CaseFile | undefined): t is CfToken {
  return !!t && !!f && t.u === userId && t.id === f.id && Array.isArray(t.o) && t.o.every((x) => typeof x === "string") && (t.c === 0 || t.c === 1);
}

/** Open one document. Re-opening one already open is free. */
export function openDoc(f: CaseFile, t: CfToken, docId: string): { token: CfToken; doc: CaseFile["docs"][number] } | { error: "closed" | "moves" | "missing" } {
  const doc = f.docs.find((d) => d.id === docId);
  if (!doc) return { error: "missing" };
  if (t.o.includes(docId)) return { token: t, doc };
  if (t.c) return { error: "closed" };
  if (t.o.length >= f.moves) return { error: "moves" };
  return { token: { ...t, o: [...t.o, docId] }, doc };
}

/** Close the investigation: no more documents; the findings to cite come out. */
export function closeCase(f: CaseFile, t: CfToken, order: (n: number) => number[] = (n) => [...Array(n).keys()]): { token: CfToken; claims: ClaimView[] } {
  const idx = order(f.claims.length);
  return { token: { ...t, c: 1 }, claims: idx.map((i) => f.claims[i]).filter(Boolean).map((c) => ({ id: c.id, text: c.text, doc: c.doc })) };
}

export function clean(ids: unknown, allowed: readonly string[], max: number): string[] {
  if (!Array.isArray(ids)) return [];
  const out: string[] = [];
  for (const x of ids) if (typeof x === "string" && allowed.includes(x) && !out.includes(x) && out.length < max) out.push(x);
  return out;
}

/** Grade a closed case. Nothing here trusts the browser beyond the ids it picked. */
export function grade(f: CaseFile, t: CfToken, dx: unknown, picks: unknown, hyps: unknown): CaseFileResult {
  const chosen = clean(picks, f.claims.map((c) => c.id), CF_MAX_CLAIMS);
  const hypotheses = clean(hyps, f.options.map((o) => o.id), CF_MAX_HYPOTHESES);
  const right = dx === f.answer;
  const diagnosis = right ? CF_DX_POINTS : 0;
  let ev = 0;
  for (const id of chosen) ev += f.claims.find((c) => c.id === id)?.ok ? CF_CLAIM_POINTS : -CF_CLAIM_POINTS;
  const evidence = Math.max(0, ev);
  const keys = f.docs.filter((d) => d.key).map((d) => d.id);
  const files = Math.min(2, keys.filter((k) => t.o.includes(k)).length) * CF_KEY_POINTS;
  return {
    score: diagnosis + evidence + files,
    right,
    answer: f.answer,
    parts: { diagnosis, evidence, files },
    options: f.options.map((o) => ({ ...o })),
    claims: f.claims.map((c) => ({ ...c, picked: chosen.includes(c.id) })),
    chain: f.chain.map((c) => ({ ...c })),
    docs: f.docs.map((d) => ({ ...d, lines: [...d.lines] })),
    opened: [...t.o],
    hypotheses,
    risk: f.risk,
    formulation: [...f.formulation],
    plan: [...f.plan],
    errors: [...f.errors],
  };
}

/** XP for a submitted case file: 10 for closing it, up to 20 more for the score. Paid once per case per student, on the server. */
export function caseFileXp(score: number): number {
  const s = Math.max(0, Math.min(100, Math.round(Number(score) || 0)));
  return 10 + Math.round(s / 5);
}

/**
 * What the server remembers about a run, so an old token cannot be sent
 * again to open more documents. `slot(n, doc)` claims move n for a document
 * and returns the document that holds move n (the first claim wins, so a
 * retry or a double-click with the same document gets the same answer).
 * `closed()` says whether the run has been closed. `null` from either means
 * the store could not be reached.
 */
export type CfStore = { slot: (n: number, docId: string) => Promise<string | null>; closed: () => Promise<boolean | null> };

export type OpenResult = { token: CfToken; doc: CaseFile["docs"][number] } | { error: "closed" | "moves" | "missing" | "used" | "store" };

/**
 * Open one document with the run's memory. Re-opening a document already
 * open in this token is free. A new document takes the next move slot; if an
 * older token tries a slot already used by another document, it is refused.
 */
export async function openGuarded(f: CaseFile, t: CfToken, docId: string, store: CfStore): Promise<OpenResult> {
  const doc = f.docs.find((d) => d.id === docId);
  if (!doc) return { error: "missing" };
  if (t.o.includes(docId)) return { token: t, doc };
  const closed = await store.closed();
  if (closed === null) return { error: "store" };
  if (t.c || closed) return { error: "closed" };
  if (t.o.length >= f.moves) return { error: "moves" };
  const holder = await store.slot(t.o.length + 1, docId);
  if (holder === null) return { error: "store" };
  if (holder !== docId) return { error: "used" };
  return { token: { ...t, o: [...t.o, docId] }, doc };
}
