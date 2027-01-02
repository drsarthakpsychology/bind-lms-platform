import { router } from "expo-router";
import * as React from "react";

import type * as W from "@/api/contract";
import { queryClient } from "@/api/queries";
import { messageOf } from "@/api/errors";
import { CAN, opd, planKey, useBatchId, usePlan, useRound, useTeams, type Half, type Plan, type Round, type Slot } from "@/next/api/opd";
import { Badge, Beside, BlueCard, Button, Calendar, Card, changed, Choices, Chips, Confirm, Counter, DateField, Empty, Field, Group, KeyValue, Load, Notice, open, openTab, Options, Panel, Quiet, Round as RoundButton, Row, say, Screen, Search, Segmented, StepLine, T, Tick, Ticks, TimeField, Toggle, Week } from "@/next/kit";
import { dayOf, count, first, HALF, hour, list, plus, short, weekday, weekdayNo, batchSpan } from "./words";
import { todayOf, useClock } from "./clock";
import { act, Face, lookOnly, send, sure, useBatchTop } from "./parts";

const STEPS = ["Ask", "Answers", "Check"];
const PAGES = ["/admin/opd/ask", "/admin/opd/answers", "/admin/opd/check"];
/** The three pages are one road: going on takes the place of the page before, so Back always leads to OPD. */
const step = (i: number) => router.replace(PAGES[i] as "/");
const Steps = ({ on }: { on: number }) => <StepLine words={STEPS} on={on} onPress={(i) => (i === on ? undefined : step(i))} />;
const DAY_NAMES = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];
const WEEK = [1, 2, 3, 4, 5, 6, 0];
/** "Monday to Saturday", or the days one by one. */
export function daysWords(days: number[]): string {
  const at = WEEK.map((d) => days.includes(d));
  const a = at.indexOf(true);
  const b = at.lastIndexOf(true);
  if (a < 0) return "No day";
  if (b - a + 1 === days.length && days.length > 2) return `${DAY_NAMES[WEEK[a]!]} to ${DAY_NAMES[WEEK[b]!]}`;
  return list(WEEK.filter((d) => days.includes(d)).map((d) => DAY_NAMES[d]!));
}
const inTime = (iso: string) => new Date(new Date(iso).getTime() + 330 * 60_000).toISOString().slice(11, 16);
const until = (iso: string) => `${short(dayOf(iso))}, ${hour(inTime(iso))}`;

/* ---------------------------------------------------------------- 1 ask */

export function AskPage() {
  const q = useRound();
  const top = useBatchTop();
  const batch = useBatchId();
  const [again, setAgain] = React.useState(false);
  const r = q.data;
  const st = r?.round?.status;
  const live = st === "published" && !again;
  const busy = st === "collecting" || st === "closed" || st === "draft";
  return (
    <>
      {live && r ? (
        <Published r={r} top={top} next={() => setAgain(true)} refresh={() => q.refetch()} />
      ) : r && busy ? (
        <Screen title="They are being asked" over={top.over} onOver={top.onOver} under={`${short(r.round!.startDate)} to ${short(r.round!.endDate)}`} back="/admin/opd" testID="page-ask">
          <Steps on={0} />
          <BlueCard icon="calendar" kind="Answers so far" lead={st === "collecting" ? `Open until ${until(r.round!.closesAt)}` : "Closed"} big={`${r.answered.count} of ${r.answered.total}`}>
            <Button icon="next" onPress={() => step(1)} testID="ask-answers">
              See the answers
            </Button>
          </BlueCard>
          <Asked r={r} />
          {top.canWrite ? (
            <Quiet icon="cross" onPress={() => void sure({ policy: "opd.stop", ask: { title: "Stop asking?", body: "The old schedule stays.", yes: "Stop asking", tone: "problem" }, word: "Stopped asking", run: () => opd.stopRound(r.round!.id), changes: "schedule.ask" })} testID="ask-stop">
              Stop asking
            </Quiet>
          ) : null}
        </Screen>
      ) : r ? (
        <AskForm key={batch ?? ""} r={r} top={top} />
      ) : (
        <Screen title="When should OPD run?" back="/admin/opd" testID="page-ask">
          <Load q={q} skeleton="rows" what="the schedule">
            {() => null}
          </Load>
        </Screen>
      )}
      {top.panel}
    </>
  );
}
const Asked = ({ r }: { r: Round }) => (
  <Card>
    <KeyValue items={[["Days", daysWords(r.defaults.weekdays)], ["Seats", `${r.defaults.seatsPerSession} each time`], ["Who", count(r.answered.total, "student")]]} />
  </Card>
);

function Published({ r, top, next, refresh }: { r: Round; top: ReturnType<typeof useBatchTop>; next: () => void; refresh: () => void }) {
  const [ask, setAsk] = React.useState<"again" | "resend" | null>(null);
  const id = r.round!.id;
  return (
    <Screen title={`Published till ${short(r.round!.endDate)}`} under={`Since ${short(r.round!.startDate)}`} over={top.over} onOver={top.onOver} back="/admin/opd" onRefresh={refresh} testID="page-ask" dock={top.canWrite ? <Button icon="calendar" onPress={next} testID="ask-next">Plan the next months</Button> : undefined}>
      {lookOnly(top.o)}
      <Row icon="calendar" title="See the days" sub="The calendar is the schedule now" onPress={() => openTab("/admin/opd")} />
      <Row icon="people" title={count(r.liveTeams, "team")} sub="Who comes with whom" to="/admin/opd/teams" />
      {top.canWrite ? (
        <Group title="If something went wrong">
          <Row icon="refresh" title="Give the days again" sub="The teams stay as they are" onPress={() => setAsk("again")} testID="ask-again" />
          {CAN.resend ? <Row icon="send" title="Send everyone their days again" sub="A message with their own days" onPress={() => setAsk("resend")} testID="ask-resend" /> : null}
        </Group>
      ) : null}
      {r.history.length ? (
        <Group title="Earlier schedules">
          {r.history.map((h) => (
            <Row key={h.id} flat title={`${short(h.startDate)} to ${short(h.endDate)}`} sub={h.publishedAt ? `Published ${short(dayOf(h.publishedAt))}` : undefined} />
          ))}
        </Group>
      ) : null}
      <Confirm open={ask === "again"} onClose={() => setAsk(null)} title="Give the days again?" yes="Give them again" onYes={() => send(() => opd.giveAgain(id), "schedule.publish")}>
        Days up to today stay. Everybody whose days change is told once.
      </Confirm>
      <Confirm open={ask === "resend"} onClose={() => setAsk(null)} title={`Send to ${r.answered.total} students?`} yes={`Send to ${r.answered.total}`} onYes={() => send(() => opd.resend(id), "message.send")}>
        Each gets their own OPD days, with a sound.
      </Confirm>
    </Screen>
  );
}

function AskForm({ r, top }: { r: Round; top: ReturnType<typeof useBatchTop> }) {
  const today = todayOf(useClock());
  const start0 = r.round ? plus(r.round.endDate, 1) : (r.defaults.startDate ?? plus(today, 7));
  const [from, setFrom] = React.useState(start0 < today ? plus(today, 7) : start0);
  const [to, setTo] = React.useState(plus(start0 < today ? plus(today, 7) : start0, 55));
  const [days, setDays] = React.useState(r.defaults.weekdays.length ? r.defaults.weekdays : [1, 2, 3, 4, 5, 6]);
  const usual = r.defaults.seatsPerSession || 4;
  const [seats, setSeats] = React.useState({ morning: usual, evening: usual });
  const [changes, setChanges] = React.useState<W.ClinicSeatChange[]>([]);
  const everyone = r.people.filter((p) => p.taking !== false);
  const [out, setOut] = React.useState<string[]>([]);
  const [closesOn, setClosesOn] = React.useState(plus(today, 5));
  const [closesAt, setClosesAt] = React.useState("21:00");
  const [panel, setPanel] = React.useState<"days" | "seats" | "changes" | "who" | "until" | "ask" | null>(null);
  const who = everyone.filter((p) => !out.includes(p.userId));
  const dates = React.useMemo(() => {
    const l: string[] = [];
    for (let d = from; d <= to && l.length < 400; d = plus(d, 1)) if (days.includes(weekdayNo(d))) l.push(d);
    return l;
  }, [from, to, days]);
  const places = dates.reduce((n, d) => {
    const c = [...changes].reverse().find((x) => d >= x.from && d <= x.to);
    return n + (c?.morning ?? seats.morning) + (c?.evening ?? seats.evening);
  }, 0);
  const visits = who.length * Math.ceil((r.defaults.caseTarget || 8) / (r.defaults.casesPerVisit || 2));
  const short0 = visits - places;
  const wrong = to < from ? "The end is before the start" : !days.length ? "Choose a day of the week" : !who.length ? "Choose who is asked" : false;
  const body = (fromLast: boolean) => ({ from, to, weekdays: days, seats, changes, closesOn, closesAt, fromLast, people: out.length ? who.map((p) => p.userId) : null });
  const start = async (fromLast: boolean) => {
    const ok = await send(() => opd.openRound(body(fromLast)), "schedule.ask");
    if (ok) step(1);
    return ok;
  };
  const close = () => setPanel(null);
  return (
    <Screen
      title="When should OPD run?"
      over={top.over}
      onOver={top.onOver}
      back="/admin/opd"
      testID="page-ask"
      dock={top.canWrite ? <Button icon="send" needsNet off={wrong} onPress={() => setPanel("ask")} testID="ask-go">{`Ask ${count(who.length, "student")}`}</Button> : undefined}
    >
      <Steps on={0} />
      {lookOnly(top.o)}
      <Beside min={9}>
        <DateField label="From" value={from} onChange={(d) => { setFrom(d); if (to < d) setTo(plus(d, 55)); }} from={today} testID="ask-from" />
        <DateField label="To" value={to} onChange={setTo} from={today} error={to < from ? "The end is before the start" : null} testID="ask-to" />
      </Beside>
      <Row icon="calendar" title={daysWords(days)} sub="Days with OPD" onPress={() => setPanel("days")} testID="ask-days" />
      <Row icon="seat" title={seats.morning === seats.evening ? `${seats.morning} each time` : `${seats.morning} in the morning, ${seats.evening} in the evening`} sub="Seats" onPress={() => setPanel("seats")} testID="ask-seats" />
      <Row icon="pen" title={changes.length ? changes.map(changeWords).join(". ") : "No date is different"} sub="Some dates are different" onPress={() => setPanel("changes")} testID="ask-changes" />
      <Row icon="people" title={out.length ? `${who.length} of ${everyone.length} students` : `All ${everyone.length} students`} sub="Who does OPD" onPress={() => setPanel("who")} testID="ask-who" />
      <Row icon="clock" title={`${short(closesOn)}, ${hour(closesAt)}`} sub="They can answer until" onPress={() => setPanel("until")} testID="ask-until" />
      <Notice tone={short0 > 0 ? "careful" : "good"} icon={short0 > 0 ? "warn" : "check"}>{short0 > 0 ? `${count(short0, "place is", "places are")} missing. Add a day, seats or a later end.` : `${who.length} students need ${visits} visits. There are ${places} places.`}</Notice>
      {top.canWrite && everyone.some((p) => p.source !== "none") ? <Quiet icon="refresh" onPress={() => { if (!wrong) void start(true); }} testID="ask-last">Use their last answers, ask nobody</Quiet> : null}

      <Panel open={panel === "days"} onClose={close} title="Which days?" foot={<Button onPress={close} off={days.length ? false : "Choose a day"}>Done</Button>}>
        <Ticks items={WEEK.map((d) => ({ id: String(d), title: DAY_NAMES[d]! }))} on={days.map(String)} onChange={(x) => setDays(x.map(Number))} testID="days" />
      </Panel>
      <Panel open={panel === "seats"} onClose={close} title="How many can come?" foot={<Button onPress={close}>Done</Button>}>
        <Counter label="In the morning" sub={batchSpan(r.times.morning)} value={seats.morning} min={0} max={12} onChange={(n) => setSeats({ ...seats, morning: n })} testID="seats-morning" />
        <Counter label="In the evening" sub={batchSpan(r.times.evening)} value={seats.evening} min={0} max={12} onChange={(n) => setSeats({ ...seats, evening: n })} testID="seats-evening" />
        <T v="small">4 is usual. With 0 there is no OPD then.</T>
      </Panel>
      <ChangesPanel open={panel === "changes"} close={close} list0={changes} set={setChanges} from={from} to={to} seats={seats} />
      <WhoPanel open={panel === "who"} close={close} people={everyone} out={out} setOut={setOut} />
      <Panel open={panel === "until"} onClose={close} title="Until when?" foot={<Button onPress={close}>Done</Button>}>
        <DateField label="Last day" value={closesOn} onChange={setClosesOn} from={today} to={from} />
        <TimeField label="At" value={closesAt} onChange={setClosesAt} from={8} to={23} step={30} />
      </Panel>
      <Confirm open={panel === "ask"} onClose={close} title={`Ask ${count(who.length, "student")}?`} yes={`Ask ${who.length}`} onYes={() => start(false)}>
        {`They get a message with a sound now, and can answer until ${short(closesOn)}.`}
      </Confirm>
    </Screen>
  );
}
const changeWords = (c: W.ClinicSeatChange) => `${c.from === c.to ? short(c.from) : `${short(c.from)} to ${short(c.to)}`} ${!c.morning && !c.evening ? "closed" : `${c.morning ?? "usual"} and ${c.evening ?? "usual"} seats`}`;

function ChangesPanel({ open: on, close, list0, set, from, to, seats }: { open: boolean; close: () => void; list0: W.ClinicSeatChange[]; set: (c: W.ClinicSeatChange[]) => void; from: string; to: string; seats: { morning: number; evening: number } }) {
  const [days, setDays] = React.useState<string[]>([]);
  const [closed, setClosed] = React.useState(true);
  const [m, setM] = React.useState(seats.morning);
  const [e, setE] = React.useState(seats.evening);
  const add = () => {
    set([...list0.filter((c) => !days.includes(c.from) || c.from !== c.to), ...days.map((d) => ({ from: d, to: d, morning: closed ? 0 : m, evening: closed ? 0 : e }))].sort((a, b) => a.from.localeCompare(b.from)));
    setDays([]);
  };
  return (
    <Panel open={on} onClose={close} title="Some dates are different" testID="sheet-changes" foot={<Button onPress={days.length ? add : close}>{days.length ? `Set ${count(days.length, "date")}` : "Done"}</Button>}>
      {list0.length ? <Chips items={list0.map((c, i) => ({ id: String(i), title: changeWords(c) }))} onRemove={(i) => set(list0.filter((_, k) => k !== Number(i)))} /> : null}
      <Calendar many value={days} onChange={setDays} from={from} to={to} start={from} />
      <Row title="No OPD on these dates" end={<Toggle on={closed} onChange={setClosed} label="No OPD on these dates" />} grow={false} />
      {closed ? null : (
        <>
          <Counter label="Morning" value={m} min={0} max={12} onChange={setM} />
          <Counter label="Evening" value={e} min={0} max={12} onChange={setE} />
        </>
      )}
    </Panel>
  );
}
function WhoPanel({ open: on, close, people, out, setOut }: { open: boolean; close: () => void; people: W.ClinicRoundPerson[]; out: string[]; setOut: (o: string[]) => void }) {
  const [find, setFind] = React.useState("");
  const [paste, setPaste] = React.useState<string | null>(null);
  const f = find.trim().toLowerCase();
  const shown = people.filter((p) => !f || (p.name ?? "").toLowerCase().includes(f));
  const on0 = people.filter((p) => !out.includes(p.userId)).map((p) => p.userId);
  const pasted = (paste ?? "").toLowerCase().split(/[\s,;]+/).filter((x) => x.includes("@"));
  const found = people.filter((p) => p.email && pasted.includes(p.email.toLowerCase()));
  return (
    <Panel open={on} onClose={close} title="Who does OPD?" testID="sheet-who" foot={paste !== null ? <Button off={found.length ? false : "No email of this batch yet"} onPress={() => { setOut(people.filter((p) => !found.includes(p)).map((p) => p.userId)); setPaste(null); }}>{`Only these ${found.length}`}</Button> : <Button onPress={close}>{`Done, ${on0.length}`}</Button>}>
      {paste !== null ? (
        <>
          <Field label="Emails" help="One below another, or with commas." lines={6} value={paste} onChange={setPaste} />
          {pasted.length > found.length ? <T v="small" tone="careful">{`${pasted.length - found.length} are not in this batch.`}</T> : null}
          <Quiet onPress={() => setPaste(null)}>Back to the names</Quiet>
        </>
      ) : (
        <>
          <Search value={find} onChange={setFind} />
          <Quiet icon="copy" onPress={() => setPaste("")}>Paste emails instead</Quiet>
          <Ticks all={f ? undefined : "Everybody"} items={shown.slice(0, f ? 60 : 200).map((p) => ({ id: p.userId, title: p.name ?? p.roll ?? "Student" }))} on={on0} onChange={(ids) => setOut(people.filter((p) => !ids.includes(p.userId)).map((p) => p.userId))} />
        </>
      )}
    </Panel>
  );
}

/* ------------------------------------------------------------ 2 answers */

type Person = W.ClinicRoundPerson;
export function AnswersPage() {
  const q = useRound();
  const top = useBatchTop();
  const now = useClock();
  const [find, setFind] = React.useState("");
  const [seeAll, setSeeAll] = React.useState(false);
  const [one, setOne] = React.useState<Person | null>(null);
  const [panel, setPanel] = React.useState<"more" | "leads" | "early" | "time" | "add" | null>(null);
  const [busy, setBusy] = React.useState(false);
  const r = q.data;
  const round = r?.round;
  const people = (r?.people ?? []).filter((p) => p.taking !== false);
  const f = find.trim().toLowerCase();
  const hit = (p: Person) => !f || (p.name ?? "").toLowerCase().includes(f);
  const not = people.filter((p) => !p.answered && hit(p));
  const yes = people.filter((p) => p.answered && hit(p));
  const waitN = people.filter((p) => !p.answered).length;
  const open0 = round?.status === "collecting" && new Date(round.closesAt).getTime() > now;
  const leads = round?.leadIds ?? [];
  const lead = people.filter((p) => leads.includes(p.userId));
  const active = !!round && ["collecting", "closed", "draft"].includes(round.status);
  const can = top.canWrite;
  const ready = !open0 || waitN === 0;
  const fill = async () => {
    if (!round) return false;
    setPanel(null);
    setBusy(true);
    try {
      queryClient.setQueryData(planKey(round.id), await opd.fill(round.id, {}));
      changed("schedule.change");
      step(2);
      return true;
    } catch (e) {
      say(`The schedule was not made. Nothing changed. ${messageOf(e)}`, 6000);
      return false;
    } finally {
      setBusy(false);
    }
  };
  const main = !active || !can ? undefined : !leads.length ? (
    <Button icon="star" onPress={() => setPanel("leads")} testID="answers-leads">Choose the leads</Button>
  ) : ready ? (
    <Button icon="calendar" busy={busy} needsNet onPress={() => (waitN ? setPanel("early") : fill())} testID="answers-fill">{busy ? `Placing ${people.length} students` : "Fill the schedule"}</Button>
  ) : (
    <Button icon="bell" needsNet done="Reminded" onPress={() => send(() => opd.remindRound(round!.id), "message.send")} testID="answers-remind">{`Remind ${waitN}`}</Button>
  );
  return (
    <>
      <Screen
        title={r && active ? `${people.length - waitN} of ${people.length} have answered` : "Answers"}
        under={round && active ? (open0 ? `Open until ${until(round.closesAt)}` : "Closed. Nobody can answer now") : undefined}
        over={top.over}
        onOver={top.onOver}
        back="/admin/opd"
        side={active && can ? <RoundButton icon="more" label="More" onPress={() => setPanel("more")} testID="answers-more" /> : undefined}
        onRefresh={() => q.refetch()}
        dock={main}
        testID="page-answers"
      >
        <Steps on={1} />
        {lookOnly(top.o)}
        <Load q={q} skeleton="rows" what="the answers" isEmpty={() => !active} empty={<Empty title="Nobody is asked now" button="Plan the next months" onPress={() => step(0)}>First you say from when to when, then the students are asked.</Empty>}>
          {() => (
            <>
              <Row icon="star" title={lead.length ? `${count(lead.length, "lead")} chosen` : "No leads yet"} sub={lead.length ? list(lead.slice(0, 5).map((p) => first(p.name ?? ""))) + (lead.length > 5 ? ` and ${lead.length - 5} more` : "") : "The planner builds a team around each"} onPress={can ? () => setPanel("leads") : undefined} testID="leads-row" />
              {people.length > 10 ? <Search value={find} onChange={setFind} /> : null}
              {not.length ? (
                <Group title={`Not answered, ${not.length}`}>
                  {not.slice(0, seeAll || f ? 200 : 8).map((p) => (
                    <Row key={p.userId} lead={<Face name={p.name ?? "?"} />} title={p.name ?? "Student"} sub="No answer yet" onPress={can ? () => setOne(p) : undefined} testID={`answer-${p.userId}`} />
                  ))}
                  {!seeAll && !f && not.length > 8 ? <Row icon="down" title={`Show ${not.length - 8} more`} onPress={() => setSeeAll(true)} /> : null}
                </Group>
              ) : !f && people.length ? <Notice tone="good">Everybody has answered.</Notice> : null}
              {!waitN || f || seeAll ? <Group title={`Answered, ${yes.length}`}>{yes.slice(0, f ? 60 : 200).map((p) => <Row key={p.userId} lead={<Face name={p.name ?? "?"} />} title={p.name ?? "Student"} sub={prefWords(p)} onPress={can ? () => setOne(p) : undefined} />)}</Group> : yes.length ? <Row icon="check" title={`${yes.length} answered`} sub={`${r!.counts.morning} morning, ${r!.counts.evening} evening, ${r!.counts.either} either`} onPress={() => setSeeAll(true)} testID="answered-row" /> : <T tone="soft">Nobody has answered yet. The first answers usually come within a day.</T>}
            </>
          )}
        </Load>
      </Screen>
      {top.panel}
      <Panel open={panel === "more"} onClose={() => setPanel(null)} title="More">
        <Options
          items={[
            ...(open0 && waitN ? [{ icon: "calendar" as const, title: "Fill the schedule now", sub: `${waitN} have not answered`, onPress: () => setPanel("early"), testID: "more-fill" }] : []),
            ...(open0 ? [{ icon: "lock" as const, title: "Close now", sub: "Nobody can answer after that", onPress: () => { setPanel(null); act({ policy: "opd.small", word: "Closed", run: () => opd.closeRound(round!.id), changes: "schedule.ask" }); } }] : []),
            { icon: "clock", title: "Give more time", onPress: () => setPanel("time") },
            { icon: "plus", title: "Add students", sub: "By email", onPress: () => setPanel("add") },
            { icon: "pen", title: "Change the dates and seats", onPress: () => { setPanel(null); step(0); } },
            { icon: "cross", tone: "problem", title: "Stop asking", sub: "The old schedule stays", onPress: () => { setPanel(null); void sure({ policy: "opd.stop", ask: { title: "Stop asking?", body: "The old schedule stays.", yes: "Stop asking", tone: "problem" }, word: "Stopped asking", run: () => opd.stopRound(round!.id), changes: "schedule.ask" }); } },
          ]}
        />
      </Panel>
      <Confirm open={panel === "early"} onClose={() => setPanel(null)} title={`${waitN} have not answered`} yes="Fill anyway" no="Wait" onYes={() => void fill()}>
        They get places where there is room.
      </Confirm>
      {round ? <LeadsPanel key={`${leads.join()}${panel === "leads"}`} open={panel === "leads"} close={() => setPanel(null)} people={people} leads={leads} roundId={round.id} need={r!.leads.needed} /> : null}
      {round ? <MoreTime open={panel === "time"} close={() => setPanel(null)} roundId={round.id} last={round.startDate} /> : null}
      {round ? <AddPeople open={panel === "add"} close={() => setPanel(null)} roundId={round.id} /> : null}
      {round ? <OneAnswer key={one?.userId ?? "none"} p={one} close={() => setOne(null)} roundId={round.id} from={round.startDate} to={round.endDate} weekdays={r!.defaults.weekdays} /> : null}
    </>
  );
}
const prefWords = (p: Person): string => [p.timePref === "either" ? "Morning or evening" : p.timePref ? HALF[p.timePref] : "", p.weekdays.length && p.weekdays.length < 6 ? p.weekdays.map((d) => DAY_NAMES[d]!.slice(0, 3)).join(", ") : "any day", p.away ? `away ${count(p.away, "day")}` : ""].filter(Boolean).join(", ");

function LeadsPanel({ open: on, close, people, leads, roundId, need }: { open: boolean; close: () => void; people: Person[]; leads: string[]; roundId: string; need: number }) {
  const [ids, setIds] = React.useState(leads);
  const [find, setFind] = React.useState("");
  const f = find.trim().toLowerCase();
  const sorted = [...people].sort((a, b) => Number(leads.includes(b.userId)) - Number(leads.includes(a.userId)));
  const side = (h: Half) => ids.filter((id) => people.find((p) => p.userId === id)?.timePref === h).length;
  return (
    <Panel open={on} onClose={close} title="Who leads a team?" testID="sheet-leads" foot={<><T v="small">{`${side("morning")} for the morning, ${side("evening")} for the evening. About ${need} are needed.`}</T><Button off={ids.length ? false : "Choose somebody"} onPress={() => { close(); act({ policy: "opd.small", word: `${count(ids.length, "lead")} chosen`, run: () => opd.setLeads(roundId, ids), changes: "schedule.change" }); }} testID="leads-save">{`Take these ${ids.length}`}</Button></>}>
      <Search value={find} onChange={setFind} />
      <Ticks items={sorted.filter((p) => !f || (p.name ?? "").toLowerCase().includes(f)).slice(0, 60).map((p) => ({ id: p.userId, title: p.name ?? "Student", sub: p.answered ? prefWords(p) : "Has not answered" }))} on={ids} onChange={(x) => setIds([...ids.filter((i) => x.includes(i)), ...x.filter((i) => !ids.includes(i))])} testID="leads" />
    </Panel>
  );
}
function MoreTime({ open: on, close, roundId, last }: { open: boolean; close: () => void; roundId: string; last: string }) {
  const today = todayOf(useClock());
  const [d, setD] = React.useState(plus(today, 3));
  return (
    <Panel open={on} onClose={close} title="Until when?" foot={<Button onPress={() => { close(); act({ policy: "opd.small", word: `Open until ${short(d)}`, run: () => opd.moreTimeToAnswer(roundId, d, "21:00"), changes: "schedule.ask" }); }}>{`Until ${short(d)}, 9 pm`}</Button>}>
      <Calendar value={d} onChange={setD} from={today} to={last} />
    </Panel>
  );
}
function AddPeople({ open: on, close, roundId }: { open: boolean; close: () => void; roundId: string }) {
  const [t, setT] = React.useState("");
  const mails = t.split(/[\s,;]+/).filter((x) => /.+@.+\..+/.test(x));
  return (
    <Panel open={on} onClose={close} title="Add students" foot={<Button off={mails.length ? false : "Write an email first"} onPress={async () => { const ok = await send(() => opd.addToList(roundId, mails), "schedule.ask"); if (ok) { setT(""); close(); } return ok; }}>{`Add ${mails.length || ""}`.trim()}</Button>}>
      <Field label="Emails" help="One below another, or with commas." lines={5} value={t} onChange={setT} type="text" />
    </Panel>
  );
}
function OneAnswer({ p, close, roundId, from, to, weekdays }: { p: Person | null; close: () => void; roundId: string; from: string; to: string; weekdays: number[] }) {
  const [last, setLast] = React.useState(p);
  if (p && p !== last) setLast(p);
  const x = p ?? last;
  const [fill, setFill] = React.useState(false);
  const [time, setTime] = React.useState(x?.timePref === "morning" ? 0 : x?.timePref === "evening" ? 1 : x?.timePref ? 2 : null);
  const [days, setDays] = React.useState(x?.weekdays.length ? x.weekdays : weekdays);
  const [away, setAway] = React.useState<string[]>(x?.awayDates ?? []);
  if (!x) return null;
  const name = first(x.name ?? "Student");
  return (
    <Panel
      open={!!p}
      onClose={close}
      title={fill ? `When can ${name} come?` : (x.name ?? "Student")}
      testID="sheet-answer"
      foot={fill ? <Button off={time === null ? "Morning, evening or either" : !days.length ? "Choose a day" : false} onPress={() => { close(); act({ policy: "opd.small", word: `Saved for ${name}`, run: () => opd.answerFor(roundId, x.userId, { time: (["morning", "evening", "either"] as const)[time ?? 2]!, weekdays: days, away }), changes: "schedule.change" }); }}>Save</Button> : undefined}
    >
      {fill ? (
        <>
          <Choices items={["Morning", "Evening", "Either"]} on={time} onChange={setTime} label="Time" />
          <Group title="Days"><Ticks items={WEEK.filter((d) => weekdays.includes(d)).map((d) => ({ id: String(d), title: DAY_NAMES[d]! }))} on={days.map(String)} onChange={(v) => setDays(v.map(Number))} /></Group>
          <Group title={away.length ? `Away, ${count(away.length, "day")}` : "Away"}><Calendar many value={away} onChange={setAway} from={from} to={to} start={from} /></Group>
        </>
      ) : (
        <>
          <T>{x.answered ? prefWords(x) : "Has not answered yet."}</T>
          {x.awayDates.length ? <T v="small">{`Away: ${x.awayDates.map(short).join(", ")}`}</T> : null}
          <Options
            items={[
              { icon: "pen", title: x.answered ? `Change it for ${name}` : `Answer for ${name}`, onPress: () => setFill(true), testID: "answer-for" },
              ...(x.answered && x.locked ? [{ icon: "undo" as const, title: `Let ${name} change it once more`, onPress: () => { close(); act({ policy: "opd.small", word: `${name} can change it`, run: () => opd.letChange(roundId, x.userId), changes: "schedule.change" }); } }] : []),
              { icon: "me", title: `Everything about ${name}`, onPress: () => { close(); open(`/admin/student/${x.userId}`); } },
              { icon: "minus", tone: "problem", title: "Take off this list", sub: `${name} gets no OPD day in this schedule`, onPress: () => { close(); void sure({ policy: "opd.stop", ask: { title: `Take ${name} off this list?`, body: `${name} gets no OPD day in this schedule.`, yes: "Take off", tone: "problem" }, word: `${name} is off the list`, run: () => opd.offList(roundId, x.userId), changes: "schedule.change" }); } },
            ]}
          />
        </>
      )}
    </Panel>
  );
}

/* -------------------------------------------------------------- 3 check */

type Pick0 = { userId: string; name: string; from: string | null; half: Half; teamKey: string | null };
export function CheckPage() {
  const rq = useRound();
  const top = useBatchTop();
  const id = rq.data?.round?.id ?? null;
  const q = usePlan(id);
  const teamsQ = useTeams();
  const [view, setView] = React.useState(0);
  const [day, setDay] = React.useState<string | null>(null);
  const [soft, setSoft] = React.useState(false);
  const [panel, setPanel] = React.useState<"more" | "publish" | "seats" | null>(null);
  const [tell, setTell] = React.useState(true);
  const [who, setWho] = React.useState<Pick0 | null>(null);
  const [add, setAdd] = React.useState<{ userId: string; name: string } | null>(null);
  const [team, setTeam] = React.useState<string | null>(null);
  const [busy, setBusy] = React.useState(false);
  const p = q.data;
  const hard = p?.problems.filter((x) => x.hard) ?? [];
  const light = p?.problems.filter((x) => !x.hard) ?? [];
  const made = !!p?.made && rq.data?.round?.status !== "published";
  const can = top.canWrite;
  const people = p?.teams.reduce((n, t) => n + t.members.length, 0) ?? 0;
  const put = async (run: () => Promise<Plan>, said: string) => {
    try {
      const was = q.data;
      queryClient.setQueryData(planKey(id), await run());
      changed("schedule.change");
      say(said);
      return !!was;
    } catch (e) {
      say(messageOf(e), 5000);
      return false;
    }
  };
  const refill = async (o: Parameters<typeof opd.fill>[1]) => {
    setPanel(null);
    setBusy(true);
    await put(() => opd.fill(id!, o), "Filled again");
    setBusy(false);
  };
  const publish = async () => {
    try {
      const d = await opd.publish(id!, tell);
      changed("schedule.publish");
      setPanel(null);
      say(d.told);
      openTab(days[0] ? `/admin/opd?date=${days[0]}` : "/admin/opd");
      return true;
    } catch (e) {
      say(messageOf(e), 6000);
      return false;
    }
  };
  const days = [...new Set(p?.days.map((d) => d.date) ?? [])].sort();
  const at = day && days.includes(day) ? day : (days[0] ?? null);
  const nameOf = (uid: string) => p?.teams.flatMap((t) => t.members).find((m) => m.userId === uid)?.name ?? "Student";
  return (
    <>
      <Screen
        title={!made ? "Check the plan" : hard.length ? `${count(hard.length, "thing")} to fix` : "Ready to publish"}
        under={made ? `${people} students, ${count(p.teams.length, "team")}, ${short(rq.data!.round!.startDate)} to ${short(rq.data!.round!.endDate)}` : undefined}
        over={top.over}
        onOver={top.onOver}
        back="/admin/opd"
        side={made && can ? <RoundButton icon="more" label="More" onPress={() => setPanel("more")} testID="check-more" /> : undefined}
        onRefresh={() => q.refetch()}
        testID="page-check"
        dock={made && can ? <Button icon="send" needsNet busy={busy} off={hard.length ? `Fix ${count(hard.length, "thing")} first` : false} onPress={() => setPanel("publish")} testID="check-publish">{busy ? "Filling again" : "Publish"}</Button> : undefined}
      >
        <Steps on={2} />
        {lookOnly(top.o)}
        <Load q={id ? q : (rq as unknown as typeof q)} skeleton="rows" what="the plan" isEmpty={() => !made} empty={rq.data?.round?.status === "published" ? <Empty title="It is published" button="See the days" onPress={() => openTab("/admin/opd")}>The calendar is the schedule now.</Empty> : <Empty title="Nothing to check yet" button="See the answers" onPress={() => step(1)}>First the planner fills the days.</Empty>}>
          {() =>
            made && p ? (
              <>
                {p.stale.length ? <Notice tone="careful" word="Fill again" onPress={() => void refill({ keepHand: true })}>{`${p.stale.join(" ")}`}</Notice> : null}
                {hard.map((h, i) => (
                  <Card key={i} tone="careful" testID={`fix-${i}`}>
                    <T v="bold">{h.text}</T>
                    {h.userId && h.code === "short" && CAN.addToPlan ? <Quiet icon="calendar" onPress={() => setAdd({ userId: h.userId!, name: nameOf(h.userId!) })} testID={`fix-${i}-day`}>Give a day</Quiet> : h.code === "no_lead" ? <Quiet icon="star" onPress={() => setView(1)}>Choose the lead below</Quiet> : <Quiet icon="calendar" onPress={() => { if (h.date) setDay(h.date); setView(h.date ? 0 : 1); }}>Show me</Quiet>}
                  </Card>
                ))}
                {light.length ? <Row icon="info" title={`${light.length} worth a look`} sub={soft ? undefined : light[0]!.text} onPress={() => setSoft(!soft)} testID="check-soft" /> : null}
                {soft ? light.map((x, i) => <T key={i} v="small">{x.text}</T>) : null}
                <Segmented label="Look at it" items={["By day", "By team"]} on={view} onChange={setView} />
                {view === 0 && at ? <ByDay p={p} at={at} setAt={setDay} onPick={can ? setWho : undefined} /> : null}
                {view === 1 ? [...p.teams].sort((a, b) => Number(!!a.leadId) - Number(!!b.leadId)).map((t) => (
                  <Card key={t.key} pad={false} gap={0}>
                    <Row flat icon="people" title={t.name} sub={`${HALF[t.batch]}, ${count(t.members.length, "student")}${t.leadName ? `, ${first(t.leadName)} leads` : ""}`} end={t.leadId ? undefined : <Badge tone="careful">No lead</Badge>} onPress={() => setTeam(team === t.key ? null : t.key)} testID={`team-${t.key}`} />
                    {team === t.key || (!t.leadId && team === null) ? t.members.map((m) => <Row key={m.userId} flat lead={<Face name={m.name ?? "?"} size={36} />} title={m.name ?? "Student"} sub={`${count(m.visits, "visit")}${m.lead ? ", leads" : ""}${m.gotTime === false ? ", asked for another time" : ""}`} onPress={can ? () => setWho({ userId: m.userId, name: m.name ?? "Student", from: null, half: t.batch, teamKey: t.key }) : undefined} />) : null}
                  </Card>
                )) : null}
              </>
            ) : null
          }
        </Load>
      </Screen>
      {top.panel}
      <Panel open={panel === "more"} onClose={() => setPanel(null)} title="More">
        <Options items={[{ icon: "refresh", title: "Mix the teams again", sub: "What you changed by hand stays", onPress: () => void refill({ again: true, keepHand: true }), testID: "check-mix" }, { icon: "seat", title: "Other seats on some dates", onPress: () => setPanel("seats") }, { icon: "undo", tone: "problem", title: "Start again", sub: "This plan goes, the answers stay", onPress: () => { setPanel(null); void sure({ policy: "opd.stop", ask: { title: "Start again?", body: "This plan goes. The answers stay.", yes: "Start again", tone: "problem" }, word: "The plan is gone", run: () => opd.dropPlan(id!), changes: "schedule.change" }); } }]} />
      </Panel>
      <Panel open={panel === "publish"} onClose={() => setPanel(null)} title="Publish?" testID="sheet-publish" foot={<Button icon="send" needsNet done="Published" onPress={publish} testID="publish-go">{tell ? `Publish and tell ${people}` : "Publish"}</Button>}>
        <T>{`${people} students are told once, each with their own days. You can undo for 5 minutes, before they are told.`}</T>
        <Tick on={tell} onPress={() => setTell(!tell)} title="Tell the students" />
      </Panel>
      {rq.data ? <SeatsAgain open={panel === "seats"} close={() => setPanel(null)} r={rq.data} go={(changes) => void refill({ keepHand: true, changes })} /> : null}
      {p && id ? <PlanPerson key={who ? `${who.userId}${who.from}` : "none"} who={who} close={() => setWho(null)} p={p} teams={teamsQ.data?.teams.length ?? 0} edit={(e, said) => put(() => opd.editPlan(id, e), said)} /> : null}
      {p && id ? <GiveDay key={add?.userId ?? "nobody"} who={add} close={() => setAdd(null)} p={p} give={(to) => put(() => opd.editPlan(id, { do: "add", userId: add!.userId, to }), `${first(add!.name)} comes ${short(to.date)} too`)} /> : null}
    </>
  );
}
function SeatsAgain({ open: on, close, r, go }: { open: boolean; close: () => void; r: Round; go: (c: W.ClinicSeatChange[]) => void }) {
  const [c, setC] = React.useState<W.ClinicSeatChange[]>(r.defaults.seatChanges ?? []);
  return <ChangesPanel open={on} close={() => { close(); if (JSON.stringify(c) !== JSON.stringify(r.defaults.seatChanges ?? [])) go(c); }} list0={c} set={setC} from={r.round?.startDate ?? ""} to={r.round?.endDate ?? ""} seats={{ morning: r.defaults.seatsPerSession, evening: r.defaults.seatsPerSession }} />;
}

/** Who comes on a day of the plan. The preview knows it itself; the server names the teams and the guests of a day. */
function comesOn(p: Plan, date: string, half: Half): { userId: string; name: string; teamKey: string; team: string }[] {
  const all = p.teams.flatMap((t) => t.members.map((m) => ({ userId: m.userId, name: m.name ?? "Student", teamKey: t.key, team: t.name })));
  const d = p.days.find((x) => x.date === date && x.batch === half);
  if (!d) return [];
  const own = (d as { people?: string[] }).people;
  return own ? all.filter((x) => own.includes(x.userId)) : all.filter((x) => d.teams.includes(x.teamKey) || d.guests.includes(x.userId));
}
function ByDay({ p, at, setAt, onPick }: { p: Plan; at: string; setAt: (d: string) => void; onPick?: (w: Pick0) => void }) {
  const marks = Object.fromEntries([...new Set(p.days.map((d) => d.date))].map((d) => [d, { word: "OPD", full: p.days.filter((x) => x.date === d).every((x) => x.used >= x.seats) }]));
  const day = p.days.filter((d) => d.date === at).sort((a, b) => b.batch.localeCompare(a.batch));
  return (
    <>
      <Week value={at} onChange={setAt} marks={marks} testID="check-week" />
      {day.length ? day.map((d) => (
        <Group key={d.batch} title={`${HALF[d.batch]}, ${d.used} of ${d.seats} seats`}>
          {comesOn(p, d.date, d.batch).map((x) => <Row key={x.userId} lead={<Face name={x.name} />} title={x.name} sub={x.team} onPress={onPick ? () => onPick({ userId: x.userId, name: x.name, from: d.date, half: d.batch, teamKey: x.teamKey }) : undefined} testID={`plan-${x.userId}`} />)}
        </Group>
      )) : <T tone="soft">{`No OPD on ${weekday(at)}.`}</T>}
    </>
  );
}
const freeDays = (p: Plan, half: Half | null) => p.days.filter((d) => d.used < d.seats && (!half || d.batch === half));
function GiveDay({ who, close, p, give }: { who: { userId: string; name: string } | null; close: () => void; p: Plan; give: (to: Slot) => Promise<boolean> }) {
  const mine = who ? (p.teams.find((t) => t.members.some((m) => m.userId === who.userId))?.batch ?? null) : null;
  const [d, setD] = React.useState<string | null>(null);
  const has = who ? p.days.filter((x) => comesOn(p, x.date, x.batch).some((c) => c.userId === who.userId)).map((x) => x.date) : [];
  const free = freeDays(p, mine).filter((x) => !has.includes(x.date));
  const to = free.find((x) => x.date === d);
  return (
    <Panel open={!!who} onClose={close} title={who ? `One more day for ${first(who.name)}` : ""} testID="sheet-giveday" foot={<Button off={to ? false : "Choose a day"} onPress={async () => { const ok = await give({ date: to!.date, half: to!.batch }); if (ok) close(); return ok; }} testID="giveday-go">{to ? `Give ${short(to.date)}` : "Give"}</Button>}>
      {has.length ? <T>{`Comes already on ${list(has.map(short))}.`}</T> : null}
      <Calendar value={d} onChange={setD} possible={(x) => free.some((f) => f.date === x)} marks={Object.fromEntries(free.map((f) => [f.date, { word: `${f.seats - f.used} free` }]))} start={free[0]?.date} />
    </Panel>
  );
}
function PlanPerson({ who, close, p, edit }: { who: Pick0 | null; close: () => void; p: Plan; teams: number; edit: (e: Parameters<typeof opd.editPlan>[1], said: string) => Promise<boolean> }) {
  const [mode, setMode] = React.useState<"menu" | "day" | "team">("menu");
  const [last, setLast] = React.useState(who);
  const [d, setD] = React.useState<string | null>(null);
  if (who && who !== last) setLast(who);
  const x = who ?? last;
  if (!x) return null;
  const name = first(x.name);
  const team = p.teams.find((t) => t.key === x.teamKey);
  const free = freeDays(p, x.half).filter((f) => !comesOn(p, f.date, f.batch).some((c) => c.userId === x.userId));
  const go = (e: Parameters<typeof opd.editPlan>[1], said: string) => { close(); void edit(e, said); };
  const lead = team?.leadId === x.userId;
  return (
    <Panel open={!!who} onClose={close} title={mode === "day" ? `Move ${name} to` : mode === "team" ? `Which team for ${name}?` : x.name} testID="sheet-plan-person" foot={mode === "day" ? <Button off={d ? false : "Choose a day"} onPress={() => go({ do: "visit", userId: x.userId, from: x.from!, to: { date: d!, half: x.half } }, `${name} comes ${short(d!)}`)} testID="plan-move-go">{d ? `Move to ${short(d)}` : "Move"}</Button> : undefined}>
      {mode === "day" ? <Calendar value={d} onChange={setD} possible={(v) => free.some((f) => f.date === v)} marks={Object.fromEntries(free.map((f) => [f.date, { word: `${f.seats - f.used} free` }]))} start={x.from ?? free[0]?.date} /> : null}
      {mode === "team" ? [...p.teams].filter((t) => t.key !== x.teamKey).sort((a, b) => Number(b.batch === x.half) - Number(a.batch === x.half)).map((t) => <Row key={t.key} icon="people" title={t.name} sub={`${HALF[t.batch]}, ${count(t.members.length, "student")}`} onPress={() => go({ do: "team", userId: x.userId, teamKey: t.key }, `${name} is in ${t.name}`)} />) : null}
      {mode === "menu" ? (
        <>
          <T tone="soft">{[team?.name, x.from ? short(x.from) : ""].filter(Boolean).join(", ")}</T>
          <Options
            items={[
              ...(x.from ? [{ icon: "calendar" as const, title: "Move this visit", onPress: () => setMode("day"), testID: "plan-move" }] : []),
              { icon: "people", title: "Another team", sub: "The days change too", onPress: () => setMode("team") },
              ...(team && !lead ? [{ icon: "star" as const, title: `${name} leads ${team.name}`, onPress: () => go({ do: "lead", userId: x.userId, teamKey: team.key }, `${name} leads ${team.name}`), testID: "plan-lead" }] : []),
              { icon: "minus", tone: "problem", title: "Take out of this schedule", onPress: () => go({ do: "out", userId: x.userId }, `${name} is out`) },
            ]}
          />
        </>
      ) : null}
    </Panel>
  );
}
