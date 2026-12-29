import { redirect } from "next/navigation";
import { requireAdmin } from "@/lib/auth/guards";
import { createAdminClient } from "@/lib/supabase/server";
import { loadHiddenIds } from "@/lib/people/hidden-ids";
import { PageHeader } from "@/components/design-system/page-header";
import { priorityScore, needsReview } from "@/lib/review/triage";
import { QUIZ_BANK } from "@/lib/quiz/quiz-bank";
import { TriageView } from "./triage-view";
import { readFlags } from "@/lib/flags";
import { uiV2For } from "@/lib/ui/v2";
import { TriageV2 } from "../_v2/review";
import { allRows, allRowsIn } from "@/lib/db/all-rows";
import { IST } from "@/lib/format";

/** Resolve internal quiz-item ids to the question text the admin can act on. */
const QUIZ_PROMPT_BY_ID = new Map(QUIZ_BANK.map((q) => [q.id, q.prompt]));

export const dynamic = "force-dynamic";

/**
 * /admin/triage (v5.1 A5): surface only what needs human eyes. The queue
 * shows priority-scored items; everything else auto-releases with a visible
 * "AI-generated, not yet faculty reviewed" label.
 */
export default async function AdminTriagePage() {
  // Defence in depth: layouts don't re-render on every navigation, so the page
  // re-checks admin itself before reading data.
  const me = await requireAdmin();
  if (!me) redirect("/dashboard");
  const admin = createAdminClient();

  // Sessions by test and robot accounts (AI calibration runs) never show.
  const hidden = await loadHiddenIds().catch(() => new Set<string>());
  const { data: rawScores } = await admin
    .from("sim_scores")
    .select("id, session_id, user_id, overall, rubric, created_at")
    .order("created_at", { ascending: false })
    .limit(200);
  const scores = (rawScores ?? []).filter((s) => !hidden.has(s.user_id as string)).slice(0, 50);

  // Display-safe context for the triage rows: the student's name and cohort.
  // Nothing beyond these labels is read, so no transcript or risk detail leaks
  // into the queue.
  const studentIds = [...new Set(scores.map((s) => s.user_id as string))];
  const [{ data: profiles }, { data: members }] = await Promise.all([
    allRowsIn(studentIds, (c) => admin.from("profiles").select("id, name, email").in("id", c).order("id")),
    allRowsIn(studentIds, (c) => admin.from("cohort_members").select("user_id, cohort_id").in("user_id", c).order("user_id").order("cohort_id")),
  ]);
  const profileBy = new Map((profiles ?? []).map((p) => [p.id as string, p]));
  const cohortIds = [...new Set((members ?? []).map((m) => m.cohort_id as string))];
  const { data: cohortRows } = cohortIds.length ? await admin.from("cohorts").select("id, name").in("id", cohortIds) : { data: [] };
  const cohortNameBy = new Map((cohortRows ?? []).map((c) => [c.id as string, String(c.name ?? "")]));
  const cohortOf = (userId: string) => {
    const mine = (members ?? [])
      .filter((m) => (m.user_id as string) === userId)
      .map((m) => cohortNameBy.get(m.cohort_id as string) ?? "")
      .filter(Boolean)
      .sort();
    return mine[0] ?? "";
  };

  // Quiz-attempt signal: items answered correctly by < 50% of attempts.
  // Low-confidence quiz areas surface alongside sim scores for review.
  const { data: quizAttempts } = await admin
    .from("quiz_attempts")
    .select("item_id, correct, user_id")
    .limit(500);
  const quizByItem = new Map<string, { total: number; correct: number }>();
  for (const a of quizAttempts ?? []) {
    if (hidden.has(a.user_id as string)) continue;
    const row = quizByItem.get(a.item_id) ?? { total: 0, correct: 0 };
    row.total++;
    if (a.correct) row.correct++;
    quizByItem.set(a.item_id, row);
  }
  const weakQuizItems = [...quizByItem.entries()]
    .filter(([, v]) => v.total >= 3 && v.correct / v.total < 0.5)
    .map(([itemId, v]) => ({
      itemId,
      prompt: QUIZ_PROMPT_BY_ID.get(itemId),
      correctPct: Math.round((v.correct / v.total) * 100),
      attempts: v.total,
    }))
    .sort((a, b) => a.correctPct - b.correctPct)
    .slice(0, 10);

  // Count sessions per student (first-session detection) + count per student.
  const { data: allSessions } = await allRows(() => admin.from("sim_sessions").select("user_id, status").order("id"));

  const sessionsByStudent = new Map<string, number>();
  for (const s of (allSessions ?? []).filter((x) => !hidden.has(x.user_id as string))) sessionsByStudent.set(s.user_id, (sessionsByStudent.get(s.user_id) ?? 0) + 1);

  const rows = scores.map((s) => {
    const isFirst = (sessionsByStudent.get(s.user_id) ?? 1) <= 1;
    const rubric = (s.rubric as Record<string, unknown>) ?? {};
    const premature = Number(rubric.premature_reassurance ?? 0);
    const input = {
      submissionId: s.id,
      isFirstSession: isFirst,
      concerning: premature > 2,
      repeatedFailure: false,
      aiConfidence: Number(s.overall) > 0 ? 0.6 : 0.3,
    };
    const profile = profileBy.get(s.user_id as string);
    const studentName = String(profile?.name ?? "").trim() || String(profile?.email ?? "").split("@")[0] || "Student";
    const when = new Date(s.created_at as string).toLocaleString("en-IN", { timeZone: IST, day: "numeric", month: "short", hour: "numeric", minute: "2-digit" });
    const reasons: string[] = [];
    let warn = false;
    if (isFirst) reasons.push("First session");
    if (premature > 2) {
      reasons.push("Reassured too early");
      warn = true;
    }
    if (Number(s.overall) <= 0) {
      reasons.push("No AI score yet");
      warn = true;
    }
    const tone: "info" | "warn" = warn ? "warn" : "info";
    return {
      id: s.id,
      sessionId: s.session_id,
      overall: Number(s.overall),
      createdAt: s.created_at,
      priority: priorityScore(input),
      review: needsReview(input),
      premature,
      studentName,
      cohort: cohortOf(s.user_id as string),
      when,
      reason: reasons.join(" · ") || "Needs a check",
      tone,
    };
  });

  const needs = rows.filter((r) => r.review).sort((a, b) => b.priority - a.priority);
  const auto = rows.filter((r) => !r.review);

  if (uiV2For(await readFlags(), me.role)) return <TriageV2 needs={needs.slice(0, 10)} autoReleased={auto.length} weakQuizItems={weakQuizItems} />;

  return (
    <div className="mx-auto max-w-4xl">
      <PageHeader
        title="Review triage"
        description="Only what needs your eyes. The queue never shows more than 10: the rest auto-releases with a label."
      />
      <div className="mt-6">
        <TriageView needs={needs.slice(0, 10)} autoReleased={auto.length} weakQuizItems={weakQuizItems} />
      </div>
    </div>
  );
}
