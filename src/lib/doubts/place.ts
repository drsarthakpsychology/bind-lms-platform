/**
 * Where a doubt was asked from: the page, the part, the question and, once
 * answered, the option picked. Pure, shared by the website, the server and the
 * app API. It is kept in the existing doubts.topic column as "at:{json}", so
 * no database step is needed; loadDoubts and loadDoubt turn it back.
 */
export const PLACE_KINDS = ["notes", "quiz", "lecture", "case", "medicine"] as const;
export type PlaceKind = (typeof PLACE_KINDS)[number];

export type DoubtPlace = {
  at: PlaceKind;
  /** The page's name: the module, lecture, medicine, subject or case. */
  page: string;
  part?: string;
  /** The website address of the page (the app maps it to its own screen). */
  path: string;
  /** The question, as the student saw it after answering. */
  q?: { key: string; text: string; right?: string; pick?: string };
  /** The one tap reason "I think this answer is wrong". */
  wrong?: boolean;
};

export const PLACE_LABEL: Record<PlaceKind, string> = { notes: "Study notes", quiz: "Question", lecture: "Lecture", case: "Case", medicine: "Medicine" };
export const WRONG_TEXT = "I think this answer is wrong";

const PREFIX = "at:";
const PATH = /^\/(study|courses|prep|practice|practise|revise|games|tools)(\/[A-Za-z0-9_~%.@-]+)*(\?[A-Za-z0-9=&_~%.-]*)?$/;

const line = (v: unknown, max: number): string | undefined => {
  if (typeof v !== "string") return undefined;
  const s = v.replace(/[*`]/g, "").replace(/\s+/g, " ").trim();
  return s ? (s.length > max ? `${s.slice(0, max - 3)}...` : s) : undefined;
};

export const safePath = (v: unknown): string | null => (typeof v === "string" && v.length <= 200 && !v.includes("..") && PATH.test(v) ? v : null);

/** Whatever a client sent, trimmed to a place we can keep; null when it is not one. */
export function cleanPlace(raw: unknown): DoubtPlace | null {
  if (!raw || typeof raw !== "object") return null;
  const r = raw as Record<string, unknown>;
  const at = PLACE_KINDS.find((k) => k === r.at);
  const path = safePath(r.path);
  const page = line(r.page, 100);
  if (!at || !path || !page) return null;
  const out: DoubtPlace = { at, path, page };
  const part = line(r.part, 100);
  if (part) out.part = part;
  if (r.q && typeof r.q === "object") {
    const q = r.q as Record<string, unknown>;
    const key = line(q.key, 120);
    const text = line(q.text, 600);
    if (key && text) {
      out.q = { key, text };
      const right = line(q.right, 300);
      const pick = line(q.pick, 300);
      if (right) out.q.right = right;
      if (pick) out.q.pick = pick;
    }
  }
  if (r.wrong === true && out.q) out.wrong = true;
  return out;
}

export const encodePlace = (p: DoubtPlace): string => PREFIX + JSON.stringify(p);

/** The stored topic column: a place, or a plain topic. */
export function readTopic(topic: string | null | undefined): { topic: string | null; place: DoubtPlace | null } {
  if (!topic || !topic.startsWith(PREFIX)) return { topic: topic ?? null, place: null };
  try {
    const place = cleanPlace(JSON.parse(topic.slice(PREFIX.length)));
    if (place) return { topic: `${PLACE_LABEL[place.at]}: ${place.page}`, place };
  } catch {
    /* a broken copy shows as no topic */
  }
  return { topic: null, place: null };
}

/**
 * A steady key for a question that has no id of its own on this screen (a dealt
 * round): the game and a short hash of its words. The website and the app make
 * the same one, so an answered doubt shows on both.
 */
export function questionKey(game: string, text: string): string {
  let h = 5381;
  for (const ch of text.replace(/\s+/g, " ").trim()) h = (Math.imul(h, 33) ^ ch.codePointAt(0)!) >>> 0;
  return `${game}:${h.toString(36)}`;
}

/** A topic typed by a student can never pose as a place. */
export const plainTopic = (t: string): string => (t.startsWith(PREFIX) ? t.slice(PREFIX.length) : t);

/** What other students in the cohort may see: the page, never the question, its answer or the pick. */
export const publicPlace = (p: DoubtPlace): DoubtPlace => ({ at: p.at, page: p.page, path: p.path, ...(p.part ? { part: p.part } : {}) });

/** The one line the student sees. */
export function placeLine(p: DoubtPlace): string {
  return [PLACE_LABEL[p.at], p.page, p.part, p.q?.pick ? `you picked "${p.q.pick.length > 40 ? `${p.q.pick.slice(0, 37)}...` : p.q.pick}"` : null].filter(Boolean).join(" · ");
}

/** A doubt asked at this same place: the same question, or (no question) the same page and part. */
export function samePlace(a: DoubtPlace, b: DoubtPlace): boolean {
  if (a.q || b.q) return a.q?.key === b.q?.key;
  return a.path === b.path && (a.part ?? "") === (b.part ?? "");
}

/** The doubt's title and body from the one text box. Null when there is nothing to send. */
export function askWords(text: string, wrong: boolean): { title: string; body: string } | null {
  const t = text.replace(/\s+/g, " ").trim();
  if (t.length < 3) return wrong ? { title: WRONG_TEXT, body: t } : null;
  return t.length > 200 ? { title: `${t.slice(0, 197).replace(/[\uD800-\uDBFF]$/, "")}...`, body: text.trim() } : { title: t, body: "" };
}
