import * as React from "react";
import { View } from "react-native";

import { Button, T } from "@/ds";
import { haptic } from "@/lib/haptics";
import { Swap } from "@/motion";
import { Rich } from "@/study/rich";
import { space } from "@/theme";
import { queryClient } from "@/api/queries";
import { saveCase, toolQuery, useMove } from "../api";
import { EndPanel, EndThumb, FrameError, FrameLoading, GameFrame, HudLine, MoveError, StepStrip } from "../frame";
import { Story } from "../parts";
import { CaseStone } from "../player/parts";
import { useStepPlay } from "../player/step";
import type { Step } from "../player/types";
import { factBlocks } from "../tools/engine";
import { answerStep, dealRound, isEnded, keyFromServer, resumeRound, ROUND_SLOT, type WwydAsk, type WwydDeal, type WwydSaved } from "../tools/wwyd-round";
import { ChangeTopic, usePlace } from "../topics";
import { ApiFailure } from "@/api/errors";

const TITLE = "Patient decisions";
const RECYCLED = "You have done every case. They come round again, oldest first.";
const HOW = ["Read the patient, then choose what you would say or do.", "Then see what happens next, and why.", "Your first answer to each step is the one that counts."];

type Answer = { id: string; correct: boolean };
type Place = { si: number; bi: number; answers: Answer[]; xp: number };
type Result = { right: number; total: number; xp: number };
type Open = { deal: WwydDeal; place: Place };

/** A deal or a resume that could not reach the server: about the internet, not an answer. */
const OFFLINE = "Check your internet and try again.";
const offline = (e: unknown) => (e instanceof ApiFailure && e.code === "network" ? new ApiFailure("bad_request", OFFLINE) : e);

/** A refusal from the server (not a lost connection): the saved round will not come back. */
const refused = (e: unknown) => e instanceof ApiFailure && e.code !== "network" && e.code !== "server_error" && e.code !== "unavailable" && e.code !== "rate_limited";

const fresh = async (ask: WwydAsk): Promise<Open> => {
  const deal = await dealRound(ask);
  return { deal, place: { si: deal.at, bi: 0, answers: [], xp: 0 } };
};
/** Carry on a saved round; one the server refuses (a case gone, the round too old) is forgotten and new patients come instead. */
const carryOn = async (s: WwydSaved): Promise<Open> => {
  try {
    const deal = await resumeRound(s);
    return { deal, place: { si: deal.at, bi: s.bi < (deal.deck[deal.at]?.beats.length ?? 0) ? s.bi : 0, answers: s.answers, xp: s.xp ?? 0 } };
  } catch (e) {
    if (!refused(e)) throw e;
    saveCase("wwyd", ROUND_SLOT, null);
    return fresh({});
  }
};

/**
 * Patient decisions (What would you do, law and ethics, when to refer),
 * played against the server: a round of patients dealt there, each step
 * graded there after the answer (the first answer counts), XP as the server
 * paid it. It opens on a patient: the round left half way (here or on the
 * website), or a new one.
 */
export function WwydRound({ saved, ask }: { saved: WwydSaved | null; ask: WwydAsk }) {
  const mv = useMove();
  const place = usePlace("decisions");
  const [topic, setTopic] = React.useState(ask.topic ?? "all");
  const [round, setRound] = React.useState<(Open & { n: number }) | null>(null);
  const [result, setResult] = React.useState<Result | null>(null);
  const [failed, setFailed] = React.useState<unknown>(null);
  const [tries, setTries] = React.useState(0);
  // Coming back to the tool reads the saved round again.
  React.useEffect(() => () => void queryClient.invalidateQueries({ queryKey: toolQuery("wwyd").queryKey }), []);

  const show = React.useCallback((o: Open) => {
    setResult(null);
    setRound((r) => ({ ...o, n: (r?.n ?? 0) + 1 }));
  }, []);
  // The first patient, as soon as the screen opens. A topic, a note or one patient asked for by the link comes before the saved round.
  const first = React.useRef({ saved, ask });
  React.useEffect(() => {
    let live = true;
    const { saved: s, ask: a } = first.current;
    const wanted = a.item || a.noteId || (a.topic && a.topic !== "all");
    (s && !wanted ? carryOn(s) : fresh(a)).then(
      (o) => live && show(o),
      (e: unknown) => live && setFailed(offline(e)),
    );
    return () => {
      live = false;
    };
  }, [show, tries]);

  const again = async (t = topic) => {
    const o = await mv.run(() =>
      fresh({ topic: t }).catch((e: unknown) => {
        throw offline(e);
      }),
    );
    if (!o) return;
    setTopic(t);
    show(o);
  };
  const change = <ChangeTopic place={place} at={topic} onPick={(t) => void again(t)} />;

  if (result) {
    return (
      <GameFrame testID="wwyd-end" title={TITLE} thumb={<EndThumb again={() => void again()} againLabel="New patients" />}>
        <EndPanel quiet score={String(result.right)} scoreOf={`of ${result.total}`} line="Steps with full marks" right={result.right} total={Math.max(1, result.total)} />
        <MoveError text={mv.error} />
      </GameFrame>
    );
  }
  if (!round) return failed ? <FrameError title={TITLE} web="/practice/scenarios" error={failed} onRetry={() => (setFailed(null), setTries((n) => n + 1))} /> : <FrameLoading title={TITLE} />;
  return (
    <WwydPlay
      key={round.n}
      deal={round.deal}
      start={round.place}
      change={change}
      onNew={() => void again()}
      busy={mv.pending}
      newError={mv.error}
      onFinish={(r) => {
        setRound(null);
        setResult(r);
      }}
    />
  );
}

const NO_STEP: Step = { id: "none", kind: "single", prompt: "", options: [], hints: [] };

function WwydPlay({ deal, start, change, onNew, onFinish, busy, newError }: { deal: WwydDeal; start: Place; change: React.ReactNode; onNew: () => void; onFinish: (r: Result) => void; busy: boolean; newError: string | null }) {
  const mv = useMove();
  const deck = deal.deck;
  const [token, setToken] = React.useState(deal.token);
  const [si, setSi] = React.useState(start.si);
  const [bi, setBi] = React.useState(start.bi);
  const [answers, setAnswers] = React.useState<Answer[]>(start.answers);
  const [xp, setXp] = React.useState(start.xp);
  const [ended, setEnded] = React.useState(false);
  /** The server kept an earlier first answer for this step. */
  const [kept, setKept] = React.useState<string | null>(null);
  const hints = React.useRef(0);
  const live = React.useRef(true);

  const sc = deck[si];
  const beat = sc?.beats[bi];
  const lastStep = !!sc && bi + 1 >= sc.beats.length;
  const lastCase = si + 1 >= deck.length;

  // Keep the round's place saved while it is open (in the slot the website uses).
  React.useEffect(() => {
    if (!live.current || ended) return;
    saveCase("wwyd", ROUND_SLOT, { deck: deck.map((x) => x.id), si, bi, answers, recycled: deal.recycled, token, xp } satisfies WwydSaved);
  }, [deck, deal.recycled, si, bi, answers, token, xp, ended]);

  const next = () => {
    setKept(null);
    mv.setError(null);
    if (!sc) return;
    if (!lastStep) return setBi(bi + 1);
    if (!lastCase) {
      setSi(si + 1);
      setBi(0);
      return;
    }
    live.current = false;
    saveCase("wwyd", ROUND_SLOT, null);
    onFinish({ right: answers.filter((a) => a.correct).length, total: deck.reduce((n, x) => n + x.beats.length, 0), xp });
  };

  const step: Step = beat ? { id: `wwyd:${sc!.id}-${bi}`, kind: "single", prompt: beat.says, options: beat.choices.map((c, i) => ({ id: String(i), text: c.text })), hints: beat.hints ?? [] } : NO_STEP;
  const player = useStepPlay({
    step,
    place: { at: "case", page: "Patient decisions", part: sc?.who, path: "/practice/scenarios" },
    resetKey: `${si}-${bi}`,
    retry: false,
    seed: si * 7 + bi,
    win: lastStep && lastCase,
    nextLabel: !lastStep ? "What happens next" : !lastCase ? "Next patient" : "Finish",
    ids: { option: "wwyd-option", next: "wwyd-next" },
    onNext: next,
    check: async (picked) => {
      if (!sc || ended) return null;
      const pick = Number(picked[0]);
      const used = hints.current;
      const r = await mv.run(() =>
        answerStep({ token, si, bi, pick, hints: used }).catch((e: unknown) => {
          if (isEnded(e)) {
            // Nothing more can be answered in this round: forget it and offer new patients here.
            live.current = false;
            setEnded(true);
            saveCase("wwyd", ROUND_SLOT, null);
          }
          throw e;
        }),
      );
      if (!r) return null;
      const rv = r.reveal;
      setToken(r.token);
      const id = `${sc.id}-${bi}`;
      setAnswers((a) => (a.some((x) => x.id === id) ? a : [...a, { id, correct: rv.mark === 2 }]));
      if (rv.done && rv.done.xp > 0) setXp((x) => x + rv.done!.xp);
      const key = keyFromServer(rv, used);
      if (rv.pick !== pick && rv.choices[rv.pick]) {
        // An earlier first answer counts: the player marks that one as the pick.
        setKept(rv.choices[rv.pick]!.text);
        key.chosen = String(rv.pick);
      }
      haptic.select();
      return key;
    },
  });
  React.useEffect(() => {
    hints.current = player.hints;
  });

  if (!sc || !beat) return null;
  const done = new Set(answers.filter((a) => a.correct).map((a) => a.id));
  const caseMarks = deck.slice(0, si).map((x) => (x.beats.every((_, k) => done.has(`${x.id}-${k}`)) ? ("ok" as const) : ("miss" as const)));
  const blocks = factBlocks(sc.facts);
  const opening = sc.opening;
  const showContext = beat.context && !(bi === 0 && opening?.lines.includes(beat.context));
  const hud = (
    <View style={{ gap: space[2] }}>
      <StepStrip at={si} total={deck.length} marks={caseMarks} />
      <HudLine left={`${sc.topic} · patient ${si + 1} of ${deck.length}`} right={change} />
    </View>
  );
  return (
    <GameFrame testID="wwyd-play" title={sc.who} howTo={HOW} score={answers.length ? String(answers.filter((a) => a.correct).length) : undefined} scoreLabel="Right" hud={hud} scrollKey={`${si}-${bi}`} peek={blocks.length ? { label: "The case", content: <CaseStone blocks={blocks} foldable={false} testID="peek-case" /> } : null} over={ended ? undefined : player.over} thumb={ended ? <Button label="New patients" onPress={onNew} busy={busy} testID="wwyd-new-patients" /> : player.thumb}>
      {deal.recycled && si === 0 && bi === 0 && !player.answered ? (
        <T v="small" tone="link" testID="wwyd-recycled">
          {RECYCLED}
        </T>
      ) : null}
      {blocks.length ? (
        <CaseStone key={sc.id} blocks={blocks} startFolded={bi > 0} />
      ) : opening && bi === 0 ? (
        <Story kicker={opening.setting}>
          <Rich text={opening.lines.join("\n\n")} v="reading" />
        </Story>
      ) : null}
      <Swap k={`${si}-${bi}`} dir={1} style={{ gap: space[4] }}>
        {showContext ? (
          <Story kicker={bi === 0 ? "The case" : "Now"}>
            <Rich text={beat.context!} v="reading" />
          </Story>
        ) : null}
        {player.body}
      </Swap>
      {kept ? <T v="small" tone="muted" testID="wwyd-kept">{`Your first answer to this step counts: ${kept}`}</T> : null}
      <MoveError text={ended ? (newError ?? mv.error) : mv.error} />
    </GameFrame>
  );
}
