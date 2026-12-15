import { router } from "expo-router";
import { Check } from "lucide-react-native";
import * as React from "react";
import { Alert, ScrollView, View } from "react-native";

import { ApiFailure } from "@/api/errors";

import { Button, Label, Loaded, SkeletonCard, SkeletonGroup, SkeletonRow, SkeletonTitle, Stone, T } from "@/ds";
import { haptic } from "@/lib/haptics";
import { Press, Swap } from "@/motion";
import { space, useTheme } from "@/theme";
import { recordCheck } from "../progress";
import { QuestionRun } from "../run";
import { Page } from "../shell";
import type { LabExperiment } from "../types";
import { dropRun, heldRun, holdRun, saveFailed, sendRun, usePractical } from "./api";
import { capRows, newRunId } from "./engine";
import { ChangeTask, SpanTask } from "./memory";
import { AdjustTask, ParticipantIntro, RecallTask, TimedTrials } from "./participant";
import { ClassStage, DataStage, DesignStage, ReportStage, StatsStage } from "./stages";
import type { DoneRun, PracticalSpec, RunMode, RunOut, TrialRow } from "./types";

/**
 * A Lab practical in six stages, the website's order: participant, the
 * experimenter (design), your data, class data, statistics, lab report.
 * Stages open one at a time; the server keeps how far the student got, so
 * the run and its stages show on the website too.
 */

type StageId = "participant" | "design" | "data" | "class" | "stats" | "report";
const ORDER: StageId[] = ["participant", "design", "data", "class", "stats", "report"];

/** The furthest stage open, as an index into ORDER (a run with too few clean trials stops at Your data). */
export function reachedIndex(run: RunOut | null): number {
  if (!run) return 0;
  return run.summary.usable ? Math.min(Math.max(1, run.stage), 5) : Math.min(Math.max(1, run.stage), 2);
}

function StageRow({ spec, current, reached, onGo }: { spec: PracticalSpec; current: StageId; reached: number; onGo: (s: StageId) => void }) {
  const c = useTheme();
  const at = ORDER.indexOf(current);
  return (
    <View style={{ gap: space[1] }}>
      <T v="caption" tone="muted" num>{`Stage ${at + 1} of ${ORDER.length}`}</T>
      <ScrollView horizontal keyboardShouldPersistTaps="handled" showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: space[2] }}>
        {ORDER.map((id, k) => {
          const open = k <= reached;
          const on = id === current;
          const label = spec.stages[k]?.label ?? id;
          return (
            <Press
              key={id}
              testID={`lab-stage-${id}`}
              accessibilityRole="button"
              accessibilityState={{ selected: on, disabled: !open }}
              accessibilityLabel={`Stage ${k + 1}, ${label}${on ? ", current" : open ? "" : ", not open yet"}`}
              disabled={!open}
              onPress={() => {
                haptic.select();
                onGo(id);
              }}
              scale={0.96}
              innerStyle={{ minHeight: 44, flexDirection: "row", alignItems: "center", gap: space[2], paddingHorizontal: space[3], borderRadius: 999, backgroundColor: on ? c.ink : c.card, opacity: open ? 1 : 0.5 }}
            >
              {k < reached && !on ? <Check size={14} color={c.ink} strokeWidth={3} /> : <T v="caption" num style={{ color: on ? c.bg : c.ink }}>{String(k + 1)}</T>}
              <T v="small" style={{ color: on ? c.bg : c.ink, fontWeight: "600" }}>
                {label}
              </T>
            </Press>
          );
        })}
      </ScrollView>
    </View>
  );
}

/** Answers that will not change on a retry: the run can only be discarded. */
const REFUSED = new Set([400, 404, 413, 422]);

type Live = { mode: RunMode; variant: string | null; seed: number };

export function PracticalScreen({ exp }: { exp: LabExperiment }) {
  const q = usePractical(exp.id);
  const view = q.data;
  const run = view?.run ?? null;
  const reached = reachedIndex(run);
  const [stage, setStage] = React.useState<StageId | null>(null);
  const [live, setLive] = React.useState<Live | null>(null);
  const [saving, setSaving] = React.useState<DoneRun | null>(null);
  /** retry: the connection failed, try again. final: the server refused this run for good, so it can be discarded. */
  const [failed, setFailed] = React.useState<false | "retry" | "final">(false);
  const [checking, setChecking] = React.useState(false);
  const [reading, setReading] = React.useState(false);

  // A run finished while offline (or in a session that closed) is sent again when the screen opens.
  React.useEffect(() => {
    let alive = true;
    void heldRun(exp.id).then((r) => {
      if (alive && r) {
        setSaving(r);
        setFailed("retry");
      }
    });
    return () => {
      alive = false;
    };
  }, [exp.id]);

  const current: StageId = stage ?? (run ? ORDER[Math.max(1, reached)]! : "participant");
  const go = (s: StageId) => setStage(s);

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
      }
    },
    [exp.id],
  );

  const start = (spec: PracticalSpec, mode: RunMode, variant: string | null) => {
    if (mode === "sample") return void save({ id: newRunId(), mode, variant, input: "none", device: "phone", trials: [] });
    const plan = spec.plans[variant ?? "default"] ?? Object.values(spec.plans)[0];
    if (!plan) return;
    setLive({ mode, variant, seed: plan.seed });
  };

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
      <Page testID="lab-practical" home="/lab" title={exp.title} area="practise">
        <Loaded
          q={q}
          what="this practical"
          skeleton={
            <SkeletonGroup>
              <SkeletonTitle sub />
              <SkeletonCard h={140} />
              {[0, 1, 2, 3, 4, 5].map((i) => <SkeletonRow key={i} i={i} icon />)}
            </SkeletonGroup>
          }
        >
          {() => null}
        </Loaded>
      </Page>
    );
  const spec = view.spec;

  if (checking)
    return <QuestionRun testID="lab-check" title={exp.title} steps={exp.checks.map((k, i) => ({ id: `${exp.id}-${i}`, prompt: k.q, options: k.options, answer: k.answer, why: k.why }))} onClose={() => setChecking(false)} onDone={(r) => recordCheck(exp.id, r.map((x) => x.picked))} doneLabel="Back to the practical" />;

  if (saving)
    return (
      <Page testID="lab-practical-saving" home="/lab" title={exp.title} area="practise" footer={
          failed ? (
            <>
              <Button label="Try again" testID="lab-p-retry" needsServer onPress={() => void save(saving)} />
              {failed === "final" ? (
                <Button
                  kind="danger"
                  label="Discard this run"
                  testID="lab-p-discard"
                  onPress={() =>
                    Alert.alert("Discard this run?", "The server could not take it. It will be removed from this phone.", [
                      { text: "Keep it", style: "cancel" },
                      {
                        text: "Discard",
                        style: "destructive",
                        onPress: () => {
                          void dropRun(exp.id);
                          setSaving(null);
                          setFailed(false);
                          setLive(null);
                        },
                      },
                    ])
                  }
                />
              ) : null}
            </>
          ) : undefined
        }
      >
        {failed === "final" ? (
          <View style={{ gap: space[2] }}>
            <T v="h2" accessibilityRole="header">
              This run could not be saved
            </T>
            <T>The server did not accept it. You can try once more, or discard it and run the task again.</T>
          </View>
        ) : failed ? (
          <View style={{ gap: space[2] }}>
            <T v="h2" accessibilityRole="header">
              Your run is kept on this phone
            </T>
            <T>It has not reached the server yet. Try again when you are online. Nothing is lost.</T>
          </View>
        ) : (
          <T v="bodyStrong" accessibilityLiveRegion="polite">
            Working out your results.
          </T>
        )}
      </Page>
    );

  if (live) {
    const plan = (spec.plans[live.variant ?? "default"] ?? Object.values(spec.plans)[0])!.plan;
    const close = () => setLive(null);
    const key = `${live.seed}-${live.mode}`;
    if (spec.kind === "recall") return <RecallTask key={key} spec={spec} plan={plan} untimed={live.mode === "untimed"} onFinish={finish} onClose={close} />;
    if (spec.kind === "adjust") return <AdjustTask key={key} spec={spec} plan={plan} onFinish={finish} onClose={close} />;
    if (spec.kind === "span") return <SpanTask key={key} spec={spec} plan={plan} untimed={live.mode === "untimed"} onFinish={finish} onClose={close} />;
    if (spec.kind === "change") return <ChangeTask key={key} spec={spec} plan={plan} untimed={live.mode === "untimed"} onFinish={finish} onClose={close} />;
    return <TimedTrials key={key} spec={spec} plan={plan} mode={live.mode} onFinish={finish} onClose={close} />;
  }

  const background = (
    <View style={{ gap: space[4] }}>
      <Label>Background</Label>
      {reading ? (
        <>
          <T v="bodyStrong">What usually happens</T>
          <T v="reading">{exp.finding}</T>
          <T v="bodyStrong">Why it happens</T>
          {exp.theory.map((p) => (
            <T key={p} v="reading">
              {p}
            </T>
          ))}
          <T v="bodyStrong">In the clinic</T>
          {exp.clinic.map((p) => (
            <T key={p} v="reading">
              {p}
            </T>
          ))}
          <T v="small" tone="muted">{`How sure are we? ${exp.evidence.status}.`}</T>
        </>
      ) : (
        <Button kind="quiet" label="Read what usually happens, and why" testID="lab-p-read" onPress={() => setReading(true)} />
      )}
      {exp.checks.length ? <Button label="Check yourself" testID="lab-p-checks" onPress={() => setChecking(true)} /> : null}
      <Button kind="text" label="Back to the Lab" onPress={() => router.replace("/lab")} />
    </View>
  );

  return (
    <Page testID="lab-practical" home="/lab" title={exp.title} lead={exp.question} area="practise">
      <StageRow spec={spec} current={current} reached={reached} onGo={go} />
      <Swap k={current} dir={1} style={{ gap: space[5] }}>
        {current === "participant" || !run ? (
          <ParticipantIntro spec={spec} ranBefore={!!run} onStart={(mode, variant) => start(spec, mode, variant)} />
        ) : current === "design" ? (
          <DesignStage exp={exp.id} spec={spec} run={run} onNext={() => go("data")} />
        ) : current === "data" ? (
          <DataStage exp={exp.id} run={run} onNext={() => go("class")} onRerun={() => go("participant")} />
        ) : current === "class" ? (
          <ClassStage exp={exp.id} spec={spec} run={run} onNext={() => go("stats")} />
        ) : current === "stats" ? (
          <StatsStage exp={exp.id} run={run} onNext={() => go("report")} />
        ) : (
          <ReportStage exp={exp.id} spec={spec} run={run} onChecked={() => undefined} after={background} />
        )}
      </Swap>
      {run && current !== "participant" && view.record ? (
        <Stone quiet>
          <T v="caption" tone="muted">{`Saved to your progress. Run ${view.record.runs} ${view.record.runs === 1 ? "time" : "times"}. It shows on the website too.`}</T>
        </Stone>
      ) : null}
    </Page>
  );
}
