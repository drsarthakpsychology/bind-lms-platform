import { dueLine } from "@/api/contract-crm";
import * as React from "react";

import { useSession } from "@/auth";
import { chooseBatch } from "@/next/api/focus";
import { useTodayNow, type Card, type TodayData } from "@/next/api/today";
import { useUpdateNotice } from "@/next/frame/update";
import { Arrive, Button, Card as White, Empty, Group, Load, Notice, open, Options, Panel, Quiet, Row, Screen, Skeleton, Stack, SwipeRow, T } from "@/next/kit";
import { Acts, useDecide } from "./decide";
import { Extra, Face } from "./face";
import { LiveRows } from "./live";
import { lineHref } from "./waiting";
import { WeekStrip } from "./week";
import { brief, missingLine, newsOf, plural, said } from "./words";

export const queueHref = (o: { kind?: string; key?: string } = {}): string => {
  const q = Object.entries(o).map(([k, v]) => `${k}=${encodeURIComponent(v ?? "")}`);
  return `/admin/queue${q.length ? `?${q.join("&")}` : ""}`;
};

/** Kavya's Today: what waits for him with its buttons, then the classes, then the week. */
export function Today() {
  const q = useTodayNow();
  const me = useSession((s) => s.me);
  const d = q.data;
  const [pick, setPick] = React.useState(false);
  const batch = d?.batches.find((b) => b.id === d.cohortId);
  const many = (d?.batches.length ?? 0) > 1;
  const update = useUpdateNotice();
  return (
    <>
      <Screen
        testID="today"
        title="Today"
        over={many ? (batch?.name ?? "All batches") : undefined}
        onOver={many ? () => setPick(true) : undefined}
        under={d ? newsOf(d, me?.name ?? "") : undefined}
        onRefresh={() => q.refetch()}
        aside={d ? <Later d={d} /> : undefined}
      >
        {update}
        <Load
          q={q}
          what="the newest list"
          skeleton={
            <Stack>
              <Skeleton kind="card" />
              <Skeleton kind="rows" n={3} />
            </Stack>
          }
        >
          {(x) => <Waits d={x} />}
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

/** The first thing that waits, with its buttons, and what comes after it. */
function Waits({ d }: { d: TodayData }) {
  const [first, next] = d.cards;
  const n = d.counts.waiting;
  return (
    <Stack gap={8}>
      {d.missing.map((m) => (
        <Notice key={`${m.part}${m.batch?.id ?? ""}`} tone="careful">
          {missingLine(m)}
        </Notice>
      ))}
      {first ? (
        <Arrive key={first.key} from={14}>
          <WaitingCard c={first} d={d} />
        </Arrive>
      ) : d.missing.length || d.live.length ? null : (
        <NothingWaits d={d} />
      )}
      {next ? <NextRow c={next} d={d} /> : null}
      {n > 1 ? (
        <Quiet icon="list" onPress={() => open("/admin/waiting")} testID="see-list">
          {`See all ${n}`}
        </Quiet>
      ) : null}
      {d.notRead.length ? <Notice>{`Not counted here: ${d.notRead.map((b) => b.name).join(", ")}. Choose that batch above the title.`}</Notice> : null}
    </Stack>
  );
}

/** Below what waits: the classes as small rows, the week, and what is only good to know. */
function Later({ d }: { d: TodayData }) {
  const asked = d.counts.enquiries ?? 0;
  const colleges = d.counts.colleges ?? 0;
  const calls = dueLine(asked, colleges);
  return (
    <Stack gap={12}>
      {d.live.length ? <LiveRows d={d} /> : null}
      {d.batches.length ? <WeekStrip key={d.cohortId ?? "all"} d={d} /> : null}
      {d.later.length || d.done.count ? (
        <Row icon="list" title={[d.done.count ? `${d.done.count} done today` : "", d.later.length ? `${d.later.length} put off` : ""].filter(Boolean).join(", ")} sub="Look again, or take one back" to={`/admin/waiting?tab=${d.done.count ? "done" : "later"}`} testID="done-row" />
      ) : null}
      {(d.lines ?? []).length || calls ? (
        <Group title="Good to know">
          {calls ? <Row icon="phone" title={calls} sub={asked ? "New ones, and those whose day has come" : "Their day has come"} to={asked ? "/admin/enquiries" : "/admin/colleges"} testID="to-call" /> : null}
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
  return <Row icon={b.icon} title={`Next: ${b.title}`} sub={b.sub} to={c.kind === "concern" ? lineHref(c) : queueHref({ key: c.key })} testID="next-row" />;
}

function NothingWaits({ d }: { d: TodayData }) {
  return (
    <Empty title="All quiet" pose={d.done.count ? "win" : "rest"}>
      Papers, leaves and calls come here by themselves.
    </Empty>
  );
}

/** The one waiting thing: read it, answer it here, the next one comes. */
function WaitingCard({ c, d }: { c: Card; d: TodayData }) {
  const x = useDecide(c, d, () => undefined);
  const s = said(c, d);
  // These need more room than a card: names, texts, points.
  const big = c.kind === "opdDay" || c.kind === "cancelledOpd" || c.kind === "task" || c.kind === "written" || c.kind === "emails" || c.kind === "deletion" || c.kind === "doubtReport";
  return (
    <>
      <SwipeRow yes={!big && x.swipeYes ? { word: x.swipeWord, run: x.swipeYes } : undefined} more={x.more.length ? { run: x.openMore } : undefined} noDots testID="waiting">
        <White gap={12} testID="waiting-card">
          <Face s={{ ...s, facts: s.facts.slice(0, 3) }} back={!!c.back} onMore={x.more.length || x.canLater ? x.openMore : undefined} />
          {big ? null : <Extra c={c} x={x} d={d} small />}
          {!c.actions.length ? null : big ? (
            <Button icon="next" onPress={() => open(queueHref({ key: c.key }))} testID="open-card">
              Look at it
            </Button>
          ) : (
            <Acts x={x} />
          )}
        </White>
      </SwipeRow>
      {x.panels}
    </>
  );
}
