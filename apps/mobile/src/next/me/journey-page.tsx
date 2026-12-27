import * as React from "react";
import { View } from "react-native";

import { useProgress } from "@/api/queries";
import { daysBetween, todayIST } from "@/clinic/logic";
import { can } from "@/next/api/me";
import { Beside, Button, Card, Facts, Group, Link, Load, open, Panel, Press, Quiet, Row, Screen, T, useLook } from "@/next/kit";
import { roadTitle, type Stop } from "./journey";
import { badgeWord } from "./badge";
import { Fig } from "./parts";
import { InkStamp, StampGrid } from "./stamp";
import { useRoad } from "./use-road";
import { dayMonth, many, stampDay, whenDue } from "./words";

const said = (s: Stop): string => {
  if (s.kind === "start") return `First day${s.on ? `, ${dayMonth(s.on)}` : ""}`;
  if (s.kind === "certificate") return s.state === "done" ? `Certificate, ${dayMonth(s.on)}` : "Certificate, still to come";
  return `Case ${s.n}, ${s.state === "done" ? `accepted ${dayMonth(s.on)}`.trim() : s.state === "sent" ? "with Kavya" : s.state === "next" ? "the next one" : "still to come"}`;
};

/** The road in full: every stamp on one sheet of paper, then what is still missing, then what you gathered on the way. */
export function JourneyPage() {
  const l = useLook();
  const { q, road, stamps, achievements, refresh } = useRoad();
  const learned = useProgress().data;
  const [at, setAt] = React.useState<Stop | null>(null);
  const badges = achievements.data?.earned.filter((c) => c.type === "badge" && c.status === "issued") ?? [];
  const next = achievements.data?.progress.find((b) => b.type === "badge" && !b.earned);
  const lectures = learned?.lectures.reduce((a, x) => a + x.completed, 0) ?? 0;
  const day = road?.from ? daysBetween(road.from, todayIST()) + 1 : 0;
  return (
    <Screen title={road ? roadTitle(road) : "My journey"} back="/me" under={road?.from && !road.finished && day > 0 ? `Day ${day} since ${dayMonth(road.from)}` : undefined} onRefresh={refresh} testID="journey">
      <Load q={q} skeleton="card" what="your journey">
        {() => {
          if (!road) return null;
          const wide = l.width - 64;
          const cols = l.fit === "wide" ? (l.tablet ? 5 : 3) : 2;
          const size = Math.min(132, Math.floor(((l.tablet ? wide / 2 : wide) - (cols - 1) * 8) / cols));
          const still = road.missing.filter((m) => !m.met);
          const met = road.missing.filter((m) => m.met);
          return (
            <>
              <Card testID="stamps">
                <StampGrid size={size} gap={8}>
                  {road.stops.map((s, i) => {
                    const cert = s.kind === "certificate";
                    return (
                      <Press key={s.id} onPress={() => setAt(s)} label={said(s)} testID={`stamp-${s.id}`} style={{ minWidth: 0 }}>
                        <InkStamp
                          id={s.id}
                          i={i}
                          size={size}
                          state={s.state}
                          shape={s.kind === "case" ? "round" : "box"}
                          top={s.kind === "case" ? (s.state === "todo" ? undefined : s.state === "next" ? "NEXT" : "CASE") : undefined}
                          big={s.kind === "start" ? "First day" : cert ? "Certificate" : String(s.n)}
                          bottom={s.state === "done" ? stampDay(s.on) || undefined : s.state === "sent" ? "sent" : undefined}
                          colour={s.kind === "case" ? undefined : l.c.ink}
                        />
                      </Press>
                    );
                  })}
                </StampGrid>
              </Card>
              {road.certificate ? (
                <Button icon="certificate" onPress={() => open(`/certificate/${road.certificate!.credentialId}`)}>
                  See my certificate
                </Button>
              ) : still.length ? (
                <Group title="Still missing for the certificate">
                  {still.map((m) => (
                    <Row key={m.id} icon={m.icon} tone={m.late ? "careful" : undefined} title={m.title} sub={m.id === "reflections" && !m.late ? dueLine(road.stops) ?? m.sub : m.sub} to={m.to} testID={`missing-${m.id}`} />
                  ))}
                </Group>
              ) : met.length ? (
                <Card>
                  <T v="h2">Nothing is missing</T>
                  <T tone="soft">You can ask for your certificate now.</T>
                  <Button onPress={() => open("/requests?ask=certificate")}>Ask for my certificate</Button>
                </Card>
              ) : null}
              {met.length && !road.certificate ? (
                <Card>
                  <Facts items={met.map((m) => ({ icon: "check", tone: "good", text: m.title }))} />
                </Card>
              ) : null}
              <Group title="On the way">
                <Card to="/record" label="My record">
                  <Beside min={5.4}>
                    {stamps ? <Fig value={String(stamps.hours.opd)} word="hours in OPD" /> : null}
                    <Fig value={String(stamps?.sessions ?? q.data?.attendance?.came ?? 0)} word="sessions" />
                    <Fig value={String(lectures)} word="lectures" />
                  </Beside>
                </Card>
                <Row icon="book" title="What I learned" sub="Lectures, reading, strong and weak topics" to="/progress" testID="journey-progress" />
              </Group>
              {badges.length || next ? (
                <Group title="Badges" end={<Link onPress={() => open("/certificates")}>All</Link>}>
                  <Card to="/certificates" label={`${many(badges.length, "badge")}${next ? `. Next: ${next.title}` : ""}`}>
                    <StampGrid size={size} gap={8}>
                      {badges.slice(0, cols === 2 ? 4 : cols).map((b, i) => (
                        <InkStamp key={b.credentialId} id={b.credentialId} i={i + 4} size={size} shape="flower" top="BADGE" big={badgeWord(b)} bottom={stampDay(b.issuedAt)} colour={l.c.leaf} />
                      ))}
                    </StampGrid>
                    {next ? <T v="small" center>{`Next: ${next.title}. ${next.progress}`}</T> : null}
                  </Card>
                </Group>
              ) : null}
            </>
          );
        }}
      </Load>
      <Panel open={!!at} onClose={() => setAt(null)} title={at ? (at.kind === "start" ? "First day" : at.kind === "certificate" ? "Certificate" : `Case ${at.n}`) : ""}>
        {at ? <About stop={at} close={() => setAt(null)} asked={road?.of ?? 0} /> : null}
      </Panel>
    </Screen>
  );
}
function dueLine(stops: Stop[]): string | null {
  const c = stops.find((s) => s.case?.reflection === "due")?.case;
  return c?.due ? `Three sentences, due ${whenDue(c.due)}` : null;
}

function About({ stop, close, asked }: { stop: Stop; close: () => void; asked: number }) {
  const go = (to: string) => {
    close();
    open(to);
  };
  if (stop.kind === "start") return <T>{stop.on ? `You started on ${dayMonth(stop.on)}.` : "The day it all began."}</T>;
  if (stop.kind === "certificate")
    return stop.state === "done" ? (
      <T>{`Given on ${dayMonth(stop.on)}.`}</T>
    ) : (
      <>
        <T>{asked ? `It comes after ${asked} cases, each with its reflection. You can ask for it at any time, Kavya decides.` : "You can ask for it at any time, Kavya decides."}</T>
        <Quiet icon="send" onPress={() => go("/requests?ask=certificate")}>
          Ask for my certificate
        </Quiet>
      </>
    );
  const c = stop.case;
  return (
    <View style={{ gap: 14 }}>
      <Facts
        items={[
          stop.state === "done" ? { icon: "check", tone: "good", text: stop.on ? `Accepted on ${dayMonth(stop.on)}` : "Accepted" } : stop.state === "sent" ? { icon: "clock", text: "With Kavya now" } : { icon: "calendar", text: stop.state === "next" ? "This is your next one" : "Still to come" },
          can.stamps && c && stop.state !== "todo" && c.reflection !== "none" ? (c.reflection === "written" ? { icon: "pen", tone: "good", text: "Reflection written" } : { icon: "pen", tone: "careful", text: c.reflection === "late" ? "Reflection is late" : `Reflection due ${c.due ? whenDue(c.due) : "soon"}` }) : null,
        ]}
      />
      {c && (c.reflection === "due" || c.reflection === "late") ? (
        <Button icon="pen" onPress={() => go(`/clinic/reflection/${stop.n}`)}>
          Write the reflection
        </Button>
      ) : null}
      <Quiet icon="clinic" onPress={() => go("/clinic/cases")}>
        See my cases
      </Quiet>
    </View>
  );
}
