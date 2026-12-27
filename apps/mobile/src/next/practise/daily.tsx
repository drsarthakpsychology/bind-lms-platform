import { useLocalSearchParams } from "expo-router";
import * as React from "react";
import { View } from "react-native";

import { haptic } from "@/lib/haptics";
import { changed } from "@/next/connections";
import { batchShares, type BatchToday } from "@/practise/cases/batch-shares";
import { dailyMoveOrReload } from "@/practise/cases/daily-move";
import { play, useLoad, useMove } from "@/practise/api";
import { findDiagnoses } from "@/practise/data";
import type { DailyAction, DailyMove, DailyView } from "@/practise/types";
import { Beside, Block, Button, Card, Confirm, Facts, Group, KeyValue, Lines, Panel, Quiet, Row, Search, Stack, T, type IconName } from "./kit";
import { Any } from "./any-case";
import { Big, Coming, comesBack, Fault, Known, Play, Say, Stage, Told, Worth } from "./stage";
import { AskAbout } from "./ways";
import { Workup } from "./workup";

const KIND: Record<string, string> = { mse: "Mental state", collateral: "Family", scale: "Rating scale", lab: "Tests" };
const SIGN: Record<string, IconName> = { mse: "eye", collateral: "people", scale: "paper", lab: "heart" };
const HINT = [0, 5, 5];
const hintLoss = (n: number) => HINT.slice(0, n).reduce((a, b) => a + b, 0);

/** Today's patient. A case written as a full work-up goes step by step; the others are named from clues and tests. */
export function Daily() {
  const p = useLocalSearchParams<{ mode?: string }>();
  const [mode, setMode] = React.useState<"daily" | "practice">(p.mode === "practice" ? "practice" : "daily");
  const [caseId, setCaseId] = React.useState<string | undefined>(undefined);
  const q = useLoad(() => play<DailyMove>("daily", "move", { mode, caseId, format: "workup", ahead: true }), `${mode}:${caseId ?? ""}`);
  const [fault, setFault] = React.useState<unknown>(null);
  React.useEffect(() => () => changed("practise.round"), []);
  const another = async () => {
    try {
      const n = await play<{ ok: true; caseId: string }>("daily", "next", [], caseId ?? q.data?.view.caseId);
      setMode("practice");
      setCaseId(n.caseId);
    } catch (e) {
      setFault(e);
    }
  };
  if (q.error || fault || !q.data)
    return (
      <Coming
        title="Daily case"
        error={q.error ?? fault}
        onRetry={() => {
          setFault(null);
          q.retry();
        }}
      />
    );
  const d = q.data;
  if (d.workup) return <Workup key={`w:${d.view.caseId}`} first={{ ...d, workup: d.workup }} mode={mode} caseId={caseId} another={another} />;
  return <Case key={d.view.caseId} first={d} mode={mode} caseId={caseId} another={another} />;
}
export { Any };

function Case({ first, mode, caseId, another }: { first: DailyMove; mode: "daily" | "practice"; caseId?: string; another: () => Promise<void> }) {
  const mv = useMove();
  const [res, setRes] = React.useState(first);
  const [naming, setNaming] = React.useState(false);
  const [giveUp, setGiveUp] = React.useState(false);
  const [rest, setRest] = React.useState<{ clues: { n: number; text: string }[]; tests: { label: string; result: string }[] } | null>(null);
  const v: DailyView = res.view;
  const id = caseId ?? v.caseId;
  const act = async (action: DailyAction) => {
    const r = await mv.run(() => dailyMoveOrReload({ mode, caseId: id, action }, setRes));
    if (!r) return;
    if (action.t === "guess") {
      if (r.view.guesses[r.view.guesses.length - 1]?.ok) haptic.success();
      else haptic.wrong();
    } else haptic.select();
    setRes(r);
  };
  const title = mode === "daily" ? "Daily case" : "One more patient";

  if (v.status !== "playing" && v.reveal) {
    const r = v.reveal;
    const won = v.status === "solved";
    return (
      <Play
        testID="daily-end"
        at="end"
        dock={
          <Button icon="people" onPress={another} testID="another">
            One more patient
          </Button>
        }
        stage={<Told right={won} title={won ? "You worked it out" : "This was a hard one"} big={v.score > 0 ? String(v.score) : undefined} lead={won ? `points, ${v.cluesOpen} of 6 clues open. It is` : "The answer is"} answer={r.answer} />}
      >
        {mode === "daily" && res.meta.streak > 1 ? <Facts items={[{ icon: "fire", text: `${res.meta.streak} days in a row` }]} /> : null}
        {won ? null : <Facts items={comesBack} />}
        <Say title="Why" text={r.overview} testID="why" />
        {r.lookAlikes.length ? (
          <Say title="Why not the others">
            {r.lookAlikes.map((x) => (
              <Stack key={x.name} gap={2}>
                <T v="bold">{x.name}</T>
                <T>{x.whyNot}</T>
              </Stack>
            ))}
          </Say>
        ) : null}
        {mode === "daily" ? <Batch stats={res.meta.cohort} /> : null}
        {rest ? (
          <Say title="What you did not open">
            <Lines items={[...rest.clues.map((x) => x.text), ...rest.tests.map((x) => `${x.label}: ${x.result}`)]} />
          </Say>
        ) : v.unopened ? (
          <Quiet
            icon="eye"
            testID="rest"
            onPress={() => void mv.run(() => play<{ ok: true; rest: NonNullable<typeof rest> }>("daily", "rest", { mode, caseId: id })).then((x) => x && setRest(x.rest))}
          >
            What I did not open
          </Quiet>
        ) : null}
        <Fault text={mv.error} />
        <AskAbout place={{ at: "case", page: title, part: r.answer, path: "/practice/daily", q: { key: `daily:${v.caseId}`, text: `${title}: ${v.clues[0] ?? r.topic}`, right: r.answer, pick: v.guesses[v.guesses.length - 1]?.name } }} />
      </Play>
    );
  }

  const o = v.opening;
  const steps = v.hints.steps ?? (v.hints.pointer ? [v.hints.pointer] : []);
  const most = v.hints.max ?? 2;
  const hint = v.hints.next === undefined ? (v.hints.used < most ? { points: 10 } : null) : v.hints.next;
  const left = Math.max(0, Math.max(10, 100 - 15 * v.points) - hintLoss(v.hints.used));
  const bad = v.guesses.filter((g) => !g.ok);
  // What they say themselves is the largest, until the first clue is opened.
  const quote = o && v.cluesOpen <= 1 ? `“${o.says}”` : null;
  return (
    <Play
      testID="daily"
      at={`${v.cluesOpen}-${v.guesses.length}`}
      dock={
        <Button icon="people" onPress={() => setNaming(true)} testID="name-it">
          What is it?
        </Button>
      }
      stage={
        <Stage title={title} count={v.setting.split("·")[0]?.trim()}>
          <T v="lead">{quote ? `${o!.who}. ${o!.since}` : `Clue ${v.cluesOpen} of 6`}</T>
          <Big testID="clue">{quote ?? v.clues[v.clues.length - 1] ?? ""}</Big>
        </Stage>
      }
    >
      <Worth of={10} left={Math.ceil(left / 10)} words={`${left} points`} sub="if you name it now" testID="worth" />
      {bad.length ? <Row icon="cross" title={`Not ${bad[bad.length - 1]!.name}`} sub={bad[bad.length - 1]!.reason || "The next clue is open."} testID="not-this" /> : null}
      <Fault text={mv.error} />
      {quote && v.clues.length ? <Say title="What you know"><Known items={v.clues} />{o!.seen.length ? <Lines items={o!.seen} icon="eye" /> : null}</Say> : <Known items={v.clues.slice(0, -1)} />}
      {steps.length ? <Say title={steps.length > 1 ? "Your hints" : "Your hint"}>{steps.map((h, i) => <T key={i}>{h}</T>)}</Say> : null}
      <Beside min={8.6}>
      {v.canClue ? <Row icon="plus" title="Next clue" sub="Costs 15" onPress={() => void act({ t: "clue" })} testID="next-clue" /> : <Row icon="info" title="Guess first" sub="Then a clue opens" onPress={() => setNaming(true)} />}
      {hint ? <Row icon="info" title={steps.length ? "One more hint" : "A hint"} sub={hint.points ? `Costs ${hint.points}` : "Free"} onPress={() => void act({ t: "hint" })} testID="hint" /> : null}
      </Beside>
      <Group title="Look closer. Each costs 15 points">
        {v.investigations.map((x) => (
          <Row key={x.i} icon={x.ordered ? "check" : (SIGN[x.kind] ?? "paper")} title={x.label} sub={x.result ?? KIND[x.kind]} onPress={x.ordered ? undefined : () => void act({ t: "inv", i: x.i })} testID={`look-${x.i}`} />
        ))}
      </Group>
      <Quiet onPress={() => setGiveUp(true)} testID="give-up">
        Show me the answer
      </Quiet>
      <Name open={naming} onClose={() => setNaming(false)} tried={v.guesses.map((g) => g.dx)} onName={(dx) => (setNaming(false), void act({ t: "guess", dx }))} />
      <Confirm open={giveUp} onClose={() => setGiveUp(false)} title="See the answer now?" yes="Show it" onYes={() => (setGiveUp(false), void act({ t: "giveup" }))}>
        {mode === "daily" ? "Today’s case ends without points. A new patient comes tomorrow." : "This case ends without points."}
      </Confirm>
    </Play>
  );
}

/** A few letters, then the name. */
export function Name({ open, onClose, onName, tried }: { open: boolean; onClose: () => void; onName: (id: string) => void; tried: string[] }) {
  const [q, setQ] = React.useState("");
  const hits = findDiagnoses(q, 10).filter((d) => !tried.includes(d.id));
  return (
    <Panel open={open} onClose={onClose} title="What is it?" testID="name-panel">
      <Search value={q} onChange={setQ} hint="Type a few letters" auto testID="name-search" />
      {q.trim() ? (
        hits.length ? (
          hits.map((d) => <Row key={d.id} title={d.name} onPress={() => (setQ(""), onName(d.id))} testID={`name-${d.id}`} />)
        ) : (
          <T tone="soft">Nothing has that name. Try another word.</T>
        )
      ) : (
        <T tone="soft">Names as in the DSM-5-TR.</T>
      )}
    </Panel>
  );
}

/** How the batch did today, as shares, never as a number of students. */
function Batch({ stats }: { stats: unknown }) {
  const b = stats as BatchToday | null | undefined;
  if (!b || typeof b !== "object" || typeof b.played !== "number") return null;
  const s = batchShares(b);
  if (!s) return null;
  const parts = [["quick", "Early", "full"], ["solved", "Solved", "sent"], ["missed", "Not yet", "empty"]] as const;
  return (
    <Card testID="batch">
      <T v="h3">{b.scope === "batch" ? "Your batch today" : "Everyone today"}</T>
      <View style={{ flexDirection: "row", gap: 4 }} aria-hidden>
        {parts.map(([k, , tone]) => (s[k] > 0 ? <View key={k} style={{ flexGrow: s[k], flexBasis: 0, minWidth: 8 }}><Block tone={tone} /></View> : null))}
      </View>
      <KeyValue items={parts.map(([k, word]) => [word, `${s[k]} in 100${b.mine === k ? ", you too" : ""}`])} />
    </Card>
  );
}
