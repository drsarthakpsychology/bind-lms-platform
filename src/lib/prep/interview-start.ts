import "server-only";
import { makeRng } from "@/lib/learn/model/picker";
import { INTERVIEW_KEY, INTERVIEWS } from "./bank";
import { CATEGORY_LABEL, pickPanel } from "./interview";
import type { KeptQuestion, StoredInterview } from "./interview-keep";
import { requestSeed } from "./path";
import { loadInterviewHistory, loadUnfinishedInterview } from "./server";
import type { InterviewQuestion, PrepExam } from "./types";

const view = (q: InterviewQuestion): KeptQuestion => ({ id: q.id, category: CATEGORY_LABEL[q.category], question: q.question, followUp: q.followUps[0] ?? null });

export type InterviewStart = {
  /** A fresh panel. */
  questions: KeptQuestion[];
  /** The interview this student has not finished, with all its questions. */
  resume: StoredInterview | null;
  /** The last few finished ones, so a device never reopens one finished elsewhere. */
  ended: string[];
};

/** Everything the interview page needs, the same for the website and the app. */
export async function interviewStart(userId: string, goal: PrepExam | null): Promise<InterviewStart> {
  const [history, unfinished] = await Promise.all([loadInterviewHistory(userId), loadUnfinishedInterview(userId)]);
  const items = (unfinished?.items ?? []).filter((it) => INTERVIEW_KEY.has(it.id));
  return {
    questions: pickPanel(INTERVIEWS, goal, makeRng(requestSeed(userId)), history.seen).map(view),
    resume: unfinished && items.length ? { sessionId: unfinished.sessionId, at: unfinished.at, questions: items.flatMap((it) => INTERVIEW_KEY.get(it.id) ?? []).map(view), items: items.map((it) => ({ ...it, feedback: it.feedback ?? null })) } : null,
    ended: history.ended,
  };
}
