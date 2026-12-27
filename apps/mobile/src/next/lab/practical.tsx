import * as React from "react";
import { Share, View } from "react-native";
import { Line } from "react-native-svg";

import { ApiFailure } from "@/api/errors";
import { haptic } from "@/lib/haptics";
import { dropRun, EMPTY_REPORT, heldRun, holdRun, loadDraft as loadReport, saveDraft as saveReport, saveFailed, sendDesign, sendReport, sendRun, sendStage, sendStep, useClassData, usePractical, type DesignAnswer } from "@/lab/practical/api";
import { capRows, newRunId } from "@/lab/practical/engine";
import { ORDER, reachedIndex, type StageId } from "@/lab/practical/order";
import type { Chart, DesignReveal, DoneRun, PracticalSpec, ReportGrade, ReportSection, ReportText, RunMode, RunOut, StepOut, Table as LabTable, TrialRow } from "@/lab/practical/types";
import { metIn, RUBRIC_SECTION, SAID, unitOf, wordCount } from "@/lab/practical/words";
import { ROUGH } from "@/lab/rough";
import type { LabExperiment } from "@/lab/types";
import { Blocks, Button, Card, Choices, Confirm, Field, Group, Icon, KeyValue, Lines, Link, Load, Notice, Quiet, Row, Screen, Segmented, Stack, T, Tabs, Ticks, useLook, useRoom } from "@/next/kit";
import { Art, Line2, through, W } from "@/next/medicines/drawings/frame";
import { optionOrder } from "@/study/option-order";
import { About, Bars, CheckYourself, HowTo, Reflect } from "./bits";
import { AdjustTask, ChangeTask, RecallTask, SpanTask, TimedTask } from "./tasks";

/**
 * A practical in six steps, the website's order: take part, the design, your data, the class, the sums, the report.
 * Steps open one after another; the server marks every answer and keeps how far the student is.
 */
const WORD: Record<StageId, string> = { participant: "Take part", design: "Design", data: "Your data", class: "The class", stats: "The sums", report: "Report" };
/** The server will not change its mind about these: the run can only be let go. */
const REFUSED = new Set([400, 404, 413, 422]);

export function Practical({ exp }: { exp: LabExperiment }) {
  const q = usePractical(exp.id);
  const view = q.data;
  const run = view?.run ?? null;
  const reached = reachedIndex(run);
  const [stage, setStage] = React.useState<StageId | null>(null);
  const [live, setLive] = React.useState<{ mode: RunMode; variant: string | null; seed: number } | null>(null);
  const [saving, setSaving] = React.useState<DoneRun | null>(null);
  const [failed, setFailed] = React.useState<false | "retry" | "final">(false);
  const [checking, setChecking] = React.useState(false);
  const [sure, setSure] = React.useState(false);
  // A run finished without internet is offered again when the page opens.
  React.useEffect(() => {
    let on = true;
    void heldRun(exp.id).then((r) => {
      if (on && r) {
        setSaving(r);
        setFailed("retry");
      }
    });
    return () => {
      on = false;
    };
  }, [exp.id]);
  const save = React.useCallback(
    async (r: DoneRun) => {
      setSaving(r);
      setFailed(false);
      try {
        await sendRun(exp.id, r);
        haptic.success();
        setSaving(null);
        setLive(null);
        setStage("design");
      } catch (e) {
        saveFailed(e);
        setFailed(e instanceof ApiFailure && REFUSED.has(e.status) ? "final" : "retry");
        return false;
      }
      return true;
    },
    [exp.id],
  );
  const finish = React.useCallback(
    (rows: TrialRow[]) => {
      if (!live) return;
      const r: DoneRun = { id: newRunId(), mode: live.mode, variant: live.variant, input: "touch", device: "phone", trials: capRows(rows) };
      void holdRun(exp.id, r);
      void save(r);
    },
    [live, exp.id, save],
  );
  if (!view)
    return (
      <Screen title={exp.title} back="/lab">
        <Load q={q} skeleton="card" what="this experiment">
          {() => null}
        </Load>
      </Screen>
    );
  const spec = view.spec;
  if (checking) return <CheckYourself e={exp} onLeave={() => setChecking(false)} />;
  if (saving)
    return (
      <Screen
        title={failed === "final" ? "This run could not be saved" : failed ? "Your run is on this phone" : "Working out your results"}
        back="/lab"
        testID="lab-saving"
        dock={
          failed ? (
            <Button icon="refresh" needsNet onPress={() => save(saving)} testID="lab-retry">
              Try again
            </Button>
          ) : undefined
        }
      >
        <T v="read">{failed === "final" ? "The server did not take it. Try once more, or let it go and do the task again." : failed ? "It has not reached us yet. Try again when you are online. Nothing is lost." : "One moment."}</T>
        {failed ? (
          <Quiet icon="trash" tone="problem" onPress={() => setSure(true)} testID="lab-drop">
            Let this run go
          </Quiet>
        ) : null}
        <Confirm
          open={sure}
          onClose={() => setSure(false)}
          title="Let this run go?"
          yes="Let it go"
          tone="problem"
          onYes={() => {
            void dropRun(exp.id);
            setSure(false);
            setSaving(null);
            setFailed(false);
            setLive(null);
          }}
        >
          It is taken off this phone. You can do the task again.
        </Confirm>
      </Screen>
    );
  if (live) {
    const plan = (spec.plans[live.variant ?? "default"] ?? Object.values(spec.plans)[0])!.plan;
    const p = { spec, plan, untimed: live.mode === "untimed", onFinish: finish, onClose: () => setLive(null) };
    const key = `${live.seed}-${live.mode}`;
    if (spec.kind === "recall") return <RecallTask key={key} {...p} />;
    if (spec.kind === "adjust") return <AdjustTask key={key} {...p} />;
    if (spec.kind === "span") return <SpanTask key={key} {...p} />;
    if (spec.kind === "change") return <ChangeTask key={key} {...p} />;
    return <TimedTask key={key} {...p} />;
  }
  const start = (mode: RunMode, variant: string | null) => {
    if (mode === "sample") return save({ id: newRunId(), mode, variant, input: "none", device: "phone", trials: [] });
    const plan = spec.plans[variant ?? "default"] ?? Object.values(spec.plans)[0];
    if (plan) setLive({ mode, variant, seed: plan.seed });
    return undefined;
  };
  const now: StageId = stage ?? (run ? ORDER[Math.max(1, reached)]! : "participant");
  const at = ORDER.indexOf(now);
  const steps = (
    <Stack gap={8}>
      <T v="small">{`Step ${at + 1} of ${ORDER.length}`}</T>
      <Blocks kind="points" of={ORDER.length} done={at + 1} label={`Step ${at + 1} of ${ORDER.length}: ${WORD[now]}`} />
      {reached > 0 ? <Tabs items={ORDER.slice(0, reached + 1).map((id) => ({ id, title: WORD[id] }))} on={now} onChange={(id) => (haptic.select(), setStage(id as StageId))} testID="stage" /> : null}
    </Stack>
  );
  if (now === "participant" || !run) return <TakePart {...{ exp, spec, steps, start }} again={!!run} />;
  const page = { exp, spec, run, steps, go: setStage };
  if (now === "design") return <Design key="design" {...page} />;
  if (now === "data") return <Data key="data" {...page} />;
  if (now === "class") return <TheClass key="class" {...page} />;
  if (now === "stats") return <Sums key="stats" {...page} />;
  return <Report key="report" {...page} onCheck={() => setChecking(true)} reflectedAlready={!!view.record?.reflected} />;
}

/** Server calls of one step, one after another; none is lost. A button waits for its own. */
function useQueue() {
  const tail = React.useRef<Promise<unknown>>(Promise.resolve());
  return React.useCallback(<R,>(fn: () => Promise<R>): Promise<R | null> => {
    const p = tail.current.then(async () => {
      try {
        return await fn();
      } catch (e) {
        saveFailed(e);
        return null;
      }
    });
    tail.current = p;
    return p;
  }, []);
}
type StageProps = { exp: LabExperiment; spec: PracticalSpec; run: RunOut; steps: React.ReactNode; go: (s: StageId) => void };

/* ------------------------------------------------------------- 1. take part */
function TakePart({ exp, spec, steps, start, again }: { exp: LabExperiment; spec: PracticalSpec; steps: React.ReactNode; start: (mode: RunMode, variant: string | null) => unknown; again: boolean }) {
  const [variant, setVariant] = React.useState<string | null>(spec.variants?.[0]?.id ?? null);
  const v = spec.variants?.find((x) => x.id === variant);
  return (
    <Screen
      title={exp.title}
      under={exp.question}
      back="/lab"
      testID="practical"
      gap={18}
      dock={
        <Button icon="play" onPress={() => start("timed", variant)} testID="lab-start">
          {again ? "Do it again" : "Start with practice"}
        </Button>
      }
    >
      {steps}
      <HowTo steps={spec.intro.task} />
      <T v="small">{spec.intro.size}</T>
      {spec.variants && spec.variants.length > 1 ? (
        <Stack gap={8}>
          <T v="label">Version</T>
          <Segmented items={spec.variants.map((x) => x.label)} on={spec.variants.findIndex((x) => x.id === variant)} onChange={(i) => setVariant(spec.variants![i]!.id)} label="Version" />
          {v ? <T v="small">{v.note}</T> : null}
        </Stack>
      ) : null}
      <Group title="Other ways">
        {spec.kind !== "adjust" ? <Row icon="clock" title="Without a clock" sub={`${spec.intro.untimed} A screen reader hears each one. It stays out of the class numbers.`} onPress={() => void start("untimed", variant)} testID="lab-untimed" /> : null}
        <Row icon="copy" title="Use made up numbers" sub="If you cannot do this task. Every later step is the same." onPress={() => void start("sample", variant)} testID="lab-sample" />
      </Group>
    </Screen>
  );
}

/** Whose numbers these are, when they are not a timed run. */
function Mode({ run }: { run: RunOut }) {
  if (run.mode === "timed") return null;
  return <Notice tone="careful">{run.mode === "sample" ? "Made up numbers for practice. They are not yours and stay out of the class numbers." : "Your own run without a clock. It stays out of the class numbers."}</Notice>;
}

/* ---------------------------------------------------------------- 2. design */
const PARTS = ["design", "iv", "dv", "controls", "hypothesis"] as const;
function Design({ exp, spec, run, steps, go }: StageProps) {
  const send = useQueue();
  const done = run.designDone;
  const first = PARTS.findIndex((p) => !done[p]);
  const [at, setAt] = React.useState(first < 0 ? 0 : first);
  const part = PARTS[at]!;
  const [picks, setPicks] = React.useState<Partial<Record<string, number>>>({});
  const [ticks, setTicks] = React.useState<string[]>([]);
  const [words, setWords] = React.useState("");
  const [told, setTold] = React.useState<Extract<DesignReveal, { part: "hypothesis" }> | null>(null);
  const one = part === "design" || part === "iv" || part === "dv" ? { part, ...(part === "design" ? { title: "The design", ...spec.design.design } : part === "iv" ? spec.design.iv : { title: "What was measured", ...spec.design.dv }) } : null;
  const reveal = done[part];
  const order = React.useMemo(() => (one ? optionOrder(one.options, "", one.q) : optionOrder(spec.design.controls.options, "", spec.design.controls.q)), [one?.q, spec]); // eslint-disable-line react-hooks/exhaustive-deps
  const send1 = async (a: DesignAnswer) => {
    const r = await send(() => sendDesign(exp.id, a));
    if (r?.part === "hypothesis") setTold(r);
    if (r) (r.right ? haptic.success : haptic.wrong)();
    return !!r;
  };
  const last = at === PARTS.length - 1;
  const ready = !!reveal && (part !== "hypothesis" || !!told || done.hypothesis !== undefined);
  const pick = one ? picks[one.part] : undefined;
  const hyp = told ?? (done.hypothesis?.part === "hypothesis" ? done.hypothesis : null);
  return (
    <Screen
      title="Now you run the study"
      under="Your first answer to each part counts."
      back="/lab"
      testID="lab-design"
      gap={18}
      dock={
        ready ? (
          <Button key={`next-${part}`} icon="next" onPress={() => (last ? go("data") : setAt(at + 1))} testID="lab-next">
            {last ? "See your data" : "Next"}
          </Button>
        ) : one ? (
          <Button key={`send-${part}`} needsNet off={pick === undefined && "Choose an answer"} onPress={() => send1({ part: one.part, pick: order[pick!]! })} testID="lab-send">
            Check
          </Button>
        ) : part === "controls" ? (
          <Button key={`send-${part}`} needsNet off={!ticks.length && "Tick what was kept the same"} onPress={() => send1({ part: "controls", picks: ticks.map(Number) })} testID="lab-send">
            Check
          </Button>
        ) : (
          <Button key={`send-${part}`} needsNet off={words.trim().length < 12 && "Write one sentence"} onPress={() => send1({ part: "hypothesis", text: words.trim() })} testID="lab-send">
            Check
          </Button>
        )
      }
    >
      {steps}
      <T v="small">{`Part ${at + 1} of ${PARTS.length}`}</T>
      {one ? (
        <Stack key={part} gap={14}>
          <T v="h2">{one.title}</T>
          <T v="read">{one.q}</T>
          <Choices items={order.map((i) => one.options[i]!)} on={pick ?? null} onChange={(i) => setPicks({ ...picks, [one.part]: i })} right={reveal && "answer" in reveal ? order.indexOf(reveal.answer) : null} label={one.q} testID="answer" />
          {reveal && "why" in reveal ? (
            <Card tone={reveal.right ? "good" : "careful"} gap={4}>
              <T v="h3">{reveal.right ? "Right" : "Not quite"}</T>
              <T>{reveal.why}</T>
            </Card>
          ) : null}
        </Stack>
      ) : part === "controls" ? (
        <Stack key="controls" gap={14}>
          <T v="h2">Kept the same</T>
          <T v="read">{spec.design.controls.q}</T>
          {reveal?.part === "controls" ? (
            <>
              <T v="bold">{reveal.right ? "All right." : "Not quite. Here is each one."}</T>
              {order.map((i) => {
                const o = reveal.options[i]!;
                return (
                  <Card key={i} gap={4} tone={o.ok ? "good" : undefined}>
                    <View style={{ flexDirection: "row", gap: 10 }}>
                      <Icon name={o.ok ? "check" : "minus"} tone={o.ok ? "good" : "soft"} />
                      <View style={{ flex: 1, gap: 2 }}>
                        <T v="bold">{spec.design.controls.options[i]!}</T>
                        <T>{`${o.ok ? "Kept the same." : "Not kept the same."} ${o.why}`}</T>
                      </View>
                    </View>
                  </Card>
                );
              })}
            </>
          ) : (
            <Ticks items={order.map((i) => ({ id: String(i), title: spec.design.controls.options[i]! }))} on={ticks} onChange={setTicks} testID="controls" />
          )}
        </Stack>
      ) : (
        <Stack key="hypothesis" gap={14}>
          <T v="h2">Your hypothesis</T>
          <Field label="One sentence. Say which way you expect the result to go." value={words} onChange={setWords} lines={4} testID="lab-hypothesis" />
          {hyp ? (
            <Stack gap={8}>
              <T v="bold">{told ? (told.missing.length ? `Missing: ${told.missing.join(", ")}.` : "It names the conditions, the measure and a direction.") : hyp.right ? "Your first try named all three parts." : "Your first try missed a part."}</T>
              <Card gap={10}>
                <T v="label">One way to write it</T>
                <T v="read">{hyp.model}</T>
                <T v="label">The null hypothesis</T>
                <T v="read">{hyp.nullModel}</T>
              </Card>
              <T v="small">This check only looks for the three parts. It cannot tell if the sentence reads well.</T>
              {words.trim().length >= 12 ? <Link onPress={() => void send1({ part: "hypothesis", text: words.trim() })}>Check my new sentence</Link> : null}
              {run.design ? <T v="bold">{`${run.design.right} of ${run.design.total} right the first time.`}</T> : null}
            </Stack>
          ) : null}
        </Stack>
      )}
      {at ? <Link onPress={() => setAt(at - 1)}>The part before</Link> : null}
    </Screen>
  );
}

/* ------------------------------------------------------------- 3. your data */
/** A table from the server. Each row becomes a small card when the words are large or it has many columns. */
function DataTable({ t }: { t: LabTable }) {
  const l = useLook();
  const room = useRoom();
  const wide = room - 32 >= (t.head.length * 4.6 + 2) * l.rem;
  return (
    <Card gap={8}>
      <T v="label">{t.caption}</T>
      {wide ? (
        [t.head, ...t.rows].map((r, i) => (
          <View key={i} style={{ flexDirection: "row", gap: 8, paddingVertical: 8, borderTopWidth: i ? 1 : 0, borderTopColor: l.c.line }}>
            {r.map((cell, k) => (
              <View key={k} style={{ flex: k ? 1 : 1.5 }}>
                <T v={i ? (k ? "body" : "bold") : "small"} style={k ? { textAlign: "right" } : null}>
                  {String(cell)}
                </T>
              </View>
            ))}
          </View>
        ))
      ) : (
        <Stack gap={14}>
          {t.rows.map((r, i) => (
            <View key={i} style={{ borderTopWidth: i ? 1 : 0, borderTopColor: l.c.line, paddingTop: i ? 12 : 0 }}>
              <T v="h3">{String(r[0])}</T>
              <KeyValue items={r.slice(1).map((cell, k): [string, string] => [t.head[k + 1] ?? "", String(cell)])} />
            </View>
          ))}
        </Stack>
      )}
      {t.note ? <T v="small">{t.note}</T> : null}
    </Card>
  );
}
function ChartView({ chart }: { chart: Chart }) {
  const { c } = useLook();
  if (chart.kind === "bars") {
    const max = Math.max(1, ...chart.items.map((i) => Math.abs(i.value)));
    return (
      <Card>
        <Bars label={chart.label} items={chart.items.map((i) => ({ label: i.label, part: Math.abs(i.value) / max, value: `${i.value}${chart.unit}`, mark: i.highlight === false ? false : undefined }))} />
      </Card>
    );
  }
  const max = chart.max ?? Math.max(1, ...chart.series.flatMap((s) => s.values));
  const n = Math.max(2, chart.labels.length);
  const X = (i: number) => 12 + (i / (n - 1)) * 316;
  const Y = (v: number) => 150 - (Math.max(0, v) / max) * 130;
  return (
    <Card gap={8}>
      <T v="label">{chart.label}</T>
      <Art w={340} h={174} label={`${chart.label}. ${chart.series.map((s) => `${s.name}: ${s.values.join(", ")}`).join(". ")}`}>
        <Line x1={8} x2={332} y1={150} y2={150} stroke={c.ink} strokeWidth={2} />
        {chart.series.map((s, k) => (
          <Line2 key={s.name} d={through(s.values.map((v, i): [number, number] => [X(i), Y(v)]))} colour={k ? c.ink : c.word} wide={3} dash={s.dashed ? "8 6" : undefined} />
        ))}
        {chart.labels.map((w, i) => (i % Math.ceil(n / 8) === 0 ? <W key={i} x={X(i)} y={169} anchor={i ? "middle" : "start"} size={13} plain>{w}</W> : null))}
      </Art>
      {chart.series.map((s) => (
        <T key={s.name} v="small">{`${s.dashed ? "Dashed" : "Full"} line: ${s.name}`}</T>
      ))}
      <T v="small">{`${chart.xLabel}, left to right. Up: ${chart.yLabel}.`}</T>
    </Card>
  );
}
function Data({ exp, run, steps, go }: StageProps) {
  const send = useQueue();
  const v = run.data;
  const next = async () => {
    const r = run.stage >= 3 ? run : await send(() => sendStage(exp.id, 3));
    if (r) go("class");
    return !!r;
  };
  return (
    <Screen
      title="Your data"
      back="/lab"
      testID="lab-data"
      gap={16}
      dock={
        run.summary.usable ? (
          <Button icon="people" needsNet={run.stage < 3} onPress={next} testID="lab-next">
            Compare with the class
          </Button>
        ) : (
          <Button icon="refresh" onPress={() => go("participant")} testID="lab-rerun">
            Do it again
          </Button>
        )
      }
    >
      {steps}
      <Mode run={run} />
      <T v="h2">{v.reading}</T>
      {v.chart ? <ChartView chart={v.chart} /> : null}
      {v.tables.map((t) => (
        <DataTable key={t.caption} t={t} />
      ))}
      {v.exclusions.length ? (
        <Stack gap={4}>
          <T v="h3">What was left out, and why</T>
          <Lines items={v.exclusions} />
        </Stack>
      ) : null}
      <T v="small">{ROUGH}</T>
      {run.summary.usable ? (
        <Quiet icon="refresh" onPress={() => go("participant")} testID="lab-rerun">
          Do it again
        </Quiet>
      ) : null}
    </Screen>
  );
}

/* ------------------------------------------------------------- 4. the class */
function TheClass({ exp, spec, run, steps, go }: StageProps) {
  const q = useClassData(exp.id, true);
  const send = useQueue();
  const cs = spec.classSpec;
  const f = (v: number) => v.toFixed(cs.dp);
  const mine = run.summary.diff;
  return (
    <Screen
      title="You and the class"
      back="/lab"
      testID="lab-class"
      gap={16}
      dock={
        <Button
          icon="next"
          needsNet={run.stage < 4}
          onPress={async () => {
            const r = run.stage >= 4 ? run : await send(() => sendStage(exp.id, 4));
            if (r) go("stats");
            return !!r;
          }}
          testID="lab-next"
        >
          Work out the sums
        </Button>
      }
    >
      {steps}
      <Mode run={run} />
      <Load q={q} skeleton="card" what="the class numbers">
        {({ view, place, min }) => {
          const t = view.totals;
          return (
            <Stack gap={16}>
              {view.source === "sample" ? <Notice>{`A made up class. The real one shows here once ${min} students have done this.`}</Notice> : <T v="small">Numbers of your class together. No single student is shown.</T>}
              {place ? <T v="h2">{`${place.text}${place.counted ? "" : " Your run is not counted in the class."}`}</T> : null}
              <Card gap={10}>
                <T v="label">{`${cs.label}${cs.unit ? ` (${cs.unit.trim()})` : ""}`}</T>
                <Spread t={t} mine={mine} f={f} />
                <KeyValue items={[...(mine !== null ? [["You", f(mine)] as [string, string]] : []), [view.source === "sample" ? "Made up students" : "Students", String(t.n)], ["Class mean", f(t.mean)], ["Class SD", f(t.sd)], ["Middle half", `${f(t.p25)} to ${f(t.p75)}`], ["Median", f(t.median)], ["Above zero", `${t.shareAbove}%`]]} />
                <T v="small">{cs.meaning}</T>
              </Card>
              <Stack gap={4}>
                <T v="h3">Why only this number is compared</T>
                <T>Phones, laptops and touch screens all time a press a little differently, so raw times cannot be compared between students. Your score here is a difference between your own conditions, measured on one device, so the device cancels out.</T>
              </Stack>
              <T v="small">{ROUGH}</T>
            </Stack>
          );
        }}
      </Load>
    </Screen>
  );
}
/** The middle half of the class as a block, the median as a line, and where you are. */
function Spread({ t, mine, f }: { t: { p25: number; p75: number; median: number; mean: number; sd: number }; mine: number | null; f: (n: number) => string }) {
  const { c } = useLook();
  const all = [t.mean - 2.2 * t.sd, t.mean + 2.2 * t.sd, ...(mine !== null ? [mine] : [])];
  const lo = Math.min(...all);
  const hi = Math.max(...all);
  const at = (v: number) => `${((v - lo) / (hi - lo || 1)) * 92 + 4}%` as const;
  return (
    <View accessible accessibilityRole="image" accessibilityLabel={`The middle half of the class is between ${f(t.p25)} and ${f(t.p75)}.${mine !== null ? ` You: ${f(mine)}.` : ""}`} style={{ height: 78, marginBottom: 2 }}>
      <View style={{ position: "absolute", left: 0, right: 0, top: 48, height: 6, borderRadius: 3, backgroundColor: c.rest }} />
      <View style={{ position: "absolute", left: at(t.p25), right: `${100 - Number.parseFloat(at(t.p75))}%`, top: 38, height: 26, borderRadius: 6, backgroundColor: c.tint, borderWidth: 2, borderColor: c.word }} />
      <View style={{ position: "absolute", left: at(t.median), top: 38, width: 3, height: 26, backgroundColor: c.word }} />
      {mine !== null ? (
        <View style={{ position: "absolute", left: at(mine), top: 0, alignItems: "center", width: 60, marginLeft: -30 }}>
          <T v="bold">You</T>
          <View style={{ width: 5, height: 46, borderRadius: 2, backgroundColor: c.ink }} />
        </View>
      ) : null}
    </View>
  );
}

/* -------------------------------------------------------------- 5. the sums */
function Sums({ exp, run, steps, go }: StageProps) {
  const plan = run.stats;
  const at = plan.steps.findIndex((s) => !s.done);
  const over = at < 0;
  const done = over ? plan.steps.length : at;
  return (
    <Screen
      title={plan.test}
      under={plan.why}
      back="/lab"
      testID="lab-sums"
      gap={16}
      dock={
        over ? (
          <Button icon="pen" onPress={() => go("report")} testID="lab-next">
            Write the report
          </Button>
        ) : undefined
      }
    >
      {steps}
      <Notice>{plan.dataNote}</Notice>
      {plan.tables.map((t) => (
        <DataTable key={t.caption} t={t} />
      ))}
      <Stack gap={8}>
        <T v="h2">{over ? "All sums done" : `Sum ${at + 1} of ${plan.steps.length}`}</T>
        <Blocks kind="points" of={plan.steps.length} done={done} />
      </Stack>
      {over ? plan.score ? <T v="bold">{`${plan.score.right} of ${plan.score.total} worked out without being shown.`}</T> : null : <OneSum key={plan.steps[at]!.id} exp={exp.id} step={plan.steps[at]!} />}
      {done ? (
        <Group title="Done so far">
          {plan.steps.slice(0, done).map((s, i) => (
            <Card key={s.id} gap={2}>
              <T v="small">{`${i + 1}. ${s.prompt}`}</T>
              <T v="h3">{s.answer ?? ""}</T>
              {s.working ? <T>{s.working}</T> : null}
            </Card>
          ))}
        </Group>
      ) : null}
    </Screen>
  );
}
function OneSum({ exp, step }: { exp: string; step: StepOut }) {
  const send = useQueue();
  const [typed, setTyped] = React.useState("");
  const [pick, setPick] = React.useState<number | null>(null);
  const [said, setSaid] = React.useState("");
  const order = React.useMemo(() => optionOrder(step.options ?? [], "", step.prompt), [step.options, step.prompt]);
  const check = async (answer: string | number) => {
    const r = await send(() => sendStep(exp, step.id, { answer }));
    if (r === "right") haptic.success();
    else if (r) {
      haptic.wrong();
      setSaid(SAID[r](step.kind === "choice"));
    }
    return r === "right";
  };
  const more = step.hints.length < step.hintCount;
  const round = `${step.dp === 0 ? "A whole number" : `Round to ${step.dp} decimal place${step.dp === 1 ? "" : "s"}`}${step.unit ? `, in ${step.unit.trim()}` : ""}.`;
  return (
    <Card gap={12}>
      {step.kind === "number" ? (
        // The number pad of iPhone has no minus and no point: letters are allowed, the server reads the number.
        <Field label={step.prompt} help={round} value={typed} onChange={(t) => (setSaid(""), setTyped(t))} error={said || null} testID="lab-sum" />
      ) : (
        <>
          <T v="h3">{step.prompt}</T>
          <Choices items={order.map((i) => step.options![i]!)} on={pick} onChange={(i) => (setSaid(""), setPick(i))} label={step.prompt} testID="answer" />
          {said ? <Notice tone="careful">{said}</Notice> : null}
        </>
      )}
      {step.hints.map((h, i) => (
        <Notice key={i} icon="info">
          {h}
        </Notice>
      ))}
      <Button needsNet off={(step.kind === "number" ? !typed.trim() : pick === null) && (step.kind === "number" ? "Type your number" : "Choose an answer")} onPress={() => check(step.kind === "number" ? typed : order[pick!]!)} testID="lab-send">
        Check
      </Button>
      {more ? (
        <Link onPress={() => void send(() => sendStep(exp, step.id, { hint: true }))} testID="lab-hint">
          {!step.hints.length ? "Give me a hint" : step.hints.length + 1 >= step.hintCount ? "Show me the sum" : "One more hint"}
        </Link>
      ) : null}
    </Card>
  );
}

/* ------------------------------------------------------------ 6. the report */
function Rubric({ rows, grade, basis }: { rows: PracticalSpec["report"]["rubric"]; grade: ReportGrade | null; basis?: string }) {
  return (
    <Stack gap={10}>
      {rows.map((r) => {
        const got = grade?.items.find((i) => i.id === r.id);
        return (
          <View key={r.id} style={{ flexDirection: "row", gap: 10 }}>
            <Icon name={got?.met ? "check" : got ? "warn" : "minus"} tone={got?.met ? "good" : got ? "careful" : "soft"} />
            <View style={{ flex: 1, gap: 2 }}>
              <T v="bold">{r.label}</T>
              {r.id === "conclusion" && basis ? <T v="small">{basis}</T> : null}
              {got ? <T>{`${got.met ? "It is there." : "Not there yet."} ${got.feedback}`}</T> : null}
            </View>
          </View>
        );
      })}
    </Stack>
  );
}
function Report({ exp, spec, run, steps, onCheck, reflectedAlready }: StageProps & { onCheck: () => void; reflectedAlready: boolean }) {
  const send = useQueue();
  const secs = spec.report.sections;
  const [at, setAt] = React.useState(0);
  const sec = secs[at] ?? secs[0]!;
  const last = at >= secs.length - 1;
  const [text, setText] = React.useState<ReportText>(EMPTY_REPORT);
  const [grade, setGrade] = React.useState<ReportGrade | null>(null);
  const [reading, setReading] = React.useState(false);
  const loaded = React.useRef(false);
  React.useEffect(() => {
    let on = true;
    void loadReport(exp.id).then((d) => {
      if (on && !loaded.current) setText(d);
      loaded.current = true;
    });
    return () => {
      on = false;
    };
  }, [exp.id]);
  const set = (id: ReportSection, v: string) => {
    loaded.current = true;
    const next = { ...text, [id]: v };
    setText(next);
    saveReport(exp.id, next);
  };
  const share = () => void Share.share({ message: [`Lab report: ${spec.title}`, ...secs.map((s) => `${s.title}\n${text[s.id].trim()}`)].join("\n\n") }).catch(() => undefined);
  const n = wordCount(text[sec.id]);
  const empty = secs.every((s) => !text[s.id].trim());
  return (
    <Screen
      title="Your report"
      under="Four short parts, in your own words."
      back="/lab"
      testID="lab-report"
      gap={16}
      dock={
        last || grade ? (
          <Button
            key="check"
            needsNet
            off={empty && "Write something first"}
            onPress={async () => {
              const g = await send(() => sendReport(exp.id, text));
              if (g) setGrade(g);
              return !!g;
            }}
            done="Checked"
            testID="lab-send"
          >
            {grade ? "Check it again" : "Check my report"}
          </Button>
        ) : (
          <Button key={sec.id} icon="next" onPress={() => setAt(at + 1)} testID="lab-next">
            {`Next: ${secs[at + 1]!.title}`}
          </Button>
        )
      }
    >
      {steps}
      <Tabs items={secs.map((s) => ({ id: s.id, title: s.title }))} on={sec.id} onChange={(id) => setAt(secs.findIndex((s) => s.id === id))} testID="section" />
      {sec.id === "results" ? (
        <Card gap={6}>
          <T v="label">Your numbers</T>
          <KeyValue items={run.numbers.map((x): [string, string] => [x.label, `${x.value.toFixed(x.dp)}${unitOf(x.label)}`])} />
          {run.data.reading ? <T>{run.data.reading}</T> : null}
        </Card>
      ) : null}
      <Field key={sec.id} label={sec.title} help={spec.report.guide[sec.id]} value={text[sec.id]} onChange={(v) => set(sec.id, v)} lines={6} testID={`report-${sec.id}`} />
      <T v="small">{`${n} ${n === 1 ? "word" : "words"}. Aim for ${sec.minWords} or more.${sec.id === "method" && run.mode !== "timed" ? (run.mode === "sample" ? " Your numbers are made up ones: say so here." : " Your run had no clock: say so here.") : ""}`}</T>
      <Rubric rows={spec.report.rubric.filter((r) => RUBRIC_SECTION[r.id] === sec.id)} grade={grade} basis={spec.report.basis} />
      {grade ? (
        <Card gap={12}>
          <T v="h2">{`${grade.met} of ${grade.total} parts are there`}</T>
          <Rubric rows={[...spec.report.rubric].sort((a, b) => Number(metIn(grade, a.id)) - Number(metIn(grade, b.id)))} grade={grade} />
          <T v="small">{spec.report.limits}</T>
        </Card>
      ) : null}
      {!empty ? (
        <Quiet icon="share" onPress={share} testID="lab-share">
          Share the report
        </Quiet>
      ) : null}
      {grade || run.report ? (
        <Stack gap={10} style={{ paddingTop: 12 }}>
          {reading ? <About e={exp} /> : <Row icon="book" title="What usually happens, and why" onPress={() => setReading(true)} testID="lab-read" />}
          {exp.checks.length ? <Row icon="check" title="Check yourself" sub={`${exp.checks.length} questions`} onPress={onCheck} testID="lab-check" /> : null}
          <Reflect e={exp} done={reflectedAlready} />
        </Stack>
      ) : null}
    </Screen>
  );
}
