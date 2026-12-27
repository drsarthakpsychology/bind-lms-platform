import { useLocalSearchParams } from "expo-router";
import * as React from "react";

import { waNumber } from "@/admin/format";
import type { PartnerAnswer, PartnerAsk } from "@/api/contract-day";
import { messageOf } from "@/api/errors";
import { useTeamPage } from "@/clinic/team-page";
import { useMyTravel } from "@/clinic/travel";
import { dateLabel, relDay } from "@/clinic/logic";
import { clinicSends } from "@/next/api/clinic";
import { usePartnerAsks } from "@/next/api/day";
import { Avatar, BlueCard, Button, Card, changed, Empty, Group, Load, open, Quiet, Row, say, Screen, T } from "@/next/kit";
import { useToday } from "./data";
import { andList, firstName, plural, sayDay } from "./logic";
import { Flush } from "./parts";
import { Reach } from "./team";

/** My travel partner: who, how to reach them, our days, and the one question when they can't come. */
export function PartnerPage() {
  const today = useToday();
  const travel = useMyTravel();
  const team = useTeamPage();
  const ask = usePartnerAsks();
  const names = travel.data?.linked ?? [];
  const { ask: wanted } = useLocalSearchParams<{ ask?: string }>();
  const asks = ask.data?.ready ? ask.data.asks : [];
  const now = asks.find((a) => a.id === wanted) ?? asks[0] ?? null;
  // Once answered the server asks no more; what I said stays on this page until I leave it.
  const [said, setSaid] = React.useState<{ q: PartnerAsk; answer: PartnerAnswer; moved: boolean; message: string } | null>(null);
  const partners = travel.data?.partners ?? {};
  const days = Object.keys(partners).filter((d) => d >= today && partners[d]!.length).sort();
  const phone = (name: string) => team.data?.members.find((m) => m.name === name && !m.me)?.phone ?? null;
  return (
    <Screen title={names.length ? `You come with ${andList(names.map(firstName))}` : "My travel partner"} back="/clinic/team" onRefresh={() => Promise.all([travel.refetch(), team.refetch(), ask.refetch()])} testID="clinic-partner">
      {now && now.id !== said?.q.id ? <Question q={now} today={today} onSaid={setSaid} /> : said ? <Said s={said} today={today} /> : null}
      <Load q={travel} skeleton="card" what="your partner" isEmpty={(d) => !d.linked?.length} empty={<Empty title="You come alone">When Kavya puts you together with another student for the way, their name and number show here.</Empty>}>
        {() => (
          <>
            {names.map((n) => {
              const p = phone(n);
              return (
                <Card key={n} gap={12}>
                  <Flush><Row flat lead={<Avatar name={n} size={52} />} title={n} sub={p ? "Shares the number with you" : "Has not shared a number. Meet at the gate, or ask your lead."} /></Flush>
                  {p && waNumber(p) ? <Reach name={n} phone={p} /> : null}
                </Card>
              );
            })}
            {days.length ? (
              <Group title={plural(days.length, "day together", "days together")}>
                {days.map((d) => (
                  <Row key={d} icon="calendar" title={relDay(d, today)} sub={partners[d]!.length > 1 ? `With ${andList(partners[d]!)}` : undefined} to={`/clinic/day/${d}`} testID={`together-${d}`} />
                ))}
              </Group>
            ) : null}
            <Quiet icon="pen" onPress={() => open("/clinic/travel")} testID="wrong-partner">
              How I go home
            </Quiet>
          </>
        )}
      </Load>
    </Screen>
  );
}

/** Kabir can't come. Come alone, or move? */
function Question({ q, today, onSaid }: { q: PartnerAsk; today: string; onSaid: (s: { q: PartnerAsk; answer: PartnerAnswer; moved: boolean; message: string }) => void }) {
  const send = async (answer: PartnerAnswer) => {
    try {
      const r = await clinicSends.answerPartner(q.id, answer);
      onSaid({ q, answer, moved: r?.result === "moved", message: r?.message ?? "" });
      changed("partner.answer");
    } catch (e) {
      say(messageOf(e));
      throw e;
    }
  };
  const to = q.partnerDay ? dateLabel(q.partnerDay.date) : null;
  return (
    <BlueCard
      icon="people"
      title={`${firstName(q.partner)} can’t come ${sayDay(q.slot.date, today)}`}
      facts={[to ? { icon: "calendar", text: `${firstName(q.partner)} comes on ${to} now.` } : null, { icon: "clock", text: "Say nothing, and you come alone." }]}
      testID="partner-question"
    >
      <Button icon="check" needsNet done="Kavya knows" onPress={() => send("alone")} testID="partner-alone">
        I come alone
      </Button>
      <Quiet icon="calendar" needsNet onPress={() => void send("move").catch(() => undefined)} testID="partner-move">
        {q.canMove && to ? `Move to ${to} too` : "Ask for another day"}
      </Quiet>
    </BlueCard>
  );
}

function Said({ s, today }: { s: { q: PartnerAsk; answer: PartnerAnswer; moved: boolean; message: string }; today: string }) {
  return (
    <Card tone="good" gap={8} testID="partner-answered">
      <T v="h2">{s.answer === "alone" ? `You come alone ${sayDay(s.q.slot.date, today)}` : s.moved ? "You move too" : "Kavya decides"}</T>
      <T>{s.message || (s.answer === "alone" ? "Same time, same room." : "Kavya knows. Until you hear, the day stays yours.")}</T>
      <Quiet icon="calendar" onPress={() => open("/clinic/schedule")} testID="partner-month">
        See my days
      </Quiet>
    </Card>
  );
}
