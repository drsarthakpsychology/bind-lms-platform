import * as React from "react";
import { View } from "react-native";

import { answer, type Card, type CardAction, type CardOf, type Fill } from "@/next/api/today";
import { Avatar, Badge, Beside, BlueCard, Card as White, Confirm, Facts, Field, Icon, open, Options, Panel, Quiet, Round, Row, Stack, T, Tick } from "@/next/kit";
import type { Decide } from "./decide";
import { doneWords, firstName, names, plural, said, seatShort, seatWords, short, type Said } from "./words";

/** The words of a card, on white (Today) or on blue (the queue, where it is the one thing). */
export function Face({ s, back, onMore }: { s: Said; back?: boolean; onMore?: () => void }) {
  return (
    <View style={{ gap: 8 }}>
      <View style={{ flexDirection: "row", alignItems: "center", gap: 9 }}>
        <Icon name={s.icon} />
        <T v="lead" flex>
          {s.kind}
        </T>
        {onMore ? (
          <View style={{ margin: -12 }}>
            <Round icon="more" label="More" onPress={onMore} testID="card-more" />
          </View>
        ) : null}
      </View>
      {back ? <Badge tone="word" icon="clock">You asked for this now</Badge> : null}
      <View style={{ gap: 3 }}>
        <T v="h2" accessibilityLiveRegion="polite">
          {s.title}
        </T>
        <T v="lead">{s.sub}</T>
      </View>
      {s.quote ? <Quote>{s.quote}</Quote> : null}
      {s.facts.length ? <Facts items={s.facts} /> : null}
    </View>
  );
}

/** What somebody wrote, in their own words. */
export function Quote({ children }: { children: string }) {
  return <T v="readItalic">{`“${children.replace(/^["“]|["”]$/g, "").trim()}”`}</T>;
}

/** The front card of the queue: blue, it is the one thing now. */
export function FrontCard({ c, d }: { c: Card; d: { now: string; today: string } }) {
  const s = said(c, d);
  // Long words of a task are read on white, below the card.
  const quote = c.kind === "task" ? null : s.quote;
  return (
    <BlueCard icon={s.icon} kind={s.kind} small testID="front-card">
      <View style={{ gap: 10, marginTop: -18 }}>
        {c.back ? <T v="bold">You asked for this now.</T> : null}
        <T v="h1">{s.title}</T>
        <T v="lead">{s.sub}</T>
        {quote ? <Quote>{quote}</Quote> : null}
        {s.facts.length ? <Facts items={s.facts.map(({ icon, text }) => ({ icon, text }))} /> : null}
      </View>
    </BlueCard>
  );
}

/** What belongs to a card but is more than words: free days, names, points, texts. */
export function Extra({ c, x, d, small }: { c: Card; x: Decide; d: { now: string; today: string }; small?: boolean }) {
  switch (c.kind) {
    case "dayChange":
    case "needsDay":
      return c.about.free?.length ? <FreeDays free={c.about.free} x={x} today={d.today} small={small} /> : null;
    case "freeSeat": {
      const first = c.about.suggest[0];
      return first ? (
        <Row lead={<Avatar name={first.name ?? "?"} size={44} />} title={first.name ?? "A student"} sub={first.why} flat={small} to={`/admin/student/${encodeURIComponent(first.userId)}`} />
      ) : (
        <T tone="soft">Nobody who is behind is free that day.</T>
      );
    }
    case "cancelledOpd":
      return small ? null : <NewDays c={c} x={x} today={d.today} />;
    case "opdDay":
      return small ? null : <People c={c} x={x} />;
    case "task":
      return small ? null : <TaskText c={c} />;
    case "written":
      return small ? null : <Marks c={c} x={x} />;
    case "emails":
      return small ? null : (
        <Stack gap={8}>
          {c.about.items.map((m) => (
            <Row key={m.id} icon="mail" title={m.name ?? m.to} sub={m.to} more={<Badge tone={m.canSendAgain ? "careful" : "problem"}>{m.why}</Badge>} />
          ))}
          {c.about.count > c.about.items.length ? <Row icon="next" title={`${c.about.count - c.about.items.length} more`} to="/admin/emails" /> : null}
        </Stack>
      );
    default:
      return null;
  }
}

function FreeDays({ free, x, today, small }: { free: NonNullable<CardOf<"needsDay">["about"]["free"]>; x: Decide; today: string; small?: boolean }) {
  return (
    <View style={{ gap: 6 }}>
      {small ? null : <T v="label">Free days</T>}
      <Beside min={small ? 6.4 : 7.4} gap={6}>
        {free.slice(0, 3).map((f) => {
          const on = x.day?.date === f.date && x.day.batch === f.batch;
          return (
            <Quiet key={`${f.date}${f.batch}`} icon={on ? "check" : undefined} label={`${seatWords(f, today)}${on ? ", chosen" : ""}`} onPress={() => x.setDay({ date: f.date, batch: f.batch })} testID={`free-${f.date}`}>
              {`${seatShort(f, today)}, ${f.batch}`}
            </Quiet>
          );
        })}
      </Beside>
    </View>
  );
}

/** The names of an OPD day without papers: each can be asked, given time, or marked absent. */
function People({ c, x }: { c: CardOf<"opdDay">; x: Decide }) {
  const [gone, setGone] = React.useState<string[]>([]);
  const [sure, setSure] = React.useState<CardOf<"opdDay">["about"]["people"][number] | null>(null);
  const [dots, setDots] = React.useState<CardOf<"opdDay">["about"]["people"][number] | null>(null);
  const left = c.about.people.filter((p) => !gone.includes(p.userId));
  type P = (typeof left)[number];
  const find = (p: P | undefined, key: CardAction["key"]) => p?.actions.find((a) => a.key === key);
  const run = (key: CardAction["key"], p: P) => {
    const a = find(p, key);
    if (!a) return;
    // The last name is the whole card: it goes, and the next one comes.
    if (left.length === 1) return void x.press(a, fill(a));
    const w = doneWords({ ...c, who: p }, a);
    answer(c, a, { ...w, fill: fill(a), stays: { show: () => setGone((g) => [...g, p.userId]), back: () => setGone((g) => g.filter((i) => i !== p.userId)) } });
  };
  return (
    <Stack gap={8}>
      {left.map((p) => {
        const first = firstName(p.name);
        return (
          <White key={p.userId} testID={`left-${p.userId}`}>
            <View style={{ flexDirection: "row", alignItems: "center", gap: 12 }}>
              <Avatar name={p.name ?? "?"} size={40} />
              <View style={{ flex: 1 }}>
                <T v="bold">{p.name ?? "A student"}</T>
                <T v="small">{p.reachedAt ? `Reached ${short(p.reachedAt)}${p.leftAt ? `, left ${short(p.leftAt)}` : ", did not say when they left"}` : p.notThere ? "Said that they were not there" : "Never tapped “I have reached”"}</T>
              </View>
            </View>
            <Beside min={5.6} gap={6}>
              {find(p, "remind") ? <Quiet needsNet onPress={() => run("remind", p)} label={`Ask ${first} again`}>Ask again</Quiet> : null}
              {find(p, "moreDays") ? <Quiet needsNet onPress={() => run("moreDays", p)} label={`2 more days for ${first}`}>2 more days</Quiet> : null}
              {find(p, "absent") ? <Quiet onPress={() => setDots(p)} label={`More for ${first}`} icon="more">More</Quiet> : null}
            </Beside>
          </White>
        );
      })}
      <Panel open={!!dots} onClose={() => setDots(null)} title={dots?.name ?? "More"}>
        <Options
          items={[
            ...(find(dots ?? undefined, "noPatient") ? [{ icon: "minus" as const, title: "0 cases that day", sub: "Counts as present, no patient came", onPress: () => (setDots(null), dots && run("noPatient", dots)) }] : []),
            {
              icon: "cross" as const,
              title: "Mark absent",
              tone: "problem" as const,
              onPress: () => {
                const p = left.find((q) => q.userId === dots?.userId);
                setDots(null);
                if (p?.reachedAt) setSure(p);
                else if (p) run("absent", p);
              },
            },
          ]}
        />
      </Panel>
      <Confirm open={!!sure} onClose={() => setSure(null)} title="Mark absent anyway?" yes="Mark absent" tone="problem" onYes={() => sure && run("absent", sure)}>
        {sure?.reachedAt ? `${firstName(sure.name)} said they reached at ${short(sure.reachedAt)}.` : ""}
      </Confirm>
    </Stack>
  );
}

const fill = (a: CardAction): Fill => (a.asks?.includes("days") ? { days: 2 } : {});

/** Cancelled OPD: the new day of each student. A tap shows the other free days. */
function NewDays({ c, x, today }: { c: CardOf<"cancelledOpd">; x: Decide; today: string }) {
  const [who, setWho] = React.useState<(typeof c.about.people)[number] | null>(null);
  const days = who ? [...(who.suggest ? [who.suggest] : []), ...who.others] : [];
  const now = who ? x.picks[who.userId] : null;
  return (
    <Stack gap={8}>
      {c.about.people.map((p) => {
        const d = x.picks[p.userId];
        const can = !!p.suggest || p.others.length > 0;
        return (
          <Row
            key={p.userId}
            lead={<Avatar name={p.name ?? "?"} size={40} />}
            title={p.name ?? "A student"}
            sub={d ? seatWords(d, today) : (p.why ?? "No free day found")}
            more={p.partners.length ? `Travels with ${names(p.partners)}` : undefined}
            end={can ? <Quiet onPress={() => setWho(p)} label={`Another day for ${firstName(p.name)}`}>Change</Quiet> : undefined}
            testID={`new-day-${p.userId}`}
          />
        );
      })}
      <Panel open={!!who} onClose={() => setWho(null)} title={`Which day for ${firstName(who?.name)}?`} testID="new-day-panel">
        <Options
          items={days.map((d) => ({
            icon: now?.date === d.date && now.batch === d.batch ? ("check" as const) : ("calendar" as const),
            title: seatWords(d, today),
            onPress: () => {
              if (who) x.setPick(who.userId, { date: d.date, batch: d.batch });
              setWho(null);
            },
          }))}
        />
      </Panel>
    </Stack>
  );
}

function TaskText({ c }: { c: CardOf<"task"> }) {
  const a = c.about;
  const work = `/admin/work/${encodeURIComponent(a.submissionId)}?one=1`;
  return (
    <Stack gap={8}>
      {a.text ? (
        <White>
          <T v="read">{a.text}</T>
        </White>
      ) : null}
      {a.files.map((f) => (
        <Row key={f.path} icon={f.format === "pdf" ? "paper" : "photo"} title={f.name} sub="Open it" to={work} />
      ))}
      {a.audio ? <Row icon="mic" title="A spoken answer" sub="Listen to it" to={work} /> : null}
      {a.link ? <Row icon="link" title="A link" sub={a.link} to={work} /> : null}
      {a.sameLecture > 1 ? <Row icon="book" title={`All ${a.sameLecture} for this lecture`} sub="Check them one after another" onPress={() => open(`/admin/work${a.lessonId ? `?lecture=${encodeURIComponent(a.lessonId)}` : ""}`)} /> : null}
    </Stack>
  );
}

/** The answer, and the points to tick. What the student ticked is written beside it. */
function Marks({ c, x }: { c: CardOf<"written">; x: Decide }) {
  const a = c.about;
  const first = firstName(c.who?.name);
  return (
    <Stack gap={12}>
      <White>
        {a.answer ? <T v="read">{a.answer}</T> : <T tone="soft">The answer is a photo.</T>}
        {a.photos ? <Quiet icon="photo" onPress={() => open(`/admin/work/${encodeURIComponent(a.answerId)}?one=1`)}>{`Open ${plural(a.photos, "photo")}`}</Quiet> : null}
      </White>
      <View style={{ gap: 6 }}>
        <T v="label">What is in it?</T>
        {a.points.map((p, i) => (
          <Tick key={i} on={x.ticks.includes(i)} title={p} sub={`${plural(a.marks[i] ?? 1, "mark")}${a.ownTicks.includes(i) ? `, ${first} ticked it too` : ""}`} onPress={() => x.setTicks(x.ticks.includes(i) ? x.ticks.filter((t) => t !== i) : [...x.ticks, i])} testID={`point-${i}`} />
        ))}
      </View>
      <Field label={`A line for ${first}`} hint="You may leave it empty" value={x.comment} onChange={x.setComment} lines={2} max={2000} testID="mark-line" />
    </Stack>
  );
}
