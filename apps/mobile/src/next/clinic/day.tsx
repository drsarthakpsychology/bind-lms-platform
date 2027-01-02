import { useLocalSearchParams } from "expo-router";
import * as React from "react";

import { useMyTravel } from "@/clinic/travel";
import { openLink } from "@/lib/open";
import { Button, dayWords, Empty, ErrorBox, KeyValue, Notice, open, Quiet, Row, Screen, Skeleton, Stack, Card } from "@/next/kit";
import { clockOf, relDay } from "@/clinic/logic";
import { MissedButton } from "@/next/day/missed";
import { useDays, useEnded, useToday } from "./data";
import type { Thing } from "./logic";
import { ThingCard } from "./parts";
import { travelWords } from "./travel";

/** One day: everything on it, and what I can do about it. */
export function DayPage() {
  const { day: raw } = useLocalSearchParams<{ day: string }>();
  const day = typeof raw === "string" && /^\d{4}-\d{2}-\d{2}$/.test(raw) ? raw : null;
  const today = useToday();
  const at = day ?? today;
  const d = useDays(at, at);
  const { things } = d;
  // The one that is next is blue, the others wait.
  const blue = things.find((t) => !t.off && !t.over && t.state !== "leave" && t.state !== "came");
  const rel = relDay(at, today);
  const title = rel === "Today" || rel === "Tomorrow" || rel === "Yesterday" ? rel : dayWords(at);
  return (
    <Screen title={title} under={title === rel && title !== dayWords(at) ? dayWords(at) : undefined} back="/clinic/schedule" onRefresh={d.refetch} testID="clinic-day">
      {d.notes[at] ? <Notice>{d.notes[at]!}</Notice> : null}
      {d.failed && !things.length ? <ErrorBox what="this day" error={d.failed.error} onRetry={d.refetch} /> : null}
      {!d.ready && !things.length && !d.failed ? <Skeleton kind="card" /> : null}
      {things.map((t) => (
        <Stack key={t.id} gap={8}>
          <ThingCard t={t} today={today} blue={t === blue}>
            <Actions t={t} today={today} main={t === blue} />
          </ThingCard>
          {t.kind === "opd" ? <OpdMore t={t} /> : <Times t={t} />}
        </Stack>
      ))}
      {d.ready && !things.length ? (
        <Empty title="Nothing on this day" button="See my month" icon="calendar" onPress={() => open(`/clinic/schedule?day=${at}`)}>
          No OPD and no session.
        </Empty>
      ) : null}
    </Screen>
  );
}

function Actions({ t, today, main }: { t: Thing; today: string; main: boolean }) {
  const ended = useEnded();
  if (t.off) return null;
  const past = t.over;
  if (t.kind === "opd") {
    if (t.state === "leave" || t.state === "missed" || t.state === "came") return null;
    if (t.date === today && !past)
      return (
        <>
          <Button icon="map" soft={!main} onPress={() => open("/clinic/opd")} testID="go-opd-day">
            Open today’s OPD
          </Button>
          <Quiet icon="leave" onPress={() => open(`/clinic/cant-come?day=${t.date}&thing=${encodeURIComponent(t.id)}`)} testID="cant-come">
            I can’t come
          </Quiet>
        </>
      );
    if (past)
      return t.visit?.status === "sent" ? null : (
        <Button icon="send" onPress={() => open(`/clinic/papers?day=${encodeURIComponent(t.visit?.id ?? "")}`)} testID="go-papers">
          {t.visit?.back ? "Send again" : "Send papers"}
        </Button>
      );
  }
  if (t.kind !== "opd" && t.state === "missed") return <MissedButton recording={t.recording} />;
  if (past || t.state === "leave" || ended) return null;
  return (
    <>
      {t.kind !== "opd" && t.date === today ? (
        <Button icon={t.kind === "online" ? "video" : "people"} soft={!main} onPress={() => open(`/clinic/session/${encodeURIComponent(t.id)}`)} testID="go-session">
          Open this session
        </Button>
      ) : null}
      {t.kind === "online" && t.link && t.date !== today ? (
        <Quiet icon="link" onPress={() => void openLink(t.link!)} testID="go-link">
          See the link
        </Quiet>
      ) : null}
      <Quiet icon="leave" onPress={() => open(`/clinic/cant-come?day=${t.date}&thing=${encodeURIComponent(t.id)}`)} testID="cant-come">
        I can’t come
      </Quiet>
    </>
  );
}

/** With an OPD day come: who travels with me, and the way there and back. */
function OpdMore({ t }: { t: Thing }) {
  const travel = useMyTravel();
  if (t.off || t.over || t.state === "leave") return null;
  const item = travel.data?.items.find((i) => i.date === t.date);
  const known = travel.data?.ready && travel.data.days.some((d) => d.date === t.date);
  return (
    <>
      {t.with.length ? <Row icon="people" title={`${t.with[0]} comes with you`} sub="Call, WhatsApp, days together" to="/clinic/partner" testID="go-partner" /> : null}
      {known ? <Row icon="map" title={item?.filled ? "How you go home" : "Tell us how you go home"} sub={item?.filled ? travelWords(item) : "Time, day and guests. Half a minute."} to={`/clinic/travel?day=${t.date}`} testID="go-travel" /> : null}
    </>
  );
}
function Times({ t }: { t: Thing }) {
  if (!t.inAt && !t.outAt) return null;
  return (
    <Card>
      <KeyValue items={[...(t.inAt ? ([["You came in", clockOf(t.inAt)]] as [string, string][]) : []), ...(t.outAt ? ([["You left", clockOf(t.outAt)]] as [string, string][]) : [])]} />
    </Card>
  );
}
