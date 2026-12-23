import { ChevronDown, ChevronUp, Clock, Lightbulb, Route } from "lucide-react-native";
import * as React from "react";
import { View } from "react-native";
import Animated, { useReducedMotion } from "react-native-reanimated";

import { Button, Chips, Label, Stone, T } from "@/ds";
import { haptic } from "@/lib/haptics";
import { presets, Press } from "@/motion";
import { layout, space, useTheme } from "@/theme";
import { pushOnce } from "@/api/prefetch";
import { play, useMove } from "../api";
import { EndPanel, GameFrame, HudLine, leave, MoveError } from "../frame";
import { BatchResult } from "./batch-result";
import { AskFirst, Story, Tile } from "../parts";
import { useReactions } from "../reactions";
import type { DailyMove, WorkupAction, WorkupView } from "../types";
import { dailyMoveOrReload } from "./daily-move";
import { applyTap, isTap } from "./workup-local";
import { CaseGenogram, CaseTimeline } from "./workup-diagrams";
import { BudgetLine, canPay, CollateralPanel, InvestigationDebrief, RankPicker, SnapStep, testLine } from "./workup-investigation";

const HOW = [
  "Work the case up the way you would in the OPD: referral, history, mental state, risk, tests, differentials, formulation and plan.",
  "History has a time limit, so choose what this patient most needs. Some details only come out with the right follow-up question.",
  "After the history and again after the mental state, commit your three most likely diagnoses and how likely each is. Tests cost the family money and take days.",
  "Each stage is marked once you send it. Unsafe choices cost points. Your work saves after every step, so you can leave and come back.",
  "The debrief scores your reasoning on its own: the order of your questions, how your list changed, what you chose to find out, and safety.",
  "Up to 3 hints before you rank the diagnoses: the first is free, the next two cost 5 points each.",
];
const GRADE = { best: "Best", ok: "Acceptable", unsafe: "Unsafe" } as const;
const PLAN = { core: "Core step", ok: "Fine, not essential", avoid: "Leave out" } as const;
const NEED = { 2: "Needed", 1: "Reasonable", 0: "Not needed now" } as const;

/** The Daily case as a staged work-up. Every move is checked and scored on the server. */
export function WorkupCase({ first, mode, caseId, another }: { first: DailyMove & { workup: WorkupView }; mode: "daily" | "practice"; caseId?: string; another: () => void }) {
  const mv = useMove();
  const react = useReactions();
  const [res, setRes] = React.useState(first);
  const w = res.workup;
  const id = caseId ?? w.caseId;
  // The taps of the open stage: shown at once, sent together when the stage ends (or when the screen is left).
  const queue = React.useRef<WorkupAction[]>([]);
  React.useEffect(
    () => () => {
      const actions = queue.current;
      if (actions.length) void play("daily", "move", { mode, caseId: id, actions, format: "workup" }).catch(() => undefined);
      queue.current = [];
    },
    [mode, id],
  );
  const act = async (action: WorkupAction) => {
    if (mv.pending) return;
    const local = isTap(action) ? applyTap(res.workup, res.ahead, action) : null;
    if (local) {
      queue.current = [...queue.current, action];
      haptic.select();
      setRes({ ...res, workup: local });
      return;
    }
    const waiting = queue.current;
    const move = waiting.length ? { actions: [...waiting, action] } : { action };
    const r = await mv.run(() =>
      dailyMoveOrReload({ mode, caseId: id, ...move, format: "workup", ahead: true }, (fresh) => {
        queue.current = [];
        if (fresh.workup) setRes({ ...fresh, workup: fresh.workup });
      }),
    );
    if (!r?.workup) return;
    queue.current = [];
    if (action.t === "w" && action.k === "risk") react.answer(r.workup.risk?.actions.find((a) => a.i === action.i)?.grade === "best");
    else if (action.t === "w" && action.k === "ddx") react.answer(r.workup.ddx?.why?.find((x) => x.id === action.ids[0])?.correct === true);
    else haptic.select();
    setRes({ ...r, workup: r.workup });
  };
  return <WorkupBoard w={w} title={mode === "daily" ? `Daily case #${res.meta.number}` : "Practice case"} pending={mv.pending} error={mv.error} act={(a) => void act(a)} another={another} xp={res.xp} streak={mode === "daily" ? res.meta.streak : null} half={mode === "daily"} />;
}

type Act = (a: WorkupAction) => void;

/** The board itself, separate from the server calls so it can be tested with any view. */
export function WorkupBoard({ w, title, pending, error, act, another, xp = 0, streak = null, batch = null, replay, half = false }: { /** Today's case: after the first half (risk and a first diagnosis) the day is done; the rest waits for a tap. */ half?: boolean;  w: WorkupView; title: string; pending: boolean; error: string | null; act: Act; another: () => void; xp?: number; streak?: number | null; /** How the batch did today (the server's own numbers). */ batch?: unknown; /** Investigate any case: kept on this phone only, never saved or paid. */ replay?: { restart: () => void } }) {
  const [draft, setDraft] = React.useState<Draft>(EMPTY);
  const [draftStage, setDraftStage] = React.useState(w.stage);
  if (draftStage !== w.stage) {
    // A new stage starts with a clean draft.
    setDraftStage(w.stage);
    setDraft(EMPTY);
  }
  const [goOn, setGoOn] = React.useState(false);
  const c = useTheme();
  const stage = w.stages[w.stage];
  const snapNow = w.investigation?.snapNow ?? null;
  const name = (w.opening?.who ?? "The patient").split(",")[0] ?? "The patient";

  if (w.stage >= 8 && w.debrief) {
    return (
      <GameFrame
        testID="case-workup"
        title={title}
        thumb={
          replay ? (
            <>
              <Button label="Investigate another case" onPress={another} testID="workup-another" />
              <Button kind="text" label="Play this case again" onPress={replay.restart} testID="workup-restart" />
            </>
          ) : (
            <>
              <Button label="Work up another case" onPress={another} testID="workup-another" />
              <Button kind="text" label="Investigate any case" onPress={() => pushOnce(INVESTIGATE)} icon={<Route size={16} color={c.link} />} testID="workup-any" />
            </>
          )
        }
      >
        <EndPanel quiet kicker="Debrief" score={String(w.score.total)} scoreOf="100" line={w.ddx?.answer?.name} outcome={w.status === "solved" ? (w.score.total >= 70 ? "won" : "mixed") : "lost"} stats={[...(w.score.reasoning ? [{ label: "Reasoning", value: `${w.score.reasoning.got}/${w.score.reasoning.max}` }] : []), ...(xp ? [{ label: "XP", value: `+${xp}` }] : []), ...(streak !== null ? [{ label: "Days in a row", value: String(streak) }] : [])]}>
          {batch ? <BatchResult stats={batch} /> : null}
          <Debrief w={w} name={name} />
        </EndPanel>
      </GameFrame>
    );
  }

  if (half && w.stage === 6 && !goOn) {
    return (
      <GameFrame
        testID="case-workup"
        title={title}
        score={String(w.score.total)}
        scoreLabel="Points so far"
        thumb={
          <>
            <Button label="Finish the full work-up" onPress={() => setGoOn(true)} testID="workup-go-on" />
            <Button kind="text" label="Later" onPress={leave} testID="workup-later" />
          </>
        }
      >
        <Stone testID="workup-half">
          <View style={{ gap: space[2] }}>
            <T v="h2">Done for today</T>
            <T>{`${streak ? `${streak} ${streak === 1 ? "day" : "days"} in a row.` : "Today counts for your streak."} The formulation and the plan are left. Do them now or any time today, for the full points.`}</T>
          </View>
        </Stone>
        <CaseSoFar w={w} />
      </GameFrame>
    );
  }

  const thumb = <Thumb w={w} draft={draft} pending={pending} act={act} />;
  return (
    <GameFrame
      testID="case-workup"
      title={title}
      howTo={HOW}
      score={String(w.score.total)}
      scoreLabel="Points so far"
      hud={<HudLine left={`${w.stage + 1} of ${w.stages.length}: ${stage?.label ?? ""}`} right={w.setting} />}
      saves={!replay}
      confirmLeave={false}
      scrollKey={w.stage}
      thumb={thumb}
    >
      <StageStrip w={w} />
      <CaseSoFar w={w} />
      <MoveError text={error} />
      {w.stage === 0 ? <Referral w={w} /> : null}
      {w.stage === 1 ? <History w={w} act={act} pending={pending} /> : null}
      {(w.stage === 2 || w.stage === 3) && snapNow && w.investigation ? <SnapStep inv={w.investigation} at={snapNow} rank={draft.rank} conf={draft.conf} onChange={(r) => setDraft((s) => ({ ...s, ...r }))} /> : null}
      {w.stage === 2 && !snapNow ? <Mse w={w} act={act} pending={pending} draft={draft} setDraft={setDraft} /> : null}
      {w.stage === 3 && !snapNow ? <Risk w={w} act={act} pending={pending} draft={draft} setDraft={setDraft} /> : null}
      {w.stage === 4 ? <Tests w={w} act={act} pending={pending} /> : null}
      {w.stage === 5 ? <Ddx w={w} draft={draft} setDraft={setDraft} /> : null}
      {w.stage === 6 ? <Formulation w={w} draft={draft} setDraft={setDraft} /> : null}
      {w.stage === 7 ? <Plan w={w} draft={draft} setDraft={setDraft} /> : null}
      {w.stage <= 5 ? <Hints w={w} act={act} pending={pending} /> : null}
      <AskFirst label="Stop here and see the debrief" title="Stop the work-up here?" body="The work-up ends here and you see the debrief." yes="Stop and see the debrief" onYes={() => act({ t: "giveup" })} disabled={pending} testID="workup-giveup" />
      {replay ? (
        <AskFirst label="Start this case again" title="Start this case again?" body="Your moves on this case are cleared from this phone." yes="Start again" onYes={replay.restart} disabled={pending} testID="workup-restart" />
      ) : (
        <Button kind="text" label="Investigate any case" onPress={() => pushOnce(INVESTIGATE)} icon={<Route size={16} color={c.link} />} testID="workup-any" />
      )}
    </GameFrame>
  );
}

/** Where Investigate any case opens. */
export const INVESTIGATE = "/case/investigate";

/** `conf`: the confidence beside each pick in `rank` (investigations only). */
type Draft = { marked: string[]; level: string | null; act: number | null; rank: string[]; conf: number[]; form: Record<string, string>; plan: string[] };
const EMPTY: Draft = { marked: [], level: null, act: null, rank: [], conf: [], form: {}, plan: [] };
type DraftProps = { draft: Draft; setDraft: React.Dispatch<React.SetStateAction<Draft>> };

function Thumb({ w, draft, pending, act }: { w: WorkupView; draft: Draft; pending: boolean; act: Act }) {
  const examined = w.mse?.domains.filter((d) => d.examined).length ?? 0;
  const factors = w.formulation?.factors.length ?? 0;
  const b = (label: string, a: WorkupAction | null, testID: string) => <Button label={label} onPress={() => a && act(a)} disabled={pending || !a} busy={pending} testID={testID} />;
  const inv = w.investigation;
  const snapNow = inv?.snapNow ?? null;
  if ((w.stage === 2 || w.stage === 3) && snapNow) return b(draft.rank.length === 3 ? "Commit this list" : `Pick ${3 - draft.rank.length} more`, draft.rank.length === 3 ? { t: "w", k: "ddx-snap", at: snapNow, ids: draft.rank, c: draft.conf } : null, "workup-snap");
  switch (w.stage) {
    case 0:
      // Newer screens play every work-up as an investigation (older builds never send inv).
      return b("Start the history", { t: "w", k: "next", inv: true }, "workup-next");
    case 1:
      return b("Done with the history", { t: "w", k: "next" }, "workup-next");
    case 2:
      return b("Send my findings", examined ? { t: "w", k: "mse", ids: draft.marked } : null, "workup-mse");
    case 3:
      return b("Send my risk decision", draft.level && draft.act !== null ? { t: "w", k: "risk", lv: draft.level, i: draft.act } : null, "workup-risk");
    case 4:
      return b("Done with tests", { t: "w", k: "next" }, "workup-next");
    case 5:
      return b(draft.rank.length === 3 ? "Send my ranking" : `Pick ${3 - draft.rank.length} more`, draft.rank.length === 3 ? (inv ? { t: "w", k: "ddx", ids: draft.rank, c: draft.conf } : { t: "w", k: "ddx", ids: draft.rank }) : null, "workup-ddx");
    case 6:
      return b("Send my formulation", Object.keys(draft.form).length === factors ? { t: "w", k: "form", m: draft.form } : null, "workup-form");
    case 7:
      return b("Finish the case", draft.plan.length ? { t: "w", k: "plan", ids: draft.plan } : null, "workup-plan");
    default:
      return null;
  }
}

function StageStrip({ w }: { w: WorkupView }) {
  const c = useTheme();
  return (
    <View accessible accessibilityRole="progressbar" accessibilityLabel={`Stage ${w.stage + 1} of ${w.stages.length}: ${w.stages[w.stage]?.label ?? ""}`} accessibilityValue={{ min: 0, max: w.stages.length, now: w.stage + 1 }} style={{ flexDirection: "row", gap: 4 }}>
      {w.stages.map((s, i) => (
        <View key={s.id} style={{ flex: 1, height: 6, borderRadius: 3, backgroundColor: i < w.stage ? c.ink : i === w.stage ? c.lime : c.cardLine }} />
      ))}
    </View>
  );
}

/** What has been found so far, folded away, so the student can look back while working. */
function CaseSoFar({ w }: { w: WorkupView }) {
  const c = useTheme();
  const [open, setOpen] = React.useState(false);
  if (w.stage === 0) return null;
  const asked = w.history?.areas.filter((a) => a.asked) ?? [];
  const seen = w.mse?.domains.filter((d) => d.examined) ?? [];
  const tests = w.tests?.items.filter((t) => t.ordered) ?? [];
  return (
    <View style={{ gap: space[2] }}>
      <Press accessibilityRole="button" accessibilityLabel="The case so far" accessibilityState={{ expanded: open }} onPress={() => setOpen((o) => !o)} scale={0.98} testID="workup-notes" innerStyle={{ minHeight: layout.target, flexDirection: "row", alignItems: "center", gap: space[2] }}>
        {open ? <ChevronUp size={18} color={c.link} /> : <ChevronDown size={18} color={c.link} />}
        <T v="bodyStrong" tone="link">
          {open ? "Hide the case so far" : "The case so far"}
        </T>
      </Press>
      {open ? (
        <Stone style={{ gap: space[3] }} testID="workup-notes-body">
          <T v="small">{`${w.referral.from}. ${w.referral.whyNow}`}</T>
          {asked.map((a) => (
            <View key={a.id} style={{ gap: 2 }}>
              <T v="bodyStrong">{a.label}</T>
              <T v="small">{a.text ?? ""}</T>
              {a.follow
                .filter((f) => f.asked)
                .map((f) => (
                  <T key={f.id} v="small" tone="muted">{`${f.ask} ${f.text ?? ""}`}</T>
                ))}
            </View>
          ))}
          {seen.map((d) => (
            <T key={d.id} v="small">{`${d.label}: ${d.finding ?? ""}`}</T>
          ))}
          {tests.map((t) => (
            <T key={t.id} v="small">{`${t.label}: ${t.result ?? ""}`}</T>
          ))}
        </Stone>
      ) : null}
    </View>
  );
}

function Referral({ w }: { w: WorkupView }) {
  const r = w.referral;
  const o = w.opening;
  return (
    <>
      <Story kicker="Referral">
        <View style={{ gap: space[2] }} testID="workup-referral">
          <T v="bodyStrong">{r.from}</T>
          <T v="reading">{r.reason}</T>
          <T v="small" tone="muted">{`Why now: ${r.whyNow}`}</T>
        </View>
      </Story>
      {o ? (
        <Story kicker="The patient">
          <View style={{ gap: space[2] }}>
            <T v="bodyStrong">{o.who}</T>
            <T v="reading">{`"${o.says}"`}</T>
            <T v="small">{`How long: ${o.since}`}</T>
          </View>
        </Story>
      ) : null}
      <Story kicker="As they walk in">
        <View style={{ gap: space[3] }}>
          {r.arrive.map((p, i) => (
            <T key={i} v="reading">
              {p}
            </T>
          ))}
        </View>
      </Story>
    </>
  );
}

function History({ w, act, pending }: { w: WorkupView; act: Act; pending: boolean }) {
  const c = useTheme();
  const reduce = useReducedMotion();
  const h = w.history!;
  const left = h.budget - h.used;
  return (
    <View style={{ gap: space[3] }}>
      <View accessible accessibilityRole="progressbar" accessibilityLabel={`${left} of ${h.budget} minutes left`} style={{ gap: space[1] }}>
        <View style={{ flexDirection: "row", alignItems: "center", gap: space[2] }}>
          <Clock size={16} color={c.muted} />
          <T v="bodyStrong" num>{`${left} of ${h.budget} minutes left`}</T>
        </View>
        <View style={{ height: 8, borderRadius: 4, backgroundColor: c.cardLine, overflow: "hidden" }}>
          <View style={{ width: `${Math.min(100, (h.used / h.budget) * 100)}%`, height: "100%", backgroundColor: c.lime }} />
        </View>
      </View>
      <T v="small" tone="muted">
        You cannot ask everything. Choose what this patient most needs.
      </T>
      {h.areas.map((a) =>
        a.asked ? (
          <Animated.View key={a.id} entering={reduce ? undefined : presets.rise()}>
            <Stone style={{ gap: space[2] }}>
              <T v="bodyStrong">{a.label}</T>
              <T v="reading">{a.text ?? ""}</T>
              {a.follow.map((f) =>
                f.asked ? (
                  <View key={f.id} style={{ gap: 2, borderLeftWidth: 3, borderLeftColor: c.lime, paddingLeft: space[3] }}>
                    <T v="small" tone="muted">
                      {f.ask}
                    </T>
                    <T v="body">{f.text ?? ""}</T>
                  </View>
                ) : (
                  <Tile key={f.id} testID={`workup-ask-${f.id}`} text={`Ask: ${f.ask} (${f.cost} min)`} disabled={pending || left < f.cost} state={left < f.cost ? "dim" : "idle"} onPress={() => act({ t: "w", k: "ask", id: f.id })} />
                ),
              )}
            </Stone>
          </Animated.View>
        ) : (
          <Tile key={a.id} testID={`workup-ask-${a.id}`} text={`${a.label} (${a.cost} min)`} disabled={pending || left < a.cost} state={left < a.cost ? "dim" : "idle"} onPress={() => act({ t: "w", k: "ask", id: a.id })} />
        ),
      )}
      {w.investigation?.collateral ? <CollateralPanel c={w.investigation.collateral} now act={act} pending={pending} /> : null}
    </View>
  );
}

function Mse({ w, act, pending, draft, setDraft }: { w: WorkupView; act: Act; pending: boolean } & DraftProps) {
  const m = w.mse!;
  const examined = m.domains.filter((d) => d.examined);
  const left = m.max - examined.length;
  return (
    <View style={{ gap: space[3] }}>
      <T v="small" tone="muted">{`Examine up to ${m.max} areas (${left} left). Then mark each finding normal or abnormal.`}</T>
      {examined.map((d) => (
        <Stone key={d.id} style={{ gap: space[2] }}>
          <T v="bodyStrong">{d.label}</T>
          <T v="body">{d.finding ?? ""}</T>
          <Chips label={`${d.label}: normal or abnormal`} options={[{ id: "n", name: "Normal" }, { id: "a", name: "Abnormal" }]} value={draft.marked.includes(d.id) ? "a" : "n"} onChange={(v) => setDraft((s) => ({ ...s, marked: v === "a" ? [...new Set([...s.marked, d.id])] : s.marked.filter((x) => x !== d.id) }))} />
        </Stone>
      ))}
      {left > 0 ? (
        <View style={{ gap: space[2] }}>
          <Label>Examine</Label>
          {m.domains
            .filter((d) => !d.examined)
            .map((d) => (
              <Tile key={d.id} testID={`workup-exam-${d.id}`} text={d.label} disabled={pending} onPress={() => act({ t: "w", k: "exam", id: d.id })} />
            ))}
        </View>
      ) : null}
    </View>
  );
}

function Risk({ w, act, pending, draft, setDraft }: { w: WorkupView; act: Act; pending: boolean } & DraftProps) {
  const r = w.risk!;
  return (
    <View style={{ gap: space[3] }}>
      {r.questions.map((q) =>
        q.answer ? (
          <Stone key={q.id} style={{ gap: space[1] }}>
            <T v="bodyStrong">{q.label}</T>
            <T v="body">{q.answer}</T>
          </Stone>
        ) : (
          <Tile key={q.id} testID={`workup-rq-${q.id}`} text={`Ask about: ${q.label}`} disabled={pending} onPress={() => act({ t: "w", k: "rq", id: q.id })} />
        ),
      )}
      <Label>How high is the risk today?</Label>
      <Chips label="Risk level" options={r.levels.map((l) => ({ id: l, name: l[0]!.toUpperCase() + l.slice(1) }))} value={draft.level ?? ""} onChange={(v) => setDraft((s) => ({ ...s, level: v }))} />
      <Label>What do you do now?</Label>
      {r.actions.map((a) => (
        <Tile key={a.i} testID={`workup-act-${a.i}`} text={a.text} state={draft.act === a.i ? "on" : "idle"} onPress={() => setDraft((s) => ({ ...s, act: a.i }))} />
      ))}
    </View>
  );
}

function Tests({ w, act, pending }: { w: WorkupView; act: Act; pending: boolean }) {
  const t = w.tests!;
  const left = t.max - t.items.filter((x) => x.ordered).length;
  return (
    <View style={{ gap: space[3] }}>
      <T v="small" tone="muted">{`Order up to ${t.max} (${left} left). Order what will change your thinking.`}</T>
      <BudgetLine t={t} />
      {t.items.map((x) =>
        x.ordered ? (
          <Stone key={x.id} style={{ gap: space[1] }}>
            <T v="bodyStrong">{x.label}</T>
            <T v="body">{x.result ?? ""}</T>
          </Stone>
        ) : (
          <Tile key={x.id} testID={`workup-test-${x.id}`} text={testLine(x, t)} disabled={pending || left <= 0 || !canPay(x, t)} state={left <= 0 || !canPay(x, t) ? "dim" : "idle"} onPress={() => act({ t: "w", k: "test", id: x.id })} />
        ),
      )}
    </View>
  );
}

function Ddx({ w, draft, setDraft }: { w: WorkupView } & DraftProps) {
  const d = w.ddx!;
  if (w.investigation) {
    return (
      <View style={{ gap: space[2] }}>
        <T v="small" tone="muted">
          Your final three, most likely first, and how likely each is now.
        </T>
        <RankPicker pool={d.pool} rank={draft.rank} conf={draft.conf} onChange={(r) => setDraft((s) => ({ ...s, ...r }))} testPrefix="workup-dx" />
      </View>
    );
  }
  const toggle = (id: string) => setDraft((s) => ({ ...s, rank: s.rank.includes(id) ? s.rank.filter((x) => x !== id) : s.rank.length < 3 ? [...s.rank, id] : s.rank }));
  return (
    <View style={{ gap: space[2] }}>
      <T v="small" tone="muted">
        Pick three, most likely first. Tap again to take one out.
      </T>
      {d.pool.map((x) => {
        const at = draft.rank.indexOf(x.id);
        return <Tile key={x.id} testID={`workup-dx-${x.id}`} text={at >= 0 ? `${at + 1}. ${x.name}` : x.name} accessibilityLabel={at >= 0 ? `${x.name}, your choice ${at + 1}` : x.name} state={at >= 0 ? "on" : "idle"} onPress={() => toggle(x.id)} />;
      })}
    </View>
  );
}

function Formulation({ w, draft, setDraft }: { w: WorkupView } & DraftProps) {
  const f = w.formulation!;
  return (
    <View style={{ gap: space[3] }}>
      <T v="small" tone="muted">
        Place each factor in one of the five Ps.
      </T>
      {f.factors.map((x) => (
        <Stone key={x.id} style={{ gap: space[2] }}>
          <T v="body">{x.text}</T>
          <Chips label={`Which P: ${x.text}`} options={f.ps.map((p) => ({ id: p.id as string, name: p.label }))} value={draft.form[x.id] ?? ""} onChange={(v) => setDraft((s) => ({ ...s, form: { ...s.form, [x.id]: v } }))} />
        </Stone>
      ))}
    </View>
  );
}

function Plan({ w, draft, setDraft }: { w: WorkupView } & DraftProps) {
  const p = w.plan!;
  return (
    <View style={{ gap: space[2] }}>
      <T v="small" tone="muted">
        Choose the steps you would take as the psychologist. Leave out anything unsafe or outside your role.
      </T>
      {p.items.map((x) => {
        const on = draft.plan.includes(x.id);
        return <Tile key={x.id} testID={`workup-plan-${x.id}`} text={x.text} state={on ? "on" : "idle"} onPress={() => setDraft((s) => ({ ...s, plan: on ? s.plan.filter((y) => y !== x.id) : [...s.plan, x.id] }))} />;
      })}
    </View>
  );
}

function Hints({ w, act, pending }: { w: WorkupView; act: Act; pending: boolean }) {
  const c = useTheme();
  const next = w.hints.next;
  return (
    <View style={{ gap: space[2] }}>
      {w.hints.steps.map((h, k) => (
        <T key={k} testID={`workup-hint-${k + 1}`}>{`Hint ${k + 1}. ${h}`}</T>
      ))}
      {next ? <Button kind="text" label={`Hint ${next.n} of ${w.hints.max}: ${next.points ? `minus ${next.points}` : "free"}`} disabled={pending} onPress={() => act({ t: "hint" })} icon={<Lightbulb size={16} color={c.link} />} testID="workup-hint" /> : null}
    </View>
  );
}

function Debrief({ w, name }: { w: WorkupView; name: string }) {
  const c = useTheme();
  const d = w.debrief!;
  return (
    <View style={{ gap: space[5] }} testID="workup-debrief">
      <View style={{ gap: space[2] }}>
        <Label>Score by stage</Label>
        {w.score.parts.map((p) => (
          <View key={p.id} accessible accessibilityLabel={`${p.label}: ${p.got} of ${p.max}`} style={{ gap: 2 }}>
            <View style={{ flexDirection: "row", justifyContent: "space-between" }}>
              <T v="bodyStrong">{p.label}</T>
              <T v="bodyStrong" num>{`${p.got}/${p.max}`}</T>
            </View>
            <View style={{ height: 6, borderRadius: 3, backgroundColor: c.cardLine, overflow: "hidden" }}>
              <View style={{ width: `${(p.got / p.max) * 100}%`, height: "100%", backgroundColor: c.lime }} />
            </View>
          </View>
        ))}
        {w.score.hintLoss ? <T v="small" tone="muted">{`Hints: minus ${w.score.hintLoss}`}</T> : null}
      </View>
      {w.investigation?.debrief ? <InvestigationDebrief inv={w.investigation} reasoning={w.score.reasoning} /> : null}
      {w.ddx?.answer ? (
        <Stone style={{ gap: 2 }}>
          <T v="bodyStrong">{`The diagnosis: ${w.ddx.answer.name}`}</T>
          <T v="small" tone="muted">
            {w.ddx.answer.chapter}
          </T>
        </Stone>
      ) : null}
      <Block title="The consultant's walkthrough" items={d.walk} reading />
      {d.missed.length ? <Block title="What you missed" items={d.missed} /> : null}
      <View style={{ gap: space[2] }}>
        <Label>Timeline</Label>
        <CaseTimeline items={d.timeline} name={name} />
      </View>
      <View style={{ gap: space[2] }}>
        <Label>Family tree</Label>
        <CaseGenogram people={d.genogram.people} links={d.genogram.links} name={name} />
      </View>
      {w.mse?.submitted ? <Block title="Your mental state findings, marked" items={w.mse.domains.filter((x) => x.examined).map((x) => `${x.marked === x.abnormal ? "\u2713" : "\u2717"} ${x.label}: ${x.abnormal ? "abnormal" : "within normal limits"}. ${x.finding ?? ""}`)} /> : null}
      {w.risk?.truth ? <Block title={`Risk was ${w.risk.truth.level}`} items={[w.risk.truth.why, ...w.risk.actions.filter((a) => a.grade).map((a) => `${GRADE[a.grade!]}${w.risk!.picked?.act === a.i ? ", your choice" : ""}: ${a.text}. ${a.why ?? ""}`)]} /> : null}
      {w.ddx?.why ? <Block title="Why each diagnosis is or is not it" items={w.ddx.why.filter((x) => x.text).map((x) => `${x.name}: ${x.text}`)} /> : null}
      {w.tests ? <Block title="The tests" items={w.tests.items.filter((t) => t.need !== null).map((t) => `${t.label}, ${NEED[t.need!].toLowerCase()}. ${t.why ?? ""}`)} /> : null}
      {w.tests?.items.some((t) => t.unsafe && !t.ordered) ? <Block title="Unsafe to skip" items={w.tests.items.filter((t) => t.unsafe && !t.ordered).map((t) => `${t.label}. ${t.unsafe}`)} /> : null}
      {w.investigation?.collateral ? <CollateralPanel c={w.investigation.collateral} now={false} act={() => undefined} pending /> : null}
      {w.formulation?.factors[0]?.truth ? <FiveBoard w={w} /> : null}
      {w.plan?.submitted ? <Block title="Your plan, marked" items={w.plan.items.map((x) => `${x.grade ? PLAN[x.grade] : ""}${x.picked ? ", you chose it" : ""}: ${x.text}. ${x.why ?? ""}`)} /> : null}
      <Block title="Common errors" items={d.errors} />
      <Block title="Take away" items={d.learn} />
      <FullFile w={w} />
    </View>
  );
}

function FiveBoard({ w }: { w: WorkupView }) {
  const f = w.formulation!;
  return (
    <View style={{ gap: space[2] }}>
      <Label>The formulation</Label>
      {f.ps.map((p) => (
        <Stone key={p.id} style={{ gap: space[1] }}>
          <T v="bodyStrong">{p.label}</T>
          {f.factors
            .filter((x) => x.truth === p.id)
            .map((x) => (
              <T key={x.id} v="small">{`${x.placed === x.truth ? "✓" : "✗"} ${x.text}`}</T>
            ))}
        </Stone>
      ))}
    </View>
  );
}

function FullFile({ w }: { w: WorkupView }) {
  const [open, setOpen] = React.useState(false);
  const d = w.debrief!;
  return (
    <View style={{ gap: space[2] }}>
      <Button kind="text" label={open ? "Hide the full case file" : "Read the full case file"} onPress={() => setOpen((o) => !o)} testID="workup-file" />
      {open
        ? d.file.map((x, i) => (
            <View key={i} style={{ gap: 2 }}>
              <T v="bodyStrong">{x.asked ? x.area : `${x.area} (not asked)`}</T>
              <T v="small">{x.text}</T>
            </View>
          ))
        : null}
    </View>
  );
}

function Block({ title, items, reading }: { title: string; items: string[]; reading?: boolean }) {
  return (
    <View style={{ gap: space[2] }}>
      <Label>{title}</Label>
      {items.map((x, i) => (
        <T key={i} v={reading ? "reading" : "body"}>
          {reading ? x : `• ${x}`}
        </T>
      ))}
    </View>
  );
}
