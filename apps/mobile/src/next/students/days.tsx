import * as React from "react";
import { View } from "react-native";

import { focusBatch } from "../api/focus";
import type * as S from "../api/students";
import { has, patchOne, studentsApi, useBatchList, useCanWrite, useFreeDays, useStudent, useStudentDays } from "../api/students";
import { Badge, Button, Calendar, Card, changed, confirmed, Counter, DateField, dayWords, Empty, Field, Group, KeyValue, later, Lines, Load, Notice, open, Panel, Quiet, Round, Row, Screen, Showing, T, timeWords, Toggle, todayIn, Under, type DayMark } from "../kit";
import { firstOf, many, when, big } from "./logic";
import { ChoiceWrap } from "./list";
import { act, LookOnly, messageTo, Some, studentAt, useId } from "./parts";

type Kind = "all" | S.DayRow["kind"];
const KINDS: { id: Kind; title: string }[] = [{ id: "all", title: "Everything" }, { id: "opd", title: "OPD" }, { id: "session", title: "Sessions" }, { id: "leave", title: "Leave" }];
const ICON = { opd: "clinic", session: "people", leave: "leave" } as const;

/** S3. Where they were, where they go next. */
export default function DaysPage() {
  const id = useId();
  const who = useStudent(id).data;
  const q = useStudentDays(id);
  const may = useCanWrite();
  const batches = useBatchList().data;
  const [kind, setKind] = React.useState<Kind>("all");
  const [panel, setPanel] = React.useState<"filter" | "away" | null>(null);
  const [day, setDay] = React.useState<S.DayRow | null>(null);
  const [away, setAway] = React.useState<S.Away | null>(null);
  const first = who ? firstOf(who.name) : "They";
  const d = q.data;
  const next = d?.rows.find((r) => r.ahead);
  const rows = (d?.rows ?? []).filter((r) => kind === "all" || r.kind === kind || (kind === "leave" && r.words === "On leave"));
  const coming = rows.filter((r) => r.ahead);
  const past = rows.filter((r) => !r.ahead);
  const line = (r: S.DayRow) => (
    <Row
      key={r.id}
      icon={ICON[r.kind]}
      tone={r.tone ?? undefined}
      title={r.kind === "session" ? r.title : `${dayWords(r.date, true)}, ${r.time ? timeWords(r.time) : r.words.toLowerCase()}`}
      sub={r.kind === "session" ? `${dayWords(r.date, true)}. ${r.words}` : r.ahead ? r.title : r.words}
      more={r.fixed ? <Badge icon="pin">Stays on this day</Badge> : r.tone === "problem" ? <Badge tone="problem">Did not come</Badge> : undefined}
      onPress={() => setDay(r)}
      testID={`day-${r.id}`}
    />
  );
  return (
    <>
      <Screen
        title="Days and sessions"
        under={d ? (next ? `Next: ${next.kind === "opd" ? "OPD" : "session"} ${when(next.date, next.time)}` : "No day planned") : undefined}
        over={who?.name}
        back={studentAt(id)}
        onRefresh={q.refetch}
        side={d?.rows.length ? <Round icon="filter" label="Filter" dot={kind !== "all"} onPress={() => setPanel("filter")} testID="filter" /> : undefined}
        dock={may && d?.opd && !d.full ? <Button icon="calendar" onPress={() => (focusBatch(d.batchId, (batches ?? []).filter((b) => b.state === "running").length), open(`/admin/opd/seat?who=${id}`))} testID="give-day">Give a day</Button> : undefined}
        testID="student-days"
      >
        <LookOnly />
        {kind !== "all" ? <Showing onClear={() => setKind("all")}>{`Showing ${KINDS.find((k) => k.id === kind)!.title.toLowerCase()}`}</Showing> : null}
        <Load q={q} what="the days">
          {(x) => (
            <>
              {!x.rows.length ? <Empty title="Nothing yet">{x.firstDay && x.firstDay > todayIn() ? `Their first day is ${dayWords(x.firstDay)}.` : "OPD days and sessions come here."}</Empty> : null}
              {coming.length ? <Group title="To come">{coming.map(line)}</Group> : null}
              {past.length ? (
                <Group title="Until now">
                  <Some items={past} n={5} word={(n) => `Show all ${n}`}>
                    {line}
                  </Some>
                </Group>
              ) : null}
              {kind === "all" || kind === "leave" ? <Leave d={x} may={may} onAway={(a) => (setAway(a), setPanel("away"))} /> : null}
              {kind === "all" ? <Opd d={x} id={id} first={first} may={may} /> : null}
            </>
          )}
        </Load>
      </Screen>
      <Panel open={panel === "filter"} onClose={() => setPanel(null)} title="Show">
        <ChoiceWrap items={KINDS} on={kind} onPick={(k) => (setKind(k as Kind), setPanel(null))} />
      </Panel>
      {panel === "away" ? <AwayPanel key={away?.id ?? "new"} id={id} batch={d?.batchId ?? ""} was={away} onClose={() => setPanel(null)} first={first} /> : null}
      <DayPanel id={id} r={day} d={d} first={first} may={may} onClose={() => setDay(null)} />
    </>
  );
}

function Leave({ d, may, onAway }: { d: S.StudentDays; may: boolean; onAway: (a: S.Away | null) => void }) {
  if (!d.leave && !d.opd) return null;
  return (
    <Group title="Leave and days away">
      {d.leave ? <Row icon="leave" title={`${many(d.leave.left, "leave")} left`} sub={d.leave.used ? `${d.leave.used} used` : "None used"} /> : null}
      {d.away.map((a) => (
        <Row key={a.id} icon="bag" title={`Away ${dayWords(a.from, true)} to ${dayWords(a.to, true)}`} sub={a.reason || "No reason given"} onPress={may ? () => onAway(a) : undefined} />
      ))}
      {may && d.opd ? (
        <Quiet icon="plus" onPress={() => onAway(null)} testID="away-add">
          Add days away
        </Quiet>
      ) : null}
    </Group>
  );
}

function Opd({ d, id, first, may }: { d: S.StudentDays; id: string; first: string; may: boolean }) {
  const [extra, setExtra] = React.useState(d.extra);
  const setOn = (on: boolean) =>
    void confirmed({
      policy: "student.opd",
      word: on ? `${first} does OPD again` : `${first} is off the OPD list`,
      note: on ? undefined : "No cases are asked",
      run: () => studentsApi.setOpd(id, on, d.batchId ?? ""),
      changes: ["student.batch", "schedule.change"],
    });
  return (
    <Under title="How they do OPD" sub={d.opd ? [d.partner ? `With ${d.partner.name}` : null, d.times].filter(Boolean).join(". ") || undefined : "Not doing OPD"} testID="how-opd">
      <Row icon="clinic" title="Does OPD" sub={d.opd ? undefined : "No cases are asked"} end={<Toggle on={d.opd} off={!may} onChange={setOn} label="Does OPD" />} />
      {d.opd ? (
        <>
          <Card>
            <KeyValue items={[["Comes with", d.partner?.name ?? "Nobody yet"], ["Times they chose", d.times ?? "Not chosen yet"]]} />
          </Card>
          {may ? (
            <>
              <Counter label="Extra cases" sub="On top of the eight" value={extra} min={0} max={8} onChange={setExtra} testID="extra" />
              {extra !== d.extra ? (
                <Button soft onPress={() => act(() => studentsApi.setExtra(id, extra, d.batchId ?? ""), { done: "Saved", changes: ["student.edit", "schedule.change"] })}>
                  {extra ? `Ask ${many(extra, "extra case")}` : "Ask no extra cases"}
                </Button>
              ) : null}
            </>
          ) : null}
        </>
      ) : null}
    </Under>
  );
}

/** One day: move it, take it off, keep it fixed, why it is this one. */
function DayPanel({ id, r, d, first, may, onClose }: { id: string; r: S.DayRow | null; d: S.StudentDays | undefined; first: string; may: boolean; onClose: () => void }) {
  const [step, setStep] = React.useState<"move" | "why" | null>(null);
  const [last, setLast] = React.useState<S.DayRow | null>(null);
  if (r && r !== last) {
    setLast(r);
    setStep(null);
  }
  const x = r ?? last;
  const free = useFreeDays(id, step === "move");
  const [to, setTo] = React.useState<string | null>(null);
  if (!x) return null;
  const partner = d?.partner && x.kind === "opd" && x.title.includes(d.partner.name) ? d.partner : null;
  const others = partner ? `${first} and ${firstOf(partner.name)} are told` : `${first} is told`;
  const patch = (f: (rows: S.DayRow[]) => S.DayRow[]) => patchOne<S.StudentDays>({ days: id }, (o) => ({ ...o, rows: f(o.rows) }));
  const move = async () => {
    if (!to) return false;
    const ok = await confirmed({ policy: "day.move", button: true, word: `Moved to ${dayWords(to, true)}`, note: others, run: () => studentsApi.dayMove(id, x.id, to), changes: "opd.move" });
    if (ok) onClose();
    return ok;
  };
  const off = () => {
    onClose();
    void confirmed({ policy: "day.off", ask: { title: `Take ${first} off ${dayWords(x.date, true)}?`, body: `The seat becomes free. ${others}.`, yes: "Take off this day" }, word: `${dayWords(x.date, true)} is free again`, note: others, run: () => studentsApi.dayOff(id, x.id), changes: "opd.move" });
  };
  const fix = async (on: boolean) => {
    onClose();
    const back = patch((l) => l.map((y) => (y.id === x.id ? { ...y, fixed: on } : y)));
    if (await act(() => studentsApi.dayFixed(id, x.id, on), { done: on ? "The planner leaves this day alone" : "The planner may move it", changes: "schedule.change" })) changed("schedule.change");
    else back();
  };
  const days = new Map((free.data ?? []).map((f) => [f.date, f]));
  const marks: Record<string, DayMark> = Object.fromEntries((free.data ?? []).filter((f) => f.free).map((f) => [f.date, { word: many(f.free, "seat") }]));
  const said = to ? days.get(to) : null;
  return (
    <Panel
      open={!!r}
      onClose={onClose}
      title={step === "move" ? "To which day?" : step === "why" ? "Why this day?" : x.kind === "session" ? x.title : `OPD ${when(x.date, x.time)}`}
      foot={
        step === "move" ? (
          <Button off={to ? false : "Choose a day"} onPress={move} testID="move-yes">
            {to ? `Move to ${dayWords(to, true)}` : "Move"}
          </Button>
        ) : undefined
      }
    >
      {step === "move" ? (
        <Load q={free} skeleton="card" what="the free days">
          {() => (
            <>
              <Calendar value={to} onChange={(v) => setTo(v)} possible={(v) => !!days.get(v)?.free && !days.get(v)?.why} marks={marks} start={x.date} from={todayIn()} />
              <T tone="soft">{said?.why ?? "Bright days have a free seat at the time they chose."}</T>
              {partner ? <Notice>{`${partner.name} stays on ${dayWords(x.date, true)} and is told.`}</Notice> : null}
            </>
          )}
        </Load>
      ) : step === "why" ? (
        <Card>
          <Lines icon="check" items={x.why.length ? x.why : ["You gave this day by hand."]} />
        </Card>
      ) : (
        <View style={{ gap: 8 }}>
          <T v="lead" tone="soft">{`${big(when(x.date, x.time))}. ${x.words}`}</T>
          {x.kind === "opd" && x.ahead && may ? (
            <>
              <Row icon="calendar" title="Move to another day" sub="Only allowed days are bright" onPress={() => setStep("move")} testID="day-move" />
              <Row icon="cross" title="Take off this day" sub="The seat becomes free. You are asked first" onPress={off} testID="day-off" />
              {has("dayFixed") ? <Row icon="pin" title="Keep this day fixed" sub="The planner never moves it" end={<Toggle on={x.fixed} onChange={(on) => void fix(on)} label="Keep this day fixed" />} /> : null}
            </>
          ) : null}
          {x.kind === "opd" && x.ahead && x.why.length ? <Row icon="help" title="Why this day" onPress={() => setStep("why")} /> : null}
          {x.kind === "opd" && !x.ahead ? <Row icon="paper" title="See the case" to={studentAt(id, "cases")} onPress={onClose} /> : null}
          {x.to ? <Row icon="people" title={x.ahead ? "Open the session" : may ? "Change what is marked" : "Open the session"} sub={x.ahead ? undefined : "On the page of the session"} to={x.to} onPress={onClose} /> : null}
          {partner ? <Row icon="message" title="Message both" onPress={() => (onClose(), messageTo([id, partner.id]))} /> : null}
        </View>
      )}
    </Panel>
  );
}

function AwayPanel({ id, batch, was, onClose, first }: { id: string; batch: string; was: S.Away | null; onClose: () => void; first: string }) {
  const [from, setFrom] = React.useState<string | null>(was?.from ?? null);
  const [to, setTo] = React.useState<string | null>(was?.to ?? null);
  const [why, setWhy] = React.useState(was?.reason ?? "");
  const wrong = from && to && to < from ? "The last day must be after the first" : null;
  const gone = () => {
    if (!was) return;
    let back = () => {};
    onClose();
    later({ policy: "away.remove", word: "Days away taken off", show: () => (back = patchOne<S.StudentDays>({ days: id }, (o) => ({ ...o, away: o.away.filter((a) => a.id !== was.id) }))), back: () => back(), run: () => studentsApi.setAway(id, { remove: was.id }, batch), changes: "schedule.change" });
  };
  const save = async () => {
    const ok = await act(() => studentsApi.setAway(id, { id: was?.id, from: from!, to: to ?? from!, reason: why.trim() }, batch), { done: "Saved. The planner looks again", changes: ["schedule.change", "student.edit"] });
    if (ok) onClose();
    return ok;
  };
  return (
    <Panel open onClose={onClose} title={was ? "Days away" : `When is ${first} away?`} foot={<Button icon="check" off={!from ? "Choose the first day" : (wrong ?? false)} onPress={save}>Save</Button>}>
      <DateField label="From" value={from} onChange={setFrom} />
      <DateField label="Until, with this day" value={to} onChange={setTo} from={from ?? undefined} empty="Only that one day" error={wrong} />
      <Field label="Why" value={why} onChange={setWhy} hint="Can stay empty" max={200} />
      <T tone="soft">No OPD is planned on these days. A day that is already given moves.</T>
      {was ? (
        <Quiet tone="problem" icon="trash" onPress={gone}>
          Take these days off
        </Quiet>
      ) : null}
    </Panel>
  );
}
