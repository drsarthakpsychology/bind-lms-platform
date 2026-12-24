import "server-only";
/**
 * Everything due again, whichever game, note or exam set it came from: the
 * rows of the answer history whose time is up, the review boxes and coach
 * words kept in the learn state, and exam bank questions last answered wrong.
 * Each becomes a card, so one screen can ask them all. No new schedule is
 * made here; the ones that exist are read.
 */
import { createAdminClient } from "@/lib/supabase/server";
import { dueItems, istToday, reviewCard, type LearnState } from "@/lib/learn/engine";
import { recordAnswer, similarConcepts } from "@/lib/learn/adaptive";
import { conceptById } from "@/lib/learn/concepts";
import { findItem } from "@/lib/learn/content";
import { updateLearnStateChecked } from "@/lib/learn/save-state";
import { toHistoryRow } from "@/lib/history/server";
import { isHistoryTool, type HistoryTool } from "@/lib/history/order";
import { cardByKey, cardsUnder, lessonCard, topicOfModule, type Card } from "./cards";

/** Tools whose rows are single questions this screen can ask. */
const DUE_TOOLS: HistoryTool[] = ["blitz", "say-it", "duel", "rx", "sort", "mse-trainer", "landmark", "quick", "study-check", "module-test"];
/** Here only a wrong answer comes back: a right one already counts for the checkpoint, and must not be risked. */
const WRONG_ONLY = new Set<string>(["study-check", "module-test"]);
const MAX_DUE = 200;

const plain = (s: string) => s.replace(/\*\*(.+?)\*\*/g, "$1").replace(/\*(?!\s)(.+?)\*/g, "$1");

/** A question from a Study checkpoint or module test, found by its stored key ("module~cp2:hash"). */
export async function studyCard(tool: HistoryTool, item: string): Promise<Card | undefined> {
  const at = item.lastIndexOf(":");
  const source = item.slice(0, at);
  const moduleId = source.split(/[~@]/)[0]!;
  const [{ MODULES }, { mcqKey }] = await Promise.all([import("@/lib/study"), import("@/lib/study/test-grade")]);
  const m = MODULES.find((x) => x.id === moduleId);
  const asked = m?.sections.flatMap((s) => s.blocks.flatMap((b) => (b.t === "mcq" ? b.items.map((q) => ({ s, q })) : []))).find((x) => mcqKey(source, x.q) === item);
  const section = asked?.s;
  const q = asked?.q;
  if (!m || !section || !q || q.options.length < 2 || !q.options[q.answer]) return undefined;
  const options = q.options.map(plain);
  return { tool, item, group: `study:${item.slice(at + 1)}`, topic: topicOfModule(moduleId), level: 2, prompt: plain(q.q), make: () => [options[q.answer]!, ...options.filter((_, i) => i !== q.answer)], written: options, why: q.why ? plain(q.why) : `The answer is ${options[q.answer]}.`, learn: { label: `Read ${section.title}`, href: `/study/${moduleId}/${section.id}` } };
}

/** An exam bank question. The bank is large, so it is loaded only when one is due. */
async function examCard(id: string): Promise<Card | undefined> {
  const [{ KEY, learnHrefForQuestion }, { toView }] = await Promise.all([import("@/lib/prep/bank"), import("@/lib/prep/view")]);
  const q = KEY.get(id);
  if (!q) return undefined;
  const wrong = q.options.filter((_, i) => i !== q.answer);
  return { tool: "prep", item: id, group: `prep:${id}`, topic: "mind", level: q.difficulty, prompt: q.stem, ...(q.type === "mcq" ? {} : { exam: toView(q) }), make: () => [q.options[q.answer], ...wrong], written: q.options, why: q.explanation, learn: { label: "Read about this", href: learnHrefForQuestion(q) } };
}

/** Any card by its tool and item: the quick quiz ones, and those only Revise asks. */
export async function findCard(tool: string, item: string): Promise<Card | undefined> {
  if (tool === "study-check" || tool === "module-test") return studyCard(tool, item);
  if (tool === "learn") return lessonCard(item);
  if (tool === "prep") return examCard(item);
  return cardByKey(`${tool}|${item}`);
}

/** The content only changes with a new version, so one answer per question lasts for the life of the server. */
const known = new Map<string, boolean>();
/**
 * Can this row still be asked here? A question that was rewritten since, or a
 * piece of writing kept under the same tool, must not count as due: it would
 * say "3 due" and then have nothing to show.
 */
export async function askable(tool: string, item: string): Promise<boolean> {
  const key = `${tool}|${item}`;
  const had = known.get(key);
  if (had !== undefined) return had;
  const yes = (tool === "rx" && cardsUnder(tool, item).length > 0) || !!(await findCard(tool, item));
  if (known.size > 20_000) known.clear();
  known.set(key, yes);
  return yes;
}

type Row = { tool: string; item: string; ok: boolean | null; due: number };

/** Rows whose time is up, wrong ones first, the longest waiting first. */
async function dueRows(userId: string, now: number): Promise<Row[]> {
  try {
    const { data, error } = await createAdminClient()
      .from("answer_history")
      .select("tool, item, seen_count, last_correct, last_seen_at, next_due")
      .eq("user_id", userId)
      .in("tool", DUE_TOOLS)
      .not("last_correct", "is", null)
      .lte("next_due", new Date(now).toISOString())
      .order("last_correct", { ascending: true })
      .order("next_due", { ascending: true })
      .limit(MAX_DUE);
    if (error) return [];
    const rows = (data ?? []).flatMap((r) => {
      const x = toHistoryRow(r as Record<string, unknown>);
      const tool = String((r as { tool?: unknown }).tool);
      return x && isHistoryTool(tool) && !(WRONG_ONLY.has(tool) && x.ok) ? [{ tool, item: x.item, ok: x.ok, due: x.due ?? 0 }] : [];
    });
    const ok = await Promise.all(rows.map((r) => askable(r.tool, r.item)));
    return rows.filter((_, i) => ok[i]);
  } catch {
    return [];
  }
}

/**
 * Boxes and words answered lately. The learn state is also saved whole by the
 * browser, so an older copy can put a box back; the answer history cannot be
 * put back, so an item whose next time is still ahead there is not due.
 */
async function answeredLately(userId: string, now: number): Promise<Set<string>> {
  try {
    const { data } = await createAdminClient().from("answer_history").select("tool, item").eq("user_id", userId).in("tool", ["learn", "coach"]).gt("next_due", new Date(now).toISOString()).limit(1000);
    return new Set((data ?? []).map((r) => `${r.tool}|${r.item}`));
  } catch {
    return new Set();
  }
}

/** Coach words that were missed and are due to come back. */
export function dueWords(s: LearnState, today: string): string[] {
  return Object.entries(s.coach.concepts)
    .filter(([, c]) => c.due <= today && c.wrong > 0 && c.lvl < 5)
    .sort((a, b) => a[1].lvl - b[1].lvl)
    .map(([id]) => id);
}

/** What is due now, as (tool, item) in the order to ask it: missed first, then the reviews of right ones. `state` may still be loading: nothing here waits for it before reading the rest. */
export async function dueList(userId: string, saved: LearnState | null | Promise<LearnState | null>, now: number): Promise<{ tool: string; item: string }[]> {
  const today = istToday(new Date(now));
  const [state, rows, lately, exam] = await Promise.all([
    saved,
    dueRows(userId, now),
    answeredLately(userId, now),
    import("@/lib/prep/answers")
      .then(async ({ loadAnswers }) => {
        const [book, { wrongIds }] = [await loadAnswers(userId), await import("@/lib/prep/progress")];
        return book.ready ? wrongIds(book.map) : [];
      })
      .catch(() => [] as string[]),
  ]);
  const boxes = state ? dueItems(state, today).filter((id) => ["tf", "mcq"].includes(findItem(id)?.kind ?? "") && !lately.has(`learn|${id}`)) : [];
  const words = state ? dueWords(state, today).filter((id) => !lately.has(`coach|${id}`) && cardByKey(`coach|${id}`)) : [];
  // Fast facts made from a lesson question share it: ask it once.
  const inBoxes = new Set(boxes.map((id) => `l:${id}`));
  const wrong = rows.filter((r) => !r.ok && !(r.tool === "blitz" && inBoxes.has(r.item)));
  const piles = [
    wrong.filter((r) => WRONG_ONLY.has(r.tool)),
    wrong.filter((r) => !WRONG_ONLY.has(r.tool)),
    boxes.map((item) => ({ tool: "learn", item })),
    words.map((item) => ({ tool: "coach", item })),
    exam.map((item) => ({ tool: "prep", item })),
  ];
  const out: { tool: string; item: string }[] = [];
  for (let i = 0; piles.some((p) => i < p.length); i++) for (const p of piles) if (i < p.length) out.push({ tool: p[i]!.tool, item: p[i]!.item });
  out.push(...rows.filter((r) => r.ok).map(({ tool, item }) => ({ tool, item })));
  return out;
}

/** The first `size` of the list as cards. An old whole-set miss asks one of its parts. */
export async function dueCards(list: readonly { tool: string; item: string }[], size: number, rng: () => number): Promise<Card[]> {
  const out: Card[] = [];
  const groups = new Set<string>();
  for (const d of list) {
    if (out.length >= size) break;
    const parts = d.tool === "rx" ? cardsUnder("rx", d.item) : [];
    const c = parts.length ? parts[Math.floor(rng() * parts.length)] : await findCard(d.tool, d.item);
    if (!c || groups.has(c.group)) continue;
    groups.add(c.group);
    out.push(c);
  }
  return out;
}

/** Keep the learn state's own schedules in step: the review box, or the coach word. */
export async function saveToLearnState(userId: string, card: Card, correct: boolean, picked: string): Promise<boolean> {
  const today = istToday();
  const r = await updateLearnStateChecked(createAdminClient(), userId, (s) => {
    if (card.tool === "coach") {
      const other = Object.keys(s.coach.concepts).find((id) => id !== card.item && conceptById(id)?.term === picked) ?? similarConcepts(conceptById(card.item)!, 8).find((x) => x.term === picked)?.id;
      return { ...s, coach: recordAnswer(s.coach, card.item, correct, today, other) };
    }
    const next = reviewCard(s.srs[card.item], correct, today);
    const srs = { ...s.srs };
    if (next) srs[card.item] = next;
    else delete srs[card.item];
    return { ...s, srs };
  });
  return r.ok;
}
