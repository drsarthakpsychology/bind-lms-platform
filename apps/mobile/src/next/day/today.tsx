import { useQuery } from "@tanstack/react-query";
import * as React from "react";
import { View } from "react-native";

import { useAssignments } from "@/api/learn";
import { useHome, useMe } from "@/api/queries";
import { api } from "@/auth";
import { useMyCalls } from "@/calls/api";
import { useMyAttendance } from "@/clinic/api";
import type { ClinicToday } from "@/clinic/contract";
import { istParts, todayIST } from "@/clinic/logic";
import type { TodayRound } from "@/clinic/safe";
import { hrefFor } from "@/nav/targets";
import { usePartnerAsks } from "@/next/api/day";
import { standingOf, standingWords } from "@/next/clinic/logic";
import { UpdateNotice, useUpdateNotice } from "@/next/frame/update";
import { Blocks, BlueCard, Button, Card, Group, Load, Mark, Notice, open, Row, Screen, Skeleton, Soch, Stack, SwipeDeck, T } from "@/next/kit";
import { WordsAsk } from "@/next/me/my-words";
import { nextHref } from "@/next/nav/links";
import type { PointsBoard } from "@/practise/contract";
import { useActs, useRead } from "./acts";
import { caseStarts, casesNow, dayLine, dayMonth, dueDay, dueTasks, dueWord, isDone, isFree, latestMiss, onWord, opdFace, placeWord, plural, reflectionHref, sessionFace, sessionHref, relWord, todayNews, weekday, type Thing, clock } from "./logic";
import { Arrived } from "./papers-box";
import { useDay, type Day } from "./use-day";

/** The student's Today: the next three things, then cases, what is due, and one line of the board. */
export function StudentToday() {
  const me = useMe().data;
  if (me?.startsOn) return <WaitsForDay day={me.startsOn} />;
  if (me?.batchEnded) return <BatchOver />;
  return <Now />;
}

type CardOf = { key: string; t: Thing | null };
function Now() {
  const d = useDay();
  const { now } = d;
  const update = useUpdateNotice();
  const free = isFree(d.list, now);
  const cards = React.useMemo<CardOf[]>(() => [...(free ? [{ key: "free", t: null }] : []), ...d.cards.map((t) => ({ key: t.key, t }))].slice(0, 3), [free, d.cards]);
  const front = cards[0]?.t ?? null;
  const [bump, setBump] = React.useState(0);
  const acts = useActs(d, () => setBump((n) => n + 1));
  const first = d.list.find((t) => t.date > now.today);
  const news = todayNews(front, d.list, now);
  const say = (i: number) => {
    const c = cards[Math.min(i, cards.length - 1)];
    return i < 1 ? news : c?.t ? placeWord(c.t, d.cards, now) : "Today";
  };
  return (
    <Screen title="Today" testID="student-today" onRefresh={d.refetch} aside={d.missing ? undefined : <Below d={d} front={front} />}>
      {d.missing ? update : null}
      {d.missing ? (
        <Load q={d.missing as never} what="your day" skeleton={<Stack><Skeleton kind="blue" n={1} /><Skeleton kind="rows" n={3} /></Stack>}>
          {() => null}
        </Load>
      ) : (
        <View>
          <SwipeDeck<CardOf>
            testID="deck"
            items={cards}
            keyOf={(c) => c.key}
            say={news || cards.length > 1 ? say : undefined}
            edge={(c) => (c.t ? `${c.t.kind === "opd" ? "OPD" : c.t.online ? "Online session" : "Session"} ${onWord(c.t.date, now.today)}` : "Free today")}
            start={bump ? Math.min(cards.length - 1, nextOpen(cards, bump)) : 0}
            wide={(c) => !c.t || c.t.date === now.today}
            row={(c, isFront) => (c.t ? <ThingCard t={c.t} front={isFront} d={d} acts={acts} /> : <FreeCard next={first} />)}
          />
          {acts.panels}
          <Arrived d={d} />
        </View>
      )}
    </Screen>
  );
}
/** "See what is next": the first card after this one that still asks something. */
const nextOpen = (cards: CardOf[], bump: number): number => {
  const open1 = cards.map((c, i) => ({ c, i })).filter(({ c }) => !c.t || !isDone(c.t));
  return open1[(bump - 1) % Math.max(1, open1.length)]?.i ?? 0;
};

type Acts = ReturnType<typeof useActs>;
function ThingCard({ t, front, d, acts }: { t: Thing; front: boolean; d: Day; acts: Acts }) {
  const read = useRead(t);
  const packed = t.kind === "opd" && d.bring.every((b) => d.local.packed[t.date]?.includes(b));
  const f = t.kind === "opd" ? opdFace(t, d.now, { way: d.local.way, packed, list: d.bring.length > 0, ...read }) : sessionFace(t, d.now);
  const tone = f.tone === "off" ? "off" : front ? undefined : isDone(t) ? "past" : "wait";
  const { button } = f;
  return (
    <BlueCard fill icon={isDone(t) && !front ? "check" : f.icon} kind={f.kind} lead={f.lead} big={f.big} tone={tone} to={f.to} facts={f.facts.map((x) => acts.fact(t, x))} testID={`card-${t.key}`}>
      <Button icon={button.icon} soft={!front} onPress={() => acts.run(t, button.do)} testID={`do-${t.key}`}>
        {button.word}
      </Button>
    </BlueCard>
  );
}
function FreeCard({ next }: { next: Thing | undefined }) {
  return (
    <BlueCard fill icon="star" kind="Free day" lead={next ? `Next: ${next.kind === "opd" ? "OPD" : "session"} ${onWordNext(next)}` : "Your OPD days and sessions come here"} big="Free" side={<Soch pose="rest" width={118} />} testID="card-free">
      <Button icon="game" onPress={() => open("/case/daily")} testID="do-free">
        Two minute case
      </Button>
    </BlueCard>
  );
}
const onWordNext = (t: Thing): string => `${onWord(t.date, todayIST())} at ${clock(t.start)}`;

/* -------------------------------------------------- below the cards */

function Below({ d, front }: { d: Day; front: Thing | null }) {
  const { now } = d;
  const cases = d.opd && d.visits && d.opd.total ? casesNow(d.opd, d.visits.visits, now.today) : null;
  const attendance = useMyAttendance().data;
  // The rule and its words are the Clinic pages' own, so both always say the same number.
  const standing = attendance && d.leave ? standingOf(attendance.rows, d.leave.upcoming, attendance.needed) : null;
  const line = standing && standing.level !== "none" ? { ...standingWords(standing), level: standing.level } : null;
  const pref = (d.today as (ClinicToday & TodayRound) | undefined)?.prefDue;
  // Every one is asked for, each on its own line.
  const asks = usePartnerAsks().data?.asks ?? [];
  const allTasks = dueTasks(useAssignments().data?.items ?? [], now.ms);
  const tasks = allTasks.slice(0, 2);
  const call = useMyCalls().data?.next;
  const callToday = call?.status === "booked" && todayIST(Date.parse(call.startsAt)) === now.today ? call : null;
  const miss = latestMiss(attendance?.rows ?? [], d.list, now);
  // What the front card asks for already is not said twice.
  const asked = front?.kind === "opd" && front.step === "write" ? new Set(front.write.map((r) => r.caseId)) : new Set<string>();
  const write = (d.reflections?.ready ? d.reflections.cases : []).filter((r) => (r.state === "late" || r.state === "todo") && !asked.has(r.caseId));
  const starts = caseStarts(d.opd, d.visits?.visits ?? [], now.today);
  const numberOf = (r: (typeof write)[number]): string => {
    const from = r.assignmentId ? starts.get(r.assignmentId) : undefined;
    return from === undefined ? "" : `Case ${from + (r.caseNo ?? 1)}, `;
  };
  return (
    <Stack>
      <UpdateNotice />
      {line?.level === "serious" ? (
        <Card tone="serious" to="/clinic/attendance" testID="miss-serious">
          <T v="h2">{line.title}</T>
          <T>{line.sub}</T>
        </Card>
      ) : null}
      {d.today?.note ? <Notice icon="message">{d.today.note}</Notice> : null}
      {asks.map((ask, i) => (
        <Row key={ask.id} icon="people" title={ask.text || `${ask.partner} does not come`} sub="Your answer is needed" to={`/clinic/partner?ask=${encodeURIComponent(ask.id)}`} testID={i ? `partner-ask-${i}` : "partner-ask"} />
      ))}
      {d.question && !(front?.kind === "session" && front.s.id === d.question.sessionId) ? <Row icon="help" title="One question for you" sub={`${d.question.title}. Open until ${onWord(istParts(Date.parse(d.question.until)).date, now.today)}, ${clock(istParts(Date.parse(d.question.until)).time)}`} to={sessionHref(d.question.sessionId)} testID="open-question" /> : null}
      {pref && !pref.filled ? <Row icon="calendar" title="Choose your OPD days" sub={openUntil(pref.closesAt, now.today)} to="/clinic/choose" testID="choose-days" /> : null}
      {miss && !(front?.kind === "session" && front.s.id === miss.id) ? <Row icon="play" title={`You missed ${miss.title}`} sub={`${relWord(miss.date, now.today)}. Catch up, or say that you were there`} to={sessionHref(miss.id)} testID="latest-miss" /> : null}
      {cases ? (
        <Card to="/clinic/cases" gap={10} label={`${cases.done} of ${cases.total} cases done. ${cases.line}`} testID="cases">
          <CaseHead done={cases.done} total={cases.total} line={cases.line} />
          <Blocks of={cases.total} done={cases.done} now={cases.next ?? undefined} sent={cases.sent} />
        </Card>
      ) : null}
      {write.slice(0, 3).map((r) => (
        <Row key={r.caseId} icon="pen" title={r.state === "late" ? "Reflection is late" : <DueTitle word="Reflection" due={`due ${dueWord(r.dueAt!, now.today)}`} strong={dueDay(r.dueAt!) === now.today} name={`r-${r.caseId}`} />} sub={`${numberOf(r)}three short answers`.replace(/^t/, "T")} tone={r.state === "late" ? "problem" : undefined} to={reflectionHref(r.caseId)} testID={`write-${r.caseId}`} />
      ))}
      {write.length > 3 ? <Row icon="list" title={`${write.length - 3} more to write`} to="/clinic/cases" /> : null}
      {tasks.map((a) => (
        <Row key={a.id} icon="paper" title={a.title === "Your task" ? a.lessonTitle : a.title} sub={a.back ? "Sent back, do it again" : a.dueAt ? (a.late ? "This task is late" : `Task due ${dueWord(new Date(Date.parse(a.dueAt) + 60_000).toISOString(), now.today)}`) : "Task, no last day"} tone={a.late || a.back ? "problem" : undefined} to={`/assignment/${encodeURIComponent(a.lessonId)}`} testID={`task-${a.id}`} />
      ))}
      {allTasks.length > 2 ? <Row icon="list" title={`${allTasks.length - 2} more ${allTasks.length === 3 ? "task" : "tasks"} to send`} to="/assignments" testID="more-tasks" /> : null}
      {callToday ? <Row icon="phone" title={`Call with Kavya at ${clock(istParts(Date.parse(callToday.startsAt)).time)}`} sub="He calls you" to="/calls" testID="call-today" /> : null}
      {line && line.level !== "serious" ? <Row icon="people" title={line.title} sub={line.sub} tone={line.level === "careful" ? "careful" : undefined} to="/clinic/attendance" testID="miss" /> : null}
      <WordsAsk />
      <SpareTime />
    </Stack>
  );
}
function CaseHead({ done, total, line }: { done: number; total: number; line: string }) {
  return (
    <Stack gap={1}>
      <T v="bold">{`${done} of ${total} cases done`}</T>
      <T v="small">{line}</T>
    </Stack>
  );
}
function DueTitle({ word, due, strong, name }: { word: string; due: string; strong: boolean; name: string }) {
  if (!strong) return <T v="bold">{`${word} ${due}`}</T>;
  return (
    <Stack gap={0} style={{ flexDirection: "row", flexWrap: "wrap", alignItems: "center", columnGap: 7 }}>
      <T v="bold">{word}</T>
      <Mark name={name}>{due}</Mark>
    </Stack>
  );
}
function openUntil(at: string, today: string): string {
  const day = istParts(Date.parse(at));
  return `Open until ${day.date === today ? "today" : weekday(day.date)}, ${clock(day.time)}`;
}

const nth = (n: number): string => `${n}${n % 100 > 10 && n % 100 < 14 ? "th" : (["th", "st", "nd", "rd"][n % 10] ?? "th")}`;
/** The lecture they stopped in and one line of the board. Quiet: it never pushes a day. */
function SpareTime() {
  const step = useHome().data?.step;
  const board = useQuery({ queryKey: ["next", "my-today", "points"], queryFn: () => api.get<PointsBoard>("/leaderboards/points"), staleTime: 5 * 60_000 }).data;
  const href = step ? hrefFor(step.target) : null;
  const mine = board?.boards?.find((b) => b.id === "week");
  const rank = mine?.rows.find((r) => r.me)?.rank;
  if (!href && !board?.me) return null;
  return (
    <Group title="When you have time">
      {step && href ? <Row icon="play" title={step.title} sub={stepLine(step)} to={nextHref(href)} testID="continue" /> : null}
      {board?.me ? <Row icon="trophy" title={rank ? `You are ${nth(rank)} this week` : `${plural(Math.round(board.me.week), "point", "points")} this week`} sub={mine?.line ?? board.weekLine} to="/game/leaderboard" testID="board-line" /> : null}
    </Group>
  );
}

/* ------------------------------------------------ not yet, and over */

function WaitsForDay({ day }: { day: string }) {
  const days = Math.max(0, Math.round((Date.parse(day) - Date.parse(todayIST())) / 86_400_000));
  const update = useUpdateNotice();
  return (
    <Screen title="Today" testID="student-waits">
      {update}
      <BlueCard icon="calendar" kind="Your first day" lead={dayLine(day)} big={days === 1 ? "1 day" : `${days} days`} facts={[{ icon: "check", text: "Your place is ready" }]} side={<Soch pose="hello" width={84} />}>
        <Button icon="bell" onPress={() => open("/notification-settings")}>
          Check my notices
        </Button>
      </BlueCard>
      <Row icon="book" title="Lectures, sessions and OPD" sub={`They open on ${dayMonth(day)}. Nothing counts before that day`} />
      <Row icon="help" title="A question before you start?" sub="Write to Kavya, or find an answer" to="/help" />
    </Screen>
  );
}
function BatchOver() {
  const step = useHome().data?.step;
  const href = step ? hrefFor(step.target) : null;
  const update = useUpdateNotice();
  return (
    <Screen title="Today" under="Your batch has ended" testID="student-over">
      {update}
      <Stack>
        <BlueCard icon="certificate" kind="Your internship" lead="From the first day to the last" big="Done" facts={[{ icon: "book", text: "Lectures stay open" }]} side={<Soch pose="win" width={104} />}>
          <Button icon="certificate" onPress={() => open("/certificates")}>
            See my certificates
          </Button>
        </BlueCard>
        <WordsAsk />
      </Stack>
      <Row icon="map" title="My journey" sub="Cases, sessions and hours" to="/journey" />
      <Row icon="mail" title="Letter for your college" sub="Ask for it here" to="/requests" />
      {step && href ? <Row icon="play" title={step.title} sub={stepLine(step)} to={nextHref(href)} /> : <Row icon="play" title="Lectures" sub="All of them stay open" to="/lectures" />}
      <Row icon="help" title="Help" sub="Ask Kavya or book a call" to="/help" />
    </Screen>
  );
}

/** The server writes "Lecture 5 · Week 3" and "You stopped at 18:24": two short sentences here. */
const stepLine = (s: { eyebrow?: string | null; meta?: string | null }): string => [s.eyebrow, s.meta].filter(Boolean).join(". ").replace(/ · /g, ", ");
