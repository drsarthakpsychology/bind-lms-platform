import type { Metadata } from "next";
import { requireFeature } from "@/lib/flags";
import { makeRng } from "@/lib/learn/model/picker";
import { INTERVIEW_KEY, INTERVIEWS } from "@/lib/prep/bank";
import { CATEGORY_LABEL, pickPanel } from "@/lib/prep/interview";
import { requestSeed } from "@/lib/prep/path";
import { loadInterviewHistory, loadUnfinishedInterview } from "@/lib/prep/server";
import { BackToPrep, PrepFrame } from "../ui";
import { currentGoal, prepViewer } from "../viewer";
import { InterviewPanel, type PanelQ, type PanelSaved } from "./panel";

export const metadata: Metadata = { title: "Mock interview" };

/**
 * /prep/interview: a five-question panel drawn by category, with follow-ups.
 * The rubric and model answer only come from the server after you answer.
 * An unfinished panel from a previous visit is resumed with the same questions.
 */
export default async function InterviewPage() {
  await requireFeature("learn");
  const me = await prepViewer();
  const [goal, history, unfinished] = await Promise.all([currentGoal(me.id), loadInterviewHistory(me.id), loadUnfinishedInterview(me.id)]);

  let panel: PanelQ[];
  let resume: { sessionId: string; items: PanelSaved[] } | null = null;

  if (unfinished?.items.length) {
    const pairs = unfinished.items.flatMap((it) => {
      const q = INTERVIEW_KEY.get(it.id);
      return q ? [{ q, it }] : [];
    });
    if (pairs.length) {
      resume = {
        sessionId: unfinished.sessionId,
        items: pairs.map(({ it }) => ({ id: it.id, answer: it.answer, covered: it.covered, flags: it.flags, feedback: it.feedback ?? null, pct: it.pct })),
      };
      panel = pairs.map(({ q }) => ({ id: q.id, category: CATEGORY_LABEL[q.category], question: q.question, followUp: q.followUps[0] ?? null }));
    }
  }

  panel ??= pickPanel(INTERVIEWS, goal, makeRng(requestSeed(me.id)), history.seen).map((q) => ({
    id: q.id,
    category: CATEGORY_LABEL[q.category],
    question: q.question,
    followUp: q.followUps[0] ?? null,
  }));

  return (
    <PrepFrame>
      <BackToPrep />
      <InterviewPanel key={(resume ? resume.sessionId : "fresh") + ":" + panel.map((p) => p.id).join(",")} questions={panel} saving={me.learner} resume={resume} />
    </PrepFrame>
  );
}
