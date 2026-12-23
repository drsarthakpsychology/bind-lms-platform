import "server-only";
import { makeRng } from "@/lib/learn/model/picker";
import { INTERVIEW_KEY, INTERVIEWS } from "./bank";
import { CATEGORY_LABEL, PANEL_SIZE, pickPanel } from "./interview";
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
  const fresh = pickPanel(INTERVIEWS, goal, makeRng(requestSeed(userId)), history.seen);
  let items = (unfinished?.items ?? []).filter((it) => INTERVIEW_KEY.has(it.id));
  // Saved before the question list was kept: only the answered ones are there, and they are not the whole
  // interview. New questions take the open places, kinds not asked yet first.
  let topped = false;
  if (items.length && items.length < PANEL_SIZE && !items.some((it) => it.open)) {
    const kinds = new Set(items.map((it) => INTERVIEW_KEY.get(it.id)!.category));
    const left = fresh.filter((q) => !items.some((it) => it.id === q.id)).sort((a, b) => Number(kinds.has(a.category)) - Number(kinds.has(b.category)));
    const more = left.slice(0, PANEL_SIZE - items.length).map((q) => ({ id: q.id, answer: "", covered: [], flags: [], pct: 0, feedback: null, open: true }));
    topped = more.length > 0;
    items = topped ? [...items, ...more] : [];
  }
  return {
    questions: fresh.map(view),
    resume: unfinished && items.length ? { sessionId: unfinished.sessionId, at: unfinished.at, questions: items.flatMap((it) => INTERVIEW_KEY.get(it.id) ?? []).map(view), items: items.map((it) => ({ ...it, feedback: it.feedback ?? null })), ...(topped ? { topped } : {}) } : null,
    ended: history.ended,
  };
}
