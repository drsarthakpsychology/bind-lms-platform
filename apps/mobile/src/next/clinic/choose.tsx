import { hoursWords } from "@/lib/times";
import * as React from "react";

import type * as W from "@/api/contract";
import { messageOf } from "@/api/errors";
import { clinicCalls, useOpd } from "@/clinic/api";
import { addSpan, awayItems, isDate, marksIn, removeMark, startAllDays, toggleDay, type AwayDraft } from "@/clinic/away-cal";
import { dateLabel, rangeLabel } from "@/clinic/logic";
import { formView, fromTimePref, moreAsk, onceStretches, startDraft, stepGap, submitAll, type FormState, type SubmitDeps } from "@/clinic/opd-form-logic";
import { planCalls } from "@/clinic/plan-api";
import { roundCalls, useMyRound } from "@/clinic/rounds";
import { DEFAULT_TIMES, teamCalls, useMyTeam, WEEKDAY_LONG } from "@/clinic/teams";
import { onRealSignOut } from "@/lib/real-sign-out";
import { Beside, Button, Calendar, Card, changed, Chips, DateField, Empty, goBack, KeyValue, Load, Notice, open, Panel, Quiet, Row, Screen, Stack, StepLine, T, Ticks, Toggle, useBack, Won } from "@/next/kit";
import { mustStore } from "@/next/frame/must";
import { useToday } from "./data";
import { andList } from "./logic";
import { WhatIsOpd } from "./what-is-opd";

const DEPS: SubmitDeps = { save: (b) => planCalls.saveAvailability(b), addRange: (b) => planCalls.addRange(b), removeRange: (id) => planCalls.removeRange(id), savePref: (b) => roundCalls.savePref(b), askFixedDay: (b) => teamCalls.ask(b) };
const TIME: Record<W.ClinicOpdShift, string> = { morning: "Morning", evening: "Evening", both: "Both are fine" };

/** Choose my OPD days: one short question on each step, then a check. The rules are today's (src/clinic/opd-form-logic.ts). */
export function ChoosePage() {
  const opd = useOpd();
  const round = useMyRound();
  const team = useMyTeam();
  const [editing, setEditing] = React.useState(false);
  const [done, setDone] = React.useState<"saved" | "waits" | null>(null);
  const d = opd.data;
  const r = round.data?.ready && round.data.invited !== false ? round.data : null;
  const a: W.ClinicOpdAvailability | null = d?.plan?.availability ?? (r?.round ? { shift: null, durationKey: null, durationWeeks: null, away: [], blocked: [], canEdit: r.canEdit, canEditDetails: r.canEdit, editableFrom: "", openDates: r.round.openDates } : null);
  const wait = !d || round.isPending || team.isPending;
  useLetGo(!wait && !!a && (formView(a, r) === "locked" || !!r?.locked));
  const end = (
    <Won
      open={!!done}
      title="Kavya has your answers"
      facts={[{ icon: "calendar", text: "Your OPD days show in My month when they are planned." }, { icon: "bell", text: "You get a notice." }, done === "waits" ? { icon: "clock", text: "A long time away waits for Kavya’s yes." } : null]}
      onClose={() => {
        setDone(null);
        setEditing(false);
        goBack("/clinic");
      }}
    />
  );
  if (wait || !d)
    return (
      <Screen title="My OPD days" back="/clinic" testID="clinic-choose">
        <Load q={!d ? opd : round.data === undefined ? (round as never) : (team as never)} skeleton="rows" what="your answers">
          {() => null}
        </Load>
      </Screen>
    );
  if (!a) return d.batch || d.batchLocked ? <Nothing /> : <OnlyTime times={team.data?.times ?? DEFAULT_TIMES} />;
  const view = formView(a, r);
  const closed = r?.round?.status === "closed";
  if (view === "notYet") return <Nothing />;
  if (view === "fill" || editing)
    return (
      <>
        <Steps a={a} round={r} team={team.data ?? null} onPlan={!!d.plan} onClose={view === "fill" ? undefined : () => setEditing(false)} onDone={(waits) => setDone(waits ? "waits" : "saved")} />
        {end}
      </>
    );
  const locked = view === "locked" || !!r?.locked;
  return (
    <>
      <Screen title="My OPD times" back="/clinic" onRefresh={() => Promise.all([opd.refetch(), round.refetch()])} testID="clinic-choose">
        <Answers shift={a.shift} draft={startDraft(a)} weekdays={r?.pref?.weekdays ?? []} times={r?.round?.times ?? team.data?.times ?? DEFAULT_TIMES} />
        {closed ? <Notice icon="clock">Kavya is planning the days now. You get a notice.</Notice> : null}
        {locked ? (
          <Notice icon="lock">Only Kavya can change this now.</Notice>
        ) : (
          <Quiet icon="pen" onPress={() => setEditing(true)} testID="choose-change">
            Change my answers
          </Quiet>
        )}
        <Quiet icon="refresh" onPress={() => open("/clinic/change")} testID="choose-ask">
          Ask Kavya for something else
        </Quiet>
      </Screen>
      {end}
    </>
  );
}

/** Nothing can be filled in here: the frame lets the student go on (src/next/frame/must-choose.tsx). */
const useLetGo = (on = true) =>
  React.useEffect(() => {
    if (on) mustStore.set({ let: true });
  }, [on]);

function Nothing() {
  useLetGo();
  return (
    <Screen title="My OPD days" back="/clinic" testID="clinic-choose">
      <Empty title="Not open yet" button="See my month" icon="calendar" onPress={() => open("/clinic/schedule")}>
        Kavya asks you here as soon as the OPD dates are set. You get a notice.
      </Empty>
    </Screen>
  );
}

function Answers({ shift, draft, weekdays, times }: { shift: W.ClinicOpdShift | null; draft: AwayDraft; weekdays: number[]; times: W.ClinicBatchTimes }) {
  const away = awayItems(draft);
  return (
    <Card testID="answers">
      <KeyValue
        items={[
          ["Time", shift ? timeWord(shift, times) : "Not chosen"],
          ["Can’t come", away.length ? away.map((i) => (i.status === "pending" ? `${i.words} (Kavya decides)` : i.words)).join(", ") : "I can come on all days"],
          ...(weekdays.length ? ([["Good days", andList(weekdays.map((d) => WEEKDAY_LONG[d]!))]] as [string, string][]) : []),
        ]}
      />
    </Card>
  );
}
const timeWord = (s: W.ClinicOpdShift, times: W.ClinicBatchTimes): string => (s === "both" ? TIME.both : `${TIME[s]}, ${hoursWords(times[s].start, times[s].end)}`);

function TimeRows({ value, times, onChange, both = true }: { value: W.ClinicOpdShift | null; times: W.ClinicBatchTimes; onChange: (s: W.ClinicOpdShift) => void; both?: boolean }) {
  return (
    <Stack gap={8}>
      {(["morning", "evening", ...(both ? ["both" as const] : [])] as const).map((s) => (
        <Row key={s} icon={s === "morning" ? "sun" : s === "evening" ? "night" : "check"} title={TIME[s]} sub={s === "both" ? "You get a day sooner" : hoursWords(times[s].start, times[s].end)} picked={value === s} onPress={() => onChange(s)} testID={`time-${s}`} />
      ))}
    </Stack>
  );
}

/** What was answered so far, for as long as the app is open: leaving the page loses nothing. */
let kept: { s: FormState; at: number } | null = null;
onRealSignOut(() => {
  kept = null;
});
type StepId = "time" | "away" | "good" | "check";
const WORD: Record<StepId, string> = { time: "Time", away: "Days off", good: "Good days", check: "Check" };
const ASK: Record<StepId, string> = { time: "Morning or evening?", away: "Which days can’t you come?", good: "Which weekdays are good?", check: "Is this right?" };

function Steps({ a, round, team, onPlan, onClose, onDone }: { a: W.ClinicOpdAvailability; round: W.ClinicMyRound | null; team: W.ClinicMyTeam | null; onPlan: boolean; onClose?: () => void; onDone: (waits: boolean) => void }) {
  const today = useToday();
  const more = moreAsk(round, team);
  const times = round?.round?.times ?? team?.times ?? DEFAULT_TIMES;
  const dates = a.openDates.filter((d) => (!a.editableFrom || d >= a.editableFrom) && !a.blocked.includes(d));
  const ctx = { askTime: a.canEditDetails, askAway: a.canEdit && dates.length > 0, more };
  const [base] = React.useState(() => startDraft(a));
  const [once] = React.useState(onceStretches);
  const [s, setS] = React.useState<FormState>(() => (onClose ? null : kept?.s) ?? { shift: a.shift ?? fromTimePref(round?.pref?.timePref), draft: base, allDays: startAllDays(!!a.shift, base), weekdays: (round?.pref?.weekdays ?? []).filter((d) => more.weekdays.includes(d)), fixedDay: null, fixedWhy: "" });
  const steps: StepId[] = [...(ctx.askTime ? (["time"] as const) : []), ...(ctx.askAway ? (["away"] as const) : []), ...(more.weekdays.length ? (["good"] as const) : []), "check"];
  const [at, setAt] = React.useState(() => (onClose ? 0 : Math.min(kept?.at ?? 0, steps.length - 1)));
  React.useEffect(() => {
    if (!onClose) kept = { s, at };
  }, [s, at, onClose]);
  const step = steps[at] ?? "check";
  const [span, setSpan] = React.useState(false);
  const [fault, setFault] = React.useState<string | null>(null);
  const put = (p: Partial<FormState>) => setS((x) => ({ ...x, ...p }));
  const gap = step === "time" ? (stepGap("time", s, ctx) ? "Choose one" : false) : step === "away" ? (stepGap("dates", s, ctx) ? "Choose first" : false) : step === "good" ? (stepGap("more", s, ctx) ? `Choose ${more.minWeekdays} or more` : false) : false;
  const items = awayItems(s.draft);
  const back = () => (at > 0 ? setAt(at - 1) : onClose?.());
  useBack(at > 0, back);
  const save = async () => {
    setFault(null);
    const deps = onPlan ? await once(DEPS, s.draft.spans.filter((x) => !x.id)) : { ...DEPS, save: async () => undefined, addRange: undefined, removeRange: undefined };
    const r = await submitAll({ a, base, s, more: { ...more, fixedDay: false }, round }, deps);
    changed("opd.choose");
    changed("all.student");
    if (!r.ok) {
      setFault(r.error);
      throw new Error(r.error);
    }
    kept = null;
    onDone(r.waits);
  };
  return (
    <Screen
      title={ASK[step]}
      back="/clinic"
      testID={`choose-${step}`}
      dock={
        <Beside min={7} grow={at > 0 || onClose ? [2, 3] : [1]}>
          {at > 0 || onClose ? (
            <Quiet onPress={back} testID="choose-back">
              Back
            </Quiet>
          ) : null}
          {step === "check" ? (
            <Button icon="send" needsNet done="Sent" onPress={save} testID="choose-send">
              Send to Kavya
            </Button>
          ) : (
            <Button off={gap} onPress={() => setAt(at + 1)} testID="choose-next">
              Next
            </Button>
          )}
        </Beside>
      }
    >
      <WhatIsOpd />
      <StepLine words={steps.map((x) => WORD[x])} on={at} onPress={setAt} />
      {step === "time" ? <TimeRows value={s.shift} times={times} onChange={(shift) => put({ shift })} /> : null}
      {step === "away" ? (
        <Stack>
          <Row icon="check" title="I can come on all days" end={<Toggle on={s.allDays && !marksIn(s.draft)} off={marksIn(s.draft) > 0} onChange={(allDays) => put({ allDays })} label="I can come on all days" testID="all-days" />} />
          <Calendar
            value={[...s.draft.days, ...dates.filter((d) => s.draft.spans.some((x) => x.status !== "declined" && d >= x.from && d <= x.to))]}
            many
            onChange={(list) => {
              // One tap changes one day. A day inside a longer time off comes away with that time, below.
              const now = [...s.draft.days, ...dates.filter((d) => s.draft.spans.some((x) => d >= x.from && d <= x.to))];
              const d = list.find((x) => !now.includes(x)) ?? now.find((x) => !list.includes(x));
              if (d) put({ draft: toggleDay(s.draft, d).draft, allDays: false });
            }}
            possible={(d) => dates.includes(d)}
            start={dates[0] ?? today}
            from={dates[0]}
            to={dates[dates.length - 1]}
            testID="away-calendar"
          />
          {items.length ? <Chips items={items.map((i) => ({ id: i.key, title: i.words }))} onRemove={(k) => items.find((i) => i.key === k)?.removable && put({ draft: removeMark(s.draft, k) })} testID="away-list" /> : null}
          <Quiet icon="plus" onPress={() => setSpan(true)} testID="away-span">
            A longer time away
          </Quiet>
          <Span open={span} today={today} from={dates[0]} to={dates[dates.length - 1]} onClose={() => setSpan(false)} onPick={(from, to) => { const x = addSpan(s.draft, from, to, `new:${from}:${to}`); if (!x.clash) put({ draft: x.draft, allDays: false }); return !x.clash; }} />
        </Stack>
      ) : null}
      {step === "good" ? (
        <Stack>
          <T tone="soft">The more you tick, the sooner you get a day.</T>
          <Ticks items={more.weekdays.map((d) => ({ id: String(d), title: WEEKDAY_LONG[d]! }))} on={s.weekdays.map(String)} onChange={(ids) => put({ weekdays: ids.map(Number).sort((x, y) => x - y) })} all="All of them" testID="good-days" />
        </Stack>
      ) : null}
      {step === "check" ? (
        <Stack>
          <Answers shift={s.shift} draft={s.draft} weekdays={s.weekdays} times={times} />
          <T tone="soft">{round?.locked !== undefined ? "You send this once. After that only Kavya can change it." : "This is a wish. Kavya tries to give everybody a day that suits them."}</T>
          {fault ? <T tone="problem" accessibilityLiveRegion="polite" testID="choose-fault">{fault}</T> : null}
        </Stack>
      ) : null}
      {at === 0 ? (
        <Quiet icon="help" onPress={() => open("/doubts/ask?to=kavya")} testID="choose-help">
          I can’t fill this
        </Quiet>
      ) : null}
    </Screen>
  );
}

function Span({ open: on, today, from, to, onClose, onPick }: { open: boolean; today: string; from?: string; to?: string; onClose: () => void; onPick: (from: string, to: string) => boolean }) {
  const [a, setA] = React.useState<string | null>(null);
  const [b, setB] = React.useState<string | null>(null);
  const [clash, setClash] = React.useState(false);
  const close = () => {
    setA(null);
    setB(null);
    setClash(false);
    onClose();
  };
  return (
    <Panel
      open={on}
      onClose={close}
      title="A longer time away"
      foot={
        <Button off={!isDate(a) || !isDate(b) ? "Choose both days" : false} onPress={() => (onPick(a!, b!) ? close() : setClash(true))} testID="span-add">
          Add it
        </Button>
      }
    >
      <DateField label="First day" value={a} from={from ?? today} to={to} onChange={(d) => { setA(d); if (b && b < d) setB(null); }} testID="span-from" />
      <DateField label="Last day" value={b} from={a ?? from ?? today} to={to} onChange={setB} testID="span-to" />
      <T v="small">{a && b ? `${dateLabel(a)} to ${dateLabel(b)}. More than 31 days waits for Kavya’s yes.` : "Exams, travel, a festival at home."}</T>
      {clash ? <T tone="problem">You have marked some of these days already. Take that off first.</T> : null}
    </Panel>
  );
}

/** Before any planning: only morning or evening, once. */
function OnlyTime({ times }: { times: W.ClinicBatchTimes }) {
  const [on, setOn] = React.useState<W.ClinicOpdShift | null>(null);
  const [fault, setFault] = React.useState<string | null>(null);
  return (
    <Screen
      title="Morning or evening?"
      back="/clinic"
      testID="choose-batch"
      dock={
        <Button
          needsNet
          off={on ? false : "Choose one"}
          done="Saved"
          onPress={async () => {
            try {
              await clinicCalls.setBatch(on === "morning" ? "morning" : "evening");
              changed("opd.choose");
              changed("all.student");
              goBack("/clinic");
            } catch (e) {
              setFault(messageOf(e));
              throw e;
            }
          }}
          testID="batch-send"
        >
          Send to Kavya
        </Button>
      }
    >
      <WhatIsOpd />
      <TimeRows value={on} times={times} onChange={setOn} both={false} />
      <T tone="soft">You choose once. After that only Kavya can change it.</T>
      {fault ? <T tone="problem">{fault}</T> : null}
    </Screen>
  );
}
