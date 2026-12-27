import * as React from "react";

import { relDay } from "@/clinic/logic";
import { Badge, BlueCard, Card, Icon, Row, T, useLook, type Fact } from "@/next/kit";
import { View } from "react-native";
import { andList, paperWord, reflectionWord, standingWords, thingIcon, thingWhen, thingWhere, thingWord, type Case, type Standing, type Thing } from "./logic";

/** Pieces the Clinic pages share. */

export const Say = ({ of }: { of: { word: string; tone: React.ComponentProps<typeof Badge>["tone"]; icon?: React.ComponentProps<typeof Badge>["icon"] } | null }) => (of ? <Badge tone={of.tone} icon={of.icon}>{of.word}</Badge> : null);

/** The first line inside a card (a face, a name): it starts where the words of the card start. */
export const Flush = ({ children }: { children: React.ReactNode }) => <View style={{ marginHorizontal: -16, marginTop: -6 }}>{children}</View>;

/** One thing in a list of days. `day` shows the day in the first line. */
export function ThingRow({ t, today, day }: { t: Thing; today: string; day?: boolean }) {
  const when = [day ? relDay(t.date, today) : "", thingWhen(t)].filter(Boolean).join(", ");
  return <Row icon={thingIcon(t)} tone={t.off ? "problem" : t.over ? "soft" : undefined} title={t.title} sub={[when, thingWhere(t)].filter(Boolean).join(". ")} more={thingWord(t) ? <Say of={thingWord(t)} /> : undefined} to={`/clinic/day/${t.date}`} testID={`thing-${t.id}`} />;
}

/** How I stand with sessions, in words. The harder it gets, the louder the card. */
export function StandingCard({ s, open, children }: { s: Standing; open?: boolean; children?: React.ReactNode }) {
  const { title, sub } = standingWords(s);
  const { fit } = useLook();
  const loud = s.level === "serious";
  const tone = loud ? "serious" : s.level === "careful" ? "careful" : undefined;
  const icon = s.level === "serious" ? "warn" : s.level === "careful" ? "late" : "people";
  return (
    <Card tone={tone} to={open ? undefined : "/clinic/attendance"} label={`${title}. ${sub}`} testID={`standing-${s.level}`} gap={10}>
      <View style={{ flexDirection: fit === "tight" ? "column" : "row", gap: 12, alignItems: "flex-start" }}>
        <Icon name={icon} tone={loud ? "white" : s.level === "careful" ? "careful" : "word"} />
        <View style={{ flex: fit === "tight" ? undefined : 1, gap: 3 }}>
          <T v="h2">{title}</T>
          <T tone={loud ? "white" : tone ? "ink" : "soft"}>{sub}</T>
        </View>
      </View>
      {children}
    </Card>
  );
}

/** A case in the list. */
export function CaseRow({ c, today }: { c: Case; today: string }) {
  const paper = paperWord(c);
  const own = reflectionWord(c, today);
  const line = c.outside ? "Done outside our OPD" : c.date ? `OPD ${relDay(c.date, today) === "Today" ? "today" : relDay(c.date, today) === "Tomorrow" ? "tomorrow" : relDay(c.date, today)}` : "Kavya gives you a day";
  // What must be done stands alone. A finished case has its tick, and stands under Done.
  const says = c.state === "accepted" && own ? (own.due ? own : null) : c.state === "waiting" && own?.due ? own : c.state === "day" || c.state === "none" ? null : paper;
  return <Row title={`Case ${c.n}`} sub={line} label={c.state === "accepted" && own && !own.due ? `Case ${c.n}, ${line}, complete` : undefined} lead={<CaseBlock c={c} write={!!own?.due} />} more={says ? <Say of={says} /> : undefined} to={`/clinic/case/${c.n}`} testID={`case-${c.n}`} />;
}
function CaseBlock({ c, write }: { c: Case; write: boolean }) {
  const done = c.state === "accepted";
  // A tick would say finished while the reflection is still to write.
  if (done && write) return <Icon name="pen" tone="careful" />;
  return <Icon name={done ? "check" : c.state === "day" ? "calendar" : c.state === "none" ? "clock" : "paper"} tone={done ? "good" : c.state === "back" ? "problem" : c.state === "send" ? "careful" : c.state === "waiting" ? "word" : "soft"} />;
}

/** One thing of a day as a full card. Only the first one to come is blue. */
export function ThingCard({ t, today, blue, children }: { t: Thing; today: string; blue?: boolean; children?: React.ReactNode }) {
  const word = thingWord(t);
  const where = thingWhere(t);
  const facts: (Fact | null)[] = [
    where ? { icon: t.kind === "online" ? "video" : "door", text: where } : null,
    t.with.length ? { icon: "people", text: `With ${andList(t.with)}` } : null,
    t.note ? { icon: "info", text: t.note } : null,
    word && t.state !== "ahead" ? { icon: word.icon ?? (word.tone === "good" ? "check" : "info"), text: word.word } : null,
    t.off ? { icon: "cross", text: "Cancelled" } : null,
  ];
  const h = Number(t.start.slice(0, 2));
  const big = t.start ? `${h % 12 || 12}:${t.start.slice(3, 5)}` : undefined;
  return (
    <BlueCard icon={thingIcon(t)} kind={t.kind === "opd" ? "OPD" : t.title} lead={[relDay(t.date, today) === "Today" ? "Today" : "", thingWhen(t)].filter(Boolean).join(", ")} big={blue ? big : undefined} tone={t.off ? "off" : blue ? undefined : "wait"} facts={facts} testID={`card-${t.id}`}>
      {children}
    </BlueCard>
  );
}

/** The page after something was asked from Kavya. */
export const ASKED: Fact[] = [
  { icon: "clock", text: "Kavya replies between 11 and 5, sometimes later." },
  { icon: "bell", text: "You get a notice when he has decided." },
];

