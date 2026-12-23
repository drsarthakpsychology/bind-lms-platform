import { useLocalSearchParams } from "expo-router";
import { pushOnce } from "@/api/prefetch";
import { ChevronLeft, ChevronRight } from "lucide-react-native";
import * as React from "react";
import { View } from "react-native";

import { dateLabel } from "@/clinic/logic";
import { IconButton, Row, RowList, RowsSkeleton, T } from "@/ds";
import { Screen } from "../ui";
import { space, useTheme } from "@/theme";
import { useActivity, useRefreshAdmin, useThisWeek } from "../api";
import type { ThisWeekLine } from "../contract";
import { ago } from "../format";
import { Block, Dot, Figures, Loaded, Meter, Quiet, ScrollTabs, TabSwap } from "../kit";
import { openStudent } from "../nav";
import { NeedHelp } from "./need-help";

const VIEWS = [
  { id: "live" as const, name: "Live" },
  { id: "behind" as const, name: "Need help" },
  { id: "week" as const, name: "This week" },
];
type View_ = (typeof VIEWS)[number]["id"];

function Live() {
  const q = useActivity();
  return (
    <Loaded q={q} soon what="activity" skeleton={<RowsSkeleton rows={6} />}>
      {({ data: d }) => (
        <>
          <Figures
            items={[
              { value: String(d.totals.activeNow), label: "on now" },
              { value: `${d.totals.active7}/${d.totals.students}`, label: "active this week" },
              { value: `${d.totals.hours30} h`, label: "studied in 30 days" },
              { value: String(d.totals.lecturesDone), label: "lectures finished" },
            ]}
          />
          <Block title="On VIBHA now" count={d.live.length || undefined}>
            {d.live.length ? (
              <RowList>
                {d.live.map((l) => (
                  <Row key={l.userId} testID={`live-${l.userId}`} icon={<Dot tone={l.watching ? "ok" : "info"} />} title={l.name || "A student"} meta={l.where ?? l.meta ?? undefined} trailing={l.since ? ago(l.since).replace(" ago", "") : undefined} onPress={() => openStudent(l.userId, "activity")} />
                ))}
              </RowList>
            ) : (
              <Quiet>Nobody is on right now.</Quiet>
            )}
          </Block>
          {d.pages.length ? (
            <Block title="Where the time goes">
              <View style={{ gap: space[3] }}>
                {d.pages.map((p) => {
                  const top = d.pages[0]!.min || 1;
                  return (
                    <View key={p.label} style={{ gap: space[1] }}>
                      <Row title={p.label} trailing={`${Math.round(p.min / 60)} h`} />
                      <Meter pct={(p.min / top) * 100} />
                    </View>
                  );
                })}
              </View>
            </Block>
          ) : null}
        </>
      )}
    </Loaded>
  );
}

/** Lines whose page is somewhere else open it; the others open their names here. */
const GOES: Partial<Record<ThisWeekLine["key"], string>> = { help: "/admin/activity?view=behind", waiting: "/admin" };

/** How the week went, as on the website: six lines, each opens the names behind it. The arrows change the week. */
export function ThisWeekPart() {
  const [back, setBack] = React.useState(0);
  const [open, setOpen] = React.useState<ThisWeekLine["key"] | null>(null);
  const c = useTheme();
  const q = useThisWeek(back);
  const word = back === 0 ? "This week" : back === 1 ? "Last week" : `${back} weeks ago`;
  const go = (n: number) => {
    setOpen(null);
    setBack(n);
  };
  return (
    <View style={{ gap: space[4] }}>
      <View style={{ flexDirection: "row", alignItems: "center", gap: space[2] }}>
        <View style={{ flex: 1, minWidth: 0 }} accessibilityLiveRegion="polite">
          <T v="h2">{word}</T>
          <T v="small" tone="muted" num testID="week-dates">
            {q.data ? `${dateLabel(q.data.from)} to ${dateLabel(q.data.to)}` : " "}
          </T>
        </View>
        <IconButton label="The week before" onPress={() => go(back + 1)} testID="week-back">
          <ChevronLeft size={20} color={c.ink} />
        </IconButton>
        {back ? (
          <IconButton label="The week after" onPress={() => go(back - 1)} testID="week-next">
            <ChevronRight size={20} color={c.ink} />
          </IconButton>
        ) : null}
      </View>
      <Loaded q={q} soon what="the week" skeleton={<RowsSkeleton rows={6} />}>
        {(d) => (
          <>
            {d.failed.length ? (
              <T v="small" tone="danger">
                {`Could not count just now: ${d.failed.join(", ")}. Pull down to try again.`}
              </T>
            ) : null}
            <RowList>
              {d.lines.map((l) => {
                const to = GOES[l.key];
                const on = open === l.key;
                return (
                  <Row
                    key={l.key}
                    testID={`week-${l.key}`}
                    title={l.label}
                    meta={l.was}
                    trailing={<T v="h3" num>{l.value}</T>}
                    onPress={to ? () => pushOnce(to) : l.people.length ? () => setOpen(on ? null : l.key) : undefined}
                    below={
                      on && !to ? (
                        <View style={{ paddingTop: space[2] }} testID={`week-${l.key}-names`}>
                          {l.people.map((p) => (
                            <Row key={p.userId} title={p.name} meta={p.note} onPress={() => openStudent(p.userId)} testID={`week-${l.key}-${p.userId}`} />
                          ))}
                        </View>
                      ) : undefined
                    }
                  />
                );
              })}
            </RowList>
          </>
        )}
      </Loaded>
    </View>
  );
}

/** Activity: who is on now, who needs help, how the week went. */
export function AdminActivityScreen() {
  const params = useLocalSearchParams<{ view?: string }>();
  const asked = VIEWS.some((v) => v.id === params.view) ? (params.view as View_) : null;
  const [view, setView] = React.useState<View_>(asked ?? "live");
  // A new address (Home's "on VIBHA now", a to-do) picks its view even when the tab is already open.
  const [seen, setSeen] = React.useState(params.view);
  if (params.view !== seen) {
    setSeen(params.view);
    if (asked) setView(asked);
  }
  const { refresh, refreshing } = useRefreshAdmin();
  return (
    <Screen listSlot title="Activity" testID="admin-activity" gap={space[5]} onRefresh={refresh} refreshing={refreshing}>
      <ScrollTabs tabs={VIEWS} value={view} onChange={setView} />
      <TabSwap tabs={VIEWS} value={view} gap={space[5]}>
        {view === "live" ? <Live /> : view === "behind" ? <NeedHelp /> : <ThisWeekPart />}
      </TabSwap>
    </Screen>
  );
}
