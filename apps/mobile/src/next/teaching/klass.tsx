import * as React from "react";

import { sortLearners, type LearnerRow, type LearnSort } from "@/admin/live";
import { sessionCalls, useClass, useMistakes, useSessions, type Mistake } from "@/next/api/teaching";
import { addDays, Avatar, Badge, Button, Card, Empty, FilterButton, Group, Load, open, openTab, Options, Panel, Quiet, Round, Row, Rows, Screen, Search, Showing, Skeleton, Stack, T, Tabs, timeWords, todayIn } from "@/next/kit";
import { BarLine } from "./piece";
import { attempt, useBatchTop, useMay } from "./shared";
import { agoWords, plural, whatOf, whenWords } from "./words";

/** Below this many answers a shared mistake says nothing. */
const ENOUGH = 5;
const SORT: Record<LearnSort, string> = { behind: "Behind first", active: "Most active", name: "By name" };
export const learnerWords = (r: LearnerRow): string => {
  const last = r.lastActive ? agoWords(r.lastActive) : "";
  return [`${r.lecturesDone} of ${r.lecturesAvailable} lectures`, r.avgTestPct === null ? "no test yet" : `tests ${r.avgTestPct} percent`, !last ? "never opened the app" : last === "just now" ? "here just now" : `here ${last} ago`].join(", ");
};

/** T14. Read before a discussion: what many get wrong, and who is behind. */
export function KlassPage() {
  const batch = useBatchTop();
  const { may } = useMay();
  const q = useClass();
  const mistakes = useMistakes(batch.id);
  const [tab, setTab] = React.useState("wrong");
  const [sort, setSort] = React.useState<LearnSort>("behind");
  const [find, setFind] = React.useState("");
  const [panel, setPanel] = React.useState<null | "sort" | "more" | "use">(null);
  const [use, setUse] = React.useState<Mistake | null>(null);
  const people = React.useMemo(() => (q.data ? sortLearners(q.data.students, { q: find, cohort: batch.id ?? "", sort }) : []), [q.data, find, batch.id, sort]);
  const behind = people.filter((p) => p.behind).length;
  const items = (mistakes.data?.items ?? []).filter((m) => m.students >= ENOUGH).slice(0, 3);
  const hard = q.data?.class.hardest ?? [];
  const top = items[0];
  return (
    <>
      <Screen
        {...batch.top}
        title="The class"
        under={tab === "people" ? (behind ? `${behind} are behind` : "Nobody is behind") : !mistakes.data ? undefined : top ? `Many mix up ${top.label}` : "Not enough answers yet"}
        back="/admin/teaching"
        testID="class"
        side={<Round icon="more" label="More" onPress={() => setPanel("more")} testID="class-more" />}
        onRefresh={() => Promise.all([q.refetch(), mistakes.refetch()])}
        list={
          <Rows
            data={tab === "people" ? people : []}
            keyOf={(r) => r.id}
            head={
              <Stack gap={12}>
                <Tabs
                  items={[
                    { id: "wrong", title: "What is hard" },
                    { id: "people", title: "Students", count: behind || undefined },
                  ]}
                  on={tab}
                  onChange={setTab}
                  testID="class-tabs"
                />
                {tab === "wrong" ? (
                  <>
                    <Load q={mistakes} skeleton="card" what="the shared mistakes">
                      {(d) =>
                        items.length ? (
                          <Group title={d.whole ? "Often mixed up, all students together" : "Mixed up in the last weeks"}>
                            {items.map((m) => (
                              <Card key={m.id}>
                                <T v="h3">{m.label.charAt(0).toUpperCase() + m.label.slice(1)}</T>
                                <BarLine label={`${m.students} of ${m.of} students`} value={Math.round((m.students / Math.max(1, m.of)) * 100)} unit=" percent" share={m.students / Math.max(1, m.of)} strong />
                                {m.subject ? <T v="small">{m.subject}</T> : null}
                                {may ? (
                                  <Quiet icon="help" onPress={() => (setUse(m), setPanel("use"))} testID={`use-${m.id}`}>
                                    Use as the question
                                  </Quiet>
                                ) : null}
                              </Card>
                            ))}
                          </Group>
                        ) : (
                          <Empty title="Not enough answers yet">{`It starts when ${ENOUGH} students have answered.`}</Empty>
                        )
                      }
                    </Load>
                    {hard.length ? (
                      <Group title="Hardest subjects">
                        {hard.slice(0, 3).map((h) => (
                          <Card key={h.id}>
                            <BarLine label={h.title} value={h.avgTestPct} unit=" percent right" share={h.avgTestPct / 100} />
                            <T v="small">{`${plural(h.takers, "student")} took the test`}</T>
                          </Card>
                        ))}
                      </Group>
                    ) : null}
                    {behind ? <Row icon="people" title={`${plural(behind, "student")} ${behind === 1 ? "is" : "are"} behind`} sub="See who, and message them" onPress={() => setTab("people")} testID="see-behind" /> : null}
                  </>
                ) : (
                  <>
                    {!q.data ? <Load q={q} skeleton={<Skeleton kind="rows" n={6} />} what="the students">{() => null}</Load> : null}
                    <Search value={find} onChange={setFind} side={<FilterButton on={sort === "behind" ? 0 : 1} onPress={() => setPanel("sort")} />} />
                    {sort !== "behind" ? <Showing onClear={() => setSort("behind")}>{SORT[sort]}</Showing> : null}
                    {behind && may && sort === "behind" && !find ? (
                      <Quiet icon="message" onPress={() => open(`/admin/message/new?to=${people.filter((p) => p.behind).map((p) => p.id).join(",")}`)} testID="write-behind">
                        {`Message the ${behind} who are behind`}
                      </Quiet>
                    ) : null}
                  </>
                )}
              </Stack>
            }
            empty={tab === "people" && q.data ? <T tone="soft">{find ? `Nobody is called ${find.trim()}` : "No students in this batch yet."}</T> : null}
            row={(r) => <Row lead={<Avatar name={r.name} size={40} />} title={r.name} sub={learnerWords(r)} more={r.account !== "active" ? <Badge>Paused</Badge> : r.behind ? <Badge tone="careful">Behind</Badge> : undefined} to={`/admin/student/${r.id}/learning`} testID={`learner-${r.id}`} />}
          />
        }
      />
      {batch.panel}
      <Panel open={panel === "sort"} onClose={() => setPanel(null)} title="In which order?">
        {(Object.keys(SORT) as LearnSort[]).map((s) => (
          <Row key={s} title={SORT[s]} picked={sort === s} onPress={() => (setSort(s), setPanel(null))} />
        ))}
      </Panel>
      <Panel open={panel === "more"} onClose={() => setPanel(null)} title="The class">
        <Options
          items={[
            { icon: "trophy", title: "Leaderboard", sub: "With all names, only for you", onPress: () => (setPanel(null), open("/game/leaderboard")) },
            { icon: "people", title: "All students", onPress: () => (setPanel(null), openTab("/admin/students")) },
          ]}
        />
      </Panel>
      <UsePanel m={use} cohort={batch.id} open={panel === "use"} onClose={() => setPanel(null)} />
    </>
  );
}

/** Puts a shared mistake after one of the next sessions. */
function UsePanel({ m, cohort, open: on, onClose }: { m: Mistake | null; cohort: string | null; open: boolean; onClose: () => void }) {
  const today = todayIn();
  const q = useSessions(on ? cohort : null, today, addDays(today, 21));
  const next = (q.data ?? []).filter((s) => s.status !== "cancelled" && s.tracking?.state !== "ended").slice(0, 4);
  return (
    <Panel open={on} onClose={onClose} title="After which session?">
      {m ? (
        <Card tone="good">
          <T v="bold">{m.ask}</T>
        </Card>
      ) : null}
      {!q.data ? <Skeleton kind="rows" n={2} /> : null}
      {next.map((s) => (
        <Row
          key={s.id}
          icon="calendar"
          title={`${whatOf(s).what} ${whenWords(s.date)}`}
          sub={`${whatOf(s).topic ? `${whatOf(s).topic}, ` : ""}${timeWords(s.start)}`}
          onPress={() => void attempt(() => sessionCalls.saveQuestion(s.id, m!.ask), "session.answer", "It goes out when that session ends").then(onClose).catch(() => undefined)}
          testID={`use-in-${s.id}`}
        />
      ))}
      {q.data && !next.length ? (
        <Button icon="plus" onPress={() => (onClose(), open("/admin/sessions/edit"))}>
          Add a session
        </Button>
      ) : null}
    </Panel>
  );
}
