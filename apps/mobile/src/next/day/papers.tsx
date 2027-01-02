import { useLocalSearchParams } from "expo-router";
import * as React from "react";

import { useMyVisits } from "@/clinic/visit-upload";
import { EarlierDecisions } from "@/next/clinic/earlier";
import { useCases } from "@/next/clinic/data";
import { CaseRow } from "@/next/clinic/parts";
import { BlueCard, Button, Card, Empty, Facts, goBack, Group, Load, open, openTab, Row, Screen, Stack, T } from "@/next/kit";
import { casesBefore, caseStarts, caseWords, clock, dayLine, noCaseFact, opdOf, sendsNow, type OpdThing } from "./logic";
import { Arrived, ChangeFile, NoCaseActs, PapersBox, PapersButton, usePapers } from "./papers-box";
import { useDay } from "./use-day";

/** Send papers: one PDF for each case of one OPD day. Opened from a card, a notice or the cases page (`?day=`). */
export function SendPapers() {
  const { day } = useLocalSearchParams<{ day?: string }>();
  const d = useDay();
  const q = useMyVisits();
  const my = useCases();
  const [picked, setPicked] = React.useState<string | null>(null);
  const visits = q.data?.visits ?? [];
  const owed = visits.filter((v) => v.canSend && (v.state === "to_send" || v.state === "sent_back") && v.date <= d.now.today);
  const want = picked ?? day;
  const v = visits.find((x) => x.assignmentId === want || x.date === want) ?? owed.find((x) => x.state === "sent_back") ?? owed[0] ?? visits.find((x) => x.noCase && x.state === "waiting") ?? null;
  // Days too old for Today are still sent from here, so the day is made from the server's own list.
  const t: OpdThing | null = !v
    ? null
    : (d.list.find((x): x is OpdThing => x.kind === "opd" && x.id === v.assignmentId) ?? {
        ...(opdOf(d.list) ?? { place: null, partners: [] }),
        kind: "opd", key: v.assignmentId, id: v.assignmentId, date: v.date, start: v.start ?? "", end: v.end ?? "", sessionId: null, step: v.state === "sent_back" ? "back" : "papers", life: null, taps: false, leave: null, sent: v, pack: d.packs[v.assignmentId] ?? null, from: caseStarts(d.opd, visits, d.now.today).get(v.assignmentId) ?? casesBefore(visits, v.assignmentId, d.opd?.done ?? 0), write: [],
      } as OpdThing);
  const p = usePapers(d, t);
  const others = owed.filter((x) => x.assignmentId !== v?.assignmentId);
  // A notice about a case done outside our OPD opens this page too: those are sent from their own page.
  const outside = (my.cases?.list ?? []).filter((c) => c.record && (c.state === "back" || c.state === "send"));
  // Only some of the PDFs are wrong: the reason stands with their case.
  const wrong = t?.sent?.files?.some((f) => f.fix === false) ? t.sent.files.filter((f) => f.fix && f.note) : [];
  const editing = !!t && (t.step === "papers" || t.step === "back" || t.step === "going" || !!t.pack || sendsNow(t, d.now));
  const empty = !!t && !editing && !!t.sent?.noCase;
  const tooEarly = !!t && !editing && !t.sent?.cases && !empty;
  return (
    <Screen title="Send papers" back="/clinic/cases" onRefresh={() => Promise.all([d.refetch(), my.refetch()])} dock={!t || tooEarly ? undefined : editing ? <PapersButton t={t} p={p} /> : <Button onPress={() => openTab("/home")}>Back to Today</Button>} testID="send-papers">
      <Load q={q} what="your papers" skeleton="card">
        {(data) =>
          !data.ready ? (
            <Empty title="Not switched on yet">Your papers are sent from here when Kavya has set it up.</Empty>
          ) : (!t || tooEarly) && outside.length ? (
            <Group title="Cases done outside">
              {outside.map((c) => (
                <CaseRow key={c.n} c={c} today={my.today} />
              ))}
            </Group>
          ) : !t || tooEarly ? (
            <Empty title="Nothing to send" button="See my cases" onPress={() => open("/clinic/cases")}>
              After your OPD you send one PDF for each case from here.
            </Empty>
          ) : (
            <Stack>
              <T tone="soft">{`${dayLine(t.date)}${t.start ? `, ${clock(t.start)}` : ""}`}</T>
              {editing ? (
                <>
                  {t.step === "back" && t.sent?.note ? (
                    <Card tone="problem">
                      <T v="bold">Kavya sent it back</T>
                      {wrong.length ? wrong.map((f) => <T key={f.paperId}>{`Case ${t.from + (f.caseNo ?? 1)}: ${f.note}`}</T>) : <T>{t.sent.note}</T>}
                      {wrong.length ? <T v="small">The other PDFs of this day were fine. They stay.</T> : null}
                    </Card>
                  ) : null}
                  <PapersBox t={t} p={p} />
                  <EarlierDecisions list={t.sent?.earlier} />
                </>
              ) : empty ? (
                <BlueCard icon="clinic" kind="No case" big={t.sent?.state === "accepted" ? "Present" : "Sent"}>
                  {t.sent?.noCase?.note ? <T>{t.sent.noCase.note}</T> : null}
                  <Facts items={[noCaseFact(t)]} />
                  <NoCaseActs t={t} p={p} />
                </BlueCard>
              ) : (
                <BlueCard icon="paper" kind={caseWords(t.from, t.sent?.cases ?? 1)} big={t.sent?.state === "accepted" ? "Accepted" : "Sent"}>
                  <Facts items={[t.sent?.state === "accepted" ? { icon: "check", text: "Your day counts" } : { icon: "eye", text: "Kavya reads it, then it counts" }]} />
                  <ChangeFile t={t} />
                </BlueCard>
              )}
              {others.length ? (
                <Group title="Other days to send">
                  {others.map((x) => (
                    <Row key={x.assignmentId} icon="paper" title={dayLine(x.date)} sub={x.state === "sent_back" ? "Kavya sent it back" : "Papers are missing"} onPress={() => setPicked(x.assignmentId)} grow={false} testID={`other-${x.assignmentId}`} />
                  ))}
                </Group>
              ) : null}
              {outside.length ? (
                <Group title="Cases done outside">
                  {outside.map((c) => (
                    <CaseRow key={c.n} c={c} today={my.today} />
                  ))}
                </Group>
              ) : null}
            </Stack>
          )
        }
      </Load>
      <Arrived d={d} leave={(id) => (owed.some((x) => x.assignmentId !== id) ? null : () => goBack("/home"))} />
    </Screen>
  );
}
