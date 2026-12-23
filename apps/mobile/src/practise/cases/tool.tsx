import { useLocalSearchParams } from "expo-router";
import { Check } from "lucide-react-native";
import * as React from "react";
import { AppState, Pressable, View } from "react-native";

import { Button, Field, ProgressLine, QuietEmpty, Row, RowList, T } from "@/ds";
import { haptic } from "@/lib/haptics";
import { Press, Swap } from "@/motion";
import { Rich } from "@/study/rich";
import { fonts, layout, space, useTheme } from "@/theme";
import { clinicExpertPart, noteAnswers, saveCase, sendRecord, useTool } from "../api";
import type { CaseMark, PractiseRecordKind } from "../contract";
import { formatDomainKey } from "../tools/mse";
import { API_TOOL, arrange, buildDefs, clinicKey, countsRight, grade, HISTORY_TOOL, PROGRESS_TOOL, recordsFor, type Def } from "../tools/engine";
import { useOsceLater } from "../tools/osce-later";
import { isDealt, ROUND_SLOT, savedRound } from "../tools/wwyd-round";
import { WwydRound } from "./wwyd";
import { Feel, Flip, Rise, Stagger } from "../fx";
import { caseTool } from "../catalog";
import { EndPanel, EndThumb, FrameError, FrameLoading, GameFrame, HudLine, HudWord, StepStrip, Verdict } from "../frame";
import { say } from "../say";
import { type Ticker, useTick, useTicker } from "../ticker";
import { keyFromReveal, stepFromPick } from "../player/adapt";
import { useStepPlay } from "../player/step";
import type { Step } from "../player/types";
import { CaseStone } from "../player/parts";
import { markWord, Story, Tag, Tile, TileTick, AnswerRow } from "../parts";
import type { ToolId, ToolReveal, ToolStep } from "../types";

const HOW: Record<ToolId, string[]> = {
  wwyd: ["A patient says something hard. Choose what you would say or do.", "Each choice has a consequence. There is a best one, an acceptable one and one that harms."],
  "say-it": ["Read what the family or patient says in everyday words.", "Pick the word you would write in the case sheet."],
  judgment: ["You have a working diagnosis. A new fact arrives.", "Say how it changes the odds, from much less likely to much more likely. You are scored against a panel of clinicians."],
  ethics: ["A situation with a legal or ethical catch.", "Choose what to do, then read the law behind it."],
  landmark: ["Read a famous case: what was believed then, and what holds up now.", "Then answer a few questions about it."],
  osce: ["One task, out loud, against the clock. Start the clock and say it as if the patient is there.", "When the time is up, tick what you covered. The items worth two count most.", "Then give your overall call. It is saved for your own history."],
  "two-minute": ["A patient, a few lines, two minutes.", "Pick the most likely diagnosis before the clock runs out."],
  formulation: ["Sort each factor into the 5Ps: presenting, predisposing, precipitating, perpetuating, protective.", "Some factors belong nowhere: leave them out.", "Then write the story in your own words and compare it with the model."],
  "out-of-depth": ["A case that may be beyond your scope.", "Decide what to do first, and who else needs to know."],
  "weak-spots": ["Questions picked from what you miss most.", "One at a time; the why comes after each."],
  "mse-trainer": ["Level 1: describe what you see and hear, with no labels.", "Level 2: pick the words for each domain.", "Level 4: the full MSE of one case in ten minutes, scored per domain.", "The small things: moments novices miss. Say what it means, then reveal the read."],
};

/** A stand-in while the open step is not a "pick one" (the player then draws nothing). */
const NO_READ: ToolStep = { n: 0, kind: "read", title: "", body: "" };
const NO_STEP: Step = { id: "none", kind: "single", prompt: "", options: [], hints: [] };

/** Milliseconds since `t` (an event-time read, never during render). */
const since = (t: number) => Date.now() - t;

/** One shuffle seed per app session: a case keeps its option order while it is open. */
const SEED = String(Math.floor(Math.random() * 1e9));

/**
 * A case tool opens straight on the next case (half way first, then the
 * first not done). Its cases are behind a small All cases link; a tool with
 * one case has no list at all.
 */
export function ToolCaseScreen({ tool }: { tool: ToolId }) {
  const entry = caseTool(tool);
  const params = useLocalSearchParams<{ item?: string; topic?: string; note?: string }>();
  const q = useTool(API_TOOL[tool]);
  const title = entry?.title ?? q.data?.title ?? "Practice";
  const list = React.useMemo(() => (q.data ? arrange(buildDefs(tool, q.data.data, SEED), q.data.cases) : null), [q.data, tool]);
  if (q.isError && q.data === undefined) return <FrameError title={title} error={q.error} onRetry={() => void q.refetch()} />;
  if (!list || !q.data) return <FrameLoading title={title} />;
  const howTo = q.data.howTo.length ? q.data.howTo : HOW[tool];
  // Newer servers deal and grade What would you do there: no cases on the phone.
  if (tool === "wwyd" && isDealt(q.data.data)) return <WwydRound key={`${params.topic ?? ""}|${params.note ?? ""}|${params.item ?? ""}`} saved={savedRound(q.data.cases)} ask={{ ...(params.topic ? { topic: params.topic } : {}), ...(params.note ? { noteId: params.note } : {}), ...(params.item && params.item !== ROUND_SLOT ? { item: params.item } : {}) }} />;
  return <ToolCases tool={tool} title={title} line={entry?.line ?? ""} howTo={howTo} list={list} records={q.data.records} recycleLine={q.data.cases?.recycleLine ?? null} first={params.item ?? null} />;
}

/** Holds which case is open. The next case is chosen once, when the tool opens, so a refresh never swaps it. */
function ToolCases({ tool, title, line, howTo, list, records, recycleLine, first }: { tool: ToolId; title: string; line: string; howTo: string[]; list: { def: Def; mark: CaseMark | null }[]; records: PractiseRecordKind[]; recycleLine: string | null; first: string | null }) {
  const [item, setItem] = React.useState<string | null>(() => first ?? (list.find((i) => i.mark === "started") ?? list.find((i) => i.mark !== "done") ?? list[0])?.def.id ?? null);
  const [nonce, setNonce] = React.useState(0);
  const def = item ? list.find((x) => x.def.id === item)?.def : null;
  const many = list.length > 1;
  if (def) return <ToolRun key={`${def.id}-${nonce}`} tool={tool} def={def} howTo={howTo} records={records} browse={many ? () => setItem(null) : null} again={() => setNonce((n) => n + 1)} />;
  return <ToolPicker tool={tool} title={title} line={line} howTo={howTo} list={list} recycleLine={recycleLine} onPick={setItem} />;
}

/** All cases of one tool: a dot for new, a tick for done, the word for half way and this week in the meta line. */
function ToolPicker({ tool, title, line, howTo, list, recycleLine, onPick }: { tool: ToolId; title: string; line: string; howTo: string[]; list: { def: Def; mark: CaseMark | null }[]; recycleLine: string | null; onPick: (id: string) => void }) {
  return (
    <GameFrame testID={`tool-${tool}`} title="" howTo={howTo}>
      <View style={{ gap: space[2], paddingTop: space[4] }}>
        <T v={title.length > 22 ? "h1" : "display"}>{title}</T>
        <T tone="muted">{line}</T>
        {recycleLine ? (
          <T v="small" tone="link">
            {recycleLine}
          </T>
        ) : null}
      </View>
      {list.length ? (
        <Stagger>
          <RowList>
            {list.map(({ def, mark }) => (
              <Row key={def.id} testID={`tool-item-${def.id}`} title={def.title} meta={(mark === "started" || mark === "week" ? [markWord(mark), def.line] : [def.line]).filter(Boolean).join(" · ") || undefined} trailing={mark ? <Tag tag={mark} /> : undefined} onPress={() => onPick(def.id)} />
            ))}
          </RowList>
        </Stagger>
      ) : (
        <QuietEmpty sketch="tick" title={tool === "weak-spots" ? "No weak spots yet" : "Nothing here yet"} body={tool === "weak-spots" ? "Do a practice interview first. Your drill is made from what you miss there." : "New cases are on their way."} testID="tool-empty" />
      )}
    </GameFrame>
  );
}

function ToolRun({ tool, def, howTo, records, browse, again }: { tool: ToolId; def: Def; howTo: string[]; records: PractiseRecordKind[]; browse: (() => void) | null; again: () => void }) {
  const entry = caseTool(tool);
  const [at, setAt] = React.useState(def.start ?? 0);
  const [reveal, setReveal] = React.useState<ToolReveal | null>(null);
  const [marks, setMarks] = React.useState<("ok" | "miss" | null)[]>([]);
  const [scores, setScores] = React.useState<number[]>([]);
  const [picked, setPicked] = React.useState<unknown>(null);
  const [done, setDone] = React.useState(false);
  // A split Two-minute clinic case: the expert side is asked for after the answer, and its lesson is the take-away.
  const [asking, setAsking] = React.useState(false);
  const [takeaway, setTakeaway] = React.useState<string | null>(null);
  // Its topic often names the diagnosis: the case shows as "Case 12" until the answer, then by its topic.
  const [named, setNamed] = React.useState<string | null>(null);
  const caseTitle = named ?? def.title;
  const answers = React.useRef<{ step: number; answer: unknown; ms: number }[]>([]);
  const shownAt = React.useRef(0);
  React.useEffect(() => {
    shownAt.current = Date.now();
  }, [at]);
  const title = entry?.title ?? "Practice";
  // A split OSCE station: its after-part is fetched once the clock and the checklist are done.
  const later = useOsceLater(def, at >= 1);
  const steps = later.steps.length ? [...def.steps, ...later.steps] : def.steps;
  const leaving = React.useRef(false);
  const key = steps[at];
  const total = steps.length;
  const graded = steps.filter((k) => k.pub.kind !== "read" && !k.selfCheck).length;
  const pct = scores.length ? Math.round((scores.reduce((a, b) => a + b, 0) / scores.length) * 100) : 100;

  const step: ToolStep = key?.pub ?? NO_READ;

  const finish = () => {
    const ptool = PROGRESS_TOOL[tool];
    if (ptool) saveCase(ptool, def.id, null);
    if (def.id === "small-things") saveCase("mse-small", "walk", null);
    for (const r of recordsFor(tool, def, answers.current, records, Date.now())) sendRecord(r.kind, r.body);
    setDone(true);
  };
  /** Count one answer: the score, the mark on the strip, the answer history. Once per step. */
  const count = (a: unknown, r: ToolReveal) => {
    answers.current.push({ step: at, answer: a, ms: since(shownAt.current) });
    const right = countsRight(r);
    // No stickers or sparks inside a case (docs/DESIGN.md, case player): the verdict carries the result.
    if (!r.selfCheck) setScores((s) => [...s, r.score]);
    else haptic.select();
    setMarks((m) => [...m, r.selfCheck ? null : r.score >= 0.999 ? "ok" : r.score > 0 ? null : "miss"]);
    noteAnswers(HISTORY_TOOL[tool], [{ item: key?.item ?? def.id, correct: right }]);
  };
  const answer = (a: unknown) => {
    if (reveal || !key || asking) return;
    if (step.kind === "read") {
      answers.current.push({ step: at, answer: a, ms: since(shownAt.current) });
      next();
      return;
    }
    if (key.later === "clinic") {
      setAsking(true);
      void clinicExpertPart(def.id)
        .catch(() => null)
        .then((part) => {
          const filled = clinicKey(key, part);
          setTakeaway(filled.takeaway);
          setNamed(filled.title);
          const r = grade(filled.key, a);
          setAsking(false);
          setPicked(a);
          setReveal(r);
          count(a, r);
        });
      return;
    }
    const r = grade(key, a);
    setPicked(a);
    setReveal(r);
    count(a, r);
  };
  const next = () => {
    setReveal(null);
    setPicked(null);
    first.current = null;
    if (at + 1 >= total && later.pending) {
      // The after-station steps are still on their way: carry on when they come (or finish without them).
      if (leaving.current) return;
      leaving.current = true;
      void later.ready().then((extra) => {
        leaving.current = false;
        if (extra.length) setAt(at + 1);
        else finish();
      });
    } else if (at + 1 >= total) finish();
    else {
      // The small things walk keeps its place, as the website's (saveCaseProgress("mse-small", "walk", { at })).
      const walk = steps[at + 1]?.raw?.walk;
      if (def.id === "small-things" && typeof walk === "string") saveCase("mse-small", "walk", { at: walk });
      setAt(at + 1);
    }
  };
  const nextLabel = at + 1 < total || later.pending ? (step.kind === "moment" ? "Next observation" : "Next") : "Finish the case";
  // "Pick one" steps play in the shared player: choose, Check, the verdict rises, then every option's reason.
  const isPick = step.kind === "pick";
  const first = React.useRef<number | null>(null);
  const player = useStepPlay({
    step: isPick ? { ...stepFromPick(`${def.id}-${at}`, step.ask, step.options), hints: key?.hints ?? [] } : NO_STEP,
    resetKey: `${def.id}-${at}`,
    ids: { option: "tool-option", next: "tool-next" },
    seed: at,
    nextLabel,
    win: at + 1 >= total && !later.pending,
    onNext: next,
    check: (chosen) => {
      if (!key) return null;
      const j = Number(chosen[0]);
      const r = grade(key, j);
      // The first pick is the one that counts, whatever a second try brings.
      if (first.current === null) {
        first.current = j;
        count(j, r);
      }
      const k = keyFromReveal(isPick ? step.options : [], r, j, tool === "ethics" ? "The law" : "More");
      // Every choice's own result shows after the answer, and the case's take-away on its last step.
      if (key.notes) for (const [i, note] of key.notes.entries()) if (note && k.options[String(i)] && !k.options[String(i)]!.feedback) k.options[String(i)]!.feedback = note;
      // A deep case names four grades: a weak pick reads as weak, not as harmful (the score is unchanged).
      if (key.grades) for (const [i, g] of key.grades.entries()) if (g && k.options[String(i)] && k.options[String(i)]!.grade !== "best" && g !== "best") k.options[String(i)]!.grade = g;
      if (key.learn) k.explanation = { ...k.explanation, concept: key.learn.concept, implication: key.learn.point, commonErrors: key.learn.errors, ...(key.learn.debrief ? { more: { label: "Debrief", text: key.learn.debrief } } : {}) };
      return k;
    },
  });
  if (done || !key) {
    return (
      <GameFrame testID="tool-end" title={caseTitle} thumb={browse ? <EndThumb again={browse} againLabel="Choose another case" extra={{ label: "Do this one again", onPress: again }} /> : <EndThumb again={again} againLabel="Do it again" />}>
        <EndPanel quiet kicker="Case done" score={graded ? `${pct}%` : "Done"} right={graded ? pct : 1} total={graded ? 100 : 1}>
          <Story kicker="Take away">
            <Rich text={takeaway ?? def.takeaway} v="reading" />
          </Story>
        </EndPanel>
      </GameFrame>
    );
  }
  const hud = (
    <View style={{ gap: space[2] }}>
      <StepStrip at={at} total={total} marks={marks} />
      <HudLine
        left={total > 1 ? `${title} · step ${at + 1} of ${total}` : title}
        right={
          browse ? (
            <Press onPress={browse} accessibilityRole="link" accessibilityLabel="All cases" hitSlop={12} scale={0.94} innerStyle={{ minHeight: 32, justifyContent: "center" }} testID="tool-all-cases">
              <HudWord>All cases</HudWord>
            </Press>
          ) : undefined
        }
      />
    </View>
  );
  const intro = def.blocks?.length ? (
    <CaseStone blocks={def.blocks} startFolded={at > 0} />
  ) : def.intro ? (
    <Story kicker={def.setting ?? "The case"}>
      <Rich text={def.intro} v="reading" />
    </Story>
  ) : null;
  return (
    <GameFrame
      testID={`tool-run-${tool}`}
      title={caseTitle}
      howTo={howTo}
      hud={hud}
      confirmLeave={at > 0 || marks.length > 0}
      scrollKey={at}
      peek={isPick && def.blocks?.length ? { label: "The case", content: <CaseStone blocks={def.blocks} foldable={false} testID="peek-case" /> } : null}
      over={isPick ? player.over : undefined}
      thumb={isPick ? player.thumb : reveal ? <Button label={nextLabel} onPress={next} testID="tool-next" /> : undefined}
    >
      {at === 0 || isPick ? intro : null}
      <Swap k={at} dir={1} style={{ gap: space[4] }}>
        {isPick ? (
          player.body
        ) : (
          <>
            <StepView step={step} reveal={reveal} picked={picked} disabled={asking} onAnswer={answer} />
            {reveal ? <RevealBand step={step} reveal={reveal} seed={at} /> : null}
          </>
        )}
      </Swap>
    </GameFrame>
  );
}

function RevealBand({ step, reveal, seed }: { step: ToolStep; reveal: ToolReveal; seed: number }) {
  if (step.kind === "moment") {
    return (
      <View style={{ gap: space[3] }} testID="tool-moment-read">
        <Story kicker="What it means">
          <Rich text={reveal.why} v="reading" />
        </Story>
        {reveal.more ? (
          <Story kicker="The move">
            <Rich text={reveal.more} v="reading" />
          </Story>
        ) : null}
      </View>
    );
  }
  if (step.kind === "rate") {
    return (
      <Rise>
        <T v="bodyStrong" testID="tool-rated">
          {reveal.why}
        </T>
      </Rise>
    );
  }
  if (reveal.domains) return <Lights reveal={reveal} seed={seed} />;
  if (reveal.selfCheck) {
    return (
      <View style={{ gap: space[3] }} testID="tool-compare">
        {reveal.observe ? <ObserveLine o={reveal.observe} /> : null}
        <Story kicker="Compare with yours">
          <Rich text={reveal.why} v="reading" />
          {reveal.more ? <Rich text={reveal.more} v="small" /> : null}
        </Story>
        {reveal.diff ? <DiffWords diff={reveal.diff} /> : null}
      </View>
    );
  }
  const v = reveal.verdict;
  const title = v === "best" ? "Best choice" : v === "ok" ? "Acceptable, not best" : v === "harm" ? "This could harm" : step.kind === "scale" ? (reveal.score >= 1 ? "Same as the panel" : reveal.score > 0 ? "Close to the panel" : "Far from the panel") : undefined;
  const right = v ? v === "best" : reveal.score >= 0.75;
  const pct = step.kind === "buckets" || step.kind === "checklist" ? ` ${Math.round(reveal.score * 100)}% right.` : "";
  return (
    <View style={{ gap: space[3] }}>
      <Verdict right={right} partial={!right && reveal.score > 0} title={title ?? (pct ? `${Math.round(reveal.score * 100)}%` : undefined)} why={reveal.why} seed={seed} />
      {reveal.more ? (
        <Story kicker="The law">
          <Rich text={reveal.more} v="small" />
        </Story>
      ) : null}
    </View>
  );
}

function StepView({ step, reveal, picked, disabled, onAnswer }: { step: ToolStep; reveal: ToolReveal | null; picked: unknown; disabled: boolean; onAnswer: (a: unknown) => void }) {
  const c = useTheme();
  switch (step.kind) {
    case "pick":
      return (
        <View style={{ gap: space[3] }}>
          <Rich text={step.ask} v="h3" />
          {step.options.map((o, j) => (
            <View key={j} style={{ gap: space[1] }}>
              <AnswerRow index={j} text={o} testID={`tool-option-${j}`} disabled={!!reveal || disabled} state={!reveal ? "idle" : reveal.right.includes(j) ? "right" : j === picked ? "wrong" : "dim"} onPress={() => onAnswer(j)} />
              {reveal?.notes?.[j] && !reveal.right.includes(j) ? (
                <T v="small" tone="muted" style={{ paddingHorizontal: space[4] }}>
                  {reveal.notes[j]}
                </T>
              ) : null}
            </View>
          ))}
        </View>
      );
    case "multi":
    case "checklist":
      return <Ticks step={step} reveal={reveal} disabled={disabled} onAnswer={onAnswer} />;
    case "scale":
      return <Scale step={step} reveal={reveal} picked={picked as number | null} disabled={disabled} onAnswer={onAnswer} />;
    case "buckets":
      return <Buckets step={step} reveal={reveal} disabled={disabled} onAnswer={onAnswer} />;
    case "write":
      return <Write step={step} reveal={reveal} busy={disabled} onAnswer={onAnswer} />;
    case "rate":
      return <Rate step={step} reveal={reveal} picked={picked as number | null} onAnswer={onAnswer} />;
    case "fullmse":
      return <FullMse step={step} reveal={reveal} onAnswer={onAnswer} />;
    case "moment":
      return (
        <View style={{ gap: space[3] }}>
          <T v="label" tone="muted">
            {step.skill}
          </T>
          <Flip
            flipped={!!reveal}
            front={
              <View style={{ borderRadius: layout.radiusLg, padding: space[5], backgroundColor: c.card }}>
                <T v="h3">{`\u201c${step.moment}\u201d`}</T>
              </View>
            }
            back={
              <View style={{ borderRadius: layout.radiusLg, padding: space[5], backgroundColor: c.lime }}>
                <T v="h3">{`\u201c${step.moment}\u201d`}</T>
              </View>
            }
          />
          {!reveal ? <Button label="Reveal the read" onPress={() => onAnswer(null)} disabled={disabled} testID="tool-moment-reveal" /> : null}
        </View>
      );
    case "read":
      return (
        <View style={{ gap: space[3] }}>
          <T v="h3">{step.title}</T>
          {step.body.split("\n\n").map((p, k) => (
            <Rich key={k} text={p} v="reading" />
          ))}
          <Button label={step.cta ?? "Go to the questions"} onPress={() => onAnswer(null)} disabled={disabled} testID="tool-read-on" />
        </View>
      );
  }
}

const mmssOf = (left: number) => `${Math.floor(left / 60)}:${String(left % 60).padStart(2, "0")}`;

/** Counts the ticker down a second at a time while `running`, stopping at 0. */
function useCountDown(t: Ticker, running: boolean) {
  React.useEffect(() => {
    if (!running) return;
    const id = setInterval(() => {
      const l = t.get();
      const next = l <= 1 ? 0 : l - 1;
      t.set(next);
      if (next === 0) clearInterval(id);
    }, 1000);
    return () => clearInterval(id);
  }, [running, t]);
}

/**
 * The big clock digits and its bar read the ticker themselves, so a tick
 * redraws them and not the step's options or the text being typed.
 */
function ClockText({ t, label, red, maxScale }: { t: Ticker; label: (left: number) => string; red?: (left: number) => boolean; maxScale?: number }) {
  const c = useTheme();
  const left = useTick(t, (l) => l);
  return (
    <T style={{ fontFamily: fonts.big, fontSize: 32, lineHeight: 40, color: red?.(left) ? c.danger : c.ink }} num maxFontSizeMultiplier={maxScale} accessibilityRole="timer" accessibilityLabel={label(left)}>
      {mmssOf(left)}
    </T>
  );
}
function ClockBar({ t, total }: { t: Ticker; total: number }) {
  const left = useTick(t, (l) => l);
  return <ProgressLine value={(left / total) * 100} height={4} />;
}

/** The clock has run out: one warning bump, and it is said for a screen reader. */
function useTimeUp(up: boolean) {
  React.useEffect(() => {
    if (!up) return;
    haptic.warn();
    say("Time is up");
  }, [up]);
}

function Ticks({ step, reveal, disabled, onAnswer }: { step: Extract<ToolStep, { kind: "multi" | "checklist" }>; reveal: ToolReveal | null; disabled: boolean; onAnswer: (a: unknown) => void }) {
  const items = step.kind === "multi" ? step.options : step.items;
  const [on, setOn] = React.useState<number[]>([]);
  const t = useTicker(step.kind === "checklist" ? step.seconds : 0);
  const [running, setRunning] = React.useState(false);
  useCountDown(t, running);
  const total = step.kind === "checklist" ? Math.max(1, step.seconds || 0) : 1;
  // Redraws this step only when these flip, not every second.
  const out = useTick(t, (l) => l === 0);
  const begun = useTick(t, (l) => l < total);
  useTimeUp(running && out);
  return (
    <View style={{ gap: space[3] }}>
      <Rich text={step.ask} v="h3" />
      {step.kind === "checklist" ? (
        <View style={{ gap: space[2] }}>
          <View style={{ flexDirection: "row", alignItems: "center", justifyContent: "space-between" }}>
            <ClockText t={t} maxScale={1.3} label={(l) => `${l} seconds left`} />
            {!reveal ? <Button kind="quiet" full={false} label={running ? "Pause" : begun ? "Carry on" : "Start the clock"} onPress={() => setRunning((r) => !r)} testID="tool-clock" /> : null}
          </View>
          <ClockBar t={t} total={total} />
        </View>
      ) : null}
      {items.map((t, j) => {
        const ticked = on.includes(j);
        const fair = !!reveal?.notes?.[j];
        const st = !reveal ? (ticked ? "on" : "idle") : reveal.right.includes(j) ? (ticked ? "right" : "wrong") : fair ? (ticked ? "right" : "dim") : ticked ? "wrong" : "dim";
        return (
          <Tile key={j} testID={`tool-tick-${j}`} state={st} disabled={!!reveal || disabled} accessibilityLabel={`${t}${ticked ? ", ticked" : ""}${reveal?.notes?.[j] ? `. ${reveal.notes[j]}` : ""}`} onPress={() => setOn((o) => (o.includes(j) ? o.filter((x) => x !== j) : [...o, j]))}>
            <TileTick ticked={ticked} text={t} note={reveal?.notes?.[j]} />
          </Tile>
        );
      })}
      {!reveal ? <Button label={step.kind === "checklist" ? "I'm done" : "Check"} disabled={disabled || (step.kind === "multi" && !on.length)} onPress={() => { setRunning(false); onAnswer([...on].sort((a, b) => a - b)); }} testID="tool-submit" /> : null}
    </View>
  );
}

function Scale({ step, reveal, picked, disabled, onAnswer }: { step: Extract<ToolStep, { kind: "scale" }>; reveal: ToolReveal | null; picked: number | null; disabled: boolean; onAnswer: (a: unknown) => void }) {
  const c = useTheme();
  return (
    <View style={{ gap: space[4] }}>
      <View style={{ gap: space[1] }}>
        <T v="label" tone="muted">
          If you were thinking
        </T>
        <T v="h3">{step.hypothesis}</T>
      </View>
      <View style={{ gap: space[1] }}>
        <T v="label" tone="muted">
          And then you learn
        </T>
        <T v="reading">{step.fact}</T>
      </View>
      <T v="bodyStrong">{step.ask}</T>
      <View style={{ flexDirection: "row", gap: space[1] }} accessibilityRole="radiogroup">
        {step.labels.map((l, j) => {
          const right = reveal?.right.includes(j);
          const mine = picked === j;
          return (
            <Pressable
              key={j}
              accessibilityRole="radio"
              accessibilityLabel={l}
              accessibilityState={{ selected: mine }}
              disabled={!!reveal || disabled}
              onPress={() => {
                haptic.select();
                onAnswer(j);
              }}
              testID={`tool-scale-${j}`}
              style={({ pressed }) => ({ flex: 1, minHeight: 88, paddingVertical: space[2], paddingHorizontal: 2, alignItems: "center", justifyContent: "center", gap: space[1], borderRadius: layout.radius, backgroundColor: right ? c.lime : mine && reveal ? c.missBg : mine ? c.ink : pressed ? c.tint : "transparent" })}
            >
              <T maxFontSizeMultiplier={1.2} style={{ fontFamily: fonts.bold, fontSize: 18, lineHeight: 22, color: mine && !reveal ? c.bg : right ? c.onLime : c.ink }}>{["-2", "-1", "0", "+1", "+2"][j]}</T>
              {/* Five boxes share one row: the words stop growing at 1.2x so "likely" never breaks mid-word. */}
              <T v="caption" center maxFontSizeMultiplier={1.2} style={{ color: mine && !reveal ? c.bg : right ? c.onLime : c.ink }}>
                {l}
              </T>
            </Pressable>
          );
        })}
      </View>
    </View>
  );
}

function Buckets({ step, reveal, disabled, onAnswer }: { step: Extract<ToolStep, { kind: "buckets" }>; reveal: ToolReveal | null; disabled: boolean; onAnswer: (a: unknown) => void }) {
  const c = useTheme();
  const [put, setPut] = React.useState<(number | null)[]>(() => step.items.map(() => null));
  const [at, setAt] = React.useState(0);
  const all = put.every((p) => p !== null);
  return (
    <View style={{ gap: space[3] }}>
      <T v="h3">{step.ask}</T>
      <T v="small" tone="muted" num>
        {put.filter((p) => p !== null).length} of {step.items.length} sorted
      </T>
      {step.items.map((t, i) => {
        const open = !reveal && at === i;
        const right = reveal?.right[i];
        const ok = reveal ? put[i] === right : null;
        return (
          <View key={i} style={{ gap: space[2], borderTopWidth: 1, borderColor: c.hairline, paddingTop: space[3] }}>
            <Press scale={0.97} accessibilityRole="button" accessibilityLabel={`${t}. ${reveal ? (ok ? `${step.buckets[right!]}, right` : `It is ${step.buckets[right!]}`) : put[i] !== null ? step.buckets[put[i]!] : "Not sorted"}`} accessibilityState={{ expanded: open }} onPress={() => setAt(i)} disabled={!!reveal} testID={`tool-item-${i}`} innerStyle={{ minHeight: layout.target, justifyContent: "center" }}>
              <T v="bodyStrong" tone={ok === false ? "danger" : "ink"}>
                {t}
              </T>
              <T v="small" tone={put[i] !== null ? "link" : "muted"}>
                {reveal ? (ok ? step.buckets[right!] : `${put[i] !== null ? step.buckets[put[i]!] : "Not sorted"}: it is ${step.buckets[right!]}`) : put[i] !== null ? step.buckets[put[i]!] : "Tap to sort"}
              </T>
            </Press>
            {open ? (
              <View style={{ flexDirection: "row", flexWrap: "wrap", gap: space[2] }}>
                {step.buckets.map((b, k) => (
                  <Pressable
                    key={b}
                    accessibilityRole="radio"
                    accessibilityLabel={b}
                    accessibilityState={{ selected: put[i] === k }}
                    onPress={() => {
                      haptic.select();
                      const next = put.map((x, j) => (j === i ? k : x));
                      setPut(next);
                      const after = next.findIndex((x, j) => x === null && j > i);
                      setAt(after >= 0 ? after : next.findIndex((x) => x === null));
                    }}
                    testID={`tool-bucket-${i}-${k}`}
                    style={({ pressed }) => ({ minHeight: layout.target, paddingHorizontal: space[4], justifyContent: "center", borderRadius: layout.target / 2, backgroundColor: put[i] === k ? c.ink : pressed ? c.tint : c.card })}
                  >
                    <T v="small" style={{ color: put[i] === k ? c.bg : c.ink }}>
                      {b}
                    </T>
                  </Pressable>
                ))}
              </View>
            ) : null}
          </View>
        );
      })}
      {!reveal ? <Button label={all ? "Check my sort" : `Sort ${put.filter((p) => p === null).length} more`} disabled={!all || disabled} onPress={() => onAnswer(put)} testID="tool-submit" /> : null}
    </View>
  );
}

/** Free text against an optional clock, then the model answer to compare. */
function Write({ step, reveal, busy, onAnswer }: { step: Extract<ToolStep, { kind: "write" }>; reveal: ToolReveal | null; busy?: boolean; onAnswer: (a: unknown) => void }) {
  const [text, setText] = React.useState<string[]>(() => step.fields.map(() => ""));
  const t = useTicker(step.seconds ?? 0);
  const [running, setRunning] = React.useState(false);
  useCountDown(t, running);
  // Redraws the fields only when these flip, not every second while the student types.
  const out = useTick(t, (l) => l === 0);
  const fresh = useTick(t, (l) => l === step.seconds);
  useTimeUp(running && out);
  const clock = step.seconds ? (
    <View style={{ gap: space[2] }}>
      <View style={{ flexDirection: "row", alignItems: "center", justifyContent: "space-between" }}>
        <ClockText t={t} maxScale={1.3} label={(l) => `${l} seconds left`} red={(l) => l === 0} />
        {!reveal && !running && fresh ? <Button kind="quiet" full={false} label="Start the clock" onPress={() => setRunning(true)} testID="tool-clock" /> : null}
      </View>
      <ClockBar t={t} total={step.seconds} />
    </View>
  ) : null;
  return (
    <View style={{ gap: space[3] }}>
      <Rich text={step.ask} v="h3" />
      {clock}
      {step.fields.map((f, i) => (
        <Field key={f} label={f} area value={text[i]} editable={!reveal} placeholder={step.placeholder} onChangeText={(v) => setText((t) => t.map((x, j) => (j === i ? v : x)))} testID={`tool-write-${i}`} hint={step.min && !reveal ? `${Math.max(0, step.min - text.join("").trim().length) || "Ready"}${text.join("").trim().length < step.min ? " more characters" : ""}` : undefined} />
      ))}
      {!reveal ? (
        <Button
          label="Compare with the answer"
          busy={busy}
          disabled={step.min ? text.join("").trim().length < step.min : !text.some((t) => t.trim())}
          onPress={() => {
            setRunning(false);
            onAnswer(text);
          }}
          testID="tool-submit"
        />
      ) : null}
    </View>
  );
}

/** OSCE: your overall call, one tap on 1 to max. */
function Rate({ step, reveal, picked, onAnswer }: { step: Extract<ToolStep, { kind: "rate" }>; reveal: ToolReveal | null; picked: number | null; onAnswer: (a: unknown) => void }) {
  const c = useTheme();
  return (
    <View style={{ gap: space[3] }}>
      <T v="h3">{step.ask}</T>
      <T v="small" tone="muted">
        {step.label}
      </T>
      <View style={{ flexDirection: "row", gap: space[2] }} accessibilityRole="radiogroup" accessibilityLabel={step.label}>
        {Array.from({ length: step.max }, (_, i) => {
          const on = picked === i + 1;
          return (
            <Feel key={i} state={on && reveal ? "right" : "idle"} style={{ flex: 1 }}>
              <Pressable
                accessibilityRole="radio"
                accessibilityState={{ selected: on }}
                accessibilityLabel={`${i + 1} of ${step.max}`}
                disabled={!!reveal}
                onPress={() => {
                  haptic.select();
                  onAnswer(i + 1);
                }}
                testID={`tool-rate-${i + 1}`}
                style={({ pressed }) => ({ minHeight: 64, alignItems: "center", justifyContent: "center", borderRadius: layout.radius, backgroundColor: on ? c.lime : pressed ? c.tint : c.card, transform: [{ scale: pressed ? 0.96 : 1 }] })}
              >
                <T style={{ fontFamily: fonts.big, fontSize: 22, lineHeight: 28, color: on ? c.onLime : c.ink }}>{String(i + 1)}</T>
              </Pressable>
            </Feel>
          );
        })}
      </View>
    </View>
  );
}

/** MSE Level 4: the case, then one line per domain under a ten-minute clock that keeps the meaning without motion. */
function FullMse({ step, reveal, onAnswer }: { step: Extract<ToolStep, { kind: "fullmse" }>; reveal: ToolReveal | null; onAnswer: (a: unknown) => void }) {
  const [text, setText] = React.useState<Record<string, string>>({});
  const total = Math.max(1, step.seconds || 0);
  const t = useTicker(total);
  // The clock runs on the wall clock: a phone's timers stop while the app is
  // in the background, so counting ticks gave free minutes to anyone who
  // switched apps.
  React.useEffect(() => {
    if (reveal) return;
    const end = Date.now() + t.get() * 1000;
    const tick = () => {
      const l = Math.max(0, Math.ceil((end - Date.now()) / 1000));
      t.set(l);
      if (l === 0) clearInterval(id);
    };
    const id = setInterval(tick, 1000);
    const sub = AppState.addEventListener("change", (s) => s === "active" && tick());
    return () => {
      clearInterval(id);
      sub.remove();
    };
  }, [reveal, t]);
  // Redraws the fields only when time runs out, not every second while the student types.
  const out = useTick(t, (l) => l === 0);
  useTimeUp(!reveal && out);
  const filled = step.domains.filter((d) => (text[d] ?? "").trim()).length;
  return (
    <View style={{ gap: space[3] }}>
      <View style={{ gap: space[2] }}>
        <View style={{ flexDirection: "row", alignItems: "center", justifyContent: "space-between" }}>
          <ClockText t={t} label={(l) => `${Math.floor(l / 60)} minutes ${l % 60} seconds left`} red={(l) => l < 120} />
          <T v="small" tone="muted" num>{`${filled} of ${step.domains.length} domains`}</T>
        </View>
        <ClockBar t={t} total={total} />
      </View>
      <Story kicker={step.ask}>
        <T v="reading">{step.context}</T>
      </Story>
      {step.domains.map((d) => (
        <Field key={d} label={formatDomainKey(d)} value={text[d] ?? ""} editable={!reveal} placeholder="e.g. flat, congruent" onChangeText={(v) => setText((t) => ({ ...t, [d]: v }))} testID={`tool-mse-${d}`} />
      ))}
      {!reveal ? <Button label={out ? "Time's up: submit" : "Submit MSE"} disabled={!filled} onPress={() => onAnswer(text)} testID="tool-submit" /> : null}
    </View>
  );
}

const LIGHT_WORD = { green: "Matched", amber: "Fair", red: "Missed" } as const;

/** MSE Level 4 result: each domain in a word and a colour, your words next to the expert's. */
function Lights({ reveal, seed }: { reveal: ToolReveal; seed: number }) {
  const c = useTheme();
  const rows = reveal.domains ?? [];
  const green = rows.filter((r) => r.light === "green").length;
  const amber = rows.filter((r) => r.light === "amber").length;
  return (
    <View style={{ gap: space[3] }} testID="tool-lights">
      <Verdict right={reveal.score >= 0.6} partial={reveal.score > 0 && reveal.score < 0.6} title={`${green} of ${rows.length} domains matched${amber ? `, ${amber} fair` : ""}`} why={reveal.why} seed={seed} />
      <Stagger>
        <RowList still>
          {rows.map((r) => (
            <View key={r.domain} style={{ paddingVertical: space[3], gap: 2 }} accessible accessibilityLabel={`${r.domain}: ${LIGHT_WORD[r.light]}`}>
              <View style={{ flexDirection: "row", alignItems: "center", gap: space[2] }}>
                <View style={{ width: 10, height: 10, borderRadius: 5, backgroundColor: r.light === "green" ? c.successFg : r.light === "amber" ? c.link : c.danger }} />
                <T v="bodyStrong" style={{ flex: 1 }}>
                  {r.domain}
                </T>
                <T v="label" style={{ color: r.light === "green" ? c.successFg : r.light === "amber" ? c.link : c.danger }}>
                  {LIGHT_WORD[r.light]}
                </T>
              </View>
              <T v="small">{`You: ${r.you.length ? r.you.join(", ") : "(none)"}`}</T>
              <T v="small" tone="muted">{`Expert: ${r.expert.length ? r.expert.join(", ") : "no finding"}`}</T>
            </View>
          ))}
        </RowList>
      </Stagger>
    </View>
  );
}

/** Level 1: say plainly when a label slipped in. */
function ObserveLine({ o }: { o: { labels: string[]; observations: number; words: number } }) {
  return (
    <View style={{ gap: space[1] }} testID="tool-observe">
      {o.labels.length ? (
        <T v="bodyStrong" tone="danger">{`Labels slipped in: ${o.labels.join(", ")}. Describe the behaviour instead.`}</T>
      ) : (
        <T v="bodyStrong">{o.words >= 80 ? "No labels. A full description." : "No labels. Aim for about 100 words."}</T>
      )}
      <T v="small" tone="muted" num>{`${o.words} words · ${o.observations} observation words`}</T>
    </View>
  );
}

/** Formulation: the model's words you used and the ones you missed, as chips. A diff, not a grade. */
function DiffWords({ diff }: { diff: { missing: string[]; present: string[] } }) {
  const c = useTheme();
  const chip = (w: string, got: boolean) => (
    <View key={`${got}-${w}`} style={{ minHeight: 28, paddingHorizontal: space[2], borderRadius: 12, justifyContent: "center", backgroundColor: got ? c.lime : c.card }}>
      <T v="small" style={{ color: got ? c.onLime : c.muted }}>
        {w}
      </T>
    </View>
  );
  return (
    <View style={{ gap: space[3] }} testID="tool-diff">
      <View style={{ gap: space[1] }}>
        <T v="label" tone="muted">
          Words you got
        </T>
        <View style={{ flexDirection: "row", flexWrap: "wrap", gap: space[1] }}>{diff.present.length ? diff.present.map((w) => chip(w, true)) : <T v="small" tone="muted">(none yet)</T>}</View>
      </View>
      <View style={{ gap: space[1] }}>
        <T v="label" tone="muted">
          Words you missed
        </T>
        <View style={{ flexDirection: "row", flexWrap: "wrap", gap: space[1] }}>{diff.missing.length ? diff.missing.map((w) => chip(w, false)) : <T v="small" tone="muted">(none, excellent)</T>}</View>
      </View>
      <T v="small" tone="muted">
        This is a diff, not a grade. The structure is the skill.
      </T>
    </View>
  );
}
