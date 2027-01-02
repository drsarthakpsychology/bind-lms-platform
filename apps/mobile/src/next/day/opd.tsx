import { useLocalSearchParams } from "expo-router";
import * as React from "react";
import { View } from "react-native";

import { openLink } from "@/lib/open";
import { dayCalls } from "@/next/api/day";
import { changed } from "@/next/connections";
import { Avatar, Badge, Beside, BlueCard, Button, Card, Dots, Empty, Facts, goBack, Huge, Link, Lines, Load, open, openTab, PathSteps, Quiet, Row, say, Screen, Skeleton, Stack, T, Tick, type Fact, type PathStep } from "@/next/kit";
import { useActs, useRead } from "./acts";
import { WhatIsOpd } from "@/next/clinic/what-is-opd";
import { back, cantComeHref, caseWords, clock, clockAt, dayLine, dueWord, first, noCaseFact, onWord, opdFace, opdOf, reachFact, reflectionHref, seen, type OpdThing, span } from "./logic";
import { pack, setOnWay } from "./local";
import { Arrived, ChangeFile, NoCaseActs, PapersBox, PapersButton, usePapers } from "./papers-box";
import { useDay, type Day } from "./use-day";

/** The way of one OPD day: get ready, on the way, at the OPD, send papers, reflection. One step is open, the blue one. */
export function OpdDay() {
  const { day, first: again } = useLocalSearchParams<{ day?: string; first?: string }>();
  const d = useDay();
  const t = opdOf(d.list, day);
  const p = usePapers(d, t);
  const acts = useActs(d, () => openTab("/home"));
  const read = useRead(t);
  const [closed, setClosed] = React.useState(false);
  const info = d.info?.ready ? d.info : null;
  const hello = info?.first && !closed && (again === "1" || (info.first.show && t?.step === "ready"));
  if (d.missing)
    return (
      <Screen title="OPD day" back="/clinic" testID="opd-day">
        <Load q={d.missing as never} what="your OPD day" skeleton={<Stack><Skeleton kind="blue" n={1} /><Skeleton kind="rows" n={3} /></Stack>}>
          {() => null}
        </Load>
      </Screen>
    );
  if (hello)
    return (
      <First
        text={info!.first!.text}
        room={t?.place ?? null}
        steps={!!info!.steps.length}
        onDone={() => {
          setClosed(true);
          if (info!.first!.show) void dayCalls.firstSeen().then(() => changed("opd.pack"), () => undefined);
          if (again === "1" && !t) goBack("/clinic");
        }}
      />
    );
  if (!t)
    return (
      <Screen title="OPD day" back="/clinic" onRefresh={d.refetch} testID="opd-day">
        <Empty title="Your day comes here" button="See my month" onPress={() => open("/clinic/schedule")}>
          When Kavya has given you an OPD day, you find the way of the day here: what to bring, the room, and your papers.
        </Empty>
      </Screen>
    );
  const over = t.step === "cancelled" || t.step === "leave" || t.step === "notgone";
  const face = over ? opdFace(t, d.now, { way: d.local.way, packed: false, list: false, ...read }) : null;
  return (
    <Screen title="OPD day" under={newsOf(t, d)} back="/home" onRefresh={d.refetch} side={canAsk(t) ? <Dots testID="opd-more" items={[{ icon: "leave", title: "I can’t come", onPress: () => open(cantComeHref(t.date, t.sessionId)), testID: "cant-come" }]} /> : undefined} dock={dockOf({ d, t, p, acts, read })} aside={over ? undefined : <Mates t={t} today={d.now.today} />} testID="opd-day">
      {/* One part of the page: a panel that is closed leaves no empty space behind. */}
      <Stack>
        {(d.opd?.done ?? 0) > 0 ? null : <WhatIsOpd />}
        {face ? <BlueCard icon={t.step === "cancelled" ? "cross" : "clinic"} kind="OPD" lead={face.lead} big={face.big} tone={face.tone} facts={face.facts.map((f) => acts.fact(t, f))} /> : <Way d={d} t={t} p={p} acts={acts} />}
        {t.step === "cancelled" ? <Row icon="calendar" title="See my month" sub="Your other OPD days and sessions" to="/clinic/schedule" /> : null}
        {acts.panels}
        <Arrived d={d} />
      </Stack>
    </Screen>
  );
}

/** Before it begins, and while no answer is open. */
const canAsk = (t: OpdThing): boolean => (t.step === "ready" || t.step === "way") && t.leave?.status !== "pending";

/** The line under "OPD day": when it is, until you are there. After that the blue step says where you stand. */
function newsOf(t: OpdThing, d: Day): string | undefined {
  const when = `${t.date === d.now.today ? "Today" : up(onWord(t.date, d.now.today))} at ${clock(t.start)}`;
  return t.step === "ready" || t.step === "way" ? when : undefined;
}

type Acts = ReturnType<typeof useActs>;
type P = ReturnType<typeof usePapers>;
const AT: Partial<Record<OpdThing["step"], number>> = { ready: 0, way: 1, there: 2, "left?": 2, papers: 3, going: 3, back: 3, write: 4, done: 4 };

function Way({ d, t, p, acts }: { d: Day; t: OpdThing; p: P; acts: Acts }) {
  const { now, bring, local, info } = d;
  const [asked, setList] = React.useState<boolean | null>(null);
  const changing = !!t.pack && (t.step === "write" || t.step === "done");
  const at = changing ? 3 : (AT[t.step] ?? 0);
  const packed = bring.filter((b) => local.packed[t.date]?.includes(b));
  const today = t.date === now.today;
  // On the morning itself what is still to pack lies open under the way.
  const list = asked ?? (t.step === "way" && packed.length < bring.length && now.minute < minutes(t.start));
  const reach = reachFact(t, now);
  const reachLine: Fact | null = reach ? acts.fact(t, reach) : null;
  const late = t.life?.late;
  const lateFact: Fact | null = late ? acts.fact(t, { icon: "late", text: `Kavya knows, you come at ${clock(late.newTime)}`, undo: late.undoUntil && Date.parse(late.undoUntil) > now.ms ? "late" : undefined }) : null;
  const leaveFact: Fact | null = t.leave?.status === "pending" ? acts.fact(t, { icon: "leave", text: "Leave asked, no answer yet", undo: "leave" }) : t.leave?.status === "rejected" ? { icon: "cross", text: `Kavya said no to leave${t.leave.adminNote ? `. ${t.leave.adminNote}` : ""}` } : null;
  const facts = [lateFact, leaveFact].filter((x): x is Fact => !!x);
  const steps = info?.steps.length ? (
    <Quiet key="steps" tall icon="door" onPress={() => open("/clinic/steps")} testID="to-room">
      Steps to the room
    </Quiet>
  ) : null;
  const ticks = (
    <View style={{ gap: 6 }}>
      {bring.map((b) => (
        <Tick key={b} on={packed.includes(b)} title={b} sub={info?.onlyThisDay.includes(b) ? "Only for this day" : undefined} onPress={() => pack(t.date, b, !packed.includes(b))} testID={`pack-${b}`} />
      ))}
    </View>
  );
  const n = t.sent?.cases ?? 1;
  const cases = caseWords(t.from, n);
  const due = t.write[0]?.dueAt ?? null;

  const way: PathStep[] = [
    {
      id: "ready",
      icon: "bag",
      title: "Get ready",
      sub: at > 0 ? (bring.length ? (packed.length === bring.length ? "Everything is packed" : packed.length ? `${packed.length} of ${bring.length} things packed. Tap to see` : list ? "Not packed yet" : "Tap to see what to bring") : "Done") : undefined,
      lead: bring.length ? `${packed.length} of ${bring.length} things packed` : today ? undefined : `${dayLine(t.date)}, ${span(t.start, t.end)}`,
      body: (
        <View style={{ gap: 10 }}>
          {bring.length ? ticks : null}
          <Facts items={[t.place ? { icon: "door", text: t.place } : null, ...facts]} />
          {steps ? <Beside>{steps}</Beside> : null}
        </View>
      ),
    },
    {
      id: "way",
      icon: "map",
      title: "On the way",
      sub: at > 1 ? "Done" : `Leave by ${clock(back(t.start, local.way))}`,
      lead: now.minute < minutes(t.start) ? "Leave by" : "It started at",
      big: now.minute < minutes(t.start) ? clock(back(t.start, local.way)) : clock(t.start),
      body: (
        <View style={{ gap: 10 }}>
          {now.minute < minutes(t.start) ? <Link onPress={() => acts.askWay(t)} testID="way-long">{`${local.way} minutes from home. Change`}</Link> : null}
          <Facts items={[t.place ? { icon: "door", text: t.place } : null, ...facts]} />
          <Beside min={5.4}>
            {[
              t.taps && !late ? (
                <Quiet key="late" tall icon="late" onPress={() => acts.askLate(t)} testID="running-late">
                  I am running late
                </Quiet>
              ) : null,
              steps,
            ].filter(Boolean)}
          </Beside>
        </View>
      ),
    },
    {
      id: "opd",
      icon: "clinic",
      title: "At the OPD",
      sub: at > 2 ? [t.life?.reached ? `You reached at ${clockAt(t.life.reached.at)}` : null, t.life?.left ? `${t.life.reached ? "left" : "You left"} at ${clockAt(t.life.left.at)}` : null].filter(Boolean).join(", ") || "Done" : [t.place, t.partners[0] ? `with ${first(t.partners[0])}` : null].filter(Boolean).join(", ") || undefined,
      lead: t.step === "left?" ? (t.life?.reached ? `You reached at ${clockAt(t.life.reached.at)}` : `It was at ${clock(t.start)}`) : "You reached at",
      big: t.step === "left?" ? "Left?" : t.life?.reached ? clockAt(t.life.reached.at) : undefined,
      body: (
        <View style={{ gap: 10 }}>
          {t.step === "left?" ? (
            <>
              <T v="lead">When did you leave the OPD?</T>
              {reachLine ? <Facts items={[reachLine]} /> : null}
            </>
          ) : (
            <Facts items={[{ icon: "clock", text: `Until ${clock(t.end)}` }, t.life?.reached ? acts.fact(t, seen(t.life.reached, "reached", now, t.partners[0] ? `Kavya and ${first(t.partners[0])} see it` : "Kavya sees it")) : null, { icon: "paper", text: "The day counts when Kavya accepts your papers" }]} />
          )}
          {steps && t.step !== "left?" ? <Beside>{steps}</Beside> : null}
        </View>
      ),
    },
    {
      id: "papers",
      icon: "send",
      title: "Send papers",
      sub: at > 3 ? (t.sent?.noCase ? "No case that day" : t.sent?.state === "accepted" ? `${cases}, accepted` : `${cases}, Kavya reads ${n > 1 ? "them" : "it"}`) : "One PDF for each case",
      lead: t.step === "back" ? `Kavya sent it back: ${t.sent?.note || "look at it again"}` : "One PDF for each case",
      body: (
        <View style={{ gap: 10, marginTop: 4 }}>
          <PapersBox t={t} p={p} />
          {reachLine ? <Facts items={[reachLine]} /> : null}
          {t.life?.reached && !t.life.left && t.step === "papers" ? <Facts items={[acts.fact(t, { icon: "pin", text: `You reached at ${clockAt(t.life.reached.at)}`, undo: t.life.reached.undoUntil && Date.parse(t.life.reached.undoUntil) > now.ms ? "reached" : undefined })]} /> : null}
          {t.life?.left && t.step === "papers" ? <Facts items={[acts.fact(t, { icon: "leave", text: `You left at ${clockAt(t.life.left.at)}`, undo: t.life.left.undoUntil && Date.parse(t.life.left.undoUntil) > now.ms ? "left" : undefined })]} /> : null}
        </View>
      ),
    },
    {
      id: "done",
      icon: t.sent?.noCase && t.step === "done" ? "eye" : "pen",
      title: t.sent?.noCase && t.step === "done" ? (t.sent.state === "accepted" ? "Present" : "Kavya checks it") : t.step === "done" ? "All done" : "Reflection",
      sub: t.sent?.noCase ? "Then you are present" : "Three short answers, in the two days after",
      lead: t.step === "done" ? undefined : t.write[0]?.state === "late" ? "It was due" : "Due",
      big: t.sent?.noCase && t.step === "done" ? "No case" : t.step === "done" ? "Done" : t.write[0]?.state === "late" || !due ? "Late" : up(dueWord(due, now.today)),
      body: (
        <View style={{ gap: 10 }}>
          {t.sent?.noCase?.note ? <T>{t.sent.noCase.note}</T> : null}
          <Facts items={[t.sent?.noCase ? (t.sent.state === "accepted" ? noCaseFact(t) : null) : t.sent?.state === "accepted" ? { icon: "check", text: `${cases} ${n > 1 ? "are" : "is"} accepted` } : { icon: "send", text: `${cases} ${n > 1 ? "are" : "is"} sent, waiting for Kavya` }, t.write.length > 1 ? { icon: "pen", text: `${t.write.length} reflections to write` } : null, reachLine]} />
          <ChangeFile t={t} />
          <NoCaseActs t={t} p={p} />
        </View>
      ),
    },
  ];
  return (
    <Stack gap={8}>
      <PathSteps steps={way} now={at} onOpen={(id) => (id === "ready" && bring.length ? setList(!list) : undefined)} testID="way-of-day" />
      {list && at > 0 ? (
        <Card gap={10} testID="packed-list">
          <T v="h3">What to bring</T>
          {ticks}
        </Card>
      ) : null}
    </Stack>
  );
}
const minutes = (t: string): number => Number(t.slice(0, 2)) * 60 + Number(t.slice(3, 5));
const up = (t: string): string => t.charAt(0).toUpperCase() + t.slice(1);

/** The one button of the step. Nothing to do, no button: the arrow leads back. */
function dockOf({ d, t, p, acts, read }: { d: Day; t: OpdThing; p: P; acts: Acts; read: { read: string | null; canRead: boolean } }) {
  if (t.pack && t.step !== "going" && (t.step === "write" || t.step === "done")) return <PapersButton t={t} p={p} />;
  switch (t.step) {
    case "ready": {
      const all = d.bring.length > 0 && d.bring.every((b) => d.local.packed[t.date]?.includes(b));
      return t.date === d.now.today ? (
        <Button icon="map" onPress={() => setOnWay(t.date, true)} testID="opd-main">
          I am on the way
        </Button>
      ) : all ? (
        <Button icon="check" onPress={() => goBack("/home")} testID="opd-main">
          All packed
        </Button>
      ) : undefined;
    }
    case "way":
      return t.taps ? (
        <Button icon="pin" onPress={() => acts.run(t, { run: "reached" })} testID="opd-main">
          I have reached
        </Button>
      ) : undefined;
    case "there":
      return (
        <Button icon="leave" onPress={() => acts.run(t, { run: "left" })} testID="opd-main">
          I have left
        </Button>
      );
    case "left?":
      return (
        <Button icon="clock" onPress={() => acts.run(t, { run: "whenLeft" })} testID="opd-main">
          Choose the time
        </Button>
      );
    case "notgone":
      return (
        <Button icon="undo" onPress={() => acts.run(t, { run: "whenLeft" })} testID="opd-main">
          Change the answer
        </Button>
      );
    case "papers":
    case "back":
    case "going":
      return <PapersButton t={t} p={p} />;
    case "write":
      return (
        <Button icon="pen" onPress={() => open(reflectionHref(t.write[0]!.caseId))} testID="opd-main">
          Write reflection
        </Button>
      );
    case "cancelled":
      return read.canRead && !read.read ? (
        <Button icon="check" done="Thank you" onPress={() => acts.run(t, { run: "readCancel" })} testID="opd-main">
          I have read it
        </Button>
      ) : undefined;
    default:
      return undefined;
  }
}

/** Who comes with me: there already, late, and how to reach them. */
function Mates({ t, today }: { t: OpdThing; today: string }) {
  const live = t.life?.partners ?? [];
  const list = live.length ? live : t.partners.map((name) => ({ name, reachedAt: null, late: null, phone: null }));
  if (!list.length) return null;
  return (
    <Stack>
      {list.map((p) => {
        const name = first(p.name);
        const state = p.reachedAt ? `Reached at ${clockAt(p.reachedAt)}` : p.late ? `Late, comes at ${clock(p.late.newTime)}` : live.length && (t.step === "ready" || t.step === "way" || t.step === "there") && t.date === today ? "Not there yet" : t.date < today || t.step === "papers" || t.step === "write" || t.step === "done" ? "Your partner" : "Comes with you";
        const digits = p.phone?.replace(/\D/g, "") ?? "";
        const full = digits.length === 10 ? `91${digits}` : digits;
        return (
          <Card key={p.name} pad={false} testID="mate">
            <Row flat lead={<Avatar name={p.name} size={44} />} title={p.name} sub={p.late ? undefined : state} more={p.late ? <Badge tone="careful">{state}</Badge> : undefined} to="/clinic/partner" />
            {digits ? (
              <View style={{ paddingHorizontal: 12, paddingBottom: 12 }}>
                <Beside min={6.6}>
                  <Quiet icon="phone" onPress={() => void openLink(`tel:+${full}`)} label={`Call ${name}`}>
                    Call
                  </Quiet>
                  <Quiet icon="message" onPress={() => void openLink(`https://wa.me/${full}`)} label={`Write to ${name} on WhatsApp`}>
                    WhatsApp
                  </Quiet>
                </Beside>
              </View>
            ) : null}
          </Card>
        );
      })}
    </Stack>
  );
}

/** Before the very first OPD, once. Later it is found by search (the same page with `?first=1`). */
function First({ text, room, steps, onDone }: { text: string; room: string | null; steps: boolean; onDone: () => void }) {
  const lines = text.split(/\n+/).map((x) => x.trim()).filter(Boolean);
  return (
    <Screen
      title="Your first OPD"
      back="/home"
      dock={
        <Button onPress={() => { onDone(); say("You find this again with Search"); }} testID="first-done">
          I have read it
        </Button>
      }
      testID="opd-first"
    >
      <BlueCard icon="clinic" kind="Good to know" lead={room ?? undefined}>
        <Huge>{lines.length > 9 ? "Read" : `${lines.length} things`}</Huge>
      </BlueCard>
      <Card>
        <Lines items={lines} icon="check" />
      </Card>
      {steps ? <Row icon="door" title="Steps to the room" sub="With photos, from the gate" to="/clinic/steps" /> : null}
    </Screen>
  );
}
