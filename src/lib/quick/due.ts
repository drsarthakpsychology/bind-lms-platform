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
import { cardByKey, cardsUnder, topicOfLessonItem, topicOfModule, type Card } from "./cards";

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
  return { tool, item, group: `study:${item.slice(at + 1)}`, topic: topicOfModule(moduleId), level: 2, prompt: plain(q.q), make: () => [options[q.answer]!, ...options.filter((_, i) => i !== q.answer)], why: q.why ? plain(q.why) : `The answer is ${options[q.answer]}.`, learn: { label: `Read ${section.title}`, href: `/study/${moduleId}/${section.id}` } };
}

/** A lesson question from the review boxes ("learn" rows: true or false, and single choice). */
export function lessonCard(id: string): Card | undefined {
  const it = findItem(id);
  if (it?.kind === "tf") return { tool: "learn", item: id, group: `learn:${id}`, topic: topicOfLessonItem(id), level: 1, prompt: it.statement, make: () => ["True", "False"], tf: it.answer ? 0 : 1, why: it.student };
  if (it?.kind === "mcq") return { tool: "learn", item: id, group: `learn:${id}`, topic: topicOfLessonItem(id), level: 2, ...(it.vignette ? { case: it.vignette } : {}), prompt: it.prompt, make: () => [it.options[it.answer]!, ...it.options.filter((_, i) => i !== it.answer)], why: it.student };
  return undefined;
}

/** A word they mix up: its meaning is shown, the look-alike words are the wrong answers. */
export function wordCard(id: string): Card | undefined {
  const c = conceptById(id);
  if (!c) return undefined;
  // The same three every time, so the answer is marked against the options that were shown.
  const wrong = similarConcepts(c, 8).filter((x, i, a) => x.term !== c.term && a.findIndex((y) => y.term === x.term) === i).slice(0, 3);
  if (wrong.length < 2) return undefined;
  return { tool: "coach", item: id, group: `coach:${id}`, topic: "words", level: 2, case: c.student, prompt: "Which word is this?", make: () => [c.term, ...wrong.map((x) => x.term)], why: c.clinician, whyNot: (p) => { const x = wrong.find((w) => w.term === p); return x ? `${x.term}: ${x.student}` : null; } };
}

/** An exam bank question. The bank is large, so it is loaded only when one is due. */
async function examCard(id: string): Promise<Card | undefined> {
  const [{ KEY, learnHrefForQuestion }, { toView }] = await Promise.all([import("@/lib/prep/bank"), import("@/lib/prep/view")]);
  const q = KEY.get(id);
  if (!q) return undefined;
  const wrong = q.options.filter((_, i) => i !== q.answer);
  return { tool: "prep", item: id, group: `prep:${id}`, topic: "mind", level: q.difficulty, prompt: q.stem, ...(q.type === "mcq" ? {} : { exam: toView(q) }), make: () => [q.options[q.answer], ...wrong], why: q.explanation, learn: { label: "Read about this", href: learnHrefForQuestion(q) } };
}

/** Any card by its tool and item: the quick quiz ones, and those only Revise asks. */
export async function findCard(tool: string, item: string): Promise<Card | undefined> {
  if (tool === "study-check" || tool === "module-test") return studyCard(tool, item);
  if (tool === "learn") return lessonCard(item);
  if (tool === "coach") return wordCard(item);
  if (tool === "prep") return examCard(item);
  return cardByKey(`${tool}|${item}`);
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
    return (data ?? []).flatMap((r) => {
      const x = toHistoryRow(r as Record<string, unknown>);
      const tool = String((r as { tool?: unknown }).tool);
      return x && isHistoryTool(tool) && !(WRONG_ONLY.has(tool) && x.ok) ? [{ tool, item: x.item, ok: x.ok, due: x.due ?? 0 }] : [];
    });
  } catch {
    return [];
  }
}

/** Coach words that were missed and are due to come back. */
export function dueWords(s: LearnState, today: string): string[] {
  return Object.entries(s.coach.concepts)
    .filter(([, c]) => c.due <= today && c.wrong > 0 && c.lvl < 5)
    .sort((a, b) => a[1].lvl - b[1].lvl)
    .map(([id]) => id);
}

/** What is due now, as (tool, item) in the order to ask it: missed first, then the reviews of right ones. */
export async function dueList(userId: string, state: LearnState | null, now: number): Promise<{ tool: string; item: string }[]> {
  const today = istToday(new Date(now));
  const [rows, exam] = await Promise.all([
    dueRows(userId, now),
    import("@/lib/prep/answers")
      .then(async ({ loadAnswers }) => {
        const [book, { wrongIds }] = [await loadAnswers(userId), await import("@/lib/prep/progress")];
        return book.ready ? wrongIds(book.map) : [];
      })
      .catch(() => [] as string[]),
  ]);
  const boxes = state ? dueItems(state, today).filter((id) => ["tf", "mcq"].includes(findItem(id)?.kind ?? "")) : [];
  const words = state ? dueWords(state, today) : [];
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
