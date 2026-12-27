import * as React from "react";

import { messageOf } from "@/api/errors";
import { useStudents } from "@/admin/api";
import { openLink } from "@/lib/open";
import { focusBatch } from "@/next/api/focus";
import { endSession, startSession, type Live, type TodayData } from "@/next/api/today";
import { Beside, BlueCard, Button, open, Quiet, say, SwipeDeck, type Fact } from "@/next/kit";
import { timeWords } from "@/next/kit/date";
import { cap, clockOf, due, firstName, inside, names, near, plural, short } from "./words";

/** From this long before the planned end the main button is End session. */
const ENDING_MIN = 10;
const minutes = (t: string) => Number(t.slice(0, 2)) * 60 + Number(t.slice(3, 5));

/** Something on the live card has to be done now, so the lime button stands there. */
export function urgent(l: Live | undefined): boolean {
  return !!l && l.type === "session" && l.state !== "over" && (l.tracking?.canStart === true || (l.state === "now" && l.tracking?.state === "tracking"));
}
/** The four cards of Today: running, then next, then what is over today. */
export const deckOf = (d: TodayData): Live[] => {
  const ahead = d.live.filter((l) => l.state !== "over");
  return [...ahead.slice(0, 4), ...d.live.filter((l) => l.state === "over")].slice(0, 5);
};

export function LiveDeck({ d }: { d: TodayData }) {
  const cards = deckOf(d);
  const lime = urgent(cards[0]);
  return (
    <SwipeDeck
      testID="live"
      items={cards}
      keyOf={(l) => l.id}
      wide={(l) => l.date === d.today}
      say={cards.length > 1 ? (i) => `${cap(near(cards[i]?.date ?? d.today, d.today, ""))}${cards[i]?.state === "over" ? ", over" : cards[i]?.state === "now" ? ", now" : ""}` : undefined}
      row={(l, front) => <LiveCard l={l} d={d} front={front} lime={front && lime} />}
    />
  );
}

function LiveCard({ l, d, front, lime }: { l: Live; d: TodayData; front: boolean; lime: boolean }) {
  return l.type === "opd" ? <Opd l={l} d={d} front={front} /> : <Session l={l} d={d} front={front} lime={lime} />;
}
const firsts = (list: Live["people"], most = 4) => names(list.map((p) => firstName(p.name)), most);
/** "11:00": the huge time, without am and pm. */
const big = (t: string) => `${Number(t.slice(0, 2)) % 12 || 12}:${t.slice(3, 5)}`;

function Opd({ l, d, front }: { l: Live; d: TodayData; front: boolean }) {
  const day = () => {
    if (l.batches.length === 1) focusBatch(l.batches[0]!.id, d.batches.length);
    open(`/admin/opd?date=${l.date}&half=${l.opdBatch ?? "evening"}`);
  };
  const came = l.people.filter((p) => p.reachedAt);
  const left = l.people.filter((p) => p.leftAt);
  const late = l.heldUp.filter((h) => !came.some((p) => p.userId === h.userId));
  const silent = l.people.filter((p) => (p.state === "wait" || p.state === "absent") && !p.reachedAt && !late.some((h) => h.userId === p.userId));
  const call = useCall();
  const tone = front && l.state !== "over" ? undefined : l.state === "over" ? "past" : "wait";
  const base = { icon: "clinic", kind: l.title, onPress: day, fill: true, tone, testID: `live-${l.id}` } as const;
  if (l.state === "over")
    return <BlueCard {...base} lead={`Ended at ${timeWords(l.end)}`} big={came.length ? `${came.length} of ${due(l)}` : timeWords(l.end)} facts={[came.length ? { icon: "pin", text: `${came.length} reached, ${left.length} told us they left` } : null, l.papers ? { icon: "paper", text: l.papers.waiting ? `Papers from ${l.papers.waiting} wait for you` : "No papers yet" } : null]} />;
  if (l.state === "now" && (came.length || late.length))
    return (
      <BlueCard
        {...base}
        lead={`Have reached, until ${timeWords(l.end)}`}
        big={`${came.length} of ${due(l)}`}
        facts={[
          came.length ? { icon: "pin", text: came.map((p) => `${firstName(p.name)} ${short(p.reachedAt!)}`).join(", ") } : null,
          ...late.map((h): Fact => ({ icon: "late", text: `${firstName(h.name)} is late, reaches at ${timeWords(h.reachesAt)}${h.reason ? `. ${h.reason}` : ""}` })),
          silent.length ? { icon: "help", text: `Not heard from: ${firsts(silent)}` } : null,
          { icon: "info", text: "Attendance comes with the papers" },
        ]}
      >
        <Beside min={8}>
          {silent.length === 1 || (late.length && !silent.length) ? (
            <Quiet icon="phone" onPress={() => call((silent[0] ?? late[0])!.userId)}>{`Call ${firstName((silent[0] ?? late[0])!.name)}`}</Quiet>
          ) : null}
          <Quiet icon="people" onPress={day}>
            See who is here
          </Quiet>
        </Beside>
      </BlueCard>
    );
  return (
    <BlueCard
      {...base}
      lead={l.state === "now" ? `Now, until ${timeWords(l.end)}` : `${cap(near(l.date, d.today, ""))} until ${timeWords(l.end)}`}
      big={big(l.start)}
      facts={[{ icon: "people", text: l.people.length ? firsts(l.people) : plural(l.counts.expected, "student") }, ...late.map((h): Fact => ({ icon: "late", text: `${firstName(h.name)} is late, reaches at ${timeWords(h.reachesAt)}` })), l.place ? { icon: "door", text: l.place } : null]}
    >
      <Quiet icon="people" onPress={day}>
        See who comes
      </Quiet>
    </BlueCard>
  );
}

/** Calls a student: the number comes from the list of students, never from Today itself. */
function useCall(): (userId: string) => void {
  const q = useStudents();
  return (userId) => {
    const phone = q.data?.items.find((s) => s.id === userId)?.mobileNumber;
    if (phone) void openLink(`tel:${phone.replace(/[^+\d]/g, "")}`);
    else say("We have no phone number for them.");
  };
}

/** The one thing to do now: a lime button on the first card, a quiet one on the others. */
function Main({ lime, icon, press, word }: { lime: boolean; icon: "play" | "qr" | "check"; press: () => unknown; word: string }) {
  return lime ? (
    <Button icon={icon} onPress={press} needsNet testID="live-main">
      {word}
    </Button>
  ) : (
    <Quiet icon={icon} onPress={() => void press()} needsNet testID="live-main">
      {word}
    </Quiet>
  );
}

function Session({ l, d, front, lime }: { l: Live; d: TodayData; front: boolean; lime: boolean }) {
  const page = `/admin/session/${encodeURIComponent(l.id)}`;
  const t = l.tracking;
  const late = l.people.filter((p) => p.late).length;
  const leave = l.people.filter((p) => p.state === "leave").length;
  const early = l.state === "now" ? l.people.filter((p) => p.outAt) : [];
  const out = l.people.filter((p) => p.state === "wait" || p.state === "absent");
  const base = { icon: "people", kind: l.title, to: page, fill: true, testID: `live-${l.id}` } as const;
  const start = () =>
    startSession(l.id).then(
      () => open(`${page}/code`),
      (e: unknown) => {
        say(messageOf(e));
        throw e;
      },
    );
  if (l.state === "over")
    return (
      <BlueCard {...base} tone="past" lead={`Ended at ${timeWords(t?.endedAt ? clockOf(t.endedAt) : l.end)}`} big={`${inside(l)} of ${due(l)}`} facts={[out.length ? { icon: "people", text: `Not in: ${firsts(out)}` } : { icon: "check", text: "Everybody was in" }]}>
        {out.length ? (
          <Quiet icon="message" onPress={() => open(`/admin/message/new?to=${out.map((p) => encodeURIComponent(p.userId)).join(",")}`)}>
            Message them
          </Quiet>
        ) : null}
      </BlueCard>
    );
  if (t?.state === "tracking") {
    const ending = minutes(l.end) - minutes(clockOf(d.now)) <= ENDING_MIN;
    return (
      <BlueCard
        {...base}
        tone={front ? undefined : "wait"}
        lead={`Are in, until ${timeWords(l.end)}`}
        big={`${inside(l)} of ${due(l)}`}
        facts={[
          late || leave ? { icon: "late", text: [late ? `${late} late` : "", leave ? `${leave} on leave` : ""].filter(Boolean).join(", ") } : null,
          ...early.slice(0, 2).map((p): Fact => ({ icon: "door", text: `${firstName(p.name)} left at ${timeWords(clockOf(p.outAt!))}` })),
        ]}
      >
        {!d.canWrite ? null : ending ? <Main lime={lime} icon="check" word="End session" press={() => endSession(l)} /> : <Main lime={lime} icon="qr" word="Show code" press={() => open(`${page}/code`)} />}
        <Beside min={8}>
          <Quiet icon="people" onPress={() => open(page)}>
            Who is in
          </Quiet>
          {ending && d.canWrite ? (
            <Quiet icon="qr" onPress={() => open(`${page}/code`)}>
              Show code
            </Quiet>
          ) : null}
        </Beside>
      </BlueCard>
    );
  }
  const waits = t?.canStart === true;
  return (
    <BlueCard
      {...base}
      tone={front ? undefined : "wait"}
      lead={l.state === "now" ? `Should have started, ${l.place ?? "today"}` : [cap(near(l.date, d.today, "")), l.place].filter(Boolean).join(", ")}
      big={big(l.start)}
      facts={[{ icon: "people", text: `${plural(l.counts.expected, "student")}${leave ? `, ${leave} on leave` : ""}` }]}
    >
      {waits ? <Main lime={lime} icon="play" word="Start session" press={start} /> : null}
      <Quiet icon="list" onPress={() => open(page)}>
        See details
      </Quiet>
    </BlueCard>
  );
}
