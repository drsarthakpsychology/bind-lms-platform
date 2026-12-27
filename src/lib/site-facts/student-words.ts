import "server-only";
import { unstable_cache } from "next/cache";
import { z } from "zod";
import { shortFault, WORDS_QUESTIONS, wordsWhole, type MyWordsPage, type StudentWordsAdmin, type StudentWordsItem, type WordsAnswers, type WordsName, type WordsUse } from "@/lib/app-api/contract-site";
import { ApiFail } from "@/lib/app-api/respond";
import { auditQuietly } from "@/lib/auth/audit";
import type { Profile } from "@/lib/auth/session";
import { allRows, allRowsIn } from "@/lib/db/all-rows";
import { isMissing } from "@/lib/ops/pending-steps";
import { sendCallNotice } from "@/lib/calls/notify";
import { createAdminClient } from "@/lib/supabase/server";
import { forgetWords, WORDS_TAG } from "./forget-words";
import { ASK_KEY, NOT_READY, writeRow } from "./server";

/**
 * Students' own words about VIBHA. Three rules, held here and by the database:
 * a student is asked once, nothing is shown without the student's yes and the
 * admin's yes, and words are only ever made shorter, with "..." for each cut.
 * A shorter text can turn the meaning, so it needs a second yes from the
 * student, to exactly that text. The first text always stays beside it.
 */
type Db = ReturnType<typeof createAdminClient>;
type Row = {
  id: string; user_id: string; afraid: string | null; can: string | null; tell: string | null; name_as: WordsName; name_text: string | null; website: boolean; adult: boolean;
  sent_at: string | null; decision: "yes" | "no" | null; use: WordsUse | null; decided_by_name: string | null; decided_at: string | null; student_ok_at: string | null; student_no_at: string | null; rev: number;
};
const COLS = "id, user_id, afraid, can, tell, name_as, name_text, website, adult, sent_at, decision, use, decided_by_name, decided_at, student_ok_at, student_no_at, rev";
const UNDECIDED = { decision: null, use: null, decided_by: null, decided_by_name: null, decided_at: null, student_ok_at: null, student_no_at: null };
const NOT_SAVED = "Not saved. Try again.";

/** Throws the right answer for a failed read or write. */
function must<T>(r: { data: T; error: { code?: string; message?: string } | null }): T {
  if (isMissing(r.error)) throw new ApiFail("unavailable", NOT_READY, { reason: "not_ready" });
  if (r.error) throw new ApiFail("server_error", NOT_SAVED);
  return r.data;
}
const answersOf = (r: Row): WordsAnswers => ({ afraid: r.afraid ?? "", can: r.can ?? "", tell: r.tell ?? "" });
/** "Dr. Asha Rao" is "Dr. Asha", "Asha Rao" is "Asha". */
export function firstNameOf(name: string | null | undefined): string | null {
  const parts = (name ?? "").trim().split(/\s+/).filter(Boolean);
  if (!parts.length) return null;
  return /^(dr|mr|mrs|ms|prof)\.?$/i.test(parts[0]!) && parts[1] ? `${parts[0]} ${parts[1]}` : parts[0]!;
}
export const nameShown = (as: WordsName, name: string | null | undefined): string | null => (as === "full" ? name?.trim() || null : as === "first" ? firstNameOf(name) : null);
const agreed = (r: Row) => r.decision === "yes" && r.website && r.adult && !!r.sent_at && !!r.use;
const isShown = (r: Row) => agreed(r) && !!r.student_ok_at;

/* --------------------------------------------------------- the switch */

async function readAsking(db: Db): Promise<{ asking: boolean; rev: number }> {
  const r = await db.from("site_facts").select("shown, rev").eq("key", ASK_KEY).maybeSingle();
  if (r.error) return { asking: false, rev: 0 };
  const row = r.data as { shown?: boolean; rev?: number } | null;
  return { asking: row?.shown === true, rev: Number(row?.rev ?? 0) };
}

export const askSchema = z.object({ asking: z.boolean(), rev: z.number().int().min(0) }).strict();
export async function setAsking(p: Profile, b: z.infer<typeof askSchema>): Promise<StudentWordsAdmin> {
  const db = createAdminClient();
  // Both tables come with the same step: never ask when the answers have no place.
  must(await db.from("student_words").select("id").limit(1));
  const now = await readAsking(db);
  await writeRow(db, p, { key: ASK_KEY, value: {}, shown: b.asking, before: { value: {}, shown: now.asking, by: null, at: null } }, b.rev);
  return adminWords(true);
}

/* ------------------------------------------------------ the student side */

/** A real moment: the batch has ended, or a case was accepted. */
async function moment(db: Db, userId: string): Promise<boolean> {
  const [cases, batches] = await Promise.all([
    db.from("clinic_case_papers").select("id").eq("user_id", userId).eq("status", "approved").is("removed_at", null).limit(1),
    db.from("cohort_members").select("cohort_id").eq("user_id", userId),
  ]);
  if ((cases.data ?? []).length) return true;
  const ids = ((batches.data ?? []) as { cohort_id: string }[]).map((b) => b.cohort_id);
  if (!ids.length) return false;
  const ended = await db.from("cohorts").select("id").in("id", ids).not("completed_at", "is", null).limit(1);
  return (ended.data ?? []).length > 0;
}

const isStudent = (p: Profile) => p.role === "student" || p.role === "alumni";
const closed = (p: Profile): MyWordsPage => ({ v: 1, ask: false, open: false, fullName: p.name?.trim() || null, firstName: firstNameOf(p.name), mine: null });

export async function myWords(p: Profile): Promise<MyWordsPage> {
  const none = closed(p);
  if (!isStudent(p)) return none;
  const db = createAdminClient();
  const r = await db.from("student_words").select(COLS).eq("user_id", p.id).maybeSingle();
  if (isMissing(r.error)) return none;
  if (r.error) throw new Error(`student words: ${r.error.message}`);
  const row = r.data as Row | null;
  // Asked before: they may write or change their words at any time, and are never asked again.
  if (row)
    return {
      ...none,
      open: true,
      mine: row.sent_at ? { answers: answersOf(row), name: row.name_as, website: row.website, adult: row.adult, sentAt: row.sent_at, rev: row.rev, pending: agreed(row) && !isShown(row) ? { name: row.name_text, use: row.use! } : null, shown: isShown(row) ? { name: row.name_text, use: row.use! } : null } : null,
    };
  const ask = (await readAsking(db)).asking && (await moment(db, p.id));
  return { ...none, ask, open: ask };
}

/** The question was opened or put aside: it does not come again. */
export async function markAsked(p: Profile): Promise<MyWordsPage> {
  const page = await myWords(p);
  if (!page.ask) return page;
  must(await createAdminClient().from("student_words").upsert({ user_id: p.id }, { onConflict: "user_id", ignoreDuplicates: true }).select("id"));
  return { ...page, ask: false, open: true };
}

const answer = z.string().max(1000).transform((s) => s.trim());
export const myWordsSchema = z
  .object({ answers: z.object({ afraid: answer, can: answer, tell: answer }).strict(), name: z.enum(["full", "first", "none"]), website: z.boolean(), adult: z.boolean() })
  .strict();

export async function saveMyWords(p: Profile, b: z.infer<typeof myWordsSchema>): Promise<MyWordsPage> {
  if (!b.answers.afraid && !b.answers.can && !b.answers.tell) throw new ApiFail("bad_request", "Answer at least one question.", { fields: ["answers"] });
  if (b.website && !b.adult) throw new ApiFail("bad_request", "Only people who are 18 or older can give words for the website.", { fields: ["adult"] });
  const page = await myWords(p);
  if (!page.open) throw new ApiFail("forbidden", "These questions are not open for you now.");
  const db = createAdminClient();
  const was = must(await db.from("student_words").select("rev, decision").eq("user_id", p.id).maybeSingle()) as { rev: number; decision: string | null } | null;
  // The name is kept as it reads today: a later rename never reaches the website.
  // New words or a new consent always wait for a new yes from the admin.
  must(
    await db
      .from("student_words")
      .upsert(
        { user_id: p.id, afraid: b.answers.afraid || null, can: b.answers.can || null, tell: b.answers.tell || null, name_as: b.name, name_text: b.website ? (nameShown(b.name, p.name)?.slice(0, 200) ?? null) : null, website: b.website, adult: b.adult, sent_at: new Date().toISOString(), taken_back_at: null, ...UNDECIDED, rev: (was?.rev ?? 0) + 1 },
        { onConflict: "user_id" },
      )
      .select("id"),
  );
  if (was) forgetWords();
  return myWords(p);
}

/** Taken back: the words are emptied at once, here and on the website. Works also when the switch is off. */
export async function takeBackWords(p: Profile): Promise<MyWordsPage> {
  const db = createAdminClient();
  const was = must(await db.from("student_words").select("rev").eq("user_id", p.id).maybeSingle()) as { rev: number } | null;
  if (was) {
    must(await db.from("student_words").update({ afraid: null, can: null, tell: null, name_as: "none", name_text: null, website: false, adult: false, sent_at: null, taken_back_at: new Date().toISOString(), ...UNDECIDED, rev: was.rev + 1 }).eq("user_id", p.id).select("id"));
    forgetWords();
  }
  return myWords(p);
}

export const answerSchema = z.object({ rev: z.number().int().min(1), yes: z.boolean() }).strict();
/** The student's yes or no to the shorter text, and only to the one they saw. */
export async function answerShortened(p: Profile, b: z.infer<typeof answerSchema>): Promise<MyWordsPage> {
  const db = createAdminClient();
  const at = new Date().toISOString();
  const next = b.yes ? { student_ok_at: at, student_no_at: null } : { ...UNDECIDED, student_no_at: at };
  const done = must(await db.from("student_words").update({ ...next, rev: b.rev + 1 }).eq("user_id", p.id).eq("rev", b.rev).eq("decision", "yes").is("student_ok_at", null).select("id")) as unknown[] | null;
  if (!done?.length) throw new ApiFail("conflict", "This text has changed. Read it again.");
  forgetWords();
  return myWords(p);
}

/* -------------------------------------------------------- the admin side */

async function names(db: Db, ids: string[]): Promise<Map<string, string | null>> {
  const r = await allRowsIn<{ id: string; name: string | null }>(ids, (c) => db.from("profiles").select("id, name").in("id", c).order("id"));
  if (r.error) throw new Error(`student words: ${r.error.message}`);
  return new Map((r.data ?? []).map((x) => [x.id, x.name]));
}

export async function adminWords(canWrite: boolean): Promise<StudentWordsAdmin> {
  const db = createAdminClient();
  const [r, ask] = await Promise.all([allRows<Row>(() => db.from("student_words").select(COLS).not("sent_at", "is", null).order("sent_at", { ascending: false }).order("id")), readAsking(db)]);
  if (isMissing(r.error)) return { v: 1, ready: false, canWrite, asking: false, askingRev: 0, items: [] };
  if (r.error) throw new Error(`student words: ${r.error.message}`);
  const rows = r.data ?? [];
  const who = await names(db, rows.map((x) => x.user_id));
  const items = rows.map((x): StudentWordsItem => ({
    id: x.id, rev: x.rev, who: who.get(x.user_id)?.trim() || "A student", showAs: x.name_text, adult: x.adult, answers: answersOf(x), use: x.use ?? null,
    state: !x.website ? "private" : isShown(x) ? "shown" : agreed(x) ? "asked" : x.decision === "no" ? "hidden" : x.student_no_at ? "refused" : "new",
    sentAt: x.sent_at!, by: x.decided_by_name, at: x.decided_at,
  }));
  return { v: 1, ready: true, canWrite, asking: ask.asking, askingRev: ask.rev, items };
}

const part = z.string().max(1100).nullable();
export const decideWordsSchema = z.object({ rev: z.number().int().min(1), use: z.object({ afraid: part, can: part, tell: part }).strict().nullable() }).strict();

/** `use` given: show these words, after the student's yes when anything was left out. Null: do not show them. */
export async function decideWords(p: Profile, id: string, b: z.infer<typeof decideWordsSchema>): Promise<StudentWordsAdmin> {
  const db = createAdminClient();
  const row = must(await db.from("student_words").select(COLS).eq("id", id).maybeSingle()) as Row | null;
  const moved = () => new ApiFail("conflict", "The student changed or took back these words. Read them again.");
  if (!row) throw new ApiFail("not_found");
  if (row.rev !== b.rev || !row.sent_at) throw moved();
  let use: WordsUse | null = null;
  if (b.use) {
    if (!row.website || !row.adult) throw new ApiFail("forbidden", "These words are not for the website.");
    const said = answersOf(row);
    use = { afraid: null, can: null, tell: null };
    for (const q of WORDS_QUESTIONS) {
      const t = b.use[q.id]?.replace(/\u2026/g, "...").trim();
      if (!t) continue;
      const fault = shortFault(said[q.id], t);
      if (fault) throw new ApiFail("bad_request", fault, { fields: [q.id] });
      use[q.id] = t;
    }
    if (!use.afraid && !use.can && !use.tell) throw new ApiFail("bad_request", "Choose at least one answer to show.");
  }
  const whole = !!use && wordsWhole(answersOf(row), use);
  const at = new Date().toISOString();
  const done = must(
    await db
      .from("student_words")
      .update({ decision: use ? "yes" : "no", use, student_ok_at: whole ? at : null, student_no_at: null, decided_by: p.id, decided_by_name: p.name?.trim() || p.email || "An admin", decided_at: at, rev: row.rev + 1 })
      .eq("id", id)
      .eq("rev", row.rev)
      .select("id"),
  ) as unknown[] | null;
  if (!done?.length) throw moved();
  forgetWords();
  if (use && !whole)
    await sendCallNotice({ userIds: [row.user_id], title: "Your words are shorter now", text: "The VIBHA team left some of your words out. Read the new text and say yes or no. Without your yes it is not shown.", sentBy: p.id, link: "/my-words", linkLabel: "Read it" }).catch(() => 0);
  await auditQuietly(db, { action: use ? "student_words.show" : "student_words.hide", targetType: "student_words", targetId: id, actor: { id: p.id, email: p.email } });
  return adminWords(true);
}

/* ----------------------------------------------------------- public side */

export type PublicWords = { id: string; /** Null: the student wants no name. */ name: string | null; words: { question: string; text: string }[] };

/** Not blocked, not removed or deleted, not a test account. A batch that ended changes none of this. */
async function stillHere(db: Db, ids: string[]): Promise<Set<string>> {
  type Person = { id: string; role: string | null; status: string | null; is_test: boolean | null; removed_at: string | null; deleted_at: string | null };
  const r = await allRowsIn<Person>(ids, (c) => db.from("profiles").select("id, role, status, is_test, removed_at, deleted_at").in("id", c).order("id"));
  // Not readable: nobody is shown, rather than somebody who left.
  if (r.error) throw new Error(`student words: ${r.error.message}`);
  return new Set((r.data ?? []).filter((x) => (x.role === "student" || x.role === "alumni") && x.status !== "blocked" && !x.is_test && !x.removed_at && !x.deleted_at).map((x) => x.id));
}

async function readShown(): Promise<PublicWords[]> {
  const db = createAdminClient();
  const r = await db.from("student_words").select(COLS).eq("decision", "yes").eq("website", true).not("student_ok_at", "is", null).order("decided_at", { ascending: false }).limit(60);
  if (isMissing(r.error)) return [];
  if (r.error) throw new Error(`student words: ${r.error.message}`);
  const rows = ((r.data ?? []) as Row[]).filter(isShown);
  const here = await stillHere(db, rows.map((x) => x.user_id));
  return rows.filter((x) => here.has(x.user_id)).map((x) => ({ id: x.id, name: x.name_text, words: WORDS_QUESTIONS.flatMap((q) => (x.use![q.id] ? [{ question: q.short, text: x.use![q.id]! }] : [])) })).filter((x) => x.words.length);
}
const shown = unstable_cache(readShown, ["student-words-v1"], { tags: [WORDS_TAG], revalidate: 600 });

/** The words both sides said yes to, newest first. Empty when there are none or the database is away: then show no quotes at all. */
export async function studentWords(): Promise<PublicWords[]> {
  let t: ReturnType<typeof setTimeout> | undefined;
  try {
    return await Promise.race([shown(), new Promise<never>((_, no) => (t = setTimeout(() => no(new Error("too slow")), 2500)))]);
  } catch (e) {
    console.warn("student words: not read, none are shown:", e instanceof Error ? e.message : e);
    return [];
  } finally {
    clearTimeout(t);
  }
}
