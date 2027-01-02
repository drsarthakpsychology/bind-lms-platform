import * as React from "react";
import { View } from "react-native";

import { messageOf } from "@/api/errors";
import { netStore } from "@/api/online";
import { queryClient } from "@/api/queries";
import { openLink } from "@/lib/open";
import { focusBatch } from "@/next/api/focus";
import { studentListQuery, type StudentList } from "@/next/api/students";
import { endSession, startSession, type Live, type TodayData } from "@/next/api/today";
import { Group, open, Options, Panel, Quiet, Round, Row, say, type IconName } from "@/next/kit";
import { timeWords } from "@/next/kit/date";
import { cap, clockOf, due, firstName, inside, names, near, plural } from "./words";

/** From this long before the planned end the button is End. */
const ENDING_MIN = 10;
const minutes = (t: string) => Number(t.slice(0, 2)) * 60 + Number(t.slice(3, 5));

/** What is on: running, then next, then what is over today. */
export const liveOf = (d: TodayData): Live[] => {
  const ahead = d.live.filter((l) => l.state !== "over");
  return [...ahead.slice(0, 4), ...d.live.filter((l) => l.state === "over")].slice(0, 5);
};
const firsts = (list: Live["people"], most = 4) => names(list.map((p) => firstName(p.name)), most);
type Do = { icon: IconName; word: string; run: () => unknown; net?: boolean; /** What the button says while it works. */ works?: string };
type Said = { sub: string; more?: string; /** The one button on the row. */ main?: Do; /** Behind the three dots. */ rest: Do[]; go: () => void };

/** The classes of today and the next ones, each one small row: the row opens it, one button does what is due now. */
export function LiveRows({ d }: { d: TodayData }) {
  const say1 = saidOf(d);
  const [dots, setDots] = React.useState<Live | null>(null);
  const [last, setLast] = React.useState<Live | null>(null);
  if (dots && dots !== last) setLast(dots);
  const at = dots ?? last;
  return (
    <Group title="Classes and OPD">
      {liveOf(d).map((l) => {
        const x = say1(l);
        const { main } = x;
        return (
          <Row
            key={l.id}
            icon={l.type === "opd" ? "clinic" : "people"}
            tone={l.state === "over" ? "soft" : undefined}
            title={l.title}
            sub={x.sub}
            more={x.more}
            onPress={x.go}
            end={
              main || x.rest.length ? (
                <View style={{ flexDirection: "row", alignItems: "center", gap: 2 }}>
                  {main ? (
                    <Main key={main.word} {...main} />
                  ) : null}
                  {x.rest.length ? <Round icon="more" label={`More for ${l.title}`} onPress={() => setDots(l)} testID={`live-more-${l.id}`} /> : null}
                </View>
              ) : undefined
            }
            testID={`live-${l.id}`}
          />
        );
      })}
      <Panel open={!!dots} onClose={() => setDots(null)} title={at?.title ?? ""} testID="live-panel">
        <Options items={(at ? say1(at).rest : []).map((o) => ({ icon: o.icon, title: o.word, onPress: () => (setDots(null), void o.run()) }))} />
      </Panel>
    </Group>
  );
}

/** The one button on a row. A second tap while it works does nothing. */
function Main({ icon, word, works, run, net }: Do) {
  const running = React.useRef(false);
  const [busy, setBusy] = React.useState(false);
  const press = async () => {
    if (running.current) return;
    running.current = true;
    setBusy(true);
    try {
      await run();
    } finally {
      running.current = false;
      setBusy(false);
    }
  };
  const shows = busy && !!works;
  return (
    <Quiet icon={shows ? "clock" : icon} off={shows} onPress={() => void press()} needsNet={net} testID="live-main">
      {shows ? works : word}
    </Quiet>
  );
}

/** What a row says and what can be done with it. */
function saidOf(d: TodayData): (l: Live) => Said {
  const when = (l: Live) => [(l.date === d.today ? "" : `${cap(near(l.date, d.today, ""))}, `) + `${timeWords(l.start)} to ${timeWords(l.end)}`, l.date === d.today ? l.place : null].filter(Boolean).join(". ");
  const opd = (l: Live): Said => {
    const go = () => {
      if (l.batches.length === 1) focusBatch(l.batches[0]!.id, d.batches.length);
      open(`/admin/opd?date=${l.date}&half=${l.opdBatch ?? "evening"}`);
    };
    const came = l.people.filter((p) => p.reachedAt);
    const late = l.heldUp.filter((h) => !came.some((p) => p.userId === h.userId));
    const silent = l.people.filter((p) => (p.state === "wait" || p.state === "absent") && !p.reachedAt && !late.some((h) => h.userId === p.userId));
    const lateWords = late.map((h) => `${firstName(h.name)} is late, reaches at ${timeWords(h.reachesAt)}`).join(". ");
    if (l.state === "over") return { sub: `Ended at ${timeWords(l.end)}${came.length ? `. ${came.length} of ${due(l)} reached` : ""}`, more: l.papers?.waiting ? `Papers from ${l.papers.waiting} wait for you` : undefined, rest: [], go };
    if (l.state === "now" && (came.length || late.length)) {
      const one = silent.length === 1 ? silent[0]! : late.length && !silent.length ? late[0]! : null;
      return {
        sub: `${came.length} of ${due(l)} have reached, until ${timeWords(l.end)}`,
        more: [lateWords, silent.length ? `Not heard from: ${firsts(silent)}` : ""].filter(Boolean).join(". ") || undefined,
        rest: one ? [{ icon: "phone", word: `Call ${firstName(one.name)}`, run: () => callStudent(one.userId) }] : [],
        go,
      };
    }
    const who = l.people.length ? firsts(l.people) : plural(l.counts.expected, "student");
    // Another day is one line: who comes and where stand on its page.
    return { sub: when(l), more: l.date === d.today ? [who, lateWords].filter(Boolean).join(". ") : undefined, rest: [], go };
  };
  const session = (l: Live): Said => {
    const page = `/admin/session/${encodeURIComponent(l.id)}`;
    const t = l.tracking;
    const go = () => open(page);
    const late = l.people.filter((p) => p.late).length;
    const leave = l.people.filter((p) => p.state === "leave").length;
    const out = l.people.filter((p) => p.state === "wait" || p.state === "absent");
    if (l.state === "over")
      return {
        sub: `Ended at ${timeWords(t?.endedAt ? clockOf(t.endedAt) : l.end)}. ${inside(l)} of ${due(l)} were in`,
        more: out.length ? `Not in: ${firsts(out)}` : undefined,
        rest: out.length ? [{ icon: "message", word: "Message those who were not in", run: () => open(`/admin/message/new?to=${out.map((p) => encodeURIComponent(p.userId)).join(",")}`) }] : [],
        go,
      };
    if (t?.state === "tracking") {
      const ending = minutes(l.end) - minutes(clockOf(d.now)) <= ENDING_MIN;
      const code: Do = { icon: "qr", word: "Show code", run: () => open(`${page}/code`) };
      const early = l.state === "now" ? l.people.filter((p) => p.outAt) : [];
      return {
        sub: `${inside(l)} of ${due(l)} are in, until ${timeWords(l.end)}`,
        more: [late ? `${late} late` : "", leave ? `${leave} on leave` : "", ...early.slice(0, 2).map((p) => `${firstName(p.name)} left at ${timeWords(clockOf(p.outAt!))}`)].filter(Boolean).join(", ") || undefined,
        main: !d.canWrite ? undefined : ending ? { icon: "check", word: "End", run: () => endSession(l), net: true } : code,
        rest: ending && d.canWrite ? [code] : [],
        go,
      };
    }
    const start = () => startSession(l.id).then(() => open(`${page}/code`), (e: unknown) => say(messageOf(e)));
    return {
      sub: l.state === "now" ? [`Should have started at ${timeWords(l.start)}`, l.place].filter(Boolean).join(". ") : when(l),
      more: l.date === d.today ? `${plural(l.counts.expected, "student")}${leave ? `, ${leave} on leave` : ""}` : undefined,
      // When its card stands first on Today, Start is there already.
      main: t?.canStart === true && !d.cards.slice(0, 1).some((c) => c.kind === "sessionStart" && c.about.sessionId === l.id) ? { icon: "play", word: "Start", works: "Starting", run: start, net: true } : undefined,
      rest: [],
      go,
    };
  };
  return (l) => (l.type === "opd" ? opd(l) : session(l));
}

/** Calls a student: the number comes from the list of students, never from Today itself. */
export async function callStudent(userId: string): Promise<void> {
  const of = (l: StudentList | undefined) => l?.students.find((s) => s.id === userId)?.mobile;
  let phone = of(queryClient.getQueryData<StudentList>(studentListQuery.queryKey));
  if (!phone) {
    // Not loaded yet is not "no number": it is asked for first.
    if (netStore.get().offline) return say("No internet. Try again as soon as you are online.");
    try {
      phone = of(await queryClient.fetchQuery(studentListQuery));
    } catch (e) {
      return say(messageOf(e));
    }
  }
  if (phone) void openLink(`tel:${phone.replace(/[^+\d]/g, "")}`);
  else say("We have no phone number for them.");
}
