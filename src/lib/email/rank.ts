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

type Waiting = { id: unknown; recipient: unknown; subject?: unknown; body_text?: unknown; html?: unknown; template_id?: unknown; created_at?: unknown };

/** Most important first, oldest first within the same importance. */
export function byImportance<T extends Waiting>(rows: readonly T[]): T[] {
  return [...rows].sort((a, b) => {
    const r = emailRank(a.template_id as string, a.subject as string) - emailRank(b.template_id as string, b.subject as string);
    return r || String(a.created_at ?? "").localeCompare(String(b.created_at ?? "")) || String(a.id).localeCompare(String(b.id));
  });
}

const LINK = /https?:\/\/[^\s"'<>]+/g;
/** Our own "open this notice" link: every copy of one notice has its own, so it says nothing about the email. */
const NOTICE = /\/notifications\/[\w-]+\/?$/;

/** The words of an email without its links. */
const wordsOf = (r: Waiting) => String(r.body_text ?? "").replace(LINK, "").replace(/\s+/g, " ").trim();
/** Where an email leads: every link in its text and its designed copy. */
function linksOf(r: Waiting): string {
  const all = `${String(r.body_text ?? "")} ${String(r.html ?? "").replace(/&amp;/g, "&")}`.match(LINK) ?? [];
  return [...new Set(all.map((l) => l.replace(/[).,;:!?]+$/, "")).filter((l) => !NOTICE.test(l)))].sort().join(" ");
}
const purposeKey = (r: Waiting) => [String(r.recipient).trim().toLowerCase(), String(r.template_id ?? ""), String(r.subject ?? "").trim(), wordsOf(r)].join("\u0000");

/** Two copies of one email: same person, same kind, same words and the same links. */
export const sameEmailKey = (r: Waiting): string => `${purposeKey(r)}\u0000${linksOf(r)}`;

/**
 * An email whose kind names exactly what it is about (one OPD change, one form, a login):
 * a newer one with the same words and another link corrects the older one. For an
 * ordinary message that is not known, so another link makes it another email.
 */
const oneThing = (r: Waiting) => String(r.template_id ?? "") === "credential" || String(r.template_id ?? "").includes(":");

/** Waiting rows that a newer waiting row replaces: a second copy, or the older version of the same one thing. */
export function repeatedWaiting<T extends Waiting>(rows: readonly T[]): Set<string> {
  const newest = new Map<string, T>();
  const drop = new Set<string>();
  for (const r of rows) {
    const k = oneThing(r) ? purposeKey(r) : sameEmailKey(r);
    const cur = newest.get(k);
    if (!cur) newest.set(k, r);
    else if (String(r.created_at ?? "") > String(cur.created_at ?? "")) {
      drop.add(String(cur.id));
      newest.set(k, r);
    } else drop.add(String(r.id));
  }
  return drop;
}
