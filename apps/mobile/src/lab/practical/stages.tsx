import { Check, Minus } from "lucide-react-native";
import * as React from "react";
import { ScrollView, Share, View } from "react-native";
import Svg, { Line, Path } from "react-native-svg";

import { Button, Field, HintText, Label, OptionList, RowsSkeleton, Stone, T } from "@/ds";
import { haptic } from "@/lib/haptics";
import { safePath } from "@/lib/svg-safe";
import { Enter, Press, ProgressFill } from "@/motion";
import { layout, space, useTheme } from "@/theme";
import { loadDraft, saveDraft, saveFailed, sendDesign, sendReport, sendStage, sendStep, useClassData, EMPTY_REPORT, type DesignAnswer } from "./api";
import { ROUGH } from "../rough";
import type { Chart, DesignPart, DesignReveal, PracticalSpec, ReportGrade, ReportSection, ReportText, RunOut, StepCheck, StepOut, Table } from "./types";
import { optionOrder } from "@/study/option-order";

/**
 * Stages 2 to 6 of a practical. Every answer goes to the server, which marks
 * it and answers with what it reveals. A button waits for that answer with
 * its own spinner, so a press always shows at once and never needs a second tap.
 */

/**
 * Server calls for one stage, sent one at a time in the order they were made.
 * A call made while another is on its way waits its turn; none is dropped.
 */
function useSend() {
  const [busy, setBusy] = React.useState<string | null>(null);
  const tail = React.useRef<Promise<unknown>>(Promise.resolve());
  const waiting = React.useRef(0);
  const run = React.useCallback(<R,>(what: string, fn: () => Promise<R>): Promise<R | null> => {
    waiting.current += 1;
    setBusy(what);
    const p = tail.current.then(async () => {
      setBusy(what);
      try {
        return await fn();
      } catch (e) {
        saveFailed(e);
        return null;
      } finally {
        waiting.current -= 1;
        if (!waiting.current) setBusy(null);
      }
    });
    tail.current = p.catch(() => undefined);
    return p;
  }, []);
  return { busy, run };
}

/** Said wherever a run's numbers appear, when the run is not a timed one. */
export function ModeNote({ run }: { run: RunOut }) {
  if (run.mode === "timed") return null;
  return (
    <Stone quiet>
      <T v="small">{run.mode === "sample" ? "Sample data. These numbers were made up for practice and are not yours. They are not added to class totals." : "Untimed run. These are your own numbers, but they are not added to class totals."}</T>
    </Stone>
  );
}

/* ------------------------------------------------------------------ */
/* Tables and charts                                                   */
/* ------------------------------------------------------------------ */

export function DataTable({ table }: { table: Table }) {
  const c = useTheme();
  return (
    <View style={{ gap: space[2] }}>
      <T v="label" tone="muted">
        {table.caption}
      </T>
      <ScrollView horizontal keyboardShouldPersistTaps="handled" showsHorizontalScrollIndicator={false}>
        <View>
          {[table.head, ...table.rows].map((row, r) => (
            <View key={r} style={{ flexDirection: "row", borderBottomWidth: 1, borderColor: c.hairline }}>
              {row.map((cell, k) => (
                <T key={k} v={r === 0 ? "caption" : "small"} tone={r === 0 ? "muted" : "ink"} num style={{ width: k === 0 ? 108 : 84, paddingVertical: space[2], paddingRight: space[2] }}>
                  {String(cell)}
                </T>
              ))}
            </View>
          ))}
        </View>
      </ScrollView>
      {table.note ? (
        <T v="caption" tone="muted">
          {table.note}
        </T>
      ) : null}
    </View>
  );
}

function ChartView({ chart }: { chart: Chart }) {
  const c = useTheme();
  if (chart.kind === "bars") {
    const max = Math.max(1, ...chart.items.map((i) => Math.abs(i.value)));
    return (
      <View accessible accessibilityLabel={`${chart.label}: ${chart.items.map((i) => `${i.label} ${i.value}${chart.unit}`).join(", ")}`} style={{ gap: space[2] }}>
        <T v="label" tone="muted">
          {chart.label}
        </T>
        {chart.items.map((i, k) => (
          <View key={i.label} style={{ gap: 4 }}>
            <View style={{ flexDirection: "row", justifyContent: "space-between" }}>
              <T v="small">{i.label}</T>
              <T v="small" num>{`${i.value}${chart.unit}`}</T>
            </View>
            <ProgressFill pct={(Math.abs(i.value) / max) * 100} height={10} delay={k * 90} track={c.bg} color={i.highlight ? c.link : c.ink} />
          </View>
        ))}
      </View>
    );
  }
  const W = 300;
  const H = 140;
  const max = chart.max ?? Math.max(1, ...chart.series.flatMap((s) => s.values));
  const n = Math.max(2, chart.labels.length);
  const x = (i: number) => 12 + (i / (n - 1)) * (W - 24);
  const y = (v: number) => H - 12 - (Math.max(0, v) / max) * (H - 24);
  return (
    <View accessible accessibilityLabel={`${chart.label}. ${chart.series.map((s) => `${s.name}: ${s.values.join(", ")}`).join(". ")}`} style={{ gap: space[2] }}>
      <T v="label" tone="muted">
        {chart.label}
      </T>
      <View style={{ height: H, borderRadius: layout.radius, backgroundColor: c.card }}>
        <Svg width="100%" height="100%" viewBox={`0 0 ${W} ${H}`}>
          <Line x1={12} y1={H - 12} x2={W - 12} y2={H - 12} stroke={c.hairline} strokeWidth={1} />
          {chart.series.map((s, k) => (
            <Path key={s.name} d={safePath(s.values.map((v, i) => `${i ? "L" : "M"} ${x(i)} ${y(v)}`).join(" "))} stroke={k === 0 ? c.ink : c.link} strokeWidth={2.5} fill="none" strokeDasharray={s.dashed ? [6, 5] : undefined} />
          ))}
        </Svg>
      </View>
      <View style={{ flexDirection: "row", flexWrap: "wrap", gap: space[3] }}>
        {chart.series.map((s, k) => (
          <T key={s.name} v="caption" style={{ color: k === 0 ? c.ink : c.link }}>{`${s.dashed ? "Dashed" : "Solid"} line: ${s.name}`}</T>
        ))}
      </View>
      <T v="caption" tone="muted">{`${chart.xLabel}, left to right. Up: ${chart.yLabel}.`}</T>
    </View>
  );
}

/* ------------------------------------------------------------------ */
/* Stage 2: the experimenter                                           */
/* ------------------------------------------------------------------ */

function RevealText({ r }: { r: DesignReveal }) {
  return (
    <T v="small" accessibilityLiveRegion="polite">
      <T v="small" style={{ fontWeight: "700" }}>{r.right ? "Right. " : "Not quite. "}</T>
      {"why" in r ? r.why : ""}
    </T>
  );
}

export function DesignStage({ exp, spec, run, onNext }: { exp: string; spec: PracticalSpec; run: RunOut; onNext: () => void }) {
  const c = useTheme();
  const { busy, run: send } = useSend();
  const [picked, setPicked] = React.useState<Partial<Record<"design" | "iv" | "dv", number>>>({});
  const [controls, setControls] = React.useState<number[]>([]);
  const [hypo, setHypo] = React.useState("");
  const [hypoNow, setHypoNow] = React.useState<Extract<DesignReveal, { part: "hypothesis" }> | null>(null);
  const done = run.designDone;
  /** Parts whose first answer is on its way: another tap on the same part is ignored; other parts queue behind it. */
  const sent = React.useRef(new Set<string>());
  const answer = (a: DesignAnswer, onFail?: () => void) =>
    void send(a.part, () => sendDesign(exp, a)).then((r) => {
      if (!r) return onFail?.();
      if (r.part === "hypothesis") setHypoNow(r);
    });

  const one = (part: "design" | "iv" | "dv", title: string, q: { q: string; options: string[] }) => {
    const r = done[part];
    return (
      <View key={part} style={{ gap: space[2] }}>
        <Label>{title}</Label>
        <T>{q.q}</T>
        <OptionList
          testID={`lab-d-${part}`}
          mix={q.q}
          options={q.options}
          picked={picked[part] ?? null}
          checked={!!r}
          answer={r && "answer" in r ? r.answer : undefined}
          onPick={(i) => {
            // A part whose first answer is sent (or waiting to be sent) keeps that answer.
            if (r || sent.current.has(part)) return;
            sent.current.add(part);
            setPicked((p) => ({ ...p, [part]: i }));
            answer({ part, pick: i }, () => {
              sent.current.delete(part);
              setPicked((p) => ({ ...p, [part]: undefined }));
            });
          }}
        />
        {r ? <RevealText r={r} /> : null}
      </View>
    );
  };

  const ctl = done.controls;
  const hyp = hypoNow ?? (done.hypothesis?.part === "hypothesis" ? done.hypothesis : null);
  const all = (["design", "iv", "dv", "controls", "hypothesis"] as DesignPart[]).every((k) => done[k]);
  return (
    <View style={{ gap: space[6] }}>
      <View style={{ gap: space[2] }}>
        <T v="h2" accessibilityRole="header">
          Now you are the experimenter
        </T>
        <T tone="muted">Describe the experiment you just took part in. Your first answer to each part is the one that counts.</T>
      </View>
      {one("design", "The design", spec.design.design)}
      {one("iv", spec.design.iv.title, spec.design.iv)}
      {one("dv", "Dependent variable", spec.design.dv)}

      <View style={{ gap: space[2] }}>
        <Label>Controls</Label>
        <T>{spec.design.controls.q}</T>
        <View accessibilityLabel="Controls" style={{ gap: space[2] }}>
          {optionOrder(spec.design.controls.options, "", spec.design.controls.q).map((i) => {
            const o = spec.design.controls.options[i]!;
            const on = controls.includes(i);
            const res = ctl && ctl.part === "controls" ? ctl.options[i] : null;
            return (
              <Press
                key={o}
                testID={`lab-d-ctl-${i}`}
                accessibilityRole="checkbox"
                accessibilityState={{ checked: on, disabled: !!ctl }}
                accessibilityLabel={res ? `${o}. ${res.ok ? "Controlled" : "Not controlled"}` : o}
                disabled={!!ctl}
                onPress={() => {
                  haptic.select();
                  setControls((cur) => (cur.includes(i) ? cur.filter((x) => x !== i) : [...cur, i]));
                }}
                scale={0.98}
                innerStyle={{ minHeight: 52, borderRadius: layout.radius, backgroundColor: on && !ctl ? c.ink : c.card, padding: space[3], gap: 4 }}
              >
                <View style={{ flexDirection: "row", alignItems: "center", gap: space[2] }}>
                  {on ? <Check size={16} color={ctl ? c.ink : c.bg} strokeWidth={3} /> : null}
                  <T v="bodyStrong" style={{ flex: 1, color: on && !ctl ? c.bg : c.ink }}>
                    {o}
                  </T>
                </View>
                {res ? (
                  <T v="small">
                    <T v="small" style={{ fontWeight: "700" }}>{res.ok ? "Controlled. " : "Not controlled. "}</T>
                    {res.why}
                  </T>
                ) : null}
              </Press>
            );
          })}
        </View>
        {ctl ? (
          <T v="bodyStrong" accessibilityLiveRegion="polite">
            {ctl.right ? "All right." : "Not quite. Each one is marked above."}
          </T>
        ) : (
          <Button kind="quiet" label="Check my controls" testID="lab-d-ctl-check" disabled={!controls.length} busy={busy === "controls"} needsServer onPress={() => answer({ part: "controls", picks: controls })} />
        )}
      </View>

      <View style={{ gap: space[2] }}>
        <Label>Hypothesis</Label>
        <Field label="Write the hypothesis in one sentence. Say which way you expect the result to go." area value={hypo} onChangeText={setHypo} testID="lab-d-hyp" />
        <Button kind="quiet" label={hyp ? "Check again" : "Check my hypothesis"} testID="lab-d-hyp-check" disabled={hypo.trim().length < 12} busy={busy === "hypothesis"} needsServer onPress={() => answer({ part: "hypothesis", text: hypo.trim() })} />
        {hyp ? (
          <View style={{ gap: space[2] }} accessibilityLiveRegion="polite">
            {hypoNow ? <T v="small">{hypoNow.missing.length === 0 ? "It names the conditions, the measure and a direction." : `Missing: ${hypoNow.missing.join(", ")}. Add it and check again.`}</T> : <T v="small">{hyp.right ? "Your first try named all three parts." : "Your first try missed a part."}</T>}
            <T v="small">{`One way to write it: ${hyp.model}`}</T>
            <T v="small">{`The null hypothesis: ${hyp.nullModel}`}</T>
            <T v="caption" tone="muted">
              This check only looks for the three parts. It cannot tell if the sentence reads well.
            </T>
          </View>
        ) : null}
      </View>

      <View style={{ gap: space[2] }}>
        <T v={all ? "bodyStrong" : "small"} tone={all ? "ink" : "muted"}>
          {all && run.design ? `${run.design.right} of ${run.design.total} right first time.` : "Answer all five parts to go on."}
        </T>
        <Button label="See your data" testID="lab-d-next" disabled={!all} onPress={onNext} />
      </View>
    </View>
  );
}

/* ------------------------------------------------------------------ */
/* Stage 3: your data                                                  */
/* ------------------------------------------------------------------ */

export function DataStage({ exp, run, onNext, onRerun }: { exp: string; run: RunOut; onNext: () => void; onRerun: () => void }) {
  const { busy, run: send } = useSend();
  const view = run.data;
  return (
    <View style={{ gap: space[6] }}>
      <View style={{ gap: space[3] }}>
        <T v="h2" accessibilityRole="header">
          Your data
        </T>
        <ModeNote run={run} />
        <T v="bodyStrong">{view.reading}</T>
        <T v="small" tone="muted">
          {ROUGH}
        </T>
      </View>
      {view.tables.map((t) => (
        <DataTable key={t.caption} table={t} />
      ))}
      {view.chart ? <ChartView chart={view.chart} /> : null}
      <View style={{ gap: space[2] }}>
        <Label>What was left out, and why</Label>
        {view.exclusions.map((e) => (
          <T key={e} v="small">
            {e}
          </T>
        ))}
      </View>
      <View style={{ gap: space[2] }}>
        {run.summary.usable ? <Button label="Compare with the class" testID="lab-data-next" needsServer busy={busy === "stage"} onPress={() => void send("stage", async () => (run.stage >= 3 ? run : sendStage(exp, 3))).then((r) => r && onNext())} /> : null}
        <Button kind={run.summary.usable ? "quiet" : "primary"} label="Run it again" testID="lab-data-rerun" onPress={onRerun} />
      </View>
    </View>
  );
}

/* ------------------------------------------------------------------ */
/* Stage 4: class data                                                 */
/* ------------------------------------------------------------------ */

export function ClassStage({ exp, spec, run, onNext }: { exp: string; spec: PracticalSpec; run: RunOut; onNext: () => void }) {
  const q = useClassData(exp, true);
  const { busy, run: send } = useSend();
  const cs = spec.classSpec;
  const f = (v: number) => v.toFixed(cs.dp);
  const head = (
    <T v="h2" accessibilityRole="header">
      Class data
    </T>
  );
  if (!q.data)
    return (
      <View style={{ gap: space[3] }}>
        {head}
        {q.isError ? (
          <View style={{ gap: space[2] }}>
            <T tone="muted">Could not get the class totals.</T>
            <Button kind="quiet" label="Try again" onPress={() => void q.refetch()} />
          </View>
        ) : (
          <RowsSkeleton rows={3} />
        )}
      </View>
    );
  const { view, place, min } = q.data;
  const t = view.totals;
  const mine = run.summary.diff;
  const items: [string, string][] = [
    [String(t.n), view.source === "sample" ? "sample students" : "students"],
    [f(t.mean), "class mean"],
    [f(t.sd), "class SD"],
    [`${t.shareAbove}%`, "scored above zero"],
    ...(mine !== null ? ([[f(mine), "your score"]] as [string, string][]) : []),
  ];
  return (
    <View style={{ gap: space[6] }}>
      <View style={{ gap: space[3] }}>
        {head}
        {view.source === "sample" ? (
          <Stone quiet>
            <T v="small">{`Sample class. These class numbers were made up for practice. Real class totals show here once ${min} students have done this practical.`}</T>
          </Stone>
        ) : (
          <T v="small" tone="muted">
            Totals from your class. No single student is shown.
          </T>
        )}
        <ModeNote run={run} />
      </View>
      <View style={{ gap: space[3] }}>
        <Label>{`${cs.label}${cs.unit ? ` (${cs.unit.trim()})` : ""}`}</Label>
        <T v="small" tone="muted">
          {cs.meaning}
        </T>
        <View style={{ flexDirection: "row", flexWrap: "wrap", gap: space[4] }}>
          {items.map(([v, l]) => (
            <View key={l} style={{ minWidth: 96 }}>
              <T v="h2" num>
                {v}
              </T>
              <T v="caption" tone="muted">
                {l}
              </T>
            </View>
          ))}
        </View>
        <T v="small" tone="muted" num>{`Middle half of the class: ${f(t.p25)} to ${f(t.p75)}. Median ${f(t.median)}.`}</T>
        {place ? <T v="bodyStrong">{`${place.text}${place.counted ? "" : " Your run is not counted in the class totals."}`}</T> : null}
        <T v="small" tone="muted">
          {ROUGH}
        </T>
      </View>
      <View style={{ gap: space[2] }}>
        <Label>Why only this score is compared</Label>
        <T v="small">Phones, laptops and touch screens all time a press a little differently, so raw times cannot be compared between students. Your score here is a difference between your own conditions, measured on one device, so the device cancels out.</T>
      </View>
      <Button label="Work out the statistics" testID="lab-class-next" needsServer busy={busy === "stage"} onPress={() => void send("stage", async () => (run.stage >= 4 ? run : sendStage(exp, 4))).then((r) => r && onNext())} />
    </View>
  );
}

/* ------------------------------------------------------------------ */
/* Stage 5: the statistics, one step at a time                         */
/* ------------------------------------------------------------------ */

const SAID: Record<Exclude<StepCheck, "right">, (choice: boolean) => string> = {
  unreadable: () => "Type a number, like 12.5.",
  sign: () => "Right size, wrong sign. Check which number you took from which.",
  wrong: (choice) => (choice ? "Not that one. Look again, or open a hint." : "Not yet. Check your working, or open a hint."),
};

function CurrentStep({ exp, step }: { exp: string; step: StepOut }) {
  const { busy, run: send } = useSend();
  const [typed, setTyped] = React.useState("");
  const [picked, setPicked] = React.useState<number | null>(null);
  const [said, setSaid] = React.useState("");
  const sending = React.useRef(false);
  const check = (answer: string | number) => {
    if (sending.current) return;
    sending.current = true;
    void send("check", () => sendStep(exp, step.id, { answer })).then((r) => {
      sending.current = false;
      if (r === "right") haptic.success();
      else if (r) {
        haptic.wrong();
        setSaid(SAID[r](step.kind === "choice"));
      }
    });
  };
  const more = step.hints.length < step.hintCount;
  return (
    <View style={{ gap: space[3] }}>
      {step.kind === "number" ? (
        <>
          <Field label={step.prompt} value={typed} onChangeText={setTyped} keyboardType="numbers-and-punctuation" autoComplete="off" autoCorrect={false} hint={step.dp === 0 ? "A whole number." : `Round to ${step.dp} decimal place${step.dp === 1 ? "" : "s"}.`} testID="lab-s-input" onSubmitEditing={() => typed.trim() && check(typed)} />
          <T v="caption" tone="muted">{`${step.dp === 0 ? "A whole number" : `Round to ${step.dp} decimal place${step.dp === 1 ? "" : "s"}`}${step.unit ? `, in ${step.unit.trim()}` : ""}.`}</T>
          <Button kind="quiet" label="Check" testID="lab-s-check" disabled={!typed.trim()} busy={busy === "check"} needsServer onPress={() => check(typed)} />
        </>
      ) : (
        <>
          <T v="bodyStrong">{step.prompt}</T>
          <OptionList
            testID="lab-s-options"
            mix={step.prompt}
            options={step.options ?? []}
            picked={picked}
            onPick={(i) => {
              // One pick at a time for a step: the next waits for this one's answer.
              if (sending.current) return;
              setPicked(i);
              check(i);
            }}
          />
        </>
      )}
      <T v="small" tone="danger" accessibilityLiveRegion="polite" style={{ minHeight: 20 }}>
        {said}
      </T>
      {step.hints.map((h, i) => (
        <HintText key={i} testID={`lab-s-hint-${i}`}>
          {h}
        </HintText>
      ))}
      {more ? <Button kind="text" label={step.hints.length === 0 ? "Hint" : step.hints.length + 1 >= step.hintCount ? "Show me the sum" : "Another hint"} testID="lab-s-hint" busy={busy === "hint"} needsServer onPress={() => void send("hint", () => sendStep(exp, step.id, { hint: true }))} /> : null}
    </View>
  );
}

export function StatsStage({ exp, run, onNext }: { exp: string; run: RunOut; onNext: () => void }) {
  const c = useTheme();
  const plan = run.stats;
  const at = plan.steps.findIndex((s) => !s.done);
  const done = at < 0;
  const doneCount = done ? plan.steps.length : at;
  return (
    <View style={{ gap: space[6] }}>
      <View style={{ gap: space[3] }}>
        <T v="h2" accessibilityRole="header">
          {plan.test}
        </T>
        <T>{plan.why}</T>
        <Stone quiet>
          <T v="small">{plan.dataNote}</T>
        </Stone>
      </View>
      {plan.tables.map((t) => (
        <DataTable key={t.caption} table={t} />
      ))}
      <View style={{ gap: space[2] }}>
        <T v="small" tone="muted" num>
          {done ? "All steps done" : `Step ${at + 1} of ${plan.steps.length}`}
        </T>
        <ProgressFill pct={(doneCount / Math.max(1, plan.steps.length)) * 100} height={6} track={c.card} />
      </View>
      {plan.steps.slice(0, doneCount).map((s, i) => (
        <View key={s.id} style={{ flexDirection: "row", gap: space[3] }}>
          <Check size={18} color={c.ink} style={{ marginTop: 2 }} />
          <View style={{ flex: 1, gap: 2 }}>
            <T v="small" tone="muted">{`${i + 1}. ${s.prompt}`}</T>
            <T v="bodyStrong" num>
              {s.answer ?? ""}
            </T>
            <T v="small">{s.working ?? ""}</T>
          </View>
        </View>
      ))}
      {!done ? (
        <Enter key={plan.steps[at]!.id} i={0}>
          <CurrentStep exp={exp} step={plan.steps[at]!} />
        </Enter>
      ) : (
        <View style={{ gap: space[2] }}>
          {plan.score ? <T v="bodyStrong">{`${plan.score.right} of ${plan.score.total} steps worked out without being shown the sum.`}</T> : null}
          <Button label="Write the lab report" testID="lab-s-next" onPress={onNext} />
        </View>
      )}
    </View>
  );
}

/* ------------------------------------------------------------------ */
/* Stage 6: the lab report                                             */
/* ------------------------------------------------------------------ */

export const wordCount = (text: string): number => (text.trim().match(/[\p{L}\p{N}][\p{L}\p{N}'.-]*/gu) ?? []).length;
/** The section each rubric line is about, and the unit of a results number: as on the website (src/lib/lab/report.ts). */
const RUBRIC_SECTION: Record<string, ReportSection | undefined> = { aim: "aim", method: "method", values: "results", stat: "results", conclusion: "discussion", limit: "discussion" };
const unitOf = (label: string) => (/^Mean for /.test(label) ? " ms" : /^Span /.test(label) ? " digits" : "");
const metIn = (g: ReportGrade, id: string) => g.items.find((i) => i.id === id)?.met === true;

/** What the check looks for, and after a check whether it was found and what to do. */
function RubricLines({ rows, grade, basis }: { rows: PracticalSpec["report"]["rubric"]; grade: ReportGrade | null; basis?: string }) {
  const c = useTheme();
  return (
    <View style={{ gap: space[2] }}>
      {rows.map((r) => {
        const got = grade?.items.find((i) => i.id === r.id);
        return (
          <View key={r.id} style={{ flexDirection: "row", gap: space[2] }}>
            {got?.met ? <Check size={16} color={c.ink} strokeWidth={3} style={{ marginTop: 2 }} /> : <Minus size={16} color={got ? c.danger : c.muted} style={{ marginTop: 2 }} />}
            <View style={{ flex: 1, gap: 2 }}>
              <T v="small" style={{ fontWeight: "700" }}>
                {r.label}
              </T>
              {r.id === "conclusion" && basis ? (
                <T v="caption" tone="muted">
                  {basis}
                </T>
              ) : null}
              {got ? <T v="small" tone={got.met ? "ink" : "danger"}>{`${got.met ? "Met. " : "Not met. "}${got.feedback}`}</T> : null}
            </View>
          </View>
        );
      })}
    </View>
  );
}

export function ReportStage({ exp, spec, run, onChecked, after }: { exp: string; spec: PracticalSpec; run: RunOut; onChecked: (g: ReportGrade) => void; after: React.ReactNode }) {
  const c = useTheme();
  const { busy, run: send } = useSend();
  const [at, setAt] = React.useState(0);
  const sec = spec.report.sections[at] ?? spec.report.sections[0]!;
  const last = at >= spec.report.sections.length - 1;
  const [text, setText] = React.useState<ReportText>(EMPTY_REPORT);
  const count = wordCount(text[sec.id]);
  const [grade, setGrade] = React.useState<ReportGrade | null>(null);
  const loaded = React.useRef(false);
  React.useEffect(() => {
    let live = true;
    void loadDraft(exp).then((d) => {
      if (live && !loaded.current) setText(d);
      loaded.current = true;
    });
    return () => {
      live = false;
    };
  }, [exp]);
  const set = (id: ReportSection, v: string) => {
    loaded.current = true;
    const next = { ...text, [id]: v };
    setText(next);
    saveDraft(exp, next);
  };
  const share = () => void Share.share({ message: [`Lab report: ${spec.title}`, ...spec.report.sections.map((s) => `${s.title}\n${text[s.id].trim()}`)].join("\n\n") }).catch(() => undefined);
  return (
    <View style={{ gap: space[6] }}>
      <View style={{ gap: space[2] }}>
        <T v="h2" accessibilityRole="header">
          Lab report
        </T>
        <T tone="muted">Four short sections, in your own words.</T>
      </View>
      <View style={{ flexDirection: "row", gap: space[2] }}>
        {spec.report.sections.map((x, k) => {
          const written = wordCount(text[x.id]) >= x.minWords;
          return (
            <Press key={x.id} accessibilityRole="button" accessibilityState={{ selected: k === at }} accessibilityLabel={`${x.title}${written ? ", written" : ""}`} onPress={() => setAt(k)} testID={`lab-r-tab-${x.id}`} style={{ flex: 1 }} innerStyle={{ minHeight: layout.target, justifyContent: "flex-end", gap: space[1] }}>
              <T v="caption" tone={k === at ? "ink" : "muted"} numberOfLines={1} maxFontSizeMultiplier={1.2}>
                {x.title}
              </T>
              <View style={{ height: 4, borderRadius: 2, backgroundColor: k === at ? c.ink : written ? c.lime : c.hairline }} />
            </Press>
          );
        })}
      </View>
      {sec.id === "results" ? (
        <View style={{ gap: space[2] }}>
          <Label>Your numbers</Label>
          {run.numbers.map((n) => (
            <View key={n.label} style={{ flexDirection: "row", justifyContent: "space-between", gap: space[3] }}>
              <T v="small" tone="muted" style={{ flex: 1 }}>
                {n.label}
              </T>
              <T v="small" num style={{ fontWeight: "700" }}>
                {`${n.value.toFixed(n.dp)}${unitOf(n.label)}`}
              </T>
            </View>
          ))}
          {run.data.reading ? <T v="small">{run.data.reading}</T> : null}
        </View>
      ) : null}
      <View key={sec.id} style={{ gap: space[1] }}>
        <Field label={sec.title} hint={spec.report.guide[sec.id]} area value={text[sec.id]} onChangeText={(v) => set(sec.id, v)} testID={`lab-r-${sec.id}`} />
        <T v="caption" tone="muted" num>{`${count} ${count === 1 ? "word" : "words"}. Aim for ${sec.minWords} or more.`}</T>
        {sec.id === "method" && run.mode !== "timed" ? (
          <T v="small" tone="muted">
            {run.mode === "sample" ? "Your numbers come from the sample data set: say so here." : "Your numbers come from your untimed run: say so here."}
          </T>
        ) : null}
      </View>
      <RubricLines rows={spec.report.rubric.filter((r) => RUBRIC_SECTION[r.id] === sec.id)} grade={grade} basis={spec.report.basis} />
      <View style={{ gap: space[2] }}>
        {last || grade ? (
          <>
            <Button
              label={grade ? "Check again" : "Check my report"}
              testID="lab-r-check"
              busy={busy === "report"}
              needsServer
              onPress={() =>
                void send("report", () => sendReport(exp, text)).then((g) => {
                  if (!g) return;
                  setGrade(g);
                  onChecked(g);
                })
              }
            />
            <Button kind="quiet" label="Share the report" testID="lab-r-share" onPress={share} />
          </>
        ) : (
          <Button label={`Next: ${spec.report.sections[at + 1]!.title}`} testID="lab-r-next" onPress={() => setAt(at + 1)} />
        )}
      </View>
      {grade ? (
        <View style={{ gap: space[3] }} accessibilityLiveRegion="polite">
          <Label>{`${grade.met} of ${grade.total} met`}</Label>
          <RubricLines rows={[...spec.report.rubric].sort((a, b) => Number(metIn(grade, a.id)) - Number(metIn(grade, b.id)))} grade={grade} />
          <T v="caption" tone="muted">
            {spec.report.limits}
          </T>
        </View>
      ) : null}
      {grade || run.report ? after : null}
    </View>
  );
}
