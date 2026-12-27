import * as React from "react";
import { View } from "react-native";
import { Circle, Line } from "react-native-svg";

import type { Planned, TrialRow } from "@/lab/practical/types";
import { cowanK, digitSequence, seeded, shuffle, simulateSchedule, spanFromTrials, STROOP_COLOURS, type Schedule } from "@/lab/scoring";
import { attributionLine, attributionSummary, condResponse, condStart, condStep, correlatedPoints, designComplete, designScore, EMPTY_DESIGN, flukePoints, openThreats, overall, restrictedRangePoints, rOf, roundR, rWords, thirdVariablePoints, THREATS, type CondState, type CondTrial, type DesignChoices, type Point } from "./rules";
import { useLabLists } from "@/lab/data";
import type { RunResult, Step } from "@/lab/step";
import type { CorrScenario, LabResult } from "@/lab/types";
import { haptic } from "@/lib/haptics";
import { Button, Card, Choices, Icon, Link, Quiet, Skeleton, Slider, Stack, T, Tabs, useLook } from "@/next/kit";
import { Art, Line2, through, W } from "@/next/medicines/drawings/frame";
import { Questions, Task } from "./run";
import { ChangeTask, SpanTask } from "./tasks";

export type RunnerProps = { title: string; onDone: (r: LabResult) => void; onClose: () => void };

/* --------------------------------------------------------- reward schedules */
const KINDS: { id: Exclude<Schedule, "EXT">; name: string; say: string; value: number }[] = [
  { id: "FR", name: "Fixed ratio", say: "A reward after every 10 presses.", value: 10 },
  { id: "VR", name: "Variable ratio", say: "A reward after about 10 presses, never the same number.", value: 10 },
  { id: "FI", name: "Fixed interval", say: "A reward for the first press after 12 seconds.", value: 12 },
  { id: "VI", name: "Variable interval", say: "A reward for the first press after about 12 seconds.", value: 12 },
];
function Schedules({ title, onDone, onClose }: RunnerProps) {
  const { c } = useLook();
  const [id, setId] = React.useState<Exclude<Schedule, "EXT">>("FR");
  const [seen, setSeen] = React.useState<string[]>(["FR"]);
  const [ext, setExt] = React.useState(false);
  const s = KINDS.find((x) => x.id === id)!;
  const run = React.useMemo(() => simulateSchedule({ schedule: s.id, value: s.value, seconds: 60 }), [s]);
  const after = React.useMemo(() => simulateSchedule({ schedule: "EXT", value: 0, seconds: 40, history: s.id }), [s]);
  const all = ext ? [...run.cumulative, ...after.cumulative.map((v) => v + run.total)] : run.cumulative;
  const top = Math.max(1, all[all.length - 1] ?? 1);
  const X = (t: number) => 8 + (t / (ext ? 100 : 60)) * 322;
  const Y = (v: number) => 172 - (v / top) * 156;
  const pick = (v: string) => {
    setId(v as typeof id);
    setExt(false);
    setSeen((x) => (x.includes(v) ? x : [...x, v]));
  };
  const finish = () => {
    const rows = KINDS.map((x) => ({ x, total: simulateSchedule({ schedule: x.id, value: x.value, seconds: 60 }).total }));
    const most = Math.max(...rows.map((r) => r.total));
    onDone({ headline: "Ratio schedules drove the most pressing. Fixed interval gave the scalloped curve.", lines: rows.map((r) => ({ label: r.x.name, value: `${r.total} presses in a minute` })), bars: rows.map((r) => ({ label: r.x.name, pct: (r.total / most) * 100 })), barsLabel: "Presses in one minute" });
  };
  return (
    <Task
      title={title}
      done={seen.length}
      of={KINDS.length}
      onLeave={onClose}
      testID="lab-task"
      dock={
        <Button off={seen.length < 2 && "Look at two of them first"} onPress={finish} testID="lab-submit">
          See what it means
        </Button>
      }
    >
      <Tabs items={KINDS.map((x) => ({ id: x.id, title: x.name }))} on={id} onChange={pick} testID="schedule" />
      <T v="h2">{s.say}</T>
      <Card>
        <Art w={340} h={184} label={`Presses over time, ${s.name}${ext ? ", then without rewards" : ""}`}>
          <Line x1={8} y1={172} x2={332} y2={172} stroke={c.ink} strokeWidth={2} />
          {ext ? <Line2 d={`M ${X(60)} 12 V 172`} colour={c.brickword} dash="5 5" wide={2} /> : null}
          {run.rewards.map((t, k) => (
            <Line key={k} x1={X(t)} y1={Y(run.cumulative[t - 1] ?? 0) - 2} x2={X(t) + 6} y2={Y(run.cumulative[t - 1] ?? 0) + 8} stroke={c.word} strokeWidth={2.5} />
          ))}
          <Line2 d={through(all.map((v, t): [number, number] => [X(t + 1), Y(v)]))} colour={c.ink} wide={2.8} />
        </Art>
      </Card>
      <T>{`The line climbs with every press. A small blue tick is a reward. ${ext ? "After the dashed line the rewards stop." : "A steeper line means faster pressing."}`}</T>
      <Quiet onPress={() => setExt(!ext)} testID="lab-ext">
        {ext ? "Hide what happens without rewards" : "Now stop the rewards"}
      </Quiet>
    </Task>
  );
}

/* ------------------------------------------------------------ Pavlov's bell */
const TRIALS: { id: CondTrial; label: string }[] = [
  { id: "pair", label: "Bell with food" },
  { id: "tone", label: "Bell alone" },
  { id: "rest", label: "Rest a day" },
];
function Pavlov({ title, onDone, onClose }: RunnerProps) {
  const { c } = useLook();
  const [s, setS] = React.useState<CondState>(condStart);
  const [log, setLog] = React.useState<{ t: CondTrial; r: number }[]>([]);
  const now = Math.round(condResponse(s) * 100);
  const act = (t: CondTrial) => {
    haptic.select();
    setLog((l) => [...l, { t, r: condResponse(s) }].slice(-40));
    setS(condStep(s, t));
  };
  const peak = Math.round(Math.max(0, ...log.map((x) => x.r), condResponse(s)) * 100);
  const did = (t: CondTrial) => log.some((x) => x.t === t);
  const goals = [
    { ok: peak >= 80, text: "Teach it: ring the bell with food until the response is strong." },
    { ok: did("tone") && peak >= 80 && now <= 25, text: "Undo it: ring the bell alone until the response fades." },
    { ok: did("rest") && log.length > 0 && log[log.length - 1]!.t === "rest" && now > 25, text: "Rest a day after it fades, and see what comes back." },
  ];
  const [met, setMet] = React.useState<boolean[]>([false, false, false]);
  if (goals.some((g, i) => g.ok && !met[i])) setMet(met.map((m, i) => m || goals[i]!.ok));
  const finish = () => onDone({ headline: `The response reached ${peak}% and stands at ${now}% now.`, lines: [{ label: "Strongest response", value: `${peak}%` }, { label: "Response now", value: `${now}%` }, { label: "Trials you ran", value: `${log.length}` }], bars: log.slice(-16).map((x, i) => ({ label: String(i + 1), pct: x.r * 100 })), barsLabel: "Response on your last trials" });
  return (
    <Task
      title={title}
      done={met.filter(Boolean).length}
      of={goals.length}
      onLeave={onClose}
      testID="lab-task"
      dock={
        <Button off={log.length < 6 && `Try ${6 - log.length} more`} onPress={finish} testID="lab-submit">
          See what it means
        </Button>
      }
    >
      <Card gap={10}>
        <T v="label">The dog salivates at the bell</T>
        <T v="num" style={{ fontSize: 56, lineHeight: 58 }} accessibilityLiveRegion="polite">{`${now}%`}</T>
        <View style={{ height: 14, borderRadius: 4, backgroundColor: c.rest, overflow: "hidden" }}>
          <View style={{ height: 14, width: `${now}%`, backgroundColor: c.blue }} />
        </View>
        <View style={{ flexDirection: "row", alignItems: "flex-end", gap: 3, height: 52 }} accessibilityElementsHidden importantForAccessibility="no-hide-descendants">
          {log.slice(-24).map((x, i) => (
            <View key={i} style={{ flex: 1, maxWidth: 12, height: 4 + x.r * 46, borderRadius: 3, backgroundColor: x.t === "pair" ? c.blue : x.t === "tone" ? c.soft : c.rest }} />
          ))}
        </View>
      </Card>
      <Stack gap={8}>
        {TRIALS.map((x) => (
          <Quiet key={x.id} onPress={() => act(x.id)} testID={`lab-${x.id}`}>
            {x.label}
          </Quiet>
        ))}
      </Stack>
      <Stack gap={8}>
        {goals.map((g, i) => (
          <View key={g.text} style={{ flexDirection: "row", gap: 10 }} accessible accessibilityLabel={`${met[i] ? "Done: " : ""}${g.text}`}>
            <Icon name={met[i] ? "check" : "next"} tone={met[i] ? "good" : "soft"} />
            <T flex tone={met[i] ? "soft" : "ink"}>
              {g.text}
            </T>
          </View>
        ))}
      </Stack>
    </Task>
  );
}

/* --------------------------------------------------------- design the study */
const DESIGN: { key: keyof DesignChoices; ask: string; options: { id: string; label: string }[] }[] = [
  { key: "sample", ask: "Who takes part?", options: [{ id: "volunteers", label: "Students who sign up because they like the idea" }, { id: "extreme", label: "The most anxious students from this week's screening" }, { id: "random", label: "A random sample of students from five colleges" }] },
  { key: "size", ask: "How many?", options: [{ id: "tiny", label: "10 students in total" }, { id: "medium", label: "20 students per group" }, { id: "large", label: "150 students per group, expecting a small to medium effect" }] },
  { key: "control", ask: "Compared with what?", options: [{ id: "none", label: "No comparison: measure before and after the app" }, { id: "waitlist", label: "A group that gets nothing for now (waiting list)" }, { id: "active", label: "A group that gets a look-alike app with relaxing sounds" }] },
  { key: "assign", ask: "Who goes in which group?", options: [{ id: "choose", label: "Students choose their group" }, { id: "college", label: "One college gets the app, another the comparison" }, { id: "random", label: "Random assignment, like a coin toss" }] },
  { key: "blind", ask: "What are students told?", options: [{ id: "told", label: "That we expect the mindfulness app to work" }, { id: "masked", label: "That we are comparing two apps, not which one we expect to work" }] },
  { key: "measure", ask: "How is anxiety measured?", options: [{ id: "ask", label: "Ask at the end: did the app help?" }, { id: "after", label: "A validated anxiety questionnaire, at the end only" }, { id: "prepost", label: "The same validated questionnaire, before and after" }] },
];
function DesignStudy({ title, onDone, onClose }: RunnerProps) {
  const [d, setD] = React.useState<DesignChoices>(EMPTY_DESIGN);
  const [at, setAt] = React.useState(0);
  const hasControl = d.control === "waitlist" || d.control === "active";
  const asks = DESIGN.filter((g) => g.key !== "assign" || hasControl || d.control === null);
  const g = asks[Math.min(at, asks.length - 1)]!;
  const last = at >= asks.length - 1;
  const score = designScore(d);
  const finish = () => {
    const open = openThreats(d);
    onDone({ headline: `Your design closes ${score.closed} of ${score.of} ways a study can fool you.`, lines: THREATS.map((t) => ({ label: t.name, value: open.has(t.id) ? "Still open" : "Closed" })), notes: THREATS.filter((t) => open.has(t.id)).map((t) => `${t.name}: ${t.fix}`), bars: [{ label: "Closed", pct: score.percent }], barsLabel: "Ways closed" });
  };
  const set = (id: string) => setD((old) => ({ ...old, [g.key]: id, ...(g.key === "control" && id === "none" ? { assign: null } : null) }) as DesignChoices);
  return (
    <Task
      title={title}
      done={at + (d[g.key] ? 1 : 0)}
      of={asks.length}
      onLeave={onClose}
      testID="lab-task"
      dock={
        last ? (
          <Button off={!designComplete(d) && "Choose an answer"} onPress={finish} testID="lab-submit">
            Run my study
          </Button>
        ) : (
          <Button icon="next" off={d[g.key] === null && "Choose an answer"} onPress={() => setAt(at + 1)} testID="lab-next">
            Next
          </Button>
        )
      }
    >
      <Card>
        <T v="read">A new mindfulness app claims to lower exam anxiety in college students. Design the study that would show whether it does.</T>
      </Card>
      <T v="h2">{g.ask}</T>
      <Choices key={g.key} items={g.options.map((o) => o.label)} on={d[g.key] === null ? null : g.options.findIndex((o) => o.id === d[g.key])} onChange={(i) => set(g.options[i]!.id)} label={g.ask} testID="answer" />
      {at ? <Link onPress={() => setAt(at - 1)}>The question before</Link> : null}
    </Task>
  );
}

/* -------------------------------------------------------- why did they do it */
function Attribution({ title, onDone, onClose }: RunnerProps) {
  const list = useLabLists().ATTRIBUTION_CASES;
  const [i, setI] = React.useState(0);
  const [after, setAfter] = React.useState(false);
  const [v, setV] = React.useState(50);
  const [first, setFirst] = React.useState(50);
  const [rows, setRows] = React.useState<{ before: number; after: number }[]>([]);
  const k = list[i];
  const next = () => {
    if (!after) {
      setFirst(v);
      return setAfter(true);
    }
    const all = [...rows, { before: first, after: v }];
    if (i + 1 >= list.length) {
      const s = attributionSummary(all);
      return onDone({ headline: attributionLine(s), lines: [{ label: "Before the full story", value: `${s.before} of 100 on the person` }, { label: "After the full story", value: `${s.after} of 100 on the person` }, { label: "Shift", value: `${s.shift} points` }], bars: [{ label: "Before", pct: s.before }, { label: "After", pct: s.after }], barsLabel: "How much you put it on the person" });
    }
    setRows(all);
    setI(i + 1);
    setAfter(false);
    setV(50);
  };
  return (
    <Task
      title={title}
      done={i}
      of={list.length || 1}
      onLeave={onClose}
      testID="lab-task"
      dock={
        <Button onPress={next} testID="lab-submit">
          {!after ? "Tell me more" : i + 1 < list.length ? "The next person" : "See my pattern"}
        </Button>
      }
    >
      {k ? (
        <Stack gap={16}>
          <Card>
            <T v="read">{k.act}</T>
          </Card>
          {after ? (
            <Card gap={6}>
              <T v="label">The rest of the story</T>
              <T v="read">{k.reveal}</T>
            </Card>
          ) : null}
          <T v="h2">{after ? "And now?" : "Why did they do it?"}</T>
          <Slider label="How much is it the person?" value={v} min={0} max={100} step={5} onChange={setV} words={(n) => `${n} of 100`} ends={["The situation", "The kind of person"]} testID="lab-slider" />
        </Stack>
      ) : (
        <Skeleton kind="card" />
      )}
    </Task>
  );
}

/* ----------------------------------------- the three "read, then choose" ones */
function pointsOf(sc: CorrScenario): Point[] {
  const rand = seeded(sc.id.length * 131 + sc.n);
  if (sc.kind === "third") return thirdVariablePoints(sc.n, rand);
  if (sc.kind === "fluke") return flukePoints(sc.n, 0.75, rand);
  if (sc.kind === "restricted") return restrictedRangePoints(sc.n, 0.6, 0.2, rand);
  return correlatedPoints(sc.n, 0.55, rand);
}
function Scatter({ sc }: { sc: CorrScenario }) {
  const { c } = useLook();
  const pts = React.useMemo(() => pointsOf(sc).filter((p) => !p.hidden), [sc]);
  const r = roundR(rOf(pts));
  const px = (v: number) => 170 + Math.max(-2.6, Math.min(2.6, v)) * 58;
  const py = (v: number) => 92 - Math.max(-2.6, Math.min(2.6, v)) * 30;
  return (
    <Card>
      <Art w={340} h={204} label={`${sc.y} against ${sc.x}. The link is ${rWords(r)}, r equals ${r}.`}>
        <Line x1={8} y1={178} x2={334} y2={178} stroke={c.ink} strokeWidth={2} />
        <Line x1={8} y1={6} x2={8} y2={178} stroke={c.ink} strokeWidth={2} />
        {pts.map((p, i) => (
          <Circle key={i} cx={px(p.x)} cy={py(p.y)} r={4.2} fill={p.z !== undefined && p.z < 0 ? c.card : c.word} stroke={c.word} strokeWidth={2} />
        ))}
        <W x={334} y={198} anchor="end" size={13} plain>
          {sc.x}
        </W>
      </Art>
      <T v="small">{`Up: ${sc.y}. Across: ${sc.x}. ${pts.length} ${sc.z === "temperature" ? "days" : "people"}. r = ${r}, ${rWords(r)}.`}</T>
    </Card>
  );
}
function quizResult(noun: string, r: RunResult[]): LabResult {
  const got = r.filter((x) => x.right).length;
  return { headline: `You read ${got} of ${r.length} ${noun} correctly.`, lines: [{ label: "Right", value: `${got}` }, { label: "Missed", value: `${r.length - got}` }], bars: [{ label: "Right", pct: (got / Math.max(1, r.length)) * 100 }], barsLabel: "Your hit rate" };
}
function Quiz({ steps, noun, title, onDone, onClose }: RunnerProps & { steps: Step[]; noun: string }) {
  const [seed] = React.useState(() => Date.now() % 10_000);
  if (!steps.length)
    return (
      <Task title={title} onLeave={onClose}>
        <Skeleton kind="card" />
      </Task>
    );
  return <Questions title={title} steps={steps} seed={seed} end={false} onLeave={onClose} onDone={(r) => onDone(quizResult(noun, r))} />;
}
function CorrelationCause(p: RunnerProps) {
  const L = useLabLists();
  const steps = React.useMemo<Step[]>(() => L.CORR_SCENARIOS.map((sc) => ({ id: sc.id, context: sc.headline, contextLabel: "Headline", art: <Scatter sc={sc} />, prompt: "What is the fairest reading?", options: L.CORR_READINGS.slice(0, 5), answer: Math.max(0, L.CORR_READINGS.indexOf(sc.answer)), why: `${sc.why} ${sc.behind}` })), [L]);
  return <Quiz {...p} steps={steps} noun="headlines" />;
}
function BiasSpotter(p: RunnerProps) {
  const L = useLabLists();
  const steps = React.useMemo<Step[]>(() => {
    const rand = seeded(11);
    return L.BIAS_CASES.flatMap((b) => {
      const right = b.also ? [b.bias, b.also] : [b.bias];
      const options = shuffle([...right, ...shuffle(L.BIASES.filter((x) => !right.includes(x)), rand).slice(0, 4 - right.length)], rand);
      return [
        { id: b.id, context: b.text, contextLabel: "On the ward", prompt: "Which thinking trap is this?", options, answer: options.indexOf(b.bias), accept: b.also ? [options.indexOf(b.also)] : undefined, support: b.support, why: b.why },
        { id: `${b.id}-fix`, context: b.text, contextLabel: b.bias, support: b.support, prompt: "What would have caught it?", options: b.fixes.slice(0, 5), answer: b.fix },
      ];
    });
  }, [L]);
  return <Quiz {...p} steps={steps} noun="questions" />;
}
function Conservation(p: RunnerProps) {
  const L = useLabLists();
  const steps = React.useMemo<Step[]>(
    () =>
      L.CONS_ITEMS.flatMap((it) => {
        const task = L.CONS_TASK_TEXT[it.task];
        const said = `${it.child}, ${it.age}: "${it.says}"`;
        return [
          { id: it.id, context: `${task?.before ?? ""} ${task?.after ?? ""}\n\n${said}`, contextLabel: task?.title ?? "Task", prompt: "Which stage is this child showing?", options: L.CONS_STAGES, answer: Math.max(0, L.CONS_STAGES.indexOf(it.stage)), why: it.why },
          { id: `${it.id}-why`, context: said, contextLabel: task?.title ?? "Task", prompt: "What is behind the answer?", options: L.CONS_REASONS, answer: Math.max(0, L.CONS_REASONS.indexOf(it.reason)), why: it.why },
        ];
      }),
    [L],
  );
  return <Quiz {...p} steps={steps} noun="answers" />;
}

/* ------------ digit span and spot the change where the server has no practical */
const TIMING = { listLen: 12, delayMs: 20_000, wordMs: 900, wordGapMs: 200, mlMin: 60, mlMax: 240 };
function DigitSpan({ title, onDone, onClose }: RunnerProps) {
  const [plan] = React.useState<Planned[]>(() => {
    const one = (dir: "forward" | "backward", n: number, p = false): Planned => ({ c: dir, b: n, p, stim: { t: "digits", digits: digitSequence(n), backward: dir === "backward", onMs: 750, offMs: 250 }, answer: "", pads: [], fore: 600 });
    const part = (dir: "forward" | "backward", from: number, to: number) => [one(dir, from, true), ...Array.from({ length: to - from + 1 }, (_, i) => [one(dir, from + i), one(dir, from + i)]).flat()];
    return [...part("forward", 3, 9), ...part("backward", 2, 8)];
  });
  const finish = (rows: TrialRow[]) => {
    const span = (dir: string) => spanFromTrials(rows.filter((r) => !r.p && r.c === dir).map((r) => ({ length: r.b, correct: r.ok === true })));
    const [f, b] = [span("forward"), span("backward")];
    onDone({ headline: `You held ${f} digits forwards and ${b} backwards.`, lines: [{ label: "Forwards", value: `${f} digits` }, { label: "Backwards", value: `${b} digits` }, { label: "The gap", value: `${Math.max(0, f - b)}` }], bars: [{ label: "Forwards", pct: (f / 9) * 100 }, { label: "Backwards", pct: (b / 9) * 100 }], barsLabel: "Out of 9 digits" });
  };
  return <SpanTask spec={{ title, kind: "span", pads: {}, cutoffs: null, flashMs: null, timing: TIMING }} plan={plan} untimed={false} onFinish={finish} onClose={onClose} />;
}
const SIZES = [2, 4, 6, 2, 4, 6, 4, 6, 2, 6, 4, 2];
/** Two change and two same pictures for each size, so guessing can be taken out. */
const CHANGES = [true, false, true, false, true, false, false, true, true, false, true, false];
function ChangeDetection({ title, onDone, onClose }: RunnerProps) {
  const [plan] = React.useState<Planned[]>(() => {
    const pal = [...STROOP_COLOURS.map((x) => ({ css: x.css, name: x.name })), { css: "#f9a825", name: "yellow" }, { css: "#111111", name: "black" }];
    return SIZES.map((n, k): Planned => {
      const cells = shuffle(Array.from({ length: 24 }, (_, i) => i)).slice(0, n);
      const use = shuffle(pal);
      const mine = cells.map((_, i) => use[i % use.length]!);
      const at = Math.floor(Math.random() * n);
      const other = shuffle(pal.filter((x) => x.css !== mine[at]!.css))[0]!;
      const changed = CHANGES[k]!;
      return { c: `s${n}`, b: n, p: false, answer: changed ? "changed" : "same", pads: ["same", "changed"], fore: 500, stim: { t: "squares", probe: true, cells, colours: mine.map((x) => x.css), names: mine.map((x) => x.name), changed, changeAt: at, newColour: other.css, newName: other.name, studyMs: 1000, blankMs: 900 } };
    });
  });
  const finish = (rows: TrialRow[]) => {
    const t = rows.map((r) => ({ setSize: r.b, changed: r.s?.endsWith("change") ?? false, saidChanged: r.r === "changed" }));
    const k = cowanK(t);
    onDone({ headline: `You held about ${overall(t)} coloured squares in mind at once. This is very rough.`, lines: k.map((x) => ({ label: `${x.setSize} squares`, value: `about ${x.k} held` })), bars: k.map((x) => ({ label: `${x.setSize} squares`, pct: (x.k / 6) * 100 })), barsLabel: "Squares held, by how many were shown" });
  };
  return <ChangeTask spec={{ title, kind: "change", pads: {}, cutoffs: null, flashMs: null, timing: TIMING }} plan={plan} untimed={false} onFinish={finish} onClose={onClose} />;
}

/** The experiments that are not a six step practical, by their id. */
export const RUNNERS: Record<string, React.ComponentType<RunnerProps>> = { schedules: Schedules, "bias-spotter": BiasSpotter, pavlov: Pavlov, "design-study": DesignStudy, "correlation-cause": CorrelationCause, conservation: Conservation, attribution: Attribution, "digit-span": DigitSpan, "change-detection": ChangeDetection };
