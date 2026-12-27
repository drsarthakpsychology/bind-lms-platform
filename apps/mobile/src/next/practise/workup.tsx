import * as React from "react";
import { View } from "react-native";

import { haptic } from "@/lib/haptics";
import { play, useMove } from "@/practise/api";
import { dailyMoveOrReload } from "@/practise/cases/daily-move";
import { canPay, CONF, confWord, daysWord, DEFAULT_CONF, rupees, testLine, toggleRank } from "@/practise/cases/investigation-rules";
import { applyTap, isTap } from "@/practise/cases/workup-local";
import type { DailyMove, InvestigationView, WorkupAction, WorkupView } from "@/practise/types";
import { Badge, Blocks, Button, Card, Confirm, Facts, goBack, Group, KeyValue, Lines, open, Panel, Quiet, Row, Segmented, Stack, T, Tick, Ticks, useLook } from "./kit";
import { Ask, Big, Fault, Known, Play, PRACTISE, Say, Stage, Told, Worth } from "./stage";

/** The whole work-up of one patient, step by step. Every move is checked and scored on the server. */
export function Workup({ first, mode, caseId, another }: { first: DailyMove & { workup: WorkupView }; mode: "daily" | "practice"; caseId?: string; another: () => Promise<void> }) {
  const mv = useMove();
  const [res, setRes] = React.useState(first);
  const w = res.workup;
  const id = caseId ?? w.caseId;
  // What is tapped inside a step shows at once and goes together when the step ends, or when the page is left.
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
    if (mv.pending) return false;
    const local = isTap(action) ? applyTap(res.workup, res.ahead, action) : null;
    if (local) {
      queue.current = [...queue.current, action];
      haptic.select();
      setRes({ ...res, workup: local });
      return;
    }
    const waiting = queue.current;
    const r = await mv.run(() =>
      dailyMoveOrReload({ mode, caseId: id, ...(waiting.length ? { actions: [...waiting, action] } : { action }), format: "workup", ahead: true }, (fresh) => {
        queue.current = [];
        if (fresh.workup) setRes({ ...fresh, workup: fresh.workup });
      }),
    );
    if (!r?.workup) return false;
    queue.current = [];
    haptic.select();
    setRes({ ...r, workup: r.workup });
  };
  return <Board w={w} title={mode === "daily" ? "Daily case" : "One more patient"} error={mv.error} act={act} another={another} half={mode === "daily"} streak={mode === "daily" ? res.meta.streak : 0} />;
}

type Act = (a: WorkupAction) => Promise<unknown>;
type Draft = { marked: string[]; level: string | null; act: number | null; rank: string[]; conf: number[]; form: Record<string, string>; plan: string[] };
const EMPTY: Draft = { marked: [], level: null, act: null, rank: [], conf: [], form: {}, plan: [] };
type P = { w: WorkupView; act: Act; draft: Draft; set: React.Dispatch<React.SetStateAction<Draft>> };

const HEAD: Record<number, string> = { 0: "Who is coming in?", 1: "What do you ask?", 2: "What do you see?", 3: "How safe is it today?", 4: "What do you still need to know?", 5: "What is it?", 6: "How did it come to this?", 7: "What do you do now?" };

export function Board({ w, title, error, act, another, half, streak = 0, replay }: { w: WorkupView; title: string; error: string | null; act: Act; another: () => unknown; /** Today is done after the first half; the rest waits for a tap. */ half?: boolean; streak?: number; /** Any case again: start this one over. */ replay?: () => void }) {
  const [draft, set] = React.useState<Draft>(EMPTY);
  const [at, setAt] = React.useState(w.stage);
  if (at !== w.stage) {
    setAt(w.stage);
    set(EMPTY);
  }
  const [goOn, setGoOn] = React.useState(false);
  const [file, setFile] = React.useState(false);
  const [stop, setStop] = React.useState(false);
  const snap = w.investigation?.snapNow ?? null;
  const stage = w.stages[w.stage];
  const back = replay ? () => goBack("/case/investigate") : undefined;

  if (w.stage >= 8 && w.debrief) return <After w={w} title={title} another={another} replay={replay} streak={streak} onBack={back} />;

  if (half && w.stage === 6 && !goOn)
    return (
      <Play
        testID="half"
        dock={
          <Button icon="play" onPress={() => setGoOn(true)} testID="go-on">
            Finish the whole case
          </Button>
        }
        stage={
          <Stage title={title}>
            <T v="lead">{`${w.score.total} points so far`}</T>
            <Big>Done for today</Big>
          </Stage>
        }
      >
        <Facts items={[{ icon: "fire", text: streak > 1 ? `${streak} days in a row` : "Today counts" }, { icon: "clock", text: "How it came to this, and the plan, are left. Do them any time today." }]} />
        <SoFar w={w} />
        <Quiet onPress={() => goBack(PRACTISE)} testID="later">
          Later
        </Quiet>
      </Play>
    );

  const p: P = { w, act, draft, set };
  const o = w.opening;
  const big = w.stage === 0 && o ? `“${o.says}”` : snap ? "What could it be so far?" : (HEAD[w.stage] ?? stage?.label ?? "");
  return (
    <Play
      testID="workup"
      at={`${w.stage}-${snap ?? ""}`}
      dock={<Foot {...p} />}
      stage={
        <Stage
          title={title}
          count={`${w.score.total} points`}
          onBack={back}
          more={w.stage > 0 ? { icon: "paper", label: "The case so far", onPress: () => setFile(true) } : undefined}
          low={w.stage > 0}
          top={
            <View style={{ flexDirection: "row", marginTop: 4 }}>
              <Blocks kind="points" of={w.stages.length} done={w.stage} label={`Step ${w.stage + 1} of ${w.stages.length}`} />
            </View>
          }
        >
          <T v="lead">{w.stage === 0 && o ? `${o.who}. ${o.since}` : `Step ${w.stage + 1} of ${w.stages.length}: ${stage?.label ?? ""}`}</T>
          <Big much={w.stage ? 0.16 : 0.27}>{big}</Big>
        </Stage>
      }
    >
      <Fault text={error} />
      {w.stage === 0 ? <Referral w={w} /> : null}
      {w.stage === 1 ? <History {...p} /> : null}
      {snap && (w.stage === 2 || w.stage === 3) ? <Rank pool={w.investigation?.pool ?? []} draft={draft} set={set} last={w.investigation!.snaps[w.investigation!.snaps.length - 1]} /> : null}
      {w.stage === 2 && !snap ? <Look {...p} /> : null}
      {w.stage === 3 && !snap ? <Risk {...p} /> : null}
      {w.stage === 4 ? <Tests {...p} /> : null}
      {w.stage === 5 ? <Rank pool={w.ddx?.pool ?? []} draft={draft} set={set} sure={!!w.investigation} /> : null}
      {w.stage === 6 ? <Story {...p} /> : null}
      {w.stage === 7 ? (
        <Stack gap={8}>
          <T tone="soft">Leave out what is unsafe or not your work as a psychologist.</T>
          <Ticks items={(w.plan?.items ?? []).map((x) => ({ id: x.id, title: x.text }))} on={draft.plan} onChange={(plan) => set((d) => ({ ...d, plan }))} testID="plan" />
        </Stack>
      ) : null}
      {w.stage <= 5 && w.hints.steps.length ? <Say title="Your hints">{w.hints.steps.map((h, i) => <T key={i}>{h}</T>)}</Say> : null}
      {w.stage <= 5 && w.hints.next ? <Row icon="info" title={w.hints.steps.length ? "One more hint" : "A hint"} sub={w.hints.next.points ? `Costs ${w.hints.next.points} points` : "Free"} onPress={() => void act({ t: "hint" })} testID="hint" /> : null}
      {w.stage === 0 && !replay ? <Row icon="search" title="Any case again" sub="Patients of earlier days, for practice" to="/case/investigate" testID="any" /> : null}
      <Quiet onPress={() => setStop(true)} testID="stop">
        Stop and see the answer
      </Quiet>
      <Panel open={file} onClose={() => setFile(false)} title="The case so far">
        <SoFar w={w} />
      </Panel>
      <Confirm open={stop} onClose={() => setStop(false)} title="Stop here?" yes="Show the answer" onYes={() => (setStop(false), void act({ t: "giveup" }))}>
        The case ends and you read how a consultant would do it.
      </Confirm>
    </Play>
  );
}

function Foot({ w, act, draft }: P) {
  const inv = w.investigation;
  const snap = inv?.snapNow ?? null;
  const go = (word: string, a: WorkupAction, off?: string | false) => (
    <Button onPress={() => act(a)} off={off} testID="step-next">
      {word}
    </Button>
  );
  const three = draft.rank.length === 3 ? false : `Pick ${3 - draft.rank.length} more`;
  if (snap && (w.stage === 2 || w.stage === 3)) return go("Keep this list", { t: "w", k: "ddx-snap", at: snap, ids: draft.rank, c: draft.conf }, three);
  switch (w.stage) {
    case 0:
      return go("Ask the first question", { t: "w", k: "next", inv: true });
    case 1:
      return go("I have asked enough", { t: "w", k: "next" });
    case 2:
      return go("Send what I see", { t: "w", k: "mse", ids: draft.marked }, w.mse?.domains.some((d) => d.examined) ? false : "Look at one thing first");
    case 3:
      return go("Send my decision", { t: "w", k: "risk", lv: draft.level ?? "", i: draft.act ?? 0 }, !draft.level ? "How high is the risk?" : draft.act === null ? "Choose what you do" : false);
    case 4:
      return go("I know enough", { t: "w", k: "next" });
    case 5:
      return go("Send my answer", inv ? { t: "w", k: "ddx", ids: draft.rank, c: draft.conf } : { t: "w", k: "ddx", ids: draft.rank }, three);
    case 6: {
      const left = (w.formulation?.factors.length ?? 0) - Object.keys(draft.form).length;
      return go("Send the story", { t: "w", k: "form", m: draft.form }, left > 0 ? `${left} still to place` : false);
    }
    default:
      return go("Finish the case", { t: "w", k: "plan", ids: draft.plan }, draft.plan.length ? false : "Choose your first step");
  }
}

function Referral({ w }: { w: WorkupView }) {
  const r = w.referral;
  return (
    <Stack>
      <Say title={r.from} icon="mail" text={r.reason} />
      <Facts items={[{ icon: "clock", text: r.whyNow }]} />
      <Say title="As they walk in" icon="door" text={r.arrive.join("\n\n")} />
      {w.opening?.seen.length ? <Lines items={w.opening.seen} icon="eye" /> : null}
    </Stack>
  );
}

function History({ w, act }: P) {
  const h = w.history;
  if (!h) return null;
  const left = h.budget - h.used;
  const c = w.investigation?.collateral;
  const ten = (of: number, n: number) => Math.round((n / Math.max(1, of)) * 12);
  return (
    <Stack gap={10}>
      <Worth of={12} left={ten(h.budget, left)} words={`${left} minutes`} sub="left. Ask what matters most" testID="minutes" />
      {h.areas.map((a) =>
        a.asked ? (
          <Card key={a.id} testID={`asked-${a.id}`}>
            <T v="bold">{a.label}</T>
            <T v="read">{a.text ?? ""}</T>
            {a.follow.map((f) =>
              f.asked ? (
                <Stack key={f.id} gap={2}>
                  <T v="small">{f.ask}</T>
                  <T v="read">{f.text ?? ""}</T>
                </Stack>
              ) : (
                <Quiet key={f.id} icon="plus" off={left < f.cost} onPress={() => void act({ t: "w", k: "ask", id: f.id })} testID={`ask-${f.id}`}>
                  {`${f.ask} (${f.cost} min)`}
                </Quiet>
              ),
            )}
          </Card>
        ) : (
          <Row key={a.id} icon="message" title={a.label} sub={left < a.cost ? `${a.cost} minutes, not enough time` : `${a.cost} minutes`} onPress={left < a.cost ? undefined : () => void act({ t: "w", k: "ask", id: a.id })} testID={`ask-${a.id}`} />
        ),
      )}
      {c ? <Others c={c} act={act} /> : null}
    </Stack>
  );
}
function Others({ c, act }: { c: NonNullable<InvestigationView["collateral"]>; act?: Act }) {
  const left = c.budget - c.used;
  const shown = c.sources.filter((s) => act || s.opened || s.text);
  if (!shown.length) return null;
  return (
    <Group title={act ? `Whom else do you ask? ${left} minutes` : "Whom else you asked"}>
      {shown.map((s) =>
        s.text ? (
          <Card key={s.id}>
            <Facts items={[{ icon: s.kind === "person" ? "people" : "paper", text: s.opened ? s.who : `${s.who}, not asked` }]} />
            <T v="read">{s.text}</T>
            {s.why ? <T v="small">{s.why}</T> : null}
          </Card>
        ) : act ? (
          <Row key={s.id} icon={s.kind === "person" ? "people" : "paper"} title={s.label} sub={`${s.who}, ${s.cost} minutes`} onPress={left < s.cost ? undefined : () => void act({ t: "w", k: "coll", id: s.id })} testID={`other-${s.id}`} />
        ) : null,
      )}
    </Group>
  );
}

function Look({ w, act, draft, set }: P) {
  const m = w.mse;
  if (!m) return null;
  const seen = m.domains.filter((d) => d.examined);
  const left = m.max - seen.length;
  return (
    <Stack gap={10}>
      <Worth of={m.max} left={left} words={`${left} more`} sub="to look at" />
      {seen.map((d) => (
        <Card key={d.id}>
          <T v="bold">{d.label}</T>
          <T v="read">{d.finding ?? ""}</T>
          <Segmented items={["Normal", "Not normal"]} on={draft.marked.includes(d.id) ? 1 : 0} onChange={(i) => set((s) => ({ ...s, marked: i ? [...new Set([...s.marked, d.id])] : s.marked.filter((x) => x !== d.id) }))} label={`${d.label}: normal or not`} testID={`mark-${d.id}`} />
        </Card>
      ))}
      {left > 0 ? m.domains.filter((d) => !d.examined).map((d) => <Row key={d.id} icon="eye" title={d.label} onPress={() => void act({ t: "w", k: "exam", id: d.id })} testID={`look-${d.id}`} />) : null}
    </Stack>
  );
}

function Risk({ w, act, draft, set }: P) {
  const r = w.risk;
  if (!r) return null;
  return (
    <Stack gap={10}>
      {r.questions.map((q) =>
        q.answer ? (
          <Say key={q.id} title={q.label} text={q.answer} />
        ) : (
          <Row key={q.id} icon="message" title={q.label} sub="Ask" onPress={() => void act({ t: "w", k: "rq", id: q.id })} testID={`risk-${q.id}`} />
        ),
      )}
      <Ask>How high is the risk today?</Ask>
      <Segmented items={r.levels.map((x) => x[0]!.toUpperCase() + x.slice(1))} on={draft.level ? r.levels.indexOf(draft.level) : -1} onChange={(i) => set((s) => ({ ...s, level: r.levels[i]! }))} label="Risk" testID="level" />
      <Ask>What do you do now?</Ask>
      {r.actions.map((a) => (
        <Row key={a.i} title={a.text} picked={draft.act === a.i} onPress={() => set((s) => ({ ...s, act: a.i }))} testID={`do-${a.i}`} />
      ))}
    </Stack>
  );
}

function Tests({ w, act }: P) {
  const t = w.tests;
  if (!t) return null;
  const left = t.max - t.items.filter((x) => x.ordered).length;
  const money = typeof t.budget === "number" ? t.budget - (t.spent?.rs ?? 0) : null;
  return (
    <Stack gap={10}>
      <Worth of={t.max} left={left} words={`${left} more`} sub={money === null ? "you can ask for" : `you can ask for. ${rupees(money)} left`} />
      {t.spent?.days ? <Facts items={[{ icon: "clock", text: `The last result comes: ${daysWord(t.spent.days)}` }]} /> : null}
      {t.items.map((x) =>
        x.ordered ? (
          <Say key={x.id} title={x.label} text={x.result} />
        ) : (
          <Row key={x.id} icon="heart" title={x.label} sub={money === null || !x.cost ? undefined : testLine(x, t).slice(x.label.length).replace(/^ \(|\)$/g, "")} onPress={left <= 0 || !canPay(x, t) ? undefined : () => void act({ t: "w", k: "test", id: x.id })} testID={`test-${x.id}`} />
        ),
      )}
    </Stack>
  );
}

/** Three, the likeliest first, and how sure. */
function Rank({ pool, draft, set, last, sure = true }: { pool: { id: string; name: string }[]; draft: Draft; set: P["set"]; last?: InvestigationView["snaps"][number]; sure?: boolean }) {
  const name = (id: string) => pool.find((x) => x.id === id)?.name ?? id;
  return (
    <Stack gap={8}>
      <T tone="soft">Pick three, the likeliest first.</T>
      {last ? <T v="small">{`Before: ${last.items.map((x) => x.name).join(", ")}`}</T> : null}
      {pool.map((x) => {
        const at = draft.rank.indexOf(x.id);
        return <Tick key={x.id} on={at >= 0} title={x.name} sub={at >= 0 ? `Your ${["first", "second", "third"][at]}` : undefined} off={at < 0 && draft.rank.length >= 3} onPress={() => set((s) => ({ ...s, ...toggleRank(s.rank, s.conf, x.id) }))} testID={`dx-${x.id}`} />;
      })}
      {sure && draft.rank.length ? (
        <Group title="How sure are you?">
          {draft.rank.map((id, i) => {
            const v = draft.conf[i] ?? DEFAULT_CONF[i]!;
            return (
              <Card key={id}>
                <T v="bold">{`${i + 1}. ${name(id)}`}</T>
                <Segmented items={CONF.map((c) => c.word)} on={CONF.findIndex((c) => c.word === confWord(v))} onChange={(k) => set((s) => ({ ...s, conf: s.conf.map((x, j) => (j === i ? CONF[k]!.v : x)) }))} label={`How sure: ${name(id)}`} testID={`sure-${i}`} />
              </Card>
            );
          })}
        </Group>
      ) : null}
    </Stack>
  );
}

function Story({ w, draft, set }: P) {
  const f = w.formulation;
  const [open_, setOpen] = React.useState<string | null>(null);
  if (!f) return null;
  const factor = f.factors.find((x) => x.id === open_);
  return (
    <Stack gap={8}>
      <T tone="soft">Give each one its place in the five Ps.</T>
      {f.factors.map((x) => {
        const p = f.ps.find((y) => y.id === draft.form[x.id]);
        return <Row key={x.id} icon={p ? "check" : "plus"} title={x.text} sub={p?.label ?? "Choose its place"} onPress={() => setOpen(x.id)} testID={`factor-${x.id}`} />;
      })}
      <Panel open={!!factor} onClose={() => setOpen(null)} title="Where does it belong?">
        {factor ? <T v="bold">{factor.text}</T> : null}
        {f.ps.map((p) => (
          <Row
            key={p.id}
            title={p.label}
            picked={!!factor && draft.form[factor.id] === p.id}
            onPress={() => {
              if (factor) set((s) => ({ ...s, form: { ...s.form, [factor.id]: p.id } }));
              setOpen(null);
            }}
            testID={`p-${p.id}`}
          />
        ))}
      </Panel>
    </Stack>
  );
}

/** Everything found up to now, to look back at. */
function SoFar({ w }: { w: WorkupView }) {
  const rows: [string, string][] = [
    [w.referral.from, w.referral.reason],
    ...(w.history?.areas ?? []).filter((a) => a.asked).map((a): [string, string] => [a.label, [a.text, ...a.follow.filter((f) => f.asked).map((f) => f.text)].filter(Boolean).join(" ")]),
    ...(w.mse?.domains ?? []).filter((d) => d.examined).map((d): [string, string] => [d.label, d.finding ?? ""]),
    ...(w.tests?.items ?? []).filter((t) => t.ordered).map((t): [string, string] => [t.label, t.result ?? ""]),
  ];
  return (
    <Card testID="so-far">
      <KeyValue items={rows.map(([k, v]) => [k, <T key={k}>{v}</T>])} />
    </Card>
  );
}

const GRADE = { best: "The best", ok: "Fine", unsafe: "Unsafe" } as const;
const PLAN = { core: "Belongs in it", ok: "Fine, not needed", avoid: "Leave out" } as const;
const NEED = ["Not needed now", "Reasonable", "Needed"] as const;
function After({ w, title, another, replay, streak, onBack }: { w: WorkupView; title: string; another: () => unknown; replay?: () => void; streak: number; onBack?: () => void }) {
  const d = w.debrief!;
  const won = w.status === "solved";
  const inv = w.investigation?.debrief;
  const [file, setFile] = React.useState(false);
  return (
    <Play
      testID="workup-end"
      at="end"
      dock={
        <Button icon="people" onPress={() => another() as Promise<unknown>} testID="another">
          One more patient
        </Button>
      }
      stage={<Told right={won} onBack={onBack} title={won ? "You worked it out" : title} big={String(w.score.total)} lead={`${won ? "points" : `${w.score.total} points`}${w.ddx?.answer ? ". It is" : ""}`} answer={w.ddx?.answer?.name ?? ""} />}
    >
      {streak > 1 ? <Facts items={[{ icon: "fire", text: `${streak} days in a row` }]} /> : null}
      <Say title="How a consultant would do it" text={d.walk.join("\n\n")} />
      <Say title="Your steps">
        {w.score.parts.map((p) => (
          <Stack key={p.id} gap={5}>
            <View style={{ flexDirection: "row", justifyContent: "space-between", gap: 8 }}>
              <T v="bold" flex>
                {p.label}
              </T>
              <T>{`${p.got} of ${p.max}`}</T>
            </View>
            <Blocks kind="points" of={10} done={Math.round((p.got / Math.max(1, p.max)) * 10)} label={`${p.got} of ${p.max}`} />
          </Stack>
        ))}
        {w.score.hintLoss ? <T v="small">{`Hints took ${w.score.hintLoss} points`}</T> : null}
      </Say>
      {d.missed.length ? <Say title="What you missed"><Lines items={d.missed} icon="info" /></Say> : null}
      {inv ? (
        <Say title="How your list changed">
          {w.score.reasoning?.notes.map((n, i) => <T key={i}>{n}</T>)}
          {w.investigation!.snaps.map((s) => (
            <Stack key={s.at} gap={2}>
              <T v="label">{s.label}</T>
              <Known items={s.items.map((x) => `${x.name}, ${confWord(x.c).toLowerCase()}`)} />
              {inv.path?.ddx.filter((x) => x.at === s.at).map((x) => <T key={x.at} v="small">{`The consultant: ${x.ideal.map((y) => y.name).join(", ")}. ${x.why}`}</T>)}
            </Stack>
          ))}
          {inv.steps.map((x) => (
            <Badge key={x.from} tone={x.move === "away" ? "careful" : x.move === "toward" || x.move === "held" ? "good" : "plain"}>{`${x.from} to ${x.to.toLowerCase()}: ${x.label}`}</Badge>
          ))}
        </Say>
      ) : null}
      {inv?.path
        ? ([["What to ask", inv.path.ask], ["What to look at", inv.path.mse], ["What to test", inv.path.tests]] as const).map(([t, x]) => (
            <Say key={t} title={t}>
              {x.ideal.map((r, i) => (
                <Row key={i} flat icon={r.done ? "check" : "cross"} title={r.label} sub={r.why} />
              ))}
            </Say>
          ))
        : null}
      {w.ddx?.why ? <Say title="Why, and why not">{w.ddx.why.filter((x) => x.text).map((x) => <Stack key={x.id} gap={2}><T v="bold">{x.name}</T><T>{x.text}</T></Stack>)}</Say> : null}
      {w.risk?.truth ? (
        <Say title={`The risk was ${w.risk.truth.level}`} text={w.risk.truth.why}>
          {w.risk.actions.filter((a) => a.grade).map((a) => (
            <Row key={a.i} flat icon={a.grade === "best" ? "check" : a.grade === "unsafe" ? "warn" : "info"} title={a.text} sub={`${GRADE[a.grade!]}${w.risk!.picked?.act === a.i ? ", you chose it" : ""}. ${a.why ?? ""}`} />
          ))}
        </Say>
      ) : null}
      {w.tests ? (
        <Say title="The tests">
          {w.tests.items.filter((t) => t.need !== null).map((t) => (
            <Row key={t.id} flat icon={t.need === 2 ? "check" : t.need === 1 ? "info" : "cross"} title={t.label} sub={`${NEED[t.need!]}. ${t.why ?? ""}${t.unsafe && !t.ordered ? ` ${t.unsafe}` : ""}`} />
          ))}
        </Say>
      ) : null}
      {w.investigation?.collateral ? <Others c={w.investigation.collateral} /> : null}
      {w.formulation?.factors[0]?.truth ? (
        <Say title="How it came to this">
          {w.formulation.ps.map((p) => {
            const mine = w.formulation!.factors.filter((x) => x.truth === p.id);
            return mine.length ? (
              <Stack key={p.id} gap={2}>
                <T v="label">{p.label}</T>
                {mine.map((x) => <Row key={x.id} flat icon={x.placed === x.truth ? "check" : "cross"} title={x.text} />)}
              </Stack>
            ) : null;
          })}
        </Say>
      ) : null}
      {w.plan?.submitted ? <Say title="The plan">{w.plan.items.map((x) => <Row key={x.id} flat icon={x.grade === "core" ? "check" : x.grade === "avoid" ? "cross" : "info"} title={x.text} sub={`${x.grade ? PLAN[x.grade] : ""}${x.picked ? ", you chose it" : ""}. ${x.why ?? ""}`} />)}</Say> : null}
      {d.timeline.length ? <Say title="What happened when"><KeyValue items={d.timeline.map((x) => [x.when, <T key={x.when}>{x.what}</T>])} /></Say> : null}
      <Family w={w} />
      {d.errors.length ? <Say title="Common mistakes"><Lines items={d.errors} /></Say> : null}
      {d.learn.length ? <Say title="Keep this"><Lines items={d.learn} icon="star" /></Say> : null}
      <Quiet icon="paper" onPress={() => setFile(true)} testID="file">
        Read the whole file
      </Quiet>
      {replay ? <Quiet icon="refresh" onPress={replay}>Play this one again</Quiet> : <Quiet icon="search" onPress={() => open("/case/investigate")}>Any case again</Quiet>}
      <Panel open={file} onClose={() => setFile(false)} title="The whole file">
        {d.file.map((x, i) => (
          <Say key={i} title={x.asked ? x.area : `${x.area}, not asked`} text={x.text} />
        ))}
      </Panel>
    </Play>
  );
}

/** The family, one generation below the other, in words and shapes: a square for a man, a circle for a woman. */
function Family({ w }: { w: WorkupView }) {
  const people = w.debrief?.genogram.people ?? [];
  if (!people.length) return null;
  const rows = [0, 1, 2, 3].map((g) => people.filter((p) => p.gen === g)).filter((r) => r.length);
  return (
    <Say title="The family">
      {rows.map((r, i) => (
        <View key={i} style={{ flexDirection: "row", flexWrap: "wrap", gap: 12 }}>
          {r.map((p) => (
            <Person key={p.id} label={p.label} man={p.sex === "m"} patient={!!p.patient} ill={!!p.affected} dead={!!p.dead} />
          ))}
        </View>
      ))}
      <T v="small">Filled: had the illness. Lime: the patient. Crossed: died.</T>
    </Say>
  );
}
function Person({ label, man, patient, ill, dead }: { label: string; man: boolean; patient: boolean; ill: boolean; dead: boolean }) {
  const { c } = useLook();
  return (
    <View accessible accessibilityLabel={[label, patient ? "the patient" : null, ill ? "had the illness" : null, dead ? "died" : null].filter(Boolean).join(", ")} style={{ flexDirection: "row", alignItems: "center", gap: 7 }}>
      <View style={{ width: 26, height: 26, borderRadius: man ? 3 : 13, borderWidth: 2.5, borderColor: c.word, backgroundColor: patient ? c.lime : ill ? c.word : "transparent", alignItems: "center", justifyContent: "center" }}>{dead ? <View style={{ width: 30, height: 2.5, backgroundColor: c.ink, transform: [{ rotate: "45deg" }] }} /> : null}</View>
      <T>{label}</T>
    </View>
  );
}
