import "server-only";
/**
 * getStrengthsWeaknesses(userId): a student's three strongest and three
 * weakest topics, each with a link to study it and a link to practise it.
 * Used by Home and Progress. Reads with the service role (the caller has
 * already checked who is signed in) and never throws: a missing table, a
 * failed query or a brand new student all give EMPTY_STRENGTHS, so the page
 * simply shows nothing.
 *
 * The scoring lives in ./strengths-core.ts (pure and tested).
 */
import { createAdminClient } from "@/lib/supabase/server";
import { normalise, type LearnState } from "@/lib/learn/engine";
import { SKILLS_WITH_ITEMS, splitSkill, topicById } from "@/lib/learn/model/topics";
import { computeLearningProfile } from "@/lib/practice/learning-profile";
import { SUBJECT_MODULE, SUBJECT_TITLE, isSubject, studyHref } from "@/lib/prep/catalog";
import { bankTopics } from "@/lib/prep/bank";
import { TOPIC_GROUPS } from "@/lib/prep/topics";
import { SUBJECTS } from "@/lib/prep/types";
import { MODULES } from "@/lib/study";
import { EMPTY_STRENGTHS, rankStrengths, scoreTopics, type Lookups, type SkillRowLite, type StrengthsWeaknesses, type TestScore } from "./strengths-core";
import { allRows } from "@/lib/db/all-rows";

export type { StrengthsWeaknesses, TopicScore } from "./strengths-core";
export { EMPTY_STRENGTHS, pct } from "./strengths-core";

const num = (v: unknown) => (typeof v === "number" && Number.isFinite(v) ? v : typeof v === "string" && v.trim() !== "" && Number.isFinite(Number(v)) ? Number(v) : 0);

const MODULE_TITLE = new Map(MODULES.map((m) => [m.id, m.title]));
const BANK_TOPICS = new Set([...SKILLS_WITH_ITEMS].map((s) => splitSkill(s).topic));
const moduleExists = (id: string, section?: string) => {
  const m = MODULES.find((x) => x.id === id);
  return Boolean(m && (!section || m.sections.some((s) => s.id === section)));
};

/**
 * Study module -> the Exam Prep set that drills it: a topic whose best Study
 * link is that module first, then any topic that learns from it, then the
 * subject itself. Only topics that have questions.
 */
const PREP_FOR_MODULE = (() => {
  const out = new Map<string, string>();
  const topics = SUBJECTS.map((subject) => ({ subject, has: new Set(bankTopics(subject).map((t) => t.id)) }));
  const put = (mod: string, href: string) => {
    if (!out.has(mod)) out.set(mod, href);
  };
  for (const pass of [0, 1]) {
    for (const { subject, has } of topics) {
      for (const grp of TOPIC_GROUPS[subject]) {
        if (!has.has(grp.id)) continue;
        const learn = pass === 0 ? grp.learn.slice(0, 1) : grp.learn;
        for (const l of learn) put(l.split("/")[0], `/prep/${subject}/${grp.id}`);
      }
    }
  }
  for (const { subject, has } of topics) if (has.size) for (const m of SUBJECT_MODULE[subject]) if (!m.includes("/")) put(m, `/prep/${subject}`);
  return out;
})();

const LOOKUPS: Lookups = {
  topicTitle: (id) => topicById(id)?.title ?? MODULE_TITLE.get(id) ?? null,
  moduleExists: (id) => MODULE_TITLE.has(id),
  hasBank: (id) => BANK_TOPICS.has(id),
  prepTopicHref: (id) => PREP_FOR_MODULE.get(id) ?? null,
  subjectTitle: (s) => (isSubject(s) ? SUBJECT_TITLE[s] : null),
  subjectStudyHref: (s) => (isSubject(s) ? studyHref(SUBJECT_MODULE[s], moduleExists) : null),
};

/** `learn`: the learn state the page is reading anyway, so it is read once. Null (that read failed) reads it here. */
export async function getStrengthsWeaknesses(userId: string, now = new Date(), learn?: Promise<LearnState | null>): Promise<StrengthsWeaknesses> {
  if (!userId) return EMPTY_STRENGTHS;
  let db: ReturnType<typeof createAdminClient>;
  try {
    db = createAdminClient();
  } catch {
    return EMPTY_STRENGTHS;
  }
  try {
    const own = async () => {
      const r = await db.from("learn_progress").select("state").eq("user_id", userId).maybeSingle();
      return !r.error && r.data ? normalise(r.data.state) : null;
    };
    const [skillsRes, state, profile] = await Promise.all([
      allRows(() => db.from("skill_state").select("skill, theta, n, last_at").eq("user_id", userId).order("skill")),
      learn ? learn.then((s) => s ?? own()) : own(),
      computeLearningProfile(db, userId).catch(() => ({ sessions: 0, dimensions: [] })),
    ]);
    const skills: SkillRowLite[] = (Array.isArray(skillsRes.data) ? skillsRes.data : []).map((r: Record<string, unknown>) => ({
      skill: String(r.skill ?? ""),
      theta: num(r.theta),
      n: num(r.n),
      lastAt: typeof r.last_at === "string" ? r.last_at : null,
    }));
    const tests: Record<string, TestScore> = {};
    if (state) {
      for (const [m, t] of Object.entries(state.study.tests)) tests[m] = { best: t.best, total: t.total };
    }
    const scores = scoreTopics(
      { skills, tests, profile: { sessions: profile.sessions, dims: profile.dimensions.map((d) => ({ key: d.key, label: d.label, score: d.score })) } },
      LOOKUPS,
      now,
    );
    return rankStrengths(scores, 3);
  } catch {
    return EMPTY_STRENGTHS;
  }
}
