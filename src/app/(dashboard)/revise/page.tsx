import type { Metadata } from "next";
import { Row, RowList, Section } from "@/components/ds";
import { GameFrame } from "@/components/play/game-frame";
import { QuickRound } from "@/components/play/quick-round";
import { LearnStoreInit } from "@/components/learn/learn-store-init";
import { currentUser } from "@/lib/games-sims/server/results";
import { requireFeature } from "@/lib/flags";
import { alsoDue } from "@/lib/quick/also-due";
import { loadLearnState, saveLearnState } from "../study/actions";
import { answerQuizRound, dealQuizRound } from "../games/quiz/actions";

export const metadata: Metadata = { title: "Revise today" };
export const dynamic = "force-dynamic";

/**
 * /revise: everything due again in one place, one question at a time: quick
 * quiz facts, Study questions, words and exam questions, missed ones first.
 * What cannot be asked as one question (a module re-test, a patient to try
 * again) is listed when the questions are done.
 */
export default async function ReviseTodayPage() {
  await requireFeature("learn");
  const [state, first, user] = await Promise.all([loadLearnState(), dealQuizRound({ mode: "revise" }), currentUser({ path: "/revise" })]);
  const rows = await alsoDue(user?.id ?? null, state);
  return (
    <GameFrame title="Revise today" width="reading" fallback="/practise">
      <LearnStoreInit serverState={state} save={saveLearnState} />
      <QuickRound
        mode="revise"
        first={first}
        deal={dealQuizRound}
        answer={answerQuizRound}
        after={
          rows.length ? (
            <Section id="also-due" title="Also due">
              <RowList>
                {rows.map((r) => (
                  <Row key={r.href} href={r.href} title={r.title} meta={r.why} />
                ))}
              </RowList>
            </Section>
          ) : null
        }
      />
    </GameFrame>
  );
}
