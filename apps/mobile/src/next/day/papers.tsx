import { useLocalSearchParams } from "expo-router";
import * as React from "react";

import { useMyVisits } from "@/clinic/visit-upload";
import { BlueCard, Button, Card, Empty, Facts, goBack, Group, Load, open, openTab, Row, Screen, Stack, T } from "@/next/kit";
import { casesBefore, caseStarts, caseWords, clock, dayLine, opdOf, type OpdThing } from "./logic";
import { Arrived, ChangeFile, PapersBox, PapersButton, usePapers } from "./papers-box";
import { useDay } from "./use-day";

/** Send papers: one PDF for each case of one OPD day. Opened from a card, a notice or the cases page (`?day=`). */
export function SendPapers() {
  const { day } = useLocalSearchParams<{ day?: string }>();
  const d = useDay();
  const q = useMyVisits();
  const [picked, setPicked] = React.useState<string | null>(null);
  const visits = q.data?.visits ?? [];
  const owed = visits.filter((v) => v.canSend && (v.state === "to_send" || v.state === "sent_back") && v.date <= d.now.today);
  const want = picked ?? day;
  const v = visits.find((x) => x.assignmentId === want || x.date === want) ?? owed.find((x) => x.state === "sent_back") ?? owed[0] ?? null;
  // Days too old for Today are still sent from here, so the day is made from the server's own list.
  const t: OpdThing | null = !v
    ? null
    : (d.list.find((x): x is OpdThing => x.kind === "opd" && x.id === v.assignmentId) ?? {
        ...(opdOf(d.list) ?? { place: null, partners: [] }),
        kind: "opd", key: v.assignmentId, id: v.assignmentId, date: v.date, start: v.start ?? "", end: v.end ?? "", sessionId: null, step: v.state === "sent_back" ? "back" : "papers", life: null, taps: false, leave: null, sent: v, pack: d.packs[v.assignmentId] ?? null, from: caseStarts(d.opd, visits, d.now.today).get(v.assignmentId) ?? casesBefore(visits, v.assignmentId, d.opd?.done ?? 0), write: [],
      } as OpdThing);
  const p = usePapers(d, t);
  const others = owed.filter((x) => x.assignmentId !== v?.assignmentId);
  const editing = !!t && (t.step === "papers" || t.step === "back" || t.step === "going" || !!t.pack);
  const title = !t ? "Case papers" : t.step === "back" ? "Send a new PDF" : t.step === "going" ? (t.pack?.state === "sending" ? "Sending your papers" : "Your papers wait") : editing ? "Send your papers" : t.sent?.state === "accepted" ? "Papers accepted" : "Papers sent";
  const tooEarly = !!t && !editing && !t.sent?.cases;
  return (
    <Screen title={title} back="/clinic/cases" onRefresh={d.refetch} dock={!t || tooEarly ? undefined : editing ? <PapersButton t={t} p={p} /> : <Button onPress={() => openTab("/home")}>Back to Today</Button>} testID="send-papers">
      <Load q={q} what="your papers" skeleton="card">
        {(data) =>
          !data.ready ? (
            <Empty title="Not switched on yet">Your papers are sent from here when Kavya has set it up.</Empty>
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
                      <T>{t.sent.note}</T>
                    </Card>
                  ) : null}
                  <PapersBox t={t} p={p} />
                </>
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
            </Stack>
          )
        }
      </Load>
      <Arrived d={d} leave={(id) => (owed.some((x) => x.assignmentId !== id) ? null : () => goBack("/home"))} />
    </Screen>
  );
}
