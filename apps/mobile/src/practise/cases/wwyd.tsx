import * as React from "react";
import { View } from "react-native";

import { Button, T } from "@/ds";
import { haptic } from "@/lib/haptics";
import { Swap } from "@/motion";
import { Rich } from "@/study/rich";
import { space } from "@/theme";
import { queryClient } from "@/api/queries";
import { saveCase, toolQuery, useMove } from "../api";
import { caseTool } from "../catalog";
import { EndPanel, EndThumb, GameFrame, HudLine, HudWord, MoveError, StartScreen, StepStrip } from "../frame";
import { Story } from "../parts";
import { CaseStone } from "../player/parts";
import { useStepPlay } from "../player/step";
import type { Step } from "../player/types";
import { factBlocks } from "../tools/engine";
import { answerStep, dealRound, isEnded, keyFromServer, resumeRound, ROUND_SLOT, type WwydDeal, type WwydSaved } from "../tools/wwyd-round";
import { ApiFailure } from "@/api/errors";

const TITLE = "What would you do?";
const NO_RESUME = "That round can't be carried on. Start new patients.";
const RECYCLED = "You have done every case. They come round again, oldest first.";

type Answer = { id: string; correct: boolean };
type Place = { si: number; bi: number; answers: Answer[]; xp: number };
type Result = { right: number; total: number; xp: number };

/** A deal or a resume that could not reach the server: about the internet, not an answer. */
const OFFLINE = "Check your internet and try again.";
const offline = (e: unknown) => (e instanceof ApiFailure && e.code === "network" ? new ApiFailure("bad_request", OFFLINE) : e);

/** A refusal from the server (not a lost connection): the saved round will not come back. */
const refused = (e: unknown) => e instanceof ApiFailure && e.code !== "network" && e.code !== "server_error" && e.code !== "unavailable" && e.code !== "rate_limited";

/**
 * What would you do, played against the server: a round of patients dealt
 * there, each step graded there after the answer (the first answer counts),
 * XP as the server paid it. A saved round (here or on the website) can be
 * carried on.
 */
export function WwydRound({ howTo, saved: savedAtLoad }: { howTo: string[]; saved: WwydSaved | null }) {
  const entry = caseTool("wwyd");
  const mv = useMove();
  const [saved, setSaved] = React.useState(savedAtLoad);
  const [round, setRound] = React.useState<{ deal: WwydDeal; place: Place; n: number } | null>(null);
  const [result, setResult] = React.useState<Result | null>(null);
  const [startError, setStartError] = React.useState<string | null>(null);
  // Coming back to the tool reads the saved round again.
  React.useEffect(() => () => void queryClient.invalidateQueries({ queryKey: toolQuery("wwyd").queryKey }), []);

  const begin = (deal: WwydDeal, place: Place) => {
    setResult(null);
    setRound((r) => ({ deal, place, n: (r?.n ?? 0) + 1 }));
  };
  const fresh = async () => {
    setStartError(null);
    const d = await mv.run(() =>
      dealRound().catch((e: unknown) => {
        throw offline(e);
      }),
    );
    if (d) begin(d, { si: d.at, bi: 0, answers: [], xp: 0 });
  };
  const carryOn = async (s: WwydSaved) => {
    setStartError(null);
    const d = await mv.run(() =>
      resumeRound(s).catch((e: unknown) => {
        // Refused (a case gone, the round too old): forget it, so Carry on goes away.
        if (refused(e)) {
          saveCase("wwyd", ROUND_SLOT, null);
          setSaved(null);
          setStartError(NO_RESUME);
          return null;
        }
        throw offline(e);
      }),
    );
    if (d) begin(d, { si: d.at, bi: s.bi < (d.deck[d.at]?.beats.length ?? 0) ? s.bi : 0, answers: s.answers, xp: s.xp ?? 0 });
  };
  const forget = () => {
    setSaved(null);
    setRound(null);
  };

  if (result) {
    return (
      <GameFrame testID="wwyd-end" title={TITLE} thumb={<EndThumb again={() => void fresh()} againLabel="New patients" />}>
        <EndPanel quiet kicker="Round done" score={String(result.right)} scoreOf={String(result.total)} line="Steps with full marks" right={result.right} total={Math.max(1, result.total)} stats={result.xp > 0 ? [{ label: "XP", value: `+${result.xp}` }] : undefined} />
        <MoveError text={mv.error} />
      </GameFrame>
    );
  }
  if (round) {
    return (
      <WwydPlay
        key={round.n}
        deal={round.deal}
        start={round.place}
        howTo={howTo}
        onEnded={forget}
        onNew={() => void fresh()}
        busy={mv.pending}
        newError={mv.error}
        onFinish={(r) => {
          setSaved(null);
          setRound(null);
          setResult(r);
        }}
      />
    );
  }
  return (
    <StartScreen
      testID="wwyd-start"
      title={TITLE}
      line={entry?.line ?? "Tricky patient moments, real consequences."}
      howTo={howTo}
      playLabel={saved ? "Carry on" : "Start"}
      onPlay={() => void (saved ? carryOn(saved) : fresh())}
      busy={mv.pending}
      error={startError ?? mv.error}
      below={saved ? <Button kind="quiet" label="New patients" onPress={() => void fresh()} disabled={mv.pending} testID="wwyd-new" /> : null}
    />
  );
}

const NO_STEP: Step = { id: "none", kind: "single", prompt: "", options: [], hints: [] };

function WwydPlay({ deal, start, howTo, onEnded, onNew, onFinish, busy, newError }: { deal: WwydDeal; start: Place; howTo: string[]; onEnded: () => void; onNew: () => void; onFinish: (r: Result) => void; busy: boolean; newError: string | null }) {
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

  const step: Step = beat ? { id: `${sc!.id}-${bi}`, kind: "single", prompt: beat.says, options: beat.choices.map((c, i) => ({ id: String(i), text: c.text })), hints: beat.hints ?? [] } : NO_STEP;
  const player = useStepPlay({
    step,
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
      <HudLine left={`${sc.topic} · patient ${si + 1} of ${deck.length}`} right={xp > 0 ? <HudWord testID="wwyd-xp">{`+${xp} XP`}</HudWord> : undefined} />
    </View>
  );
  return (
    <GameFrame testID="wwyd-play" title={sc.who} howTo={howTo} hud={hud} confirmLeave scrollKey={`${si}-${bi}`} peek={blocks.length ? { label: "The case", content: <CaseStone blocks={blocks} foldable={false} testID="peek-case" /> } : null} over={ended ? undefined : player.over} thumb={ended ? <Button label="New patients" onPress={onNew} busy={busy} testID="wwyd-new-patients" /> : player.thumb}>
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
