import { useLocalSearchParams } from "expo-router";
import * as React from "react";

import { haptic } from "@/lib/haptics";
import { play, useLoad, useMove } from "@/practise/api";
import { dailyMoveOrReload } from "@/practise/cases/daily-move";
import { clearReplayLog, filterCases, readReplayLog, replayEpoch, writeReplayLog } from "@/practise/cases/replay-log";
import type { DailyMove, InvestigateItem, WorkupAction, WorkupView } from "@/practise/types";
import { Empty, ErrorBox, open, Row, Rows, Screen, Search, Segmented, Skeleton, Stack } from "./kit";
import { Coming } from "./stage";
import { Board } from "./workup";

const TITLE = "Any case again";
/** Any patient again, from the start. The steps stay on this phone; no points. */
export function Any() {
  // `id` is the name of the page itself (/case/investigate), so the patient has a word of its own.
  const { patient } = useLocalSearchParams<{ patient?: string }>();
  return patient ? <Replay key={patient} caseId={patient} /> : <List />;
}
function List() {
  const q = useLoad(() => play<{ ok: true; cases: InvestigateItem[] }>("daily", "investigate"), "list");
  const [term, setTerm] = React.useState("");
  const [guided, setGuided] = React.useState(0);
  const head = (
    <Stack gap={10}>
      <Search value={term} onChange={setTerm} hint="Name or place" />
      <Segmented items={["All", "With the consultant’s way"]} on={guided} onChange={setGuided} label="Which cases" testID="which" />
    </Stack>
  );
  if (!q.data) return <Screen title={TITLE} back="/case/daily">{q.error ? <ErrorBox what="the cases" error={q.error} onRetry={q.retry} /> : <Skeleton n={7} />}</Screen>;
  const list = filterCases(q.data.cases, term, guided === 1);
  return (
    <Screen
      title={TITLE}
      under="For practice only, without points."
      back="/case/daily"
      testID="any-case"
      list={<Rows data={list} keyOf={(x) => x.id} head={head} row={(x) => <Row icon="people" title={x.who} sub={`${x.setting}. ${["", "Easy", "Medium", "Hard"][x.difficulty] ?? ""}`} onPress={() => open(`/case/investigate?patient=${encodeURIComponent(x.id)}`)} testID={`case-${x.id}`} />} empty={<Empty title="No patient like that">Try another name or place.</Empty>} />}
    />
  );
}
function Replay({ caseId }: { caseId: string }) {
  const [gen, setGen] = React.useState(0);
  const q = useLoad(async () => play<DailyMove>("daily", "move", { mode: "replay", caseId, log: await readReplayLog(caseId), format: "workup" }), `${caseId}:${gen}`);
  if (!q.data) return <Coming title={TITLE} error={q.error} onRetry={q.retry} />;
  if (!q.data.workup) return <Screen title={TITLE} back="/case/investigate"><Empty title="This one cannot be played again">Take another patient.</Empty></Screen>;
  return <ReplayBoard key={gen} first={{ ...q.data, workup: q.data.workup }} caseId={caseId} restart={() => void clearReplayLog(caseId).then(() => setGen((g) => g + 1))} />;
}
function ReplayBoard({ first, caseId, restart }: { first: DailyMove & { workup: WorkupView }; caseId: string; restart: () => void }) {
  const mv = useMove();
  const [res, setRes] = React.useState(first);
  const act = async (action: WorkupAction) => {
    const epoch = replayEpoch(caseId);
    const r = await mv.run(() => dailyMoveOrReload({ mode: "replay", caseId, action, format: "workup", log: res.log }, (fresh) => fresh.workup && setRes({ ...fresh, workup: fresh.workup })));
    // "Start again" while this move was out: its answer belongs to the old round.
    if (!r?.workup || epoch !== replayEpoch(caseId)) return false;
    void writeReplayLog(caseId, r.log, epoch);
    haptic.select();
    setRes({ ...r, workup: r.workup });
  };
  return <Board w={res.workup} title={TITLE} error={mv.error} act={act} another={() => open("/case/investigate")} replay={restart} />;
}
