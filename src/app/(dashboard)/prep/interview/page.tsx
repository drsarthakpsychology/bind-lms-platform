import type { Metadata } from "next";
import { requireFeature } from "@/lib/flags";
import { interviewStart } from "@/lib/prep/interview-start";
import { BackToPrep, PrepFrame } from "../ui";
import { currentGoal, prepViewer } from "../viewer";
import { InterviewPanel } from "./panel";

export const metadata: Metadata = { title: "Mock interview" };

/**
 * /prep/interview: a five-question panel drawn by category, with follow-ups.
 * The rubric and model answer only come from the server after you answer.
 * An interview left halfway opens again at the same question, with what was typed.
 */
export default async function InterviewPage() {
  await requireFeature("learn");
  const me = await prepViewer();
  const start = await interviewStart(me.id, await currentGoal(me.id));

  return (
    <PrepFrame>
      <BackToPrep />
      <InterviewPanel questions={start.questions} saving={me.learner} resume={start.resume} ended={start.ended} userId={me.id} />
    </PrepFrame>
  );
}
