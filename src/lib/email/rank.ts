/**
 * Which waiting email goes first. The day's allowance is small, so the ones a
 * student needs to act on go before the rest: login, then OPD, class and day
 * changes, then ordinary messages, then certificates, then nudges and form
 * emails. Pure, so it is tested.
 */
export const RANK = { login: 0, schedule: 1, message: 2, certificate: 3, other: 4 } as const;

const SCHEDULE_ID = /^opd-(change|reminder)/;
const SCHEDULE_WORDS = /\b(opd|schedules?|sessions?|class(es)?|days?|timings?|cancelled|moved|leave|attendance|online)\b/i;

export function emailRank(templateId: string | null | undefined, subject: string | null | undefined): number {
  const id = String(templateId ?? "");
  if (id === "credential") return RANK.login;
  if (SCHEDULE_ID.test(id) || id.startsWith("opd")) return RANK.schedule;
  if (id === "notification") return SCHEDULE_WORDS.test(String(subject ?? "")) ? RANK.schedule : RANK.message;
  if (id === "reply" || id === "doubt-answered") return RANK.message;
  if (id === "certificate") return RANK.certificate;
  return RANK.other;
}

type Waiting = { id: unknown; recipient: unknown; subject?: unknown; body_text?: unknown; template_id?: unknown; created_at?: unknown };

/** Most important first, oldest first within the same importance. */
export function byImportance<T extends Waiting>(rows: readonly T[]): T[] {
  return [...rows].sort((a, b) => {
    const r = emailRank(a.template_id as string, a.subject as string) - emailRank(b.template_id as string, b.subject as string);
    return r || String(a.created_at ?? "").localeCompare(String(b.created_at ?? "")) || String(a.id).localeCompare(String(b.id));
  });
}

/** The words of an email without its links (each copy of one notice has its own link). */
const wordsOf = (r: Waiting) => String(r.body_text ?? "").replace(/https?:\/\/\S+/g, "").replace(/\s+/g, " ").trim();
export const sameEmailKey = (r: Waiting): string => `${String(r.recipient).trim().toLowerCase()}\u0000${String(r.subject ?? "").trim()}\u0000${wordsOf(r)}`;

/** Waiting rows that repeat an email this person already has waiting: only the newest copy is kept. */
export function repeatedWaiting<T extends Waiting>(rows: readonly T[]): Set<string> {
  const newest = new Map<string, T>();
  const drop = new Set<string>();
  for (const r of rows) {
    const k = sameEmailKey(r);
    const cur = newest.get(k);
    if (!cur) newest.set(k, r);
    else if (String(r.created_at ?? "") > String(cur.created_at ?? "")) {
      drop.add(String(cur.id));
      newest.set(k, r);
    } else drop.add(String(r.id));
  }
  return drop;
}
