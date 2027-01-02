import * as React from "react";

import { shareCsvFile } from "@/clinic/admin/csv-share";
import { CAN, opd, useOverview, useSeats, type Half, type Session, type Slot, type Visit } from "@/next/api/opd";
import { Beside, Button, Calendar, Card, Chips, Counter, Facts, Field, forgetField, Link, Notice, open, Options, Panel, Quiet, Row, say, Segmented, Skeleton, T, Tick, Ticks, TimeField, Toggle } from "@/next/kit";
import { messageOf } from "@/api/errors";
import { todayOf, useClock } from "./clock";
import { act, Face, Reach, send, sure } from "./parts";
import { canReach, caseWords, clock, coming, count, dayFor, first, HALF, hour, list, momentOf, newDays, paperHref, short, slotWords, weekday, span } from "./words";

/** What slides up over an OPD day. One at a time; the page says which. */
export type Sheet =
  | { is: "person"; v: Visit; s: Session }
  | { is: "move"; userId: string; name: string; from: Slot | null; with: string[] }
  | { is: "mark"; s: Session }
  | { is: "absent"; v: Visit; s: Session }
  | { is: "cancel"; s: Session }
  | { is: "message"; to: { id: string; name: string }[]; s?: Session }
  | { is: "menu"; s: Session }
  | { is: "seats" | "time" | "bring"; s: Session }
  | { is: "open"; date: string }
  | { is: "reflection"; v: Visit }
  | null;
export type SetSheet = (s: Sheet) => void;

export function Sheets({ at, set }: { at: Sheet; set: SetSheet }) {
  // The last one stays drawn while it slides away.
  const [last, setLast] = React.useState<Sheet>(at);
  if (at && at !== last) setLast(at);
  const s = at ?? last;
  const close = () => set(null);
  const p = { open: !!at, close, set };
  if (!s) return null;
  const k = s.is === "person" || s.is === "absent" || s.is === "reflection" ? s.v.id : s.is === "move" ? s.userId : s.is === "message" ? s.to.map((x) => x.id).join() : s.is === "open" ? s.date : s.s.id;
  const key = `${s.is}-${k}`;
  switch (s.is) {
    case "person":
      return <Person key={key} {...p} v={s.v} s={s.s} />;
    case "move":
      return <Move key={key} {...p} userId={s.userId} name={s.name} from={s.from} mates={s.with} />;
    case "mark":
      return <MarkCame key={key} {...p} s={s.s} />;
    case "absent":
      return <Absent key={key} {...p} v={s.v} s={s.s} />;
    case "cancel":
      return <Cancel key={key} {...p} s={s.s} />;
    case "message":
      return <Message key={key} {...p} to={s.to} s={s.s} />;
    case "menu":
      return <Menu key={key} {...p} s={s.s} />;
    case "seats":
      return <Seats key={key} {...p} s={s.s} />;
    case "time":
      return <Time key={key} {...p} s={s.s} />;
    case "bring":
      return <Bring key={key} {...p} s={s.s} />;
    case "open":
      return <OpenDay key={key} {...p} date={s.date} />;
    case "reflection":
      return (
        <Panel open={p.open} onClose={close} title={`${first(s.v.name)} wrote`} testID="sheet-reflection">
          <T v="read">{s.v.reflectionText ?? "Nothing yet."}</T>
        </Panel>
      );
  }
}
type Base = { open: boolean; close: () => void; set: SetSheet };

/* ---------------------------------------------------------- one person */

function Person({ open: on, close, set, v, s }: Base & { v: Visit; s: Session }) {
  const now = useClock();
  const m = momentOf(s, now, todayOf(now));
  const over = m === "over" && !s.cancelled;
  const mate = v.with.map(first);
  const name = first(v.name);
  const go = (href: string) => {
    close();
    open(href);
  };
  const mark = (as: "came") => {
    close();
    act({ policy: "opd.mark", word: `${name} came`, run: () => opd.markOne(s.id, v.id, as), changes: "opd.markAbsent" });
  };
  const tapBack = (what: "reached" | "left" | "late") => () => {
    close();
    act({ policy: "opd.small", word: what === "reached" ? "Reached is taken back" : what === "left" ? "Left is taken back" : "Late is taken back", run: () => opd.undoTap(v.userId, s.date, what), changes: "opd.reached" });
  };
  const o = useOverview().data;
  const mayReach = !!o?.canWrite && !o.ended && canReach(s, v, todayOf(now));
  const change = m !== "over" && v.mark !== "leave" && !s.cancelled;
  return (
    <Panel open={on} onClose={close} title={v.name} testID="sheet-person" gap={10}>
      <Facts
        items={[
          { icon: "clinic", text: [caseWords(v.caseNos), v.with.length ? `with ${list(v.with)}` : "comes alone"].filter(Boolean).join(", ") },
          v.reached ? { icon: "pin", text: `Reached ${clock(v.reached)}${v.reachedByAdmin ? ", marked by an admin" : ""}`, undo: tapBack("reached") } : null,
          v.left ? { icon: "leave", text: `Left ${clock(v.left.at)}${v.left.later ? ", said in the evening" : ""}`, undo: tapBack("left") } : null,
          v.late && !v.reached ? { icon: "late", tone: "careful", text: `Reaching ${hour(v.late.time)}${v.late.reason ? `. ${v.late.reason}` : ""}`, undo: tapBack("late") } : null,
          v.notThere ? { icon: "info", text: `${name} said in the evening: I did not go` } : null,
          v.guests ? { icon: "people", text: `Brings ${count(v.guests, "guest")}` } : null,
          v.goingBack ? { icon: "next", text: `Going back: ${v.goingBack}` } : null,
          v.note ? { icon: "message", text: v.note } : null,
          v.oftenLate ? { icon: "late", text: "Late more than twice this month. Only you see this" } : null,
          v.same ? { icon: "paper", tone: "careful", text: v.same } : null,
          v.noCase ? { icon: "info", text: `Went, got no case${v.noCase.note ? `: ${v.noCase.note}` : ""}` } : null,
          v.backNote && v.papers === "sent_back" ? { icon: "undo", text: `Sent back: ${v.backNote}` } : null,
        ]}
      />
      {over && v.paperId && (!v.noCase || v.papers === "waiting") ? (
        <Button icon="eye" onPress={() => go(paperHref(v.paperId, v.name))} testID="person-papers">
          {v.noCase ? "Accept or send back" : v.papers === "waiting" ? "Read the papers" : "Open the papers"}
        </Button>
      ) : null}
      {change ? (
        <Button icon="calendar" soft={false} onPress={() => set({ is: "move", userId: v.userId, name: v.name, from: s, with: v.with })} testID="person-move">
          Move to another day
        </Button>
      ) : null}
      <Reach userId={v.userId} phone={v.phone} name={name} onMessage={() => set({ is: "message", to: [{ id: v.userId, name: v.name }], s })} />
      <Options
        items={[
          ...(mayReach ? [{ icon: "pin" as const, title: `${name} has reached`, sub: "Only information, never attendance", testID: "person-reached", onPress: () => { close(); act({ policy: "opd.small", word: `${name} has reached`, run: () => opd.markReached(v.userId, s.date), changes: "opd.reached" }); } }] : []),
          ...(over && v.mark === "absent" ? [{ icon: "check" as const, title: `${name} came`, sub: "Papers can be sent again", onPress: () => mark("came"), testID: "person-came" }] : []),
          ...(over && v.papers === "none" && v.mark !== "leave" ? [{ icon: "clinic" as const, title: "Came, saw no patient", sub: "Counts as present with 0 cases", testID: "person-zero", onPress: () => { close(); act({ policy: "opd.small", word: `${name} is present, 0 cases`, run: () => opd.zeroCases(v.id, v.paperId), changes: "papers.zeroCases" }); } }] : []),
          ...(over && v.mark !== "absent" && v.mark !== "leave" ? [{ icon: "cross" as const, title: "Did not come", sub: `${name} is first when a seat is free`, onPress: () => (v.papers === "accepted" || (v.noCase && v.papers === "zero") ? set({ is: "absent", v, s }) : (close(), act({ policy: "opd.mark", word: `${name} did not come`, run: () => opd.markOne(s.id, v.id, "absent"), changes: "opd.markAbsent" }))), testID: "person-absent" }] : []),
          ...(v.reflectionText ? [{ icon: "pen" as const, title: "Read the reflection", onPress: () => set({ is: "reflection", v }), testID: "person-reflection" }] : []),
          ...(change ? [{ icon: "minus" as const, title: `Take off ${short(s.date)}`, sub: mate.length ? `${list(mate)} still comes. The seat is free then` : "The seat is free then", testID: "person-off", onPress: () => { close(); void sure({ policy: "opd.takeOff", ask: { title: `Take ${name} off ${short(s.date)}?`, body: `${name} is told. The seat is free then.`, yes: "Take off" }, word: `${name} is off ${short(s.date)}`, note: `${name} is told`, run: () => opd.takeOff(v.userId, s.date), changes: "opd.move" }); } }] : []),
          { icon: "me", title: `Everything about ${name}`, onPress: () => go(`/admin/student/${v.userId}`), testID: "person-open" },
        ]}
      />
    </Panel>
  );
}

function Absent({ open: on, close, v, s }: Base & { v: Visit; s: Session }) {
  const name = first(v.name);
  const go = async (take: boolean) => {
    if (!take) {
      close();
      act({ policy: "opd.mark", word: `${name} did not come`, run: () => opd.markOne(s.id, v.id, "absent", false), changes: "opd.markAbsent" });
      return true;
    }
    const ok = await sure({ policy: "opd.markTake", asked: true, button: true, word: `${name} did not come`, note: "The cases are taken back", run: () => opd.markOne(s.id, v.id, "absent", true), changes: "opd.markAbsent" });
    if (ok) close();
    return ok;
  };
  return (
    <Panel
      open={on}
      onClose={close}
      title={`${name} did not come?`}
      testID="sheet-absent"
      foot={
        <Beside min={8}>
          <Quiet onPress={() => void go(false)} testID="absent-keep">Keep the cases</Quiet>
          <Button onPress={() => go(true)} testID="absent-take">Take them back</Button>
        </Beside>
      }
    >
      <T>{v.noCase ? `You accepted this day with no case. Take that back too?` : `${name} has ${count(v.cases ?? v.caseNos.length, "accepted case")} on this day. Take ${(v.cases ?? 1) === 1 ? "it" : "them"} back too?`}</T>
    </Panel>
  );
}

/* --------------------------------------------------------------- move */

export function Move({ open: on, close, userId, name, from, mates, title }: Base & { userId: string; name: string; from: Slot | null; mates: string[]; title?: string }) {
  return (
    <Panel open={on} onClose={close} title={title ?? `${from ? "Move" : "Which day for"} ${first(name)}${from ? " to" : "?"}`} testID="sheet-move">
      <MoveBody userId={userId} name={name} from={from} mates={mates} done={close} />
    </Panel>
  );
}
export function MoveBody({ userId, name, from, mates, done }: { userId: string; name: string; from: Slot | null; mates: string[]; done: () => void }) {
  const q = useSeats();
  const now = useClock();
  const today = todayOf(now);
  const all = q.data;
  const me = all?.people.find((p) => p.id === userId);
  const mateIds = all ? (me?.partners ?? []).filter((id) => mates.length && all.sessions.some((s) => from && s.date === from.date && s.half === from.half && s.people.some((p) => p.userId === id))) : [];
  const [both, setBoth] = React.useState(true);
  const [date, setDate] = React.useState<string | null>(null);
  const [half, setHalf] = React.useState<Half | null>(null);
  if (!all) return q.isError ? <Notice tone="problem" onPress={() => void q.refetch()} word="Try again">The free days did not load.</Notice> : <Skeleton kind="card" />;
  const ids = both ? [userId, ...mateIds] : [userId];
  const can = (d: string) => "half" in dayFor(ids, d, all, today, from?.date ?? null);
  const freeOn = (d: string) => Math.max(0, ...all.sessions.filter((x) => x.date === d).map((x) => x.seats - x.people.length));
  const marks = Object.fromEntries(all.sessions.filter((s) => can(s.date)).map((s) => [s.date, { word: `${freeOn(s.date)} free`, small: String(freeOn(s.date)), full: false }]));
  const days = Object.keys(marks);
  const pick = date && can(date) ? dayFor(ids, date, all, today, from?.date ?? null) : null;
  const best = pick && "half" in pick ? pick : null;
  const halves = date ? all.sessions.filter((s) => s.date === date && s.seats - s.people.length >= ids.length).map((s) => s.half) : [];
  const h = half && halves.includes(half) ? half : (best?.half ?? null);
  const asked = me?.asked && me.asked !== "either" ? me.asked : null;
  const bends = h && asked && h !== asked ? `${first(name)} asked for the ${asked}. This is the ${h}.` : null;
  const matesNames = mateIds.map((id) => first(all.people.find((p) => p.id === id)?.name ?? "The partner"));
  const who = ids.length > 1 ? [first(name), ...matesNames] : [first(name)];
  const run = () => {
    if (!date || !h) return;
    const to = { date, half: h };
    done();
    act({ policy: "opd.give", word: `${list(who)} ${who.length > 1 ? "come" : "comes"} ${short(date)}`, note: `${who.length > 1 ? "Both are" : `${who[0]} is`} told`, run: () => opd.give(ids, to, from ? Object.fromEntries(ids.map((id) => [id, from.date])) : undefined), changes: "opd.move" });
  };
  return (
    <>
      {mateIds.length ? <Tick on={both} onPress={() => setBoth(!both)} title={`Move ${list(matesNames)} too`} sub="They travel together" testID="move-both" /> : null}
      <Calendar value={date} onChange={(d) => { setDate(d); setHalf(null); }} possible={can} onFaded={(d) => { const x = dayFor(ids, d, all, today, from?.date ?? null); return "why" in x ? `${short(d)}: ${x.why}` : null; }} marks={marks} from={today} to={all.until ?? undefined} start={days[0]} testID="move-calendar" />
      {days.length ? (
        <T v="small">{`Bright days have ${ids.length > 1 ? "2 free seats" : "a free seat"}. Tap another day to see why not.`}</T>
      ) : (
        <Card tone="careful">
          <T v="bold">{ids.length > 1 ? "No day fits both." : `No free day fits ${first(name)}.`}</T>
          <Beside min={9}>
            {ids.length > 1 ? <Quiet onPress={() => setBoth(false)}>{`Move only ${first(name)}`}</Quiet> : null}
          </Beside>
        </Card>
      )}
      {halves.length > 1 && h ? <Segmented label="Morning or evening" items={halves.map((x) => HALF[x])} on={halves.indexOf(h)} onChange={(i) => setHalf(halves[i] ?? null)} /> : null}
      {bends ? <Notice tone="careful">{bends}</Notice> : null}
      <Button onPress={run} off={date && h ? false : "Choose a day"} testID="move-go">
        {!date || !h ? "Move" : bends ? "Move anyway" : `${ids.length > 1 ? "Both" : first(name)} to ${short(date)}`}
      </Button>
    </>
  );
}

/* ------------------------------------------------------- who came */

function MarkCame({ open: on, close, s }: Base & { s: Session }) {
  const people = s.visits.filter((v) => v.mark !== "leave");
  const leave = s.visits.filter((v) => v.mark === "leave");
  const [came, setCame] = React.useState(() => people.filter((v) => v.mark !== "absent" && (!v.notThere || v.papers === "accepted")).map((v) => v.userId));
  const absent = people.filter((v) => !came.includes(v.userId));
  const go = () => {
    close();
    act({ policy: "opd.mark", word: `${came.length} came`, note: absent.length ? `${list(absent.map((v) => first(v.name)))} did not` : "Now they send their papers", run: () => opd.markDay(s.id, absent.map((v) => v.userId), true), changes: "opd.markAbsent" });
  };
  return (
    <Panel
      open={on}
      onClose={close}
      title="Who did not come?"
      testID="sheet-mark"
      foot={
        <>
          <T v="small">It counts when you accept the case papers.</T>
          <Button icon="check" onPress={go} testID="mark-done">{`Done, ${came.length} came`}</Button>
        </>
      }
    >
      <Ticks testID="mark" items={people.map((v) => ({ id: v.userId, title: v.name, /* Counted cases are taken back from the name, where he is asked first. */ off: v.papers === "accepted", sub: v.papers === "accepted" ? "Papers are accepted" : v.reached ? `Reached ${clock(v.reached)}${v.left ? `, left ${clock(v.left.at)}` : ""}` : v.notThere ? "Says: I did not go" : "Did not tap reached", lead: <Face name={v.name} photo={v.photo} size={36} /> }))} on={came} onChange={setCame} />
      {leave.map((v) => (
        <Row key={v.id} lead={<Face name={v.name} photo={v.photo} size={36} />} title={v.name} sub="On leave" flat />
      ))}
    </Panel>
  );
}

/* ------------------------------------------------------------- cancel */

function Cancel({ open: on, close, s }: Base & { s: Session }) {
  const q = useSeats(on);
  const today = todayOf(useClock());
  const people = coming(s);
  const [why, setWhy] = React.useState("");
  const [give, setGive] = React.useState(true);
  const days = q.data ? newDays(people.map((v) => v.userId), q.data, today, s.date) : {};
  const none = q.data ? people.filter((v) => !days[v.userId]) : [];
  const n = people.length;
  const go = async () => {
    const ok = await sure({ policy: "opd.cancel", asked: true, button: true, word: `${weekday(s.date)} ${s.half} is cancelled`, note: n ? `${n} are told${give ? ", each with a new day" : ""}` : undefined, run: () => opd.cancel(s, why.trim(), give ? days : {}), changes: "opd.cancel" });
    if (ok) close();
    return ok;
  };
  return (
    <Panel
      open={on}
      onClose={close}
      title={`Cancel ${weekday(s.date)} ${s.half}?`}
      testID="sheet-cancel"
      foot={
        <Button tone="problem" onPress={go} off={give && n > 0 && !q.data ? "Looking for new days" : false} testID="cancel-go">
          {n ? `Cancel and tell ${n}` : "Cancel this OPD"}
        </Button>
      }
    >
      {n ? <T>{`${count(n, "student comes", "students come")}. ${n === 1 ? "They are" : "All are"} told at once, with a sound.`}</T> : <T>Nobody comes that day yet.</T>}
      <Field label="Why" hint="The doctor is away" value={why} onChange={setWhy} max={120} testID="cancel-why" />
      {n ? (
        <>
          <Row title="Give each the next free day" sub="You see it here first" end={<Toggle on={give} onChange={setGive} label="Give each the next free day" />} grow={false} />
          {give ? (
            q.data ? (
              <Card pad={false} gap={0}>
                {people.map((v) => (
                  <Row key={v.id} flat lead={<Face name={v.name} photo={v.photo} size={36} />} title={v.name} sub={days[v.userId] ? slotWords(days[v.userId]!) : "No free day found. You give one later"} />
                ))}
              </Card>
            ) : q.isError ? (
              <Notice tone="careful" word="Try again" onPress={() => void q.refetch()}>The free days did not load.</Notice>
            ) : (
              <Skeleton kind="rows" n={Math.min(3, n)} />
            )
          ) : null}
          {give && none.length ? null : !give ? <T v="small">They stand under Requests until you give them a day.</T> : null}
        </>
      ) : null}
    </Panel>
  );
}

/* ------------------------------------------------------------ message */

export const READY = ["Please come 15 minutes early.", "The room changed. Ask at the front desk.", "Please bring your case sheet."];
function Message({ open: on, close, to, s }: Base & { to: { id: string; name: string }[]; s?: Session }) {
  const [out, setOut] = React.useState<string[]>([]);
  const keep = `opd:${s?.id ?? to.map((x) => x.id).join()}`;
  const [words, setWords] = React.useState("");
  const [email, setEmail] = React.useState(false);
  const who = to.filter((t) => !out.includes(t.id));
  const go = async () => {
    const ok = await send(() => opd.message(who.map((x) => x.id), words.trim(), email), "message.send");
    if (ok) {
      forgetField(keep);
      close();
    }
    return ok;
  };
  return (
    <Panel
      open={on}
      onClose={close}
      title={to.length === 1 ? `Message ${first(to[0]!.name)}` : `Message these ${who.length}`}
      testID="sheet-message"
      foot={
        <Button icon="send" needsNet done="Sent" onPress={go} off={!who.length ? "Choose somebody" : !words.trim() ? "Write something first" : false} testID="message-send">
          {who.length === 1 ? `Send to ${first(who[0]!.name)}` : `Send to ${who.length}`}
        </Button>
      }
    >
      {to.length > 1 ? <Chips items={who.map((x) => ({ id: x.id, title: first(x.name) }))} onRemove={(id) => setOut([...out, id])} testID="message-to" /> : null}
      <Field bare label="Your message" hint="Your message" lines={3} value={words} onChange={setWords} keep={keep} testID="message-words" />
      {words ? null : READY.map((r) => (
        <Quiet key={r} onPress={() => setWords(r)}>
          {r}
        </Quiet>
      ))}
      <Tick on={email} onPress={() => setEmail(!email)} title="Also by email" />
    </Panel>
  );
}

/* ------------------------------------------------------- one session */

function Menu({ open: on, close, set, s }: Base & { s: Session }) {
  const now = useClock();
  const m = momentOf(s, now, todayOf(now));
  const people = coming(s);
  const before = m === "coming" || m === "today";
  const share = async () => {
    try {
      await shareCsvFile(await opd.share(s.id));
      close();
    } catch (e) {
      say(messageOf(e));
    }
  };
  return (
    <Panel open={on} onClose={close} title={`${HALF[s.half]}, ${short(s.date)}`} testID="sheet-menu">
      <Options
        items={[
          ...(s.cancelled && m !== "over" ? [{ icon: "undo" as const, title: "Put it back on", sub: "Free seats, you fill them again", testID: "menu-back", onPress: () => { close(); void sure({ policy: "opd.putBack", ask: { title: "Put this OPD back on?", body: "The seats are free. You fill them again.", yes: "Put it back on" }, word: "The OPD is on again", run: () => opd.putBack(s), changes: "opd.cancel" }); } }] : []),
          ...(m === "over" || m === "running" ? [{ icon: "check" as const, title: "Mark who came", onPress: () => set({ is: "mark", s }), testID: "menu-mark" }] : []),
          ...(people.length ? [{ icon: "message" as const, title: people.length === 1 ? `Message ${first(people[0]!.name)}` : `Message these ${people.length}`, onPress: () => set({ is: "message", to: people.map((v) => ({ id: v.userId, name: v.name })), s }), testID: "menu-message" }] : []),
          ...(before && !s.cancelled ? [
            ...(CAN.bring ? [{ icon: "bag" as const, title: "What to bring this day", sub: s.bring ?? "Only the usual list", onPress: () => set({ is: "bring", s }), testID: "menu-bring" }] : []),
            { icon: "clock" as const, title: "Change the time", sub: span(s), onPress: () => set({ is: "time", s }), testID: "menu-time" },
            ...(CAN.oneDaySeats ? [{ icon: "seat" as const, title: "Change the seats", sub: count(s.seats, "seat"), onPress: () => set({ is: "seats", s }), testID: "menu-seats" }] : []),
          ] : []),
          { icon: "share", title: "Share the list", sub: "A file with names, cases and times", onPress: () => void share(), testID: "menu-share" },
          ...(m !== "over" && !s.cancelled ? [{ icon: "cross" as const, tone: "problem" as const, title: "Cancel this OPD", onPress: () => set({ is: "cancel", s }), testID: "menu-cancel" }] : []),
        ]}
      />
    </Panel>
  );
}
function Seats({ open: on, close, s }: Base & { s: Session }) {
  const n = coming(s).length;
  const [seats, setSeats] = React.useState(s.seats);
  return (
    <Panel open={on} onClose={close} title="How many can come?" testID="sheet-seats" foot={<Button onPress={() => { close(); act({ policy: "opd.small", word: `${count(seats, "seat")} on ${short(s.date)}`, run: () => opd.setSeats(s, seats), changes: "opd.openDay" }); }} off={seats === s.seats ? "Change the number" : false} testID="seats-save">{`Set ${count(seats, "seat")}`}</Button>}>
      <Counter label="Seats" sub={`${n} come already. Only this day changes`} value={seats} min={Math.max(1, n)} max={12} onChange={setSeats} testID="seats" />
    </Panel>
  );
}
function Time({ open: on, close, s }: Base & { s: Session }) {
  const [a, setA] = React.useState(s.start);
  const [b, setB] = React.useState(s.end);
  const n = coming(s).length;
  const wrong = b <= a ? "The end is before the start" : a === s.start && b === s.end ? "Change a time" : false;
  return (
    <Panel open={on} onClose={close} title={`When is it on ${short(s.date)}?`} testID="sheet-time" foot={<Button off={wrong} onPress={async () => { const ok = await sure({ policy: "opd.time", asked: true, button: true, word: `${span({ start: a, end: b })} on ${short(s.date)}`, note: n ? `${n} are told` : undefined, run: () => opd.setTime(s.id, a, b), changes: "session.change" }); if (ok) close(); return ok; }} testID="time-save">{`Set ${span({ start: a, end: b })}`}</Button>}>
      <TimeField label="Starts at" value={a} onChange={setA} />
      <TimeField label="Ends at" value={b} onChange={setB} />
      <T v="small">Only this day changes. The usual times are in OPD settings.</T>
    </Panel>
  );
}
function Bring({ open: on, close, s }: Base & { s: Session }) {
  const [w, setW] = React.useState(s.bring ?? "");
  const go = async () => {
    const ok = await sure({ policy: "opd.save", button: true, word: w.trim() ? "They see it on their OPD day" : "Only the usual list", run: () => opd.setBring(s.id, w.trim()), changes: "opd.note" });
    if (ok) close();
    return ok;
  };
  return (
    <Panel open={on} onClose={close} title={`Also bring, ${short(s.date)}`} testID="sheet-bring" foot={<Button onPress={go} off={w.trim() === (s.bring ?? "") ? "Write something first" : false} testID="bring-save">Save</Button>}>
      <Field label="For this day only" help="It stands above the usual list." hint="A passport photo for the gate pass" lines={2} value={w} onChange={setW} testID="bring-words" />
      <Link onPress={() => { close(); open("/admin/opd/before"); }}>Change the usual list</Link>
    </Panel>
  );
}

/* -------------------------------------------------------- an extra day */

function OpenDay({ open: on, close, date }: Base & { date: string }) {
  const q = useSeats(on);
  const [half, setHalf] = React.useState<Half>("morning");
  const [seats, setSeats] = React.useState(4);
  const [ask, setAsk] = React.useState(CAN.askExtra);
  const behind = (q.data?.people ?? []).filter((p) => p.behind && !p.away.includes(date) && (p.asked === half || p.asked === "either" || !p.asked)).slice(0, 12);
  const [out, setOut] = React.useState<string[]>([]);
  const who = behind.filter((p) => !out.includes(p.id));
  const n = ask ? who.length : 0;
  const go = async () => {
    const ok = await sure({ policy: "opd.save", button: true, word: `${short(date)} is open`, note: n ? `${n} are asked: can you come?` : undefined, run: () => opd.openDay(date, half, seats, ask ? who.map((p) => p.id) : []), changes: "opd.openDay" });
    if (ok) close();
    return ok;
  };
  return (
    <Panel open={on} onClose={close} title={`Open ${short(date)}`} testID="sheet-open" foot={<Button onPress={go} testID="open-go">{n ? `Open it and ask ${n}` : "Open the day"}</Button>}>
      <Segmented label="Morning or evening" items={["Morning", "Evening"]} on={half === "morning" ? 0 : 1} onChange={(i) => setHalf(i ? "evening" : "morning")} />
      <Counter label="Seats" value={seats} min={1} max={12} onChange={setSeats} testID="open-seats" />
      {CAN.askExtra ? (
        <>
          <Row title="Ask those who are behind" sub="They say if they can. You give the seats" end={<Toggle on={ask} onChange={setAsk} label="Ask those who are behind" />} grow={false} />
          {ask && who.length ? <Chips items={who.map((p) => ({ id: p.id, title: first(p.name) }))} onRemove={(id) => setOut([...out, id])} /> : null}
          {ask && q.data && !behind.length ? <T v="small">{`Nobody is behind in the ${half}.`}</T> : null}
        </>
      ) : null}
    </Panel>
  );
}
