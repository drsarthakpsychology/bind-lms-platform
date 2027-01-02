import * as React from "react";

import { CAN, opd, useAsks, useSeats, type Ask, type AskKind, type Asks } from "@/next/api/opd";
import { Badge, Beside, BlueCard, Button, Card, DateField, Empty, Facts, Field, FilterButton, Group, Load, Options, open, Panel, Picker, Quiet, Round, Row, Screen, Search, Showing, Stack, SwipeRow, T, Ticks, type Fact, type IconName } from "@/next/kit";
import { todayOf, useClock } from "./clock";
import { act, Face, INSIDE, lookOnly, sure, useBatchTop } from "./parts";
import { ago, first, plus, short, slotWords } from "./words";

const KIND: Record<AskKind, { word: string; icon: IconName }> = {
  opdLeave: { word: "OPD leave", icon: "leave" },
  leave: { word: "Leave", icon: "leave" },
  early: { word: "Leaving early", icon: "door" },
  day: { word: "Another day", icon: "calendar" },
  half: { word: "Morning or evening", icon: "sun" },
  online: { word: "Join online", icon: "video" },
  away: { word: "Away for some days", icon: "bag" },
  today: { word: "Cannot come today", icon: "late" },
};
const NOS = ["Too late to change", "No seat is free", "You have no leave left"];

const answer = (a: Ask, yes: boolean, o: { note?: string; both?: boolean } = {}) =>
  act({
    policy: "opd.answer",
    word: yes ? `Yes to ${first(a.name)}` : `No to ${first(a.name)}`,
    note: yes && a.partner && !o.both && CAN.askDetails ? `${first(a.partner.name)} is asked: come alone, or move too` : `${first(a.name)} is told`,
    run: () => opd.answer(a, yes, o),
    changes: yes ? (a.kind === "online" ? "online.approve" : "leave.approve") : a.kind === "online" ? "online.decline" : "leave.decline",
  });

/** Everything students ask for, and the days somebody lost. */
export function RequestsPage() {
  const q = useAsks();
  const top = useBatchTop();
  const [find, setFind] = React.useState("");
  const [kinds, setKinds] = React.useState<string[]>([]);
  const [wish, setWish] = React.useState<string[]>([]);
  const [panel, setPanel] = React.useState<"filter" | "more" | "away" | null>(null);
  const [no, setNo] = React.useState<Ask | null>(null);
  const [showDone, setShowDone] = React.useState(false);
  const [shown, setShown] = React.useState(20);
  const [old, setOld] = React.useState(40);
  const d = q.data;
  const f = find.trim().toLowerCase();
  const fits = (a: Ask) => (!f || a.name.toLowerCase().includes(f)) && (!kinds.length || kinds.includes(a.kind));
  const waiting = (d?.waiting ?? []).filter(fits);
  const need = kinds.length ? [] : (d?.needDay ?? []).filter((n) => !f || n.name.toLowerCase().includes(f));
  const done = (d?.answered ?? []).filter(fits);
  const n = (d?.waiting.length ?? 0) + (d?.needDay.length ?? 0);
  const can = top.canWrite;
  return (
    <>
      <Screen
        title="Requests"
        under={!d ? undefined : n === 0 ? "Nobody is waiting" : n === 1 ? "1 waits for you" : `${n} wait for you`}
        over={top.over}
        onOver={top.onOver}
        back="/admin/opd"
        side={can ? <Round icon="more" label="More" onPress={() => setPanel("more")} testID="requests-more" /> : undefined}
        onRefresh={() => q.refetch()}
        testID="page-requests"
      >
        {lookOnly(top.o)}
        <Load q={q} skeleton="card" what="the requests">
          {() => (
            <>
              {n > 4 || f || kinds.length || showDone ? <Search value={find} onChange={setFind} side={<FilterButton on={kinds.length} onPress={() => { setWish(kinds); setPanel("filter"); }} />} /> : null}
              {kinds.length ? <Showing onClear={() => setKinds([])}>{`Showing ${kinds.map((k) => KIND[k as AskKind].word.toLowerCase()).join(", ")}, ${waiting.length}`}</Showing> : null}
              {need[0] && !f ? <NeedCard n={need[0]} can={can} /> : null}
              {need.slice(f ? 0 : 1).map((x) => <NeedRow key={x.userId} n={x} can={can} />)}
              {waiting.slice(0, shown).map((a, i) => <AskCard key={a.id} a={a} can={can} blue={i === 0 && !need.length && !f} onNo={() => setNo(a)} />)}
              {waiting.length > shown ? <Row icon="down" title={`Show ${waiting.length - shown} more`} onPress={() => setShown(shown + 20)} /> : null}
              {!need.length && !waiting.length ? f || kinds.length ? <T tone="soft">Nothing waits here with this search.</T> : <Empty title="Nobody is waiting">Leave and day changes come here.</Empty> : null}
              {done.length ? (
                <Group title="Answered">
                  {showDone || f ? <>{done.slice(0, old).map((a) => <DoneRow key={a.id} a={a} can={can} />)}{done.length > old ? <Row icon="down" title={`Show ${done.length - old} more`} onPress={() => setOld(old + 40)} testID="requests-older" /> : null}</> : <Row icon="check" title={`${done.length} answered`} sub="See them, or change an answer" onPress={() => setShowDone(true)} testID="requests-answered" />}
                </Group>
              ) : null}
            </>
          )}
        </Load>
      </Screen>
      {top.panel}
      <NoPanel a={no} close={() => setNo(null)} />
      <Panel open={panel === "filter"} onClose={() => setPanel(null)} title="Show only" foot={<Button onPress={() => { setKinds(wish); setPanel(null); }}>Show</Button>}>
        <Ticks items={(Object.keys(KIND) as AskKind[]).filter((k) => (d ? [...d.waiting, ...d.answered] : []).some((a) => a.kind === k)).map((k) => ({ id: k, title: KIND[k].word }))} on={wish} onChange={setWish} />
      </Panel>
      <Panel open={panel === "more"} onClose={() => setPanel(null)} title="More">
        <Options items={[{ icon: "bag", title: "Mark somebody as away", sub: "Their OPD days in that time become free", onPress: () => setPanel("away"), testID: "requests-away" }, { icon: "video", title: "Count students as online", sub: "For one class or discussion", onPress: () => { setPanel(null); open("/admin/sessions/online"); } }]} />
      </Panel>
      <AwayPanel open={panel === "away"} close={() => setPanel(null)} />
    </>
  );
}

function NeedCard({ n, can }: { n: Asks["needDay"][number]; can: boolean }) {
  const name = first(n.name);
  return (
    <BlueCard testID={`need-${n.userId}`} icon="calendar" kind="Needs an OPD day" lead={n.name} big={n.suggest ? short(n.suggest.date) : name} facts={[n.lost.length ? { icon: "info", text: `Lost ${n.lost.map(short).join(", ")}` } : null, n.suggest ? { icon: "seat", text: `Free that ${n.suggest.half}` } : null]}>
      {can ? (
        <>
          {n.suggest ? <Button icon="check" onPress={() => give(n)} testID="need-give">{`Give it to ${name}`}</Button> : null}
          <Quiet icon="calendar" onPress={() => open(`/admin/opd/seat?who=${n.userId}`)} testID="need-other">Another day</Quiet>
        </>
      ) : null}
    </BlueCard>
  );
}
const give = (n: Asks["needDay"][number]) => n.suggest && act({ policy: "opd.give", word: `${first(n.name)} comes ${short(n.suggest.date)}`, note: `${first(n.name)} is told`, run: () => opd.give([n.userId], n.suggest!), changes: "opd.giveSeat" });
function NeedRow({ n, can }: { n: Asks["needDay"][number]; can: boolean }) {
  return <Row lead={<Face name={n.name} photo={n.photo} />} title={n.name} sub={n.lost.length ? `Lost ${n.lost.map(short).join(", ")}` : n.suggest ? undefined : "No OPD day is planned"} more={n.suggest ? <T v="small" tone="word">{`Free: ${slotWords(n.suggest)}`}</T> : undefined} end={can ? <Quiet onPress={() => (n.suggest ? give(n) : open(`/admin/opd/seat?who=${n.userId}`))} label={`Give ${first(n.name)} a day`}>Give</Quiet> : undefined} to={`/admin/opd/seat?who=${n.userId}`} testID={`need-${n.userId}`} />;
}

/** One ask: who, what, why, what the rule says and what a yes does. Used in Today too. */
export function AskCard({ a, can, blue, onNo }: { a: Ask; can: boolean; blue?: boolean; onNo: () => void }) {
  const now = useClock();
  const mate = a.partner ? first(a.partner.name) : null;
  const facts: (Fact | null)[] = [
    a.reason ? { icon: "message", text: a.reason } : null,
    a.uses ? { icon: a.uses.over ? "warn" : "info", tone: a.uses.over && !blue ? "careful" : undefined, text: a.uses.over ? "This is more leave than allowed" : `Uses ${a.uses.n} leave, ${a.uses.left ? `${a.uses.left} left` : "none left"}` } : null,
    a.then ? { icon: "next", text: `Yes ${a.then}` } : null,
    mate ? { icon: "people", text: CAN.askDetails ? `${mate} travels along and is asked: come alone, or move too` : `${mate} travels along and moves too` } : null,
  ];
  const buttons = can ? (
    <>
      <Beside min={7} grow={[3, 2]}>
        <Button icon="check" soft={!blue} onPress={() => answer(a, true)} testID={`yes-${a.id}`}>
          Yes
        </Button>
        <Quiet onPress={onNo} testID={`no-${a.id}`}>No</Quiet>
      </Beside>
      {mate && CAN.askDetails ? <Quiet icon="people" onPress={() => answer(a, true, { both: true })} testID={`both-${a.id}`}>{`Yes, and ${mate} moves too`}</Quiet> : null}
    </>
  ) : null;
  if (blue)
    return (
      <BlueCard testID={`ask-${a.id}`} icon={KIND[a.kind].icon} kind={KIND[a.kind].word} title={a.name} lead={`${a.what.charAt(0).toUpperCase()}${a.what.slice(1)}`} facts={facts}>
        {buttons}
      </BlueCard>
    );
  const card = (
    <Card testID={`ask-${a.id}`} pad={false} gap={0}>
      <Row flat lead={<Face name={a.name} photo={a.photo} />} title={a.name} sub={`${KIND[a.kind].word}, asked ${ago(a.at, now)}`} to={`/admin/student/${a.userId}`} />
      <Stack gap={10} style={INSIDE}>
      <T v="bold">{`${a.what.charAt(0).toUpperCase()}${a.what.slice(1)}`}</T>
      <Facts items={facts} />
      {buttons}
      </Stack>
    </Card>
  );
  return can ? (
    <SwipeRow noDots yes={{ word: "Yes", run: () => answer(a, true) }} more={{ word: "No", run: onNo }}>
      {card}
    </SwipeRow>
  ) : (
    card
  );
}

function DoneRow({ a, can }: { a: Ask; can: boolean }) {
  const yes = a.status === "yes";
  return (
    <Row
      lead={<Face name={a.name} photo={a.photo} />}
      title={a.name}
      sub={a.what}
      more={<Badge tone={yes ? "good" : "plain"} icon={yes ? "check" : "cross"}>{yes ? "Yes" : `No${a.answer ? `: ${a.answer}` : ""}`}</Badge>}
      end={can ? <Quiet onPress={() => void sure({ policy: "opd.changeAnswer", ask: { title: `Take back the answer to ${first(a.name)}?`, body: `${first(a.name)} waits again and is told. The days go back if they are still free.`, yes: "Take it back" }, word: `${first(a.name)} waits again`, run: () => opd.reopen(a), changes: "leave.approve" })} label={`Change the answer to ${first(a.name)}`}>Change</Quiet> : undefined}
      testID={`done-${a.id}`}
    />
  );
}

export function NoPanel({ a, close }: { a: Ask | null; close: () => void }) {
  const [last, setLast] = React.useState<Ask | null>(null);
  /** Null: not his own words. */
  const [own, setOwn] = React.useState<string | null>(null);
  if (a && a !== last) {
    setLast(a);
    setOwn(null);
  }
  const x = a ?? last;
  if (!x) return null;
  const say = (note: string) => {
    close();
    answer(x, false, { note });
  };
  return (
    <Panel open={!!a} onClose={close} title={`Why not, for ${first(x.name)}?`} testID="sheet-no" foot={own !== null ? <Button off={own.trim() ? false : "Write the reason"} onPress={() => say(own.trim())} testID="no-go">Say no</Button> : undefined}>
      {own === null ? <T tone="soft">{`Tap a reason. ${first(x.name)} reads it, and you can undo it.`}</T> : null}
      {NOS.map((r, i) => <Row key={r} title={r} icon="message" onPress={() => say(r)} testID={`no-${i}`} />)}
      {own === null ? <Row title="My own words" icon="pen" onPress={() => setOwn("")} testID={`no-${NOS.length}`} /> : <Field bare label="The reason" hint={`${first(x.name)} reads this`} lines={2} value={own} onChange={setOwn} auto />}
    </Panel>
  );
}

function AwayPanel({ open: on, close }: { open: boolean; close: () => void }) {
  const q = useSeats(on);
  const today = todayOf(useClock());
  const [who, setWho] = React.useState<string | null>(null);
  const [a, setA] = React.useState<string | null>(null);
  const [b, setB] = React.useState<string | null>(null);
  const [why, setWhy] = React.useState("");
  const p = q.data?.people.find((x) => x.id === who);
  const lost = p && a && b ? p.days.filter((d) => d.date >= a && d.date <= b) : [];
  const off = !p ? "Choose a student" : !a || !b ? "Choose the days" : b < a ? "The end is before the start" : false;
  return (
    <Panel open={on} onClose={close} title="Who is away?" testID="sheet-away" foot={<Button off={off} onPress={async () => { if (!p || !a || !b) return false; const ok = await sure({ policy: "opd.away", button: true, word: `${first(p.name)} is away till ${short(b)}`, note: lost.length ? "They need new days then" : undefined, run: () => opd.setAway(p.id, a, b, why.trim()), changes: "leave.approve" }); if (ok) close(); return ok; }} testID="away-go">{p ? `Mark ${first(p.name)} as away` : "Mark as away"}</Button>}>
      <Picker label="Student" value={who} options={(q.data?.people ?? []).map((x) => ({ id: x.id, title: x.name, sub: x.days[0] ? `Next OPD ${short(x.days[0].date)}` : "No day planned" }))} onChange={setWho} empty="Choose a student" testID="away-who" />
      <DateField label="From" value={a} onChange={(d) => { setA(d); if (!b || b < d) setB(d); }} from={today} to={plus(today, 180)} testID="away-from" />
      <DateField label="Until" value={b} onChange={setB} from={a ?? today} to={plus(today, 180)} testID="away-to" />
      <Field label="Why" value={why} onChange={setWhy} hint="Exams" max={120} />
      {lost.length ? <T tone="careful" v="bold">{`These OPD days become free: ${lost.map((d) => short(d.date)).join(", ")}`}</T> : null}
    </Panel>
  );
}
