import * as React from "react";
import { View } from "react-native";

import { useSession } from "@/auth";
import { chooseBatch } from "@/next/api/focus";
import { useTodayNow, type Card, type TodayData } from "@/next/api/today";
import { useUpdateNotice } from "@/next/frame/update";
import { useOtherTalks } from "@/next/messages/waits";
import { Arrive, Button, Card as White, Empty, Group, Link, Load, Notice, open, Options, Panel, Quiet, Row, Screen, Showing, Skeleton, Stack, SwipeRow, T } from "@/next/kit";
import { Acts, useDecide } from "./decide";
import { Extra, Face } from "./face";
import { LiveDeck, deckOf, urgent } from "./live";
import { brief, missingLine, plural, said, topOf } from "./words";

export const queueHref = (o: { kind?: string; key?: string } = {}): string => {
  const q = Object.entries(o).map(([k, v]) => `${k}=${encodeURIComponent(v ?? "")}`);
  return `/admin/queue${q.length ? `?${q.join("&")}` : ""}`;
};

/** Kavya's Today: what needs his yes now, and who is in the clinic now. */
export function Today() {
  const q = useTodayNow();
  const me = useSession((s) => s.me);
  const d = q.data;
  const [pick, setPick] = React.useState(false);
  const batch = d?.batches.find((b) => b.id === d.cohortId);
  const top = d ? topOf(d, me?.name ?? "") : null;
  const many = (d?.batches.length ?? 0) > 1;
  const update = useUpdateNotice();
  return (
    <>
      <Screen
        testID="today"
        title={top?.title ?? "Today"}
        over={many ? (batch?.name ?? "All batches") : undefined}
        onOver={many ? () => setPick(true) : undefined}
        under={d && top ? <Sentence d={d} parts={top.parts} tail={top.tail} /> : undefined}
        onRefresh={() => q.refetch()}
        aside={d ? <Waits d={d} /> : undefined}
      >
        {update}
        <Load
          q={q}
          what="the newest list"
          skeleton={
            <Stack>
              <Skeleton kind="blue" />
              <Skeleton kind="card" />
            </Stack>
          }
        >
          {(x) => (x.live.length ? <LiveDeck d={x} /> : null)}
        </Load>
      </Screen>
      <Panel open={pick} onClose={() => setPick(false)} title="Which batch?" testID="batch-panel">
        <Options
          items={[{ id: null as string | null, name: "All batches" }, ...(d?.batches ?? [])].map((b) => ({
            icon: b.id === (d?.cohortId ?? null) ? "check" : "people",
            title: b.name,
            sub: b.id ? undefined : "Everything that waits, together",
            onPress: () => {
              chooseBatch(b.id);
              setPick(false);
            },
          }))}
        />
      </Panel>
    </>
  );
}

/** The parts of the sentence: each opens exactly those. */
function Sentence({ d, parts, tail }: { d: TodayData; parts: ReturnType<typeof topOf>["parts"]; tail?: string }) {
  return (
    <View style={{ gap: 2 }}>
      {tail ? <T tone="soft">{tail}</T> : null}
      {parts.length ? (
        <View style={{ flexDirection: "row", flexWrap: "wrap", columnGap: 18 }}>
          {parts.map((p) => (
            <Link key={p.text} onPress={() => open(p.to ?? queueHref({ kind: p.kind }))} testID={`part-${p.kind ?? "more"}`}>
              {p.text}
            </Link>
          ))}
        </View>
      ) : null}
      {d.cohortId ? <Showing onClear={() => chooseBatch(null)}>{`Only ${d.batches.find((b) => b.id === d.cohortId)?.name ?? "one batch"}`}</Showing> : null}
    </View>
  );
}

/** Below the blue card: one waiting thing, with its buttons, and what comes after it. */
function Waits({ d }: { d: TodayData }) {
  // The session that should have started is the blue card already.
  const top = deckOf(d)[0];
  const cards = d.cards.filter((c) => !(c.kind === "sessionStart" && c.about.sessionId === top?.id));
  const [first, next] = cards;
  const more = d.counts.waiting - (d.cards.length - cards.length) - 1;
  const asked = d.counts.enquiries ?? 0;
  const lime = !urgent(top);
  const talks = useOtherTalks();
  return (
    <Stack gap={12}>
      {d.missing.map((m) => (
        <Notice key={`${m.part}${m.batch?.id ?? ""}`} tone="careful">
          {missingLine(m)}
        </Notice>
      ))}
      {d.notRead.length ? <Notice>{`Not counted here: ${d.notRead.map((b) => b.name).join(", ")}. Choose that batch above the title.`}</Notice> : null}
      {first ? (
        <Arrive key={first.key} from={14}>
          <WaitingCard c={first} d={d} lime={lime} />
        </Arrive>
      ) : d.missing.length ? null : (
        <NothingWaits d={d} />
      )}
      {next && more > 0 ? <NextRow c={next} d={d} /> : null}
      {next && more > 0 ? (
        <Quiet icon="list" onPress={() => open("/admin/waiting")} testID="see-list">
          {`See all ${d.counts.waiting} as a list`}
        </Quiet>
      ) : null}
      {talks ? <Row icon="message" title={plural(talks, "message waits for an answer", "messages wait for an answer")} sub="Doubts, emails and team messages" to="/admin/messages?show=all" testID="talks-row" /> : null}
      {d.later.length || d.done.count ? (
        <Row icon="list" title={[d.done.count ? `${d.done.count} done today` : "", d.later.length ? `${d.later.length} put off` : ""].filter(Boolean).join(", ")} sub="Look again, or take one back" to={`/admin/waiting?tab=${d.done.count ? "done" : "later"}`} testID="done-row" />
      ) : null}
      {(d.lines ?? []).length || asked ? (
        <Group title="Good to know">
          {asked ? <Row icon="star" title={plural(asked, "new enquiry", "new enquiries")} sub="They want to know more about VIBHA" to="/admin/enquiries" /> : null}
          {(d.lines ?? []).map((l) => (
            <Row key={l.id} icon="info" title={<T>{l.text}</T>} label={l.text} to={l.to ?? undefined} />
          ))}
        </Group>
      ) : null}
      {d.canWrite ? null : <T tone="soft">You can look at everything here. Only Kavya decides.</T>}
    </Stack>
  );
}

function NextRow({ c, d }: { c: Card; d: TodayData }) {
  const b = brief(c, d);
  return (
    <Row
      icon={b.icon}
      title={`Next: ${b.title}`}
      sub={b.sub}
      to={queueHref({ key: c.key })}
      testID="next-row"
    />
  );
}

function NothingWaits({ d }: { d: TodayData }) {
  if (d.live.some((l) => l.state === "now")) return <T tone="soft">Nothing else waits for you.</T>;
  return (
    <Empty title="All quiet" pose={d.done.count ? "win" : "rest"}>
      Papers, leaves and calls come here by themselves.
    </Empty>
  );
}

/** The one waiting thing: read it, answer it here, the next one comes. */
function WaitingCard({ c, d, lime }: { c: Card; d: TodayData; lime: boolean }) {
  const x = useDecide(c, d, () => undefined);
  const s = said(c, d);
  // These need more room than a card: names, texts, points.
  const big = c.kind === "opdDay" || c.kind === "cancelledOpd" || c.kind === "task" || c.kind === "written" || c.kind === "emails" || c.kind === "deletion" || c.kind === "doubtReport";
  return (
    <>
      <SwipeRow yes={!big && x.swipeYes ? { word: x.swipeWord, run: x.swipeYes } : undefined} more={x.more.length ? { run: x.openMore } : undefined} noDots testID="waiting">
        <White gap={12} testID="waiting-card">
          <Face s={{ ...s, facts: s.facts.slice(0, 3) }} back={!!c.back} onMore={x.more.length ? x.openMore : undefined} />
          {big ? null : <Extra c={c} x={x} d={d} small />}
          {!c.actions.length ? null : big ? (
            <Button soft={!lime} icon="next" onPress={() => open(queueHref({ key: c.key }))} testID="open-card">
              Look at it
            </Button>
          ) : (
            <Acts x={x} soft={!lime} later />
          )}
        </White>
      </SwipeRow>
      {x.panels}
    </>
  );
}
