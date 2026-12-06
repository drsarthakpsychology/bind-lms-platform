import { Route } from "lucide-react-native";
import * as React from "react";
import { View } from "react-native";

import { Chips, Field, QuietEmpty, Row, RowList, T } from "@/ds";
import { haptic } from "@/lib/haptics";
import { prefs } from "@/lib/storage";
import { space, useTheme } from "@/theme";
import { play, useLoad, useMove } from "../api";
import { FrameError, FrameLoading, GameFrame } from "../frame";
import { useReactions } from "../reactions";
import type { DailyMove, InvestigateItem, WorkupAction, WorkupView } from "../types";
import { dailyMoveOrReload } from "./daily-move";
import { WorkupBoard } from "./workup";

/**
 * "Investigate any case": any written work-up, played again from the start
 * outside the daily slot. The server only replays and scores the log; the
 * log lives on this phone (one per case), nothing is saved on the server, no
 * XP is paid and there are no hints. The server holds back today's case
 * until it is finished and the daily cases of the coming fortnight.
 */

/** Where a replay's moves are kept on this phone; emptied on sign-out (src/lib/sign-out-clean.ts). */
export const REPLAY_PREFIX = "vibha.replay.";
const MAX_LOG = 160;

export async function readReplayLog(caseId: string): Promise<unknown[]> {
  try {
    const raw = await prefs.get(`${REPLAY_PREFIX}${caseId}`);
    const v: unknown = raw ? JSON.parse(raw) : [];
    return Array.isArray(v) ? v.slice(0, MAX_LOG) : [];
  } catch {
    return [];
  }
}

export function writeReplayLog(caseId: string, log: unknown[]): Promise<void> {
  return prefs.set(`${REPLAY_PREFIX}${caseId}`, JSON.stringify(log.slice(0, MAX_LOG))).catch(() => undefined);
}

export function clearReplayLog(caseId: string): Promise<void> {
  return prefs.remove(`${REPLAY_PREFIX}${caseId}`).catch(() => undefined);
}

/** Filter the list by who and where, and to cases with the consultant's path. Pure. */
export function filterCases(cases: InvestigateItem[], q: string, guided: boolean): InvestigateItem[] {
  const term = q.trim().toLowerCase();
  return cases.filter((c) => (!guided || c.guided) && (!term || `${c.who} ${c.setting}`.toLowerCase().includes(term)));
}

const TITLE = "Investigate any case";

export function InvestigateScreen() {
  const [caseId, setCaseId] = React.useState<string | null>(null);
  if (caseId) return <ReplayCase key={caseId} caseId={caseId} back={() => setCaseId(null)} />;
  return <Picker onPick={setCaseId} />;
}

function Picker({ onPick }: { onPick: (id: string) => void }) {
  const c = useTheme();
  const q = useLoad(() => play<{ ok: true; cases: InvestigateItem[] }>("daily", "investigate"), "list");
  const [term, setTerm] = React.useState("");
  const [only, setOnly] = React.useState<"all" | "guided">("all");
  if (q.error) return <FrameError title={TITLE} error={q.error} onRetry={q.retry} web="/practice/daily" />;
  if (!q.data) return <FrameLoading title={TITLE} />;
  const shown = filterCases(q.data.cases, term, only === "guided");
  return (
    <GameFrame testID="investigate-picker" title={TITLE}>
      <View style={{ flexDirection: "row", gap: space[2], alignItems: "center" }}>
        <Route size={18} color={c.link} />
        <T v="body" style={{ flex: 1 }}>
          Play any case again from the start. Replays are not saved and earn no XP.
        </T>
      </View>
      <Field label="Search by name or place" value={term} onChangeText={setTerm} autoCorrect={false} returnKeyType="search" testID="investigate-search" />
      <Chips
        label="Which cases"
        options={[
          { id: "all", name: "All cases" },
          { id: "guided", name: "With the consultant's path" },
        ]}
        value={only}
        onChange={setOnly}
      />
      {shown.length ? (
        <RowList still>
          {shown.map((x) => (
            <Row key={x.id} testID={`investigate-${x.id}`} title={x.who} meta={`${x.setting} · Level ${x.difficulty} of 3${x.guided ? " · Consultant's path" : ""}`} onPress={() => onPick(x.id)} />
          ))}
        </RowList>
      ) : (
        <QuietEmpty title="No case matches that" body="Try another name or place." testID="investigate-empty" />
      )}
    </GameFrame>
  );
}

function ReplayCase({ caseId, back }: { caseId: string; back: () => void }) {
  const [gen, setGen] = React.useState(0);
  const q = useLoad(async () => play<DailyMove>("daily", "move", { mode: "replay", caseId, log: await readReplayLog(caseId), format: "workup" }), `${caseId}:${gen}`);
  if (q.error) return <FrameError title={TITLE} error={q.error} onRetry={q.retry} web="/practice/daily" />;
  if (!q.data) return <FrameLoading title={TITLE} />;
  if (!q.data.workup) {
    return (
      <GameFrame title={TITLE}>
        <QuietEmpty title="This case can't be investigated" body="Pick another case." action={{ label: "Back to the cases", onPress: back }} />
      </GameFrame>
    );
  }
  const restart = () => {
    void clearReplayLog(caseId).then(() => setGen((g) => g + 1));
  };
  return <ReplayBoard key={gen} first={{ ...q.data, workup: q.data.workup }} caseId={caseId} back={back} restart={restart} />;
}

function ReplayBoard({ first, caseId, back, restart }: { first: DailyMove & { workup: WorkupView }; caseId: string; back: () => void; restart: () => void }) {
  const mv = useMove();
  const react = useReactions();
  const [res, setRes] = React.useState(first);
  const act = async (action: WorkupAction) => {
    const r = await mv.run(() => dailyMoveOrReload({ mode: "replay", caseId, action, format: "workup", log: res.log }, (fresh) => fresh.workup && setRes({ ...fresh, workup: fresh.workup })));
    if (!r?.workup) return;
    // The log lives on this phone only.
    void writeReplayLog(caseId, r.log);
    if (action.t === "w" && action.k === "risk") react.answer(r.workup.risk?.actions.find((a) => a.i === action.i)?.grade === "best");
    else if (action.t === "w" && action.k === "ddx") react.answer(r.workup.ddx?.why?.find((x) => x.id === action.ids[0])?.correct === true);
    else haptic.select();
    setRes({ ...r, workup: r.workup });
  };
  return <WorkupBoard w={res.workup} title="Investigation" pending={mv.pending} error={mv.error} act={(a) => void act(a)} another={back} replay={{ restart }} />;
}
