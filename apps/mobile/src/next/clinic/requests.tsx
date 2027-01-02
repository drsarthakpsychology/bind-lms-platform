import { useLocalSearchParams, Redirect } from "expo-router";
import * as React from "react";

import { clinicCalls } from "@/clinic/api";
import { indiaDayOf, relDay } from "@/clinic/logic";
import { onlineCalls } from "@/clinic/online";
import { planCalls } from "@/clinic/plan-api";
import { roundCalls } from "@/clinic/rounds";
import { api } from "@/auth";
import { Button, Card, confirmed, Empty, Group, Load, open, Quiet, Screen, T, Tabs, Waiting, type Action } from "@/next/kit";
import { useAsks, useEnded, useNotSent, useToday } from "./data";
import { askWord, plural, type Ask } from "./logic";
import { Say } from "./parts";

/** What I asked Kavya for, and his answers. Each waiting one can be taken back. */
export function RequestsPage() {
  // Today's app opens the form here with a day; so do old notices.
  const { day } = useLocalSearchParams<{ day?: string }>();
  if (typeof day === "string" && day) return <Redirect href={`/clinic/cant-come?day=${encodeURIComponent(day)}`} />;
  return <Requests />;
}

const TAKE: Record<Ask["from"], (id: string) => Promise<unknown>> = {
  leave: (id) => clinicCalls.cancelLeave(id),
  online: (id) => onlineCalls.withdraw(id),
  away: (id) => planCalls.removeRange(id),
  change: (id) => roundCalls.withdrawChange(id),
  weekday: (id) => api.del(`/clinic/opd/day-request/${encodeURIComponent(id)}`),
};
const CHANGES: Record<Ask["from"], Action> = { leave: "leave.ask", online: "online.ask", away: "day.ask", change: "day.ask", weekday: "day.ask" };

function Requests() {
  const { q, asks, refetch } = useAsks();
  const today = useToday();
  const ended = useEnded();
  const notSent = useNotSent();
  const [gone, setGone] = React.useState<string[]>([]);
  const list = (asks ?? []).filter((a) => !gone.includes(a.id));
  const waiting = list.filter((a) => a.state === "waiting");
  const answered = list.filter((a) => a.state === "yes" || a.state === "no");
  const [picked, setPicked] = React.useState<string | null>(null);
  const tab = picked ?? (waiting.length || notSent.length || !answered.length ? "waiting" : "answered");
  // As the form counts it: what waits for an answer is not free any more.
  const left = q.data ? q.data.left - q.data.pending : 0;
  const takeBack = (a: Ask) =>
    void confirmed({
      policy: "request.takeBack",
      ask: { title: "Take it back?", body: `${a.title}. You can ask again.`, yes: "Take it back" },
      word: "Taken back",
      run: () => TAKE[a.from](a.id),
      changes: CHANGES[a.from],
    }).then((ok) => ok && setGone((g) => [...g, a.id]));
  const total = waiting.length + notSent.length;
  return (
    <Screen
      title={total ? `${plural(total, "request")} waiting` : "My requests"}
      under={q.data && !ended ? (left > 0 ? `${left} of ${q.data.allowance} leaves left` : "No leaves left. You can still ask.") : undefined}
      back="/clinic"
      onRefresh={refetch}
      testID="clinic-requests"
      dock={
        ended ? undefined : (
          <Button icon="leave" onPress={() => open("/clinic/cant-come")} testID="ask-new">
            I can’t come
          </Button>
        )
      }
    >
      {ended ? <T tone="soft">Your batch has ended, so nothing new can be asked. Your answers stay here.</T> : null}
      <Tabs items={[{ id: "waiting", title: "Waiting", count: total || undefined }, { id: "answered", title: "Answered" }]} on={tab} onChange={setPicked} />
      <Load q={q} skeleton="card" what="your requests">
        {() =>
          tab === "waiting" ? (
            <>
              {notSent.map((n) => (
                <Card key={n.id} testID="not-sent">
                  <T v="h2">{n.kind === "online" ? "Join online" : n.kind === "early" ? "Leave early" : "Leave"}</T>
                  <T tone="soft">{n.ids.length > 1 ? `${n.ids.length} days. ` : ""}It goes by itself when you are online.</T>
                  <Waiting />
                </Card>
              ))}
              {waiting.map((a) => (
                <AskCard key={a.id} a={a} today={today} onTake={() => takeBack(a)} />
              ))}
              {!total ? <Empty title="Nothing is waiting">What you ask for stands here until Kavya has decided.</Empty> : null}
            </>
          ) : answered.length ? (
            answered.map((a) => <AskCard key={a.id} a={a} today={today} onTake={() => takeBack(a)} />)
          ) : (
            <Empty title="No answers yet">Kavya’s answers stand here.</Empty>
          )
        }
      </Load>
      {ended ? null : (
        <Group title="Something else">
          <Quiet icon="refresh" onPress={() => open("/clinic/change")} testID="ask-change">
            Ask to change my OPD
          </Quiet>
        </Group>
      )}
    </Screen>
  );
}

function AskCard({ a, today, onTake }: { a: Ask; today: string; onTake: () => void }) {
  return (
    <Card gap={8} testID={`ask-${a.id}`}>
      <T v="h2">{a.title}</T>
      {a.when ? <T v="lead">{a.when}</T> : null}
      {a.reason ? <T tone="soft">{a.reason}</T> : null}
      <Say of={askWord(a)} />
      {a.answer ? <T>{`Kavya: ${a.answer}`}</T> : null}
      <T v="small">{`Asked ${relDay(indiaDayOf(a.at), today).replace(/^(Today|Tomorrow|Yesterday)$/, (w) => w.toLowerCase())}`}</T>
      {a.canTakeBack ? (
        <Quiet icon="undo" onPress={onTake} testID={`take-${a.id}`}>
          Take it back
        </Quiet>
      ) : null}
    </Card>
  );
}
