import * as React from "react";
import { View } from "react-native";

import type { TodayDay } from "@/api/contract-today";
import { messageOf } from "@/api/errors";
import { netStore } from "@/api/online";
import { openLink } from "@/lib/open";
import { recentList } from "@/lib/recent";
import { focusBatch } from "@/next/api/focus";
import { answer, answerNow, putOff, type Card, type CardAction, type Fill } from "@/next/api/today";
import { Avatar, Beside, Button, Calendar, Confirm, Field, KeyValue, Lines, open, Options, Panel, Quiet, Row, say, T, type IconName } from "@/next/kit";
import { askOf, buttonWord, cap, clockOf, dayOf, doneWords, firstName, near, plural, seatWords } from "./words";
import { timeWords } from "@/next/kit/date";
import { WhyPanel } from "./why";

/** The PDFs he has opened on this phone. A paper is accepted only after each of its files was opened once. */
export const readFiles = recentList("papers-read", 300);
export const useRead = (c: Card): boolean => {
  const ids = readFiles.use();
  // Went and got no case: there is nothing to read.
  if (c.kind === "paper" && c.about.noCase) return true;
  return c.readFirst.every((f) => ids.includes(f.path));
};
export const paperId = (c: Card): string => c.key.replace(/^paper:/, "");

/** The id of a PDF, out of its address. */
const fileId = (path: string): string => decodeURIComponent(/papers\/([^/]+)\/file/.exec(path)?.[1] ?? "");

export type Way = "yes" | "no" | "later";
/** What stands on a card: one main button, one beside it, the rest behind the dots. */
export type Act = { id: string; word: string; icon?: IconName; press: () => unknown; tone?: "problem"; off?: string | false; net: boolean };
type Open = { what: "why" | "day" | "who" | "delete" | "email" | "clear"; a: CardAction } | { what: "later" | "more" } | null;

export type Decide = { main: Act | null; second: Act[]; more: Act[]; canLater: boolean; later: () => void; openMore: () => void; swipeYes: (() => void) | null; swipeWord: string; day: TodayDay | null; setDay: (d: TodayDay) => void; picks: Record<string, TodayDay | null>; setPick: (userId: string, d: TodayDay) => void; ticks: number[]; setTicks: (t: number[]) => void; comment: string; setComment: (t: string) => void; panels: React.ReactNode; press: (a: CardAction, fill?: Fill) => unknown };

const dayIn = (a: CardAction | undefined): TodayDay | null => {
  const b = a?.body as { day?: TodayDay; date?: string; batch?: TodayDay["batch"] } | undefined;
  return b?.day ?? (b?.date && b.batch ? { date: b.date, batch: b.batch } : null);
};

/** Everything he can do with one card. `gone` is told the moment it is answered, so the next one can come. */
export function useDecide(c: Card, d: { now: string; today: string; laterReady: boolean; batches?: readonly unknown[] }, gone: (way: Way) => void): Decide {
  const [panel, setPanel] = React.useState<Open>(null);
  // The panel keeps its content while it slides away.
  const [last, setLast] = React.useState<Exclude<Open, null> | null>(null);
  if (panel && panel !== last) setLast(panel);
  const mainAction = c.actions.find((a) => a.main);
  const [day, setDay] = React.useState<TodayDay | null>(dayIn(mainAction));
  const [picks, setPicks] = React.useState<Record<string, TodayDay | null>>(() => (c.kind === "cancelledOpd" ? Object.fromEntries(c.about.people.map((p) => [p.userId, p.suggest ? { date: p.suggest.date, batch: p.suggest.batch } : null])) : {}));
  const given = Object.entries(picks).flatMap(([userId, d]) => (d ? [{ userId, ...d }] : []));
  const [ticks, setTicks] = React.useState<number[]>([]);
  const [comment, setComment] = React.useState("");
  const [touched, setTouched] = React.useState(false);
  const read = useRead(c);
  const first = firstName(c.who?.name);
  const close = () => setPanel(null);

  const finish = (a: CardAction, fill: Fill = {}) => {
    const w = doneWords(c, a);
    setPanel(null);
    answer(c, a, {
      ...w,
      fill: { ...(day && (a.key === "approve" || a.key === "together" || a.key === "give") && c.kind !== "freeSeat" ? { day } : {}), ...fill },
      heard: (r) => (r.newDays[0] ? `New OPD day for ${first}: ${seatWords(r.newDays[0], d.today)}` : r.stillOwed.length ? "No free day found. A card for it comes here" : null),
    });
    gone(a.key === "decline" || a.key === "sendBack" || a.key === "redo" || a.key === "refuse" ? "no" : "yes");
  };

  const press = (a: CardAction, fill?: Fill): unknown => {
    if (a.method === "GET") {
      if (c.kind === "concern" || c.kind === "doubtReport") open(`/admin/conversation/${encodeURIComponent(c.about.doubtId ?? "")}?one=1`);
      else if (c.kind === "written") open(`/admin/work/${encodeURIComponent(c.about.answerId)}?one=1`);
      return;
    }
    if (a.key === "start" && c.kind === "sessionStart") {
      const id = c.about.sessionId;
      return answerNow(c, a).then(
        () => open(`/admin/session/${encodeURIComponent(id)}/code`),
        (e: unknown) => {
          say(messageOf(e));
          throw e;
        },
      );
    }
    if (fill) return finish(a, fill);
    if (a.key === "clear") return setPanel({ what: "clear", a });
    if (a.asks?.includes("name")) return setPanel({ what: "delete", a });
    if (a.asks?.includes("email")) return setPanel({ what: "email", a });
    if (a.asks?.includes("note") || a.asks?.includes("text")) return setPanel({ what: "why", a });
    if (a.asks?.includes("day")) return setPanel({ what: "day", a });
    if (a.asks?.includes("person")) return setPanel({ what: "who", a });
    if (a.asks?.includes("ticks")) return finish(a, { ticks, comment: comment.trim() });
    if (a.asks?.includes("picks")) return finish(a, { picks: given });
    finish(a);
    // The letter needs his words next: its page opens with the yes.
    if (c.kind === "letter" && a.key === "approve" && c.about.type === "letter") open(`/admin/certificates/letter/${encodeURIComponent(c.about.requestId)}`);
  };

  const act = (a: CardAction): Act => ({
    id: a.asks?.includes("person") ? "someone" : a.key,
    word: a.key === "confirm" ? `Give ${plural(given.length, "new day")}` : c.kind === "opdDay" && a.key === "remind" ? "Ask all again" : c.kind === "paper" && a.key === "askAgain" ? "Remove and ask again" : a.asks?.includes("ticks") && c.kind === "written" ? `Send ${sum(ticks, c.about.marks)} of ${sum(null, c.about.marks)} marks` : buttonWord(c, a, day, d.today),
    icon: ICON[a.key],
    press: () => press(a),
    tone: a.key === "delete" || a.key === "absent" ? "problem" : undefined,
    off: a.asks?.includes("ticks") && !touched ? "Tick the points first" : a.key === "confirm" && !given.length ? "Choose a day first" : a.key === "refuse" && c.kind === "leftEarly" && !c.about.over ? "Possible after the session" : false,
    net: a.method === "POST",
  });

  /* Which button stands where. The server names the main one; three kinds have a step before it. */
  // Leaving a seat empty is kept with Later: before its database step there is nowhere to keep it.
  const rest = c.actions.filter((a) => a !== mainAction && (a.key !== "leaveEmpty" || d.laterReady));
  let main: Act | null = mainAction ? act(mainAction) : null;
  let others = rest.map(act);
  const student = (id: string, word: string, icon: IconName, to: string): Act => ({ id, word, icon, press: () => open(to), net: false });
  if (c.kind === "paper" && !read) {
    main = { id: "readPapers", word: "Read the papers", icon: "eye", press: () => open(`/admin/paper/${encodeURIComponent(paperId(c))}`), net: false };
  } else if (c.kind === "paper" && !c.about.noCase) others.push({ id: "readAgain", word: "Read them again", icon: "eye", press: () => open(`/admin/paper/${encodeURIComponent(paperId(c))}`), net: false });
  if (c.kind === "call") main = { id: "callNow", word: "Call now", icon: "phone", press: () => void openLink(`tel:${c.about.phone.replace(/[^+\d]/g, "")}`), net: false };
  if (c.kind === "deletion" && c.who) {
    main = student("talk", `Talk to ${first} first`, "message", `/admin/message/new?to=${encodeURIComponent(c.who.userId)}`);
    others = [...others].sort((a, b) => Number(a.id === "delete") - Number(b.id === "delete"));
  }
  if (c.kind === "opdDay") others = [];
  const wide = c.kind === "deletion" ? 2 : 1;
  const second = others.slice(0, wide);
  const more = [...others.slice(wide), ...(c.who ? [student("open", `Open ${first}`, "me", `/admin/student/${encodeURIComponent(c.who.userId)}`)] : [])];
  if (c.kind === "doubtReport" && c.who) more.push(student("write", `Message ${first}`, "message", `/admin/message/new?to=${encodeURIComponent(c.who.userId)}`));
  const canLater = d.laterReady && c.actions.length > 0 && (c.later.length > 0 || !!c.by);

  const at = last && "a" in last ? last : null;
  const is = (what: string) => panel?.what === what;
  const nowDay = dayOf(d.now);
  const panels = (
    <>
      {at?.what === "why" ? <WhyPanel key={at.a.key} ask={askOf(c, at.a, d.today)} open={is("why")} onClose={close} files={c.kind === "paper" && at.a.key === "sendBack" ? c.readFirst.map((f, i) => ({ id: fileId(f.path), title: `Case ${f.caseNo ?? i + 1}` })) : undefined} onSend={(note, wrong) => finish(at.a, { note, ...(wrong.length ? { wrong } : {}) })} keep={`today:${c.key}:${at.a.key}`} /> : null}
      {at?.what === "day" ? <DayPanel c={c} today={d.today} open={is("day")} onClose={close} onPick={(x) => finish(at.a, { day: x })} /> : null}
      {at?.what === "who" && c.kind === "freeSeat" ? (
        <Panel open={is("who")} onClose={close} title="Who gets the seat?" testID="who">
          {c.about.suggest.slice(1).map((x) => (
            <Row key={x.userId} lead={<Avatar name={x.name ?? "?"} size={40} />} title={x.name ?? "A student"} sub={x.why} onPress={() => finish(at.a, { userId: x.userId })} testID={`who-${x.userId}`} />
          ))}
          <Row icon="people" title="Choose from everybody" sub="Opens the page of this seat" onPress={() => { close(); focusBatch(c.batch?.id, d.batches?.length ?? 2); open(`/admin/opd/seat?date=${c.about.day.date}&half=${c.about.day.batch}`); }} />
        </Panel>
      ) : null}
      {at?.what === "delete" && c.kind === "deletion" ? <DeletePanel c={c} open={is("delete")} onClose={close} onYes={(confirmName) => answerNow(c, at.a, { confirmName }).then(() => (setPanel(null), say(`${first}’s account is deleted.`), gone("yes")))} /> : null}
      {at?.what === "email" && c.kind === "emails" ? <EmailPanel c={c} open={is("email")} onClose={close} a={at.a} /> : null}
      {at?.what === "clear" ? (
        <Confirm open={is("clear")} onClose={close} title="Clear the list?" yes="Clear it" onYes={() => finish(at.a, {})}>
          These emails are not sent again. The students do not hear of it.
        </Confirm>
      ) : null}
      <Panel open={is("later")} onClose={close} title="Bring it back" testID="later">
        <LaterRows c={c} today={nowDay} onDone={() => (setPanel(null), gone("later"))} />
      </Panel>
      <Panel open={is("more")} onClose={close} title={c.who?.name ?? "More"} testID="more-panel">
        <Options
          items={[...second, ...more].map((x) => ({
            icon: x.icon ?? "next",
            title: x.word,
            tone: x.tone,
            testID: `more-${x.id}`,
            onPress: () => {
              setPanel(null);
              // The next panel comes when this one is gone.
              setTimeout(() => void x.press(), 60);
            },
          }))}
        />
        {canLater ? <Row icon="clock" title="Later" sub="It comes back by itself" onPress={() => setPanel({ what: "later" })} testID="more-later" /> : null}
      </Panel>
    </>
  );

  const swipes = c.swipe && mainAction && main && !main.off;
  return {
    main,
    second,
    more,
    canLater,
    later: () => setPanel({ what: "later" }),
    openMore: () => setPanel({ what: "more" }),
    swipeYes: swipes
      ? () => {
          if (netStore.get().offline) return say("This needs internet. Nothing was changed.");
          void press(mainAction);
        }
      : null,
    swipeWord: main?.word ?? "",
    day,
    setDay,
    picks,
    setPick: (userId, d) => setPicks((p) => ({ ...p, [userId]: d })),
    ticks,
    comment,
    setComment,
    setTicks: (t) => {
      setTouched(true);
      setTicks(t);
    },
    panels,
    press,
  };
}
const sum = (on: number[] | null, marks: number[]) => marks.reduce((a, m, i) => a + (!on || on.includes(i) ? m : 0), 0);
const ICON: Partial<Record<CardAction["key"], IconName>> = { start: "play", read: "eye", approve: "check", together: "check", give: "check", accept: "check", callDone: "check", mark: "send", sendAgain: "send", askAgain: "send", hide: "cross", fine: "check", decline: "cross", sendBack: "undo", redo: "undo", refuse: "cross", remind: "send", confirm: "check", otherDay: "calendar", callMissed: "phone", callNote: "pen", callCancel: "cross", leaveIt: "check", correct: "mail", clear: "trash", delete: "trash", keep: "lock", moreDays: "calendar", absent: "cross", noPatient: "minus", leaveEmpty: "seat" };

/** The buttons of a card. The main one is lime only where it is the one thing to press on the screen. */
export function Acts({ x, soft, later }: { x: Decide; soft?: boolean; /** Stands beside the second button on Today. */ later?: boolean }) {
  const quiet = [...x.second.map((a) => ({ ...a })), ...(later && x.canLater ? [{ id: "later", word: "Later", press: x.later, net: false } as Act] : [])];
  const button = x.main ? (
    <Button soft={soft} icon={x.main.icon} onPress={x.main.press} off={x.main.off} needsNet={x.main.net} testID="yes">
      {x.main.word}
    </Button>
  ) : null;
  const low = quiet.map((a) => (
    <Quiet key={a.id} onPress={() => (a.off ? say(`${a.off}.`) : void a.press())} tone={a.tone} needsNet={a.net} testID={a.id === "later" ? "later-button" : `no-${a.id}`}>
      {a.word}
    </Quiet>
  ));
  if (!button) return <Beside min={8}>{low}</Beside>;
  if (quiet.length === 1 && !later)
    return (
      <Beside min={8} grow={[2, 3]}>
        {low[0]}
        {button}
      </Beside>
    );
  return (
    <View style={{ gap: 8 }}>
      {button}
      {low.length ? <Beside min={6}>{low}</Beside> : null}
    </View>
  );
}

/* ------------------------------------------------------------- panels */

/** When it comes back. On a card, and in the list. */
export function LaterRows({ c, today, onDone }: { c: Card; today: string; onDone: () => void }) {
  return (
    <>
        {(["hour", "evening", "tomorrow"] as const).map((k) => {
          const x = c.later.find((l) => l.choice === k);
          if (!x) return null;
          const word = k === "hour" ? "In 1 hour" : k === "evening" ? "This evening" : "Tomorrow";
          const time = timeWords(clockOf(x.at));
          return (
            <Row
              key={k}
              icon={k === "tomorrow" ? "calendar" : k === "evening" ? "night" : "clock"}
              title={word}
              sub={time}
              testID={`later-${k}`}
              onPress={() => {
                onDone();
                putOff(c, x, k === "tomorrow" ? `Back tomorrow at ${time}` : `Back at ${time}`);
              }}
            />
          );
        })}
        {c.by && !c.later.some((l) => l.choice === "tomorrow") ? <T tone="soft">{`This is needed ${near(dayOf(c.by), today, "by ")} at ${timeWords(clockOf(c.by))}, so it cannot wait ${c.later.length ? "longer" : "any more"}.`}</T> : null}
        <T v="small">The student sees no change.</T>
    </>
  );
}

function DayPanel({ c, today, open: on, onClose, onPick }: { c: Card; today: string; open: boolean; onClose: () => void; onPick: (d: TodayDay) => void }) {
  const free = (c.kind === "needsDay" || c.kind === "dayChange" ? c.about.free : null) ?? [];
  const [date, setDate] = React.useState<string | null>(null);
  const [half, setHalf] = React.useState<TodayDay["batch"] | null>(null);
  const first = firstName(c.who?.name);
  const seats = free.filter((f) => f.date === date);
  const shown: TodayDay["batch"][] = seats.length ? seats.map((s) => s.batch) : ["morning", "evening"];
  const batch = half && shown.includes(half) ? half : shown.length === 1 ? shown[0]! : null;
  const marks = Object.fromEntries(free.map((f) => [f.date, { word: "free" }]));
  return (
    <Panel
      open={on}
      onClose={onClose}
      title={`Which day for ${first}?`}
      testID="day-panel"
      foot={
        <Button icon="check" needsNet off={!date ? "Choose a day" : !batch ? "Morning or evening?" : false} onPress={() => (date && batch ? onPick({ date, batch }) : undefined)} testID="day-give">
          {date && batch ? seatWords({ date, batch }, today) : "Give this day"}
        </Button>
      }
    >
      <Calendar value={date} onChange={setDate} from={today} marks={marks} possible={(x) => (free.length ? free.some((f) => f.date === x) : x > today)} start={free[0]?.date} />
      <T v="small">{free.length ? "The bright days have a free seat and fit the rules." : "The free days could not be read. The app says so if a day does not fit."}</T>
      {date ? (
        <Beside min={7}>
          {shown.map((b) => (
            <Quiet key={b} icon={b === batch ? "check" : undefined} onPress={() => setHalf(b)} testID={`half-${b}`}>
              {cap(b)}
            </Quiet>
          ))}
        </Beside>
      ) : null}
    </Panel>
  );
}

function DeletePanel({ c, open: on, onClose, onYes }: { c: Extract<Card, { kind: "deletion" }>; open: boolean; onClose: () => void; onYes: (name: string) => Promise<unknown> }) {
  const [typed, setTyped] = React.useState("");
  const [error, setError] = React.useState<string | null>(null);
  const first = firstName(c.who?.name);
  const same = typed.trim().toLowerCase().replace(/\s+/g, " ") === c.about.confirmWord.trim().toLowerCase().replace(/\s+/g, " ");
  return (
    <Panel
      open={on}
      onClose={onClose}
      title={`Delete ${first}’s account?`}
      testID="delete-panel"
      foot={
        <Button
          tone="problem"
          icon="trash"
          needsNet
          off={same ? false : "Type the name first"}
          testID="delete-yes"
          onPress={() =>
            onYes(c.about.confirmWord).catch((e: unknown) => {
              setError(messageOf(e));
              throw e;
            })
          }
        >
          Delete for good
        </Button>
      }
    >
      <T v="bold">This goes</T>
      <Lines icon="trash" items={["Login, photo and details", "Cases, attendance and answers", ...(c.about.certificates ? [`${plural(c.about.certificates, "certificate")}, the link stops working`] : [])]} />
      <T v="bold">This happens</T>
      <Lines icon="info" items={["Signed out on every phone", "Coming OPD days become free", "It cannot be undone"]} />
      <Field label={`Type ${c.about.confirmWord}`} value={typed} onChange={(t) => (setTyped(t), setError(null))} error={error} testID="delete-name" />
    </Panel>
  );
}

function EmailPanel({ c, open: on, onClose, a }: { c: Extract<Card, { kind: "emails" }>; open: boolean; onClose: () => void; a: CardAction }) {
  const people = c.about.items.filter((x) => x.userId);
  const [id, setId] = React.useState<string | null>((people.find((x) => !x.canSendAgain) ?? people[0])?.userId ?? null);
  const who = people.find((x) => x.userId === id);
  const [text, setText] = React.useState(who?.to ?? "");
  const good = /^\S+@\S+\.\S+$/.test(text.trim());
  return (
    <Panel
      open={on}
      onClose={onClose}
      title="Correct the address"
      testID="email-panel"
      foot={
        <Button
          needsNet
          icon="check"
          off={!who ? "Choose who" : !good ? "Write the whole address" : text.trim() === who.to ? "This is the old one" : false}
          testID="email-save"
          onPress={() => {
            onClose();
            answer(c, a, { ...doneWords(c, a), fill: { userId: who!.userId!, email: text.trim() }, stays: { show: () => undefined, back: () => undefined } });
          }}
        >
          Save the address
        </Button>
      }
    >
      {people.length > 1
        ? people.map((x) => (
            <Row
              key={x.id}
              icon="me"
              picked={x.userId === id}
              title={x.name ?? x.to}
              sub={x.why}
              grow={false}
              onPress={() => {
                setId(x.userId);
                setText(x.to);
              }}
            />
          ))
        : who ? <KeyValue items={[["Who", who.name ?? who.to], ["Problem", who.why]]} /> : null}
      <Field label="Email address" type="email" value={text} onChange={setText} help="It is also the address to log in with." testID="email-field" />
    </Panel>
  );
}
