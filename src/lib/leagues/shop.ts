/**
 * XP and name looks. The points shop is gone (23 Dec 2026): nothing new can be
 * bought, a name frame a student already chose still shows, and old spends in
 * xp_ledger still count against the XP number.
 */

export const LOOKS = {
  "frame-blue": { label: "Blue frame", kind: "frame", cost: 150 },
  "frame-lime": { label: "Lime frame", kind: "frame", cost: 150 },
  "frame-ink": { label: "Double ink frame", kind: "frame", cost: 300 },
  "title-blue": { label: "Blue title", kind: "title", cost: 200 },
  "title-fill": { label: "Title on a lime tag", kind: "title", cost: 400 },
} as const;
export type LookId = keyof typeof LOOKS;

export function isLookId(x: string): x is LookId {
  return Object.prototype.hasOwnProperty.call(LOOKS, x);
}

/** Saved look: "frame-blue|title-fill" → { frame, title }. Unknown parts are dropped. */
export function parseLook(raw: string | null | undefined): { frame: LookId | null; title: LookId | null } {
  const out: { frame: LookId | null; title: LookId | null } = { frame: null, title: null };
  for (const part of String(raw ?? "").split("|")) {
    if (!isLookId(part)) continue;
    out[LOOKS[part].kind] = part;
  }
  return out;
}

/** Spendable XP: Learn XP plus the ledger (awards add, spends subtract). */
export function balanceOf(learnXp: number, ledger: readonly { amount: number }[]): number {
  return Math.max(0, learnXp + ledger.reduce((a, r) => a + r.amount, 0));
}
