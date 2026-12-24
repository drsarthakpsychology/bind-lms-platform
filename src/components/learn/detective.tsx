"use client";

import { AskHere } from "@/components/doubts/ask-here";
import { questionKey } from "@/lib/doubts/place";
import * as React from "react";
import { ArrowRight } from "lucide-react";
import { CaseFilePlayer, seenCaseFiles } from "./casefile";
import { dealCaseFile, type CaseFileDeal } from "@/app/(dashboard)/practice/detective/casefile-actions";
import { emptyState, finishLesson, istToday, type LearnState, type Payout } from "@/lib/learn/engine";
import { historyFor, noteAnswer, useHistoryPrefetch } from "@/lib/history/client";
import type { CaseMark } from "@/lib/cases/fresh";
import type { ProgressSnapshot } from "@/lib/cases/progress";
import { clearCaseProgress, saveCaseProgress, useCaseProgress } from "@/lib/cases/progress-client";
import { RecycleNote } from "@/components/cases/case-mark";
import { CLUES, FAMILIES, HINT_COST, HINTS, hintLoss, POINTS, WRONG_PENALTY, type ClinicReveal, type DealtRound, type Family } from "@/lib/learn/detective-rules";
import { dealDetective, detectiveAllClues, detectiveClue, detectiveGuess, detectiveHint, type DealResult } from "@/app/(dashboard)/practice/detective/actions";
import { conceptById } from "@/lib/learn/concepts";
import { initLearnStore, setLearnState, useLearnState } from "@/lib/learn/store";
import { haptic } from "@/lib/haptics";
import { cn } from "@/lib/utils";
import { LearnLink } from "@/lib/games/ui/learn-link";
import { ProgressLine, primaryButton, quietButton, textButton } from "@/components/ds/parts";
import { PendingRing } from "@/components/ds/save";
import { ThumbBar } from "@/components/mobile/thumb-bar";
import { ChangeTopic, type TopicGroup } from "@/components/play/change-topic";
import { SrStatus } from "@/components/play/feedback";
import { RoundEnd } from "@/components/play/round-end";
import { useReaction } from "@/components/reactions/use-reaction";
import { BothLines } from "./both-lines";
import { Kbd, useHotkeys } from "@/lib/games-sims/ui/kit";
import { clueOpens } from "@/lib/hints/rules";

const EMPTY = emptyState();
const FAIL = "Connection lost. Try again.";

function roll() {
  return Math.random();
}

type Deal = { token: string; run: string; rounds: DealtRound[]; marks?: CaseMark[]; recycled?: boolean };
/** A run left half-way: the case and the clue reached (saved progress, src/lib/cases). */
type SavedRun = { family: Family; game: Deal; r: number; opened: string[]; wrong: string[]; solved: null | { gained: number; correct: boolean; answer: string; clinic?: ClinicReveal }; score: number; answers: { id: string; correct: boolean; name?: string }[]; tips?: string[] };
const RUN = "run";

/** Keys 1 to 4 make a guess (desktop). Its own component so the keys follow the case on screen. */
function GuessKeys({ options, onGuess, enabled }: { options: readonly string[]; onGuess: (id: string) => void; enabled: boolean }) {
  useHotkeys(Object.fromEntries(options.slice(0, 9).map((id, k) => [String(k + 1), () => onGuess(id)])), enabled);
  return null;
}

const nameOf = (id: string) => conceptById(id)?.term ?? id;
const usable = (s: SavedRun | null | undefined): s is SavedRun => !!s && !!s.game && Array.isArray(s.game.rounds) && s.game.rounds.length > 0 && Number.isInteger(s.r) && s.r < s.game.rounds.length && Array.isArray(s.opened) && s.opened.length > 0;
const gameOf = (d: Extract<DealResult, { ok: true }>): Deal => ({ token: d.token, run: d.run, rounds: d.rounds, marks: d.marks, recycled: d.recycled });

/**
 * Guess from clues. Opens on a case: the run left half way, or a new one
 * (`first`, dealt with the page). A full case file is in the Change topic
 * sheet.
 */
export function Detective({ serverState, save, progress: serverProgress, first, family: firstFamily = "all" }: { serverState: LearnState | null; save: (s: LearnState) => Promise<unknown>; progress?: ProgressSnapshot; /** The run dealt with the page. */ first?: DealResult; family?: Family }) {
  initLearnStore(serverState, save);
  const state = useLearnState(serverState ?? EMPTY);
  const [game, setGame] = React.useState<Deal | null>(first?.ok ? gameOf(first) : null);
  const [r, setR] = React.useState(0);
  /** The clues opened in this round (their text comes from the server one at a time). */
  const [opened, setOpened] = React.useState<string[]>(first?.ok ? [first.rounds[0].clue] : []);
  const [wrong, setWrong] = React.useState<string[]>([]);
  const [solved, setSolved] = React.useState<SavedRun["solved"]>(null);
  const [score, setScore] = React.useState(0);
  const [answers, setAnswers] = React.useState<SavedRun["answers"]>([]);
  const [result, setResult] = React.useState<Payout | null>(null);
  const reaction = useReaction();
  const [family, setFamily] = React.useState<Family>(firstFamily);
  /** This round's guided hints opened so far (the first is free). */
  const [tips, setTips] = React.useState<string[]>([]);
  /** After a round ends: every clue, once the student asks to see the others. */
  const [rest, setRest] = React.useState<string[] | null>(null);
  const [error, setError] = React.useState<string | null>(first && !first.ok ? first.error : null);
  const [busy, setBusy] = React.useState(false);
  /** The guess on its way to the server: it fills at once. */
  const [sent, setSent] = React.useState<string | null>(null);
  /** What the last wrong guess is, so it is clear why it does not fit. */
  const [whyNot, setWhyNot] = React.useState<string | null>(null);
  /** Case files: one full investigation instead of a run of clue cases. */
  const [files, setFiles] = React.useState<Extract<CaseFileDeal, { ok: true }> | null>(null);
  useHistoryPrefetch("detective");
  const progress = useCaseProgress("detective", serverProgress);
  const saved = progress.get<SavedRun>(RUN);
  // Keep the run's place saved once something is done in it.
  const begun = r > 0 || opened.length > 1 || wrong.length > 0 || solved !== null;
  React.useEffect(() => {
    if (!game || result || !begun) return;
    saveCaseProgress("detective", RUN, { family, game, r, opened, wrong, solved, score, answers, tips } satisfies SavedRun);
  }, [game, result, begun, family, r, opened, wrong, solved, score, answers, tips]);
  /** One server call at a time, so a double tap can't count an answer twice. */
  const inflight = React.useRef(false);

  async function call<T>(fn: () => Promise<T>): Promise<T | null> {
    if (inflight.current) return null;
    inflight.current = true;
    setBusy(true);
    setError(null);
    try {
      return await fn();
    } catch {
      setError(FAIL);
      return null;
    } finally {
      inflight.current = false;
      setBusy(false);
    }
  }

  async function start(f = family) {
    setFamily(f);
    // This browser's copy of what was done goes with the request (it counts when the server has none).
    const d = await call(() => dealDetective(f, [...historyFor("detective").keys()].slice(0, 200)));
    if (!d) return;
    if (!d.ok) return setError(d.error);
    reaction.reset();
    setGame(gameOf(d));
    setR(0);
    setOpened([d.rounds[0].clue]);
    setWrong([]);
    setWhyNot(null);
    setSolved(null);
    setTips([]);
    setRest(null);
    setScore(0);
    setAnswers([]);
    setResult(null);
  }

  /** Carry on a run where it was left: the same case, the same clues open. */
  function resume(s: SavedRun) {
    setFamily(s.family);
    setGame(s.game);
    setR(s.r);
    setOpened(s.opened);
    setWrong(Array.isArray(s.wrong) ? s.wrong : []);
    setSolved(s.solved ?? null);
    setTips(Array.isArray(s.tips) ? s.tips : []);
    setRest(null);
    setScore(Number(s.score) || 0);
    setAnswers(Array.isArray(s.answers) ? s.answers : []);
    setResult(null);
  }

  // Once, when the page opens: back to the case left half way, unless one kind was asked for.
  const opening = React.useRef(false);
  const open = React.useEffectEvent(() => {
    if (opening.current) return;
    opening.current = true;
    if (firstFamily === "all" && usable(saved)) resume(saved);
    else if (!first) void start();
  });
  // eslint-disable-next-line react-hooks/set-state-in-effect -- runs once: the saved round is only known in the browser
  React.useEffect(() => open(), []);

  async function openFile() {
    const d = await call(() => dealCaseFile(seenCaseFiles()));
    if (!d) return;
    if (!d.ok) return setError(d.error);
    setFiles(d);
  }

  if (files) return <CaseFilePlayer serverState={serverState} save={save} first={files} onBack={() => setFiles(null)} />;

  const groups: TopicGroup[] = [{ choices: FAMILIES.map((f) => ({ id: f.id, label: f.label, line: f.line, on: f.id === family })) }, { title: "Longer cases", choices: [{ id: "file", label: "A full case file", line: "Open the documents you choose, then name it." }] }];
  const change = <ChangeTopic now={FAMILIES.find((f) => f.id === family)?.label} groups={groups} onPick={(id) => void (id === "file" ? openFile() : start(id as Family))} />;
  const errorLine = error ? (
    <p role="alert" className="rounded-[var(--ds-radius)] bg-status-alert-bg px-4 py-3 type-small font-semibold text-status-alert-fg">
      {error}
    </p>
  ) : null;

  if (result) return <RoundEnd right={answers.filter((a) => a.correct).length} total={answers.length} missed={answers.flatMap((a, i) => (a.correct ? [] : [{ prompt: game?.rounds[i]?.clue ?? "", answer: a.name ?? nameOf(a.id) }]))} againLabel="New cases" onAgain={() => void start()} busy={busy} error={errorLine} change={change} />;

  if (!game) {
    return (
      <div className="flex flex-col gap-5">
        {errorLine}
        {busy || !error ? (
          <p role="status" className="flex items-center gap-2 type-body text-muted-foreground">
            <PendingRing delayMs={0} /> Finding a case
          </p>
        ) : (
          <button type="button" onClick={() => void start()} className={cn(primaryButton, "w-full sm:w-fit")}>
            New cases
          </button>
        )}
      </div>
    );
  }

  const deal = game;
  const round = deal.rounds[r];
  const clues = opened.length;
  const answer = solved ? conceptById(solved.answer) : undefined;
  const label = (id: string) => round.names?.[round.options.indexOf(id)] ?? nameOf(id);

  async function nextClue() {
    if (clues >= CLUES || solved) return;
    const res = await call(() => detectiveClue(deal.token, r, clues + 1));
    if (!res) return;
    if (!res.ok) return setError(res.error);
    setOpened((o) => (o.length === clues ? [...o, res.clue] : o));
  }

  async function guess(id: string) {
    if (solved || wrong.includes(id)) return;
    const final = clues >= CLUES;
    setSent(id);
    haptic("tap");
    const res = await call(() => detectiveGuess(deal.token, r, id, final));
    setSent(null);
    if (!res) return;
    if (!res.ok) return setError(res.error);
    setWhyNot(res.whyNot ?? null);
    if (res.right && res.answer) {
      // The first hint is free; each later one takes 5 points.
      const gained = Math.max(0, POINTS[clues - 1] - wrong.length * WRONG_PENALTY - hintLoss(tips.length));
      haptic("success");
      setScore((x) => x + gained);
      setSolved({ gained, correct: true, answer: res.answer, ...(res.clinic ? { clinic: res.clinic } : {}) });
      const ok = wrong.length === 0 && tips.length < 2;
      setAnswers((a) => [...a, { id: res.item ?? res.answer!, correct: ok, name: label(res.answer!) }]);
      // The server wrote the answer history with the guess; this keeps the browser copy in step.
      noteAnswer("detective", res.item ?? res.answer, ok, { server: false });
      // Solved after a wrong guess or a hint: right, but only partly.
      reaction.onAnswer(true, { partial: wrong.length > 0 || tips.length >= 2 });
      return;
    }
    haptic("warning");
    setWrong((w) => [...w, id]);
    if (!final) {
      // A wrong guess opens the next clue.
      const c = await call(() => detectiveClue(deal.token, r, clues + 1));
      if (c?.ok) setOpened((o) => (o.length === clues ? [...o, c.clue] : o));
      return;
    }
    if (!res.answer) return setError(FAIL);
    setSolved({ gained: 0, correct: false, answer: res.answer, ...(res.clinic ? { clinic: res.clinic } : {}) });
    setAnswers((a) => [...a, { id: res.item ?? res.answer!, correct: false, name: label(res.answer!) }]);
    noteAnswer("detective", res.item ?? res.answer, false, { server: false });
    reaction.onAnswer(false);
  }

  async function takeHint() {
    if (solved || tips.length >= HINTS) return;
    const res = await call(() => detectiveHint(deal.token, r, tips.length + 1));
    if (!res) return;
    if (!res.ok) return setError(res.error);
    setTips((t) => (t.length === tips.length ? [...t, res.hint] : t));
  }

  async function showRest() {
    if (rest) return setRest(null);
    const res = await call(() => detectiveAllClues(deal.token, r));
    if (!res) return;
    if (!res.ok) return setError(res.error);
    setRest(res.clues);
  }

  function nextRound() {
    if (r + 1 < deal.rounds.length) {
      setR(r + 1);
      setOpened([deal.rounds[r + 1].clue]);
      setWrong([]);
      setWhyNot(null);
      setSolved(null);
      setTips([]);
      setRest(null);
      return;
    }
    const { state: done, payout } = finishLesson(state, { lessonId: "detective", kind: "detective", answers, maxCombo: 0, bonusXp: score }, istToday(), roll());
    setLearnState(done);
    setResult(payout);
    clearCaseProgress("detective", RUN);
  }

  const lastWrong = wrong.length ? label(wrong[wrong.length - 1]) : null;
  const worth = Math.max(0, POINTS[clues - 1] - wrong.length * WRONG_PENALTY - hintLoss(tips.length));
  return (
    <div className={cn("flex flex-col gap-5", busy && !sent && "opacity-60 transition-opacity duration-[var(--ds-state)]")}>
      <GuessKeys options={round.options} onGuess={(id) => void guess(id)} enabled={!solved && !busy} />
      {/* Screen readers hear a wrong guess and each newly opened clue. */}
      <SrStatus>{!solved && lastWrong && !whyNot ? `Not ${lastWrong}.` : ""}</SrStatus>
      <SrStatus>{!solved && clues > 1 ? `Clue ${clues}: ${opened[clues - 1] ?? ""}` : ""}</SrStatus>
      {deal.recycled && r === 0 && clues === 1 && !solved ? <RecycleNote /> : null}
      <div className="flex min-w-0 items-center gap-3">
        <div className="min-w-0 flex-1">
          <p className="mb-1.5 flex items-baseline justify-between gap-2 type-small text-muted-foreground">
            <span className="font-semibold text-foreground">Case {r + 1}</span>
            <span className="tabular-nums">{score} points</span>
          </p>
          <ProgressLine pct={((r + (solved ? 1 : 0)) / deal.rounds.length) * 100} label={`Case ${r + 1} of ${deal.rounds.length}`} size="sm" />
        </div>
        {change}
      </div>

      {round.picture ? <p className="ds-reveal rounded-[var(--ds-radius)] bg-[var(--ds-tint)] px-4 py-3.5 type-body [overflow-wrap:anywhere]">{round.picture}</p> : null}

      <ol className="flex flex-col gap-2" aria-label="Clues">
        {(rest ?? opened).map((text, k) => (
          <li key={`${r}-${k}`} className={cn("ds-reveal flex items-start gap-3 rounded-[var(--ds-radius)] border-[1.5px] border-[var(--ds-card-line)] bg-card p-4", k >= clues && "opacity-70")}>
            <span aria-hidden className="grid size-7 shrink-0 place-items-center rounded-full bg-foreground type-caption font-bold text-background">
              {k + 1}
            </span>
            <span className="min-w-0 flex-1 type-body font-medium [overflow-wrap:anywhere]">{text}</span>
          </li>
        ))}
      </ol>
      {errorLine}

      {!solved ? (
        <>
          <div className="flex flex-wrap items-baseline justify-between gap-x-3">
            <h2 className="type-h3">{round.noHints ? "What would you put first?" : "What is it?"}</h2>
            <p className="type-small text-muted-foreground tabular-nums">{worth} points now</p>
          </div>
          <div role="group" aria-label="Your guess" className="grid gap-2.5 sm:grid-cols-2">
            {round.options.map((id, k) => {
              const isWrong = wrong.includes(id);
              return (
                <button
                  key={id}
                  type="button"
                  disabled={isWrong || busy}
                  aria-busy={sent === id}
                  data-answer={isWrong ? "wrong" : undefined}
                  onClick={() => void guess(id)}
                  className={cn(
                    "ds-press flex min-h-14 min-w-0 items-center gap-3 rounded-[var(--ds-radius)] border-[1.5px] border-[var(--ds-card-line)] bg-card px-4 py-3 text-left type-body font-medium outline-none transition-[border-color,background-color] duration-[var(--ds-state)] ease-[var(--ds-ease)] enabled:hover:border-foreground focus-visible:ring-2 focus-visible:ring-ring",
                    sent === id && "border-foreground bg-[var(--ds-tint)]",
                    isWrong && "bg-status-alert-bg text-status-alert-fg line-through",
                  )}
                >
                  <span className="min-w-0 flex-1 [overflow-wrap:anywhere]">{label(id)}</span>
                  {isWrong ? (
                    <span className="sr-only"> (not this one)</span>
                  ) : (
                    <span aria-hidden>
                      <Kbd>{k + 1}</Kbd>
                    </span>
                  )}
                </button>
              );
            })}
          </div>
          {lastWrong && whyNot ? (
            <p role="status" className="ds-reveal rounded-[var(--ds-radius)] bg-[var(--ds-tint)] px-4 py-3 type-small [overflow-wrap:anywhere]">
              <span className="font-bold">Not {lastWrong}. </span>
              {whyNot}
            </p>
          ) : null}
          {tips.map((t, i) => (
            <p key={i} role="status" className="rounded-[var(--ds-radius)] bg-status-info-bg px-4 py-3 type-small text-status-info-fg">
              <span className="font-bold">Hint {i + 1}. </span>
              {t}
            </p>
          ))}
          <div className="flex flex-wrap items-center gap-x-5 gap-y-1">
            {clues < CLUES && clueOpens(clues + 1, false) ? (
              <button type="button" disabled={busy} onClick={() => void nextClue()} className={quietButton}>
                Next clue <span className="font-normal text-muted-foreground">(minus 10)</span>
              </button>
            ) : clues < CLUES ? (
              <p className="type-small text-muted-foreground">Make a guess to open clue {clues + 1}.</p>
            ) : null}
            {!round.noHints && tips.length < HINTS ? (
              <button type="button" disabled={busy} onClick={() => void takeHint()} className={textButton}>
                {tips.length ? "Another hint" : "Show a hint"} <span className="font-normal text-muted-foreground">({HINT_COST[tips.length] ? `minus ${HINT_COST[tips.length]}` : "free"})</span>
              </button>
            ) : null}
          </div>
        </>
      ) : (
        <div className="ds-reveal flex flex-col gap-3 rounded-[var(--ds-radius)] bg-[var(--ds-tint)] p-4">
          <div role="status" className="flex flex-col gap-2 type-body [overflow-wrap:anywhere]">
            <p className={cn("w-fit type-h3", solved.correct && "ds-pop")}>{solved.correct ? `Right, +${solved.gained}` : "Not this time"}</p>
            <p>
              <span className="font-semibold">It is {label(solved.answer)}. </span>
              {answer ? <BothLines plain={answer.student} sheet={answer.clinician} /> : solved.clinic?.lesson}
            </p>
            {!solved.correct && lastWrong && whyNot ? (
              <p>
                <span className="font-semibold">Why not {lastWrong}? </span>
                {whyNot}
              </p>
            ) : null}
            {solved.clinic ? (
              <>
                <p>
                  <span className="font-semibold">What to think of, in order: </span>
                  {solved.clinic.list.join(", then ")}.
                </p>
                <p>
                  <span className="font-semibold">What to ask next: </span>
                  {solved.clinic.next}
                </p>
              </>
            ) : null}
          </div>
          <div className="flex flex-wrap items-center gap-x-5">
            {answer ? <LearnLink topic={answer.term} className="text-current" /> : null}
            {clues < CLUES ? (
              <button type="button" disabled={busy} aria-expanded={rest !== null} onClick={() => void showRest()} className={textButton}>
                {rest ? "Hide the other clues" : "Show the other clues"}
              </button>
            ) : null}
          </div>
          <AskHere key={r} place={{ at: "case", page: "Guess from clues", q: { key: questionKey("detective", round.clue), text: opened.join(" "), right: label(solved.answer), pick: solved.correct ? label(solved.answer) : (lastWrong ?? undefined) } }} />
          <ThumbBar label="Next step">
            <button type="button" autoFocus onClick={nextRound} className={cn(primaryButton, "w-full")}>
              {r + 1 < deal.rounds.length ? "Next case" : "See how you did"} <ArrowRight className="size-5" aria-hidden />
            </button>
          </ThumbBar>
        </div>
      )}
    </div>
  );
}
