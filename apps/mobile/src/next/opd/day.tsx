import * as React from "react";

import { CAN, opd, useBatchId, useDay, useMonth, useOverview, useSeats, type DayView, type Session, type Visit } from "@/next/api/opd";
import { Badge, Beside, BlueCard, Button, Card, Empty, Group, Load, Notice, open, Quiet, Round, Row, Screen, T, Week } from "@/next/kit";
import { todayOf, useClock } from "./clock";
import { act, Face, INSIDE, lookOnly, sure, useBatchTop, VisitRow } from "./parts";
import { type Sheet, Sheets } from "./sheets";
import { clock, coming, count, first, freeSeats, goneWords, HALF, hour, jobOf, list, marksOf, momentOf, newDays, paperHref, plus, short, span, titleOf, weekday, whoFits, type Fit } from "./words";

/** OPD: who comes on a day, and putting right what is wrong with it. The first page of the OPD tab. */
export function OpdDay({ at }: { at?: string }) {
  const now = useClock();
  const today = todayOf(now);
  const batch = useBatchId();
  const top = useBatchTop();
  const [picked, setPicked] = React.useState<string | null>(at ?? null);
  const [near, setNear] = React.useState(at ?? today);
  const month = useMonth(plus(near, -40), plus(near, 70));
  // It opens on today, or on the next OPD day when today has none. Asked for the days around today only: looking back at
  // older weeks must not change the chosen day.
  const home = useMonth(plus(today, -40), plus(today, 70));
  const nextDay = home.data?.filter((d) => d.date >= today && d.sessions > 0 && !d.cancelled).sort((a, b) => a.date.localeCompare(b.date))[0]?.date;
  const date = picked ?? nextDay ?? today;
  const q = useDay(date, date === today);
  const d = q.data?.date === date ? q.data : undefined;
  const [sheet, setSheet] = React.useState<Sheet>(null);
  const seats = useSeats(date > today);
  const words = d ? titleOf(d, now, today) : { title: date === today ? "OPD today" : weekday(date), line: "" };
  const marks = React.useMemo(() => marksOf(month.data ?? [], top.o?.holidays ?? {}), [month.data, top.o?.holidays]);
  const refresh = () => Promise.all([q.refetch(), month.refetch()]);
  const holiday = top.o?.holidays[date];

  return (
    <>
      <Screen
        title="OPD"
        // The blue card says the rest of it.
        under={[words.title, d && jobOf(d, now, today) ? "" : words.line].filter(Boolean).join(". ")}
        over={top.over}
        onOver={top.onOver}
        onRefresh={refresh}
        testID="page-opd"
        aside={<ThePlan />}
      >
        <Week value={date} onChange={setPicked} marks={marks} onWeek={setNear} testID="opd-week" />
        {holiday ? <T v="small">{`${short(date)} is ${holiday}.`}</T> : null}
        {lookOnly(top.o)}
        {publishStrip(top.o?.schedule.undoUntil ?? null, now)}
        <Load key={`${date}${batch}`} q={q} skeleton="rows" n={5} what="this OPD day">
          {(data) => (
            <DayBody
              d={data}
              now={now}
              today={today}
              canWrite={top.canWrite && data.canWrite}
              set={setSheet}
              suggest={(s) => {
                const p = seats.data ? whoFits(s, seats.data, today).can.find((c) => c.p.behind || !c.p.days.length) ?? whoFits(s, seats.data, today).can[0] : undefined;
                return p ?? null;
              }}
              newDay={(s) => (seats.data && s.told?.needDay[0] ? (newDays([s.told.needDay[0].userId], seats.data, today, s.date)[s.told.needDay[0].userId] ?? null) : null)}
              none={top.o?.schedule.state === "none"}
              onNext={nextDay && nextDay !== date ? () => setPicked(nextDay) : undefined}
              next={nextDay}
            />
          )}
        </Load>
      </Screen>
      {top.panel}
      <Sheets at={sheet} set={setSheet} />
    </>
  );
}

type BodyProps = { d: DayView; now: number; today: string; canWrite: boolean; set: (s: Sheet) => void; suggest: (s: Session) => Fit | null; newDay: (s: Session) => { date: string; half: "morning" | "evening" } | null; none: boolean; onNext?: () => void; next?: string };
function DayBody({ d, now, today, canWrite, set, suggest, newDay, none, onNext, next }: BodyProps) {
  const job = jobOf(d, now, today);
  if (!d.sessions.length)
    return none ? (
      <Empty title="No schedule yet" button="Make the schedule" onPress={() => open("/admin/opd/ask")}>
        Students say when they can come, the planner fills the days, you check.
      </Empty>
    ) : (
      <Empty title={d.date < today ? "No OPD was held" : `Nobody comes on ${weekday(d.date)}`} button={canWrite && CAN.openDay && d.date > today ? "Open this day" : onNext && next ? `Go to ${short(next)}` : undefined} onPress={canWrite && CAN.openDay && d.date > today ? () => set({ is: "open", date: d.date }) : onNext}>
        {CAN.openDay && d.date > today ? "You can open it as an extra OPD day." : undefined}
      </Empty>
    );
  return (
    <>
      <JobCard job={job} set={set} now={now} canWrite={canWrite} suggest={suggest} newDay={newDay} />
      {d.sessions.map((s) => (
        <SessionPart key={s.id} s={s} now={now} today={today} canWrite={canWrite} set={set} fit={suggest} taken={job?.kind === "seat" && job.s.id === s.id} />
      ))}
      {canWrite && CAN.openDay && d.date > today && d.sessions.length === 1 ? (
        <Quiet icon="plus" onPress={() => set({ is: "open", date: d.date })} testID="open-other">
          {`Open the ${d.sessions[0]!.half === "morning" ? "evening" : "morning"} too`}
        </Quiet>
      ) : null}
    </>
  );
}

const giveSeat = (f: Fit, s: Session) => act({ policy: "opd.give", word: `${first(f.p.name)} comes ${short(s.date)}`, note: `${first(f.p.name)} is told`, run: () => opd.give([f.p.id], s, f.instead ? { [f.p.id]: f.instead } : undefined), changes: "opd.giveSeat" });
const seatPage = (s: Session) => open(`/admin/opd/seat?date=${s.date}&half=${s.half}`);

/** The one thing to do on this day. Blue is what is next. */
function JobCard({ job, set, now, canWrite, suggest, newDay }: { job: ReturnType<typeof jobOf>; set: (s: Sheet) => void; now: number; canWrite: boolean; suggest: BodyProps["suggest"]; newDay: BodyProps["newDay"] }) {
  if (!job) return null;
  const s = job.s;
  const half = `${HALF[s.half]} OPD`;
  const write = (v: Visit[]) => set({ is: "message", to: v.map((x) => ({ id: x.userId, name: x.name })), s });
  if (job.kind === "running")
    return (
      <BlueCard testID="job" icon="clinic" kind={half} lead={`Until ${hour(s.end)}. Reached`} big={`${job.here} of ${job.of}`} facts={[...job.late.map((v) => ({ icon: "late" as const, text: `${first(v.name)} is late, reaching ${hour(v.late!.time)}` })), job.away.length ? { icon: "clock" as const, text: `Not here: ${list(job.away.map((v) => first(v.name)))}` } : null]}>
        {canWrite ? (
          <>
            <Button icon="check" onPress={() => set({ is: "mark", s })} testID="job-mark">
              Mark who came
            </Button>
            {job.away.length ? (
              <Quiet icon="message" onPress={() => write(job.away)} testID="job-write">
                {job.away.length === 1 ? `Message ${first(job.away[0]!.name)}` : `Message the ${job.away.length} not here`}
              </Quiet>
            ) : null}
          </>
        ) : null}
      </BlueCard>
    );
  if (job.kind === "today") {
    const all = coming(s);
    const firsts = all.filter((v) => v.first).map((v) => first(v.name));
    return (
      <BlueCard testID="job" icon="clinic" kind={half} lead={`${left(s, now)}, until ${hour(s.end)}`} big={hour(s.start)} facts={[{ icon: "people", text: `${count(all.length, "student comes", "students come")}` }, ...job.late.map((v) => ({ icon: "late" as const, text: `${first(v.name)} is late, reaching ${hour(v.late!.time)}` })), firsts.length ? { icon: "star" as const, text: `First OPD: ${list(firsts)}` } : null, s.bring ? { icon: "bag" as const, text: `Also bring: ${s.bring}` } : null]}>
      </BlueCard>
    );
  }
  if (job.kind === "mark")
    return (
      <BlueCard testID="job" icon="clinic" kind={half} lead={`${short(s.date)}. Planned were ${list(s.visits.map((v) => first(v.name)))}`} big="Who came?">
        {canWrite ? (
          <Button icon="check" onPress={() => set({ is: "mark", s })} testID="job-mark">
            Mark who came
          </Button>
        ) : null}
      </BlueCard>
    );
  if (job.kind === "read")
    return (
      <BlueCard testID="job" icon="paper" kind="Case papers" lead={`From ${list(job.papers.map((v) => first(v.name)))}`} big={count(job.papers.length, "paper")}>
        {canWrite ? (
          <Button icon="eye" onPress={() => open(paperHref(job.papers[0]!.paperId, job.papers[0]!.name, true))} testID="job-read">
            {job.papers.length === 1 ? "Read it" : "Read them"}
          </Button>
        ) : null}
      </BlueCard>
    );
  if (job.kind === "newDay") {
    const who = s.told!.needDay[0]!;
    const to = newDay(s);
    return (
      <BlueCard testID="job" icon="calendar" kind="Needs a new day" lead={who.name} big={to ? short(to.date) : first(who.name)} facts={[{ icon: "info", text: to ? `The next free ${to.half}` : "No free day was found" }]}>
        {canWrite ? (
          <>
            {to ? (
              <Button icon="check" onPress={() => act({ policy: "opd.give", word: `${first(who.name)} comes ${short(to.date)}`, note: `${first(who.name)} is told`, run: () => opd.give([who.userId], to), changes: "opd.giveSeat" })} testID="job-newday">
                {`Give it to ${first(who.name)}`}
              </Button>
            ) : null}
            <Quiet icon="calendar" onPress={() => set({ is: "move", userId: who.userId, name: who.name, from: null, with: [] })} testID="job-other">
              Another day
            </Quiet>
          </>
        ) : null}
      </BlueCard>
    );
  }
  if (job.kind === "want") {
    const who = s.want[0]!;
    return (
      <BlueCard testID="job" icon="seat" kind={`${HALF[s.half]}, ${count(freeSeats(s, "", now) || s.seats - coming(s).length, "free seat")}`} lead={`${who.name} can come`} big={first(who.name)} facts={s.want.length > 1 ? [{ icon: "people", text: `Also: ${list(s.want.slice(1).map((w) => first(w.name)))}` }] : undefined}>
        {canWrite ? (
          <>
            <Button icon="check" onPress={() => act({ policy: "opd.give", word: `${first(who.name)} comes ${short(s.date)}`, note: `${first(who.name)} is told`, run: () => opd.give([who.userId], s), changes: "opd.giveSeat" })} testID="job-want">
              {`Give it to ${first(who.name)}`}
            </Button>
            <Quiet onPress={() => seatPage(s)}>Someone else</Quiet>
          </>
        ) : null}
      </BlueCard>
    );
  }
  const f = suggest(s);
  return (
    <BlueCard testID="job" icon="seat" kind={`${HALF[s.half]}, ${count(job.free, "free seat")}`} lead={f ? `Suggested: ${f.p.name}` : "Nobody fits by themselves"} big={f ? first(f.p.name) : "Free"} facts={f ? [{ icon: "clinic", text: f.why }] : undefined}>
      {canWrite ? (
        f ? (
          <>
            <Button icon="check" onPress={() => giveSeat(f, s)} testID="job-give">
              {`Give it to ${first(f.p.name)}`}
            </Button>
            <Quiet icon="people" onPress={() => seatPage(s)} testID="job-else">
              Someone else
            </Quiet>
          </>
        ) : (
          <Button icon="people" onPress={() => seatPage(s)}>
            Choose somebody
          </Button>
        )
      ) : null}
    </BlueCard>
  );
}
const left = (s: Session, now: number): string => {
  const m = Math.max(1, Math.round((new Date(`${s.date}T${s.start}:00+05:30`).getTime() - now) / 60_000));
  return m < 60 ? `In ${m} minutes` : `In ${count(Math.round(m / 60), "hour")}`;
};

function SessionPart({ s, now, today, canWrite, set, fit, taken }: { s: Session; now: number; today: string; canWrite: boolean; set: (s: Sheet) => void; fit: BodyProps["suggest"]; taken: boolean }) {
  const m = momentOf(s, now, today);
  const free = freeSeats(s, today, now);
  const n = coming(s).length;
  const f = free && !taken ? fit(s) : null;
  const title = `${HALF[s.half]}, ${span(s)}${s.cancelled ? "" : m === "over" ? `. ${n} ${s.marked ? "came" : "planned"}` : `. ${n} of ${s.seats} seats`}`;
  return (
    <Group title={title} end={canWrite ? <Round icon="more" label={`More for the ${s.half}`} onPress={() => set({ is: "menu", s })} testID={`menu-${s.half}`} /> : undefined}>
      {s.cancelled ? (
        <Card tone="problem">
          <Badge tone="problem" icon="cross">
            Cancelled
          </Badge>
          {s.note ? <T v="bold">{s.note}</T> : null}
          <T>{s.told ? [CAN.readCancel ? `${s.told.read} of ${s.told.of} have read it` : "", s.told.needDay.length ? `${list(s.told.needDay.map((x) => first(x.name)))} ${s.told.needDay.length === 1 ? "needs" : "need"} a new day` : "Everybody has a new day"].filter(Boolean).join(". ") : "Nobody comes."}</T>
        </Card>
      ) : null}
      {s.bring && !s.cancelled ? <Notice icon="bag">{`Also bring: ${s.bring}`}</Notice> : null}
      {s.visits.map((v) => <VisitRow key={v.id} v={v} s={s} today={today} onPress={() => set({ is: "person", v, s })} onHold={canWrite && !s.cancelled && m !== "over" && v.mark !== "leave" ? () => set({ is: "move", userId: v.userId, name: v.name, from: s, with: v.with }) : undefined} />)}
      {(s.gone ?? []).map((g) => {
        const w = goneWords(g.to);
        return <Row key={g.userId} lead={<Face name={g.name} />} title={g.name} sub={w.line} end={<Badge tone={w.tone} icon={w.icon}>{w.state}</Badge>} label={`${g.name}, ${w.state}, ${w.line}`} to={`/admin/student/${g.userId}`} testID={`gone-${g.userId}`} />;
      })}
      {free && !taken && canWrite ? (
        <Card pad={false} gap={0} testID={`free-${s.half}`}>
          <Row flat icon="seat" title={count(free, "free seat")} sub={f ? `Suggested: ${f.p.name}, ${f.p.done} of ${f.p.need} cases` : "Nobody fits by themselves"} />
          <Beside min={8} style={INSIDE}>
            {f ? <Quiet onPress={() => giveSeat(f, s)}>{`Give it to ${first(f.p.name)}`}</Quiet> : null}
            <Quiet onPress={() => seatPage(s)}>{f ? "Someone else" : "Choose somebody"}</Quiet>
          </Beside>
        </Card>
      ) : null}
      {!s.cancelled && !s.visits.length && !free ? <T tone="soft">Nobody came.</T> : null}
    </Group>
  );
}

/** Five minutes to take a publish back. */
function publishStrip(until: string | null, now: number): React.ReactElement | null {
  if (!until || new Date(until).getTime() <= now) return null;
  return (
    <Notice tone="good" word="Undo" testID="publish-undo" onPress={() => void sure({ policy: "opd.save", word: "The schedule is taken back", note: "Nobody was told", run: () => opd.undoPublish(""), changes: "schedule.publish" })}>
      {`Published. Students are told at ${clock(until)}.`}
    </Notice>
  );
}

/** What stands behind the days, each with how it is. */
export function ThePlan() {
  const { data: o } = useOverview();
  const sch = o?.schedule;
  const till = sch?.until ? short(sch.until) : "";
  const schedule = !sch ? "" : sch.state === "asking" ? `${sch.answered} of ${sch.of} have said when they can come` : sch.state === "closed" ? `${sch.answered} answers, ready to fill` : sch.state === "draft" ? "Filled, waits for your check" : sch.state === "published" ? `Published till ${till}` : "Not made yet";
  const to = sch?.state === "draft" ? "/admin/opd/check" : sch?.state === "asking" || sch?.state === "closed" ? "/admin/opd/answers" : "/admin/opd/ask";
  const n = (k: number) => (k ? <Badge tone="word" icon="clock">{String(k)}</Badge> : undefined);
  return (
    <Group title="The plan">
      <Row icon="leave" title="Requests" sub={o ? (o.requests ? `${o.requests === 1 ? "1 student waits" : `${o.requests} students wait`}` : "Nobody waits") : undefined} end={o ? n(o.requests) : undefined} to="/admin/opd/requests" testID="to-requests" />
      <Row icon="paper" title="Case papers" sub={o ? (o.papers ? `${o.papers} to read` : "Every paper is read") : undefined} end={o ? n(o.papers) : undefined} to="/admin/opd/papers" testID="to-papers" />
      <Row icon="calendar" title="Schedule" sub={schedule || undefined} to={to} testID="to-schedule" />
      <Row icon="people" title="Teams" sub={o ? `${count(o.teams, "team")}${o.teamsWithoutLead ? `, ${o.teamsWithoutLead} without a lead` : ""}` : undefined} to="/admin/opd/teams" testID="to-teams" />
      {CAN.before ? <Row icon="bag" title="Before the OPD" sub={o ? (o.stepsReady ? "What to bring, steps, first OPD" : "The steps to the room are missing") : undefined} to="/admin/opd/before" testID="to-before" /> : null}
      {o?.older?.length ? <Row icon="lock" title="Older batches" sub="Look at their OPD days" to="/admin/opd/older" testID="to-older" /> : null}
      <Row icon="settings" title="OPD settings" sub="Cases, times, reminders" to="/admin/opd/settings" testID="to-settings" />
    </Group>
  );
}
