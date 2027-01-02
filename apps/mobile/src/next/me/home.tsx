import * as React from "react";

import type { Me } from "@/api/contract";
import { useMe } from "@/api/queries";
import { stateWords, KIND_TITLE } from "@/course-end/words";
import { addDays, todayIST } from "@/clinic/logic";
import { journal, journalOpen } from "@/journal/store";
import { useSunday, can } from "@/next/api/me";
import { useUpdateNotice } from "@/next/frame/update";
import { Beside, BlueCard, ErrorBox, Group, Notice, open, Round, Row, Screen, Skeleton, Stack, Under, Waiting, type Fact } from "@/next/kit";
import { MyFace } from "./character";
import { letterLine, roadTitle } from "./journey";
import { Door } from "./parts";
import { Road } from "./road";
import { useMyWords } from "@/next/api/website";
import { WordsAsk } from "./my-words";
import { useRoad } from "./use-road";
import { dayMonth, many } from "./words";

/** Who you are, in one line, with the small way to Settings. */
export function Who({ me }: { me: Me | undefined }) {
  const name = me?.name ?? me?.email ?? "You";
  const sub = (me?.cohorts ?? []).map((x) => x.name).join(", ") || me?.rollNumber;
  return <Row lead={<MyFace name={name} size={52} plain={!!me?.access?.lecturesOnly} />} title={name} sub={sub || undefined} to="/details" testID="me-details" end={<Round icon="settings" label="Settings" onPress={() => open("/settings")} testID="me-settings" />} />;
}

/** Me: the road first, then the few things that are only yours, then what VIBHA gives you. */
export function MePage() {
  const { me, q, road, stamps, achievements, asks, refresh } = useRoad();
  const again = useMe().refetch;
  const waiting = !!me?.startsOn;
  const update = useUpdateNotice();
  const sunday = useSunday().data;
  const words = useMyWords().data;
  const writes = journalOpen(me?.access);
  const unsent = journal.state.use((s) => (s.owner === me?.id ? s.entries.length : 0));
  const earned = achievements.data?.earned.filter((c) => c.status === "issued") ?? [];
  const certs = earned.filter((c) => c.type === "certificate").length;
  const badges = earned.length - certs;
  const ask = letterLine(asks?.items ?? []);
  const showCerts = me?.access?.can?.achievements !== false;
  const owed = road?.missing.find((x) => x.id === "reflections" && !x.met);
  const facts: (Fact | null)[] = road
    ? [
        road.from ? { icon: "sun", text: `First day ${dayMonth(road.from)}` } : null,
        road.certificate ? { icon: "certificate", text: `Certificate of ${dayMonth(road.certificate.issuedAt)}` } : owed ? { icon: "pen", text: owed.late ? `${owed.title}, late` : owed.title } : null,
      ]
    : [];
  const letters = <Row icon="paper" title="Letters" sub={ask ? `${KIND_TITLE[ask.kind]}: ${ask.status === "declined" ? "not this time. See why" : stateWords(ask).word.toLowerCase()}` : "Ask for a letter or a copy of your data"} to="/requests" testID="me-requests" />;
  // The note is for the weekend and the start of the week. Later it is a row like the others.
  const fresh = sunday ? sunday.to >= addDays(todayIST(), -2) : false;

  if (waiting)
    return (
      <Screen title="Me" under={`You start on ${dayMonth(me?.startsOn)}`} onRefresh={() => again()} testID="me">
        {update}
        <Who me={me} />
        <Row icon="help" title="Help" sub="Message Kavya, or find an answer" to="/help" testID="me-help" />
        <Row icon="heart" title="Care" sub="Breathe, or check how you are" to="/care" testID="me-care" />
      </Screen>
    );
  return (
    <Screen title="Me" under={road ? roadTitle(road) : undefined} onRefresh={() => Promise.all([refresh(), again()])} testID="me">
      {update}
      <Who me={me} />
      {road ? (
        <BlueCard icon="map" kind="My journey" facts={facts} to="/journey" testID="me-journey">
          <Road road={road} />
        </BlueCard>
      ) : q.isError ? (
        <ErrorBox what="your journey" error={q.error} onRetry={() => q.refetch()} />
      ) : (
        <Skeleton kind="blue" />
      )}
      {road?.finished && can.finish ? (
        <Notice icon="star" onPress={() => open("/finish")} testID="me-finish">
          Your last day. Kavya wrote you a line
        </Notice>
      ) : null}
      {fresh ? (
        <Row icon="mail" title="Your Sunday note" sub="What you did, and what is next" to="/sunday" testID="me-sunday" />
      ) : null}
      <Stack>
        <WordsAsk />
        <Beside min={8.4} gap={10}>
          {writes ? <Door icon="pen" title="Journal" sub="Only for you" to="/journal" testID="me-journal" /> : null}
          <Door icon="heart" tone="good" title="Care" sub="Breathe, check in" to="/care" testID="me-care" />
        </Beside>
      </Stack>
      {unsent ? <Waiting>{`${many(unsent, "journal entry", "journal entries")} waiting for internet`}</Waiting> : null}
      <Group title="From VIBHA">
        {showCerts ? <Row icon="certificate" title="Certificates and badges" sub={certs || badges ? [certs ? many(certs, "certificate") : null, badges ? many(badges, "badge") : null].filter(Boolean).join(", ") : "The first one comes sooner than you think"} to="/certificates" testID="me-certificates" /> : null}
        <Row icon="list" title="My record" sub={stamps ? `${many(stamps.hours.opd, "hour")} of OPD, ${many(stamps.sessions, "session")}` : "Cases, sessions and tests on one page"} to="/record" testID="me-record" />
        {ask ? letters : null}
        <Under sub={["Letters", "Saved", sunday && !fresh ? "The Sunday note" : null].filter((x) => x && !(ask && x === "Letters")).join(", ")} testID="me-more">
          {ask ? null : letters}
        <Row icon="star" title="Saved" to="/saved" testID="me-saved" />
        {words?.mine || (words?.open && !words.ask) ? <Row icon="message" title="My words about VIBHA" sub={words.mine ? (words.mine.shown ? "On the website" : "Read it, change it, take it back") : "Three questions, when you like"} to="/my-words" testID="me-words" /> : null}
        {sunday && !fresh ? <Row icon="mail" title="The Sunday note" sub={`Up to ${dayMonth(sunday.to)}`} to="/sunday" testID="me-sunday" /> : null}
        </Under>
      </Group>
      <Row icon="help" title="Help" sub="Message Kavya, book a call, find an answer" to="/help" testID="me-help" />
    </Screen>
  );
}
