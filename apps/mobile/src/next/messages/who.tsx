import * as React from "react";
import { View } from "react-native";

import type { NudgeKind } from "@/api/contract";
import { useAudience, useOpdGroups, useOwes, useTeams, type Audience, type Person, type To } from "@/next/api/messages";
import { Avatar, Button, Chips, Empty, Group, Load, Notice, Panel, Row, Rows, Screen, Search, Skeleton, T, Tick, type IconName } from "@/next/kit";
import { dayWords } from "./when";
import { count } from "./parts";

const OWES: { id: Exclude<NudgeKind, "any">; title: string; icon: IconName }[] = [
  { id: "pdf", title: "OPD papers", icon: "paper" },
  { id: "assignments", title: "A task", icon: "list" },
  { id: "attendance", title: "Low attendance", icon: "warn" },
  { id: "quiet", title: "Not opened for 7 days", icon: "night" },
];
const running = (a: Audience | undefined) => (a?.batches ?? []).filter((b) => b.sub !== "Ended" && b.count > 0);

/** First step of a message: who is it for? A tap on a group is enough, students are ticked one by one. */
export function WhoPage({ onPick, onOwes, start, onBack, old }: { /** A message he began and did not send. */ old?: { title: string; open: () => void } | null; onPick: (to: To) => void; onOwes: (kind: Exclude<NudgeKind, "any">, ids: string[], words: { title: string; text: string }) => void; start: string[] | null; onBack?: () => void }) {
  const a = useAudience();
  const [people, setPeople] = React.useState(start !== null);
  const [panel, setPanel] = React.useState<"team" | "day" | "batch" | null>(null);
  const ids = running(a.data).map((b) => b.id);
  const teams = useTeams(ids, panel === "team");
  const days = useOpdGroups(ids, panel === "day");
  const owes = useOwes(true);
  if (people) return <PickPeople a={a} start={start ?? []} onDone={(list) => onPick({ kind: "people", ids: list })} onBack={start !== null && onBack ? onBack : undefined} />;
  const pick = (to: To) => {
    setPanel(null);
    onPick(to);
  };
  const close = () => setPanel(null);
  const owe = OWES.map((o) => ({ ...o, list: (owes.data?.students ?? []).filter((s) => s.owes.some((x) => x.key === o.id)) }));
  return (
    <Screen title="Who is it for?" back="/admin/messages" onRefresh={a.refetch} testID="message-who">
      {old ? (
        <Notice icon="pen" word="Go on" onPress={old.open} testID="old-draft">
          {`Not sent yet: ${old.title}`}
        </Notice>
      ) : null}
      <Load q={a} skeleton="rows" n={6} what="who can get it">
        {(d) => (
          <>
            <Row icon="me" title="Some students" sub="Search and tick" onPress={() => setPeople(true)} testID="to-people" />
            <Row icon="people" title="A team" onPress={() => setPanel("team")} testID="to-team" />
            <Row icon="clinic" title="An OPD day" sub="Everybody who comes that day" onPress={() => setPanel("day")} testID="to-day" />
            <Row icon="book" title="A batch" onPress={() => setPanel("batch")} testID="to-batch" />
            <Row icon="stamp" title="Everybody" sub={count(d.everyone, "student")} onPress={() => pick({ kind: "everyone", count: d.everyone })} testID="to-everyone" />
          </>
        )}
      </Load>
      <Group title="Who owes something">
        {owes.data ? (
          owe.some((o) => o.list.length) ? (
            owe.filter((o) => o.list.length).map((o) => <Row key={o.id} icon={o.icon} title={o.title} sub={count(o.list.length, "student")} onPress={() => onOwes(o.id, o.list.map((s) => s.id), owes.data!.texts[o.id])} testID={`owes-${o.id}`} />)
          ) : (
            <T tone="soft">Nobody owes anything. Nobody to remind.</T>
          )
        ) : owes.isError ? (
          <T tone="soft">This part did not load. Pull down to try again.</T>
        ) : (
          <Skeleton n={3} />
        )}
      </Group>

      <Panel open={panel === "team"} onClose={close} title="Which team?" testID="team-panel">
        <Load q={teams} skeleton="rows" what="the teams" empty={<Empty title="No teams yet" pose={null}>Teams are made in OPD.</Empty>}>
          {(list) =>
            (["evening", "morning"] as const).map((half) => {
              const rows = list.filter((t) => t.half === half);
              return rows.length ? (
                <Group key={half} title={half === "evening" ? "Evening" : "Morning"}>
                  {rows.map((t) => (
                    <Row key={t.id} icon="people" title={t.name} sub={t.members.map((m) => m.name.split(" ")[0]).join(", ")} grow={false} onPress={() => pick({ kind: "team", id: t.id, name: t.name, ids: t.members.map((m) => m.id) })} testID={`team-${t.id}`} />
                  ))}
                </Group>
              ) : null;
            })
          }
        </Load>
      </Panel>
      <Panel open={panel === "day"} onClose={close} title="Which OPD day?" testID="day-panel">
        <Load q={days} skeleton="rows" what="the OPD days" empty={<Empty title="No OPD day is planned" pose={null} />}>
          {(list) => list.map((d) => <Row key={d.date} icon="calendar" title={dayWords(d.date)} sub={`${count(d.ids.length, "student")} ${d.ids.length === 1 ? "comes" : "come"}`} grow={false} onPress={() => pick({ kind: "day", date: d.date, ids: d.ids })} testID={`day-${d.date}`} />)}
        </Load>
      </Panel>
      <Panel open={panel === "batch"} onClose={close} title="Which batch?" testID="batch-panel">
        {(a.data?.batches ?? []).filter((b) => b.count > 0).map((b) => (
          <Row key={b.id} icon="people" title={b.name} sub={[count(b.count, "student"), b.sub].filter(Boolean).join(", ")} grow={false} onPress={() => pick({ kind: "batch", id: b.id, name: b.name, count: b.count })} testID={`batch-${b.id}`} />
        ))}
        {(a.data?.courses ?? []).length ? (
          <Group title="Everybody with a lecture course">
            {a.data!.courses.map((c) => (
              <Row key={c.id} icon="play" title={c.name} sub={count(c.count, "student")} grow={false} onPress={() => pick({ kind: "course", id: c.id, name: c.name, count: c.count })} />
            ))}
          </Group>
        ) : null}
      </Panel>
    </Screen>
  );
}

/** Search and tick. The names already picked stay on top. */
function PickPeople({ a, start, onDone, onBack }: { a: ReturnType<typeof useAudience>; start: string[]; onDone: (ids: string[]) => void; onBack?: () => void }) {
  const [on, setOn] = React.useState(start);
  const [q, setQ] = React.useState("");
  const all = a.data?.people ?? [];
  const byId = new Map(all.map((p) => [p.id, p]));
  const w = q.trim().toLowerCase();
  const rows = (w ? all.filter((p) => `${p.name} ${p.roll ?? ""}`.toLowerCase().includes(w)) : all.filter((p) => !p.ended)).slice().sort((x, y) => x.name.localeCompare(y.name));
  const flip = (p: Person) => {
    setOn((l) => (l.includes(p.id) ? l.filter((x) => x !== p.id) : [...l, p.id]));
    // The next name can be typed at once.
    if (w) setQ("");
  };
  const top = (
    <Load q={a} skeleton="rows" n={8} what="the students">
      {() => (
        <View style={{ gap: 10 }}>
          <Search value={q} onChange={setQ} hint="Name or number" />
          {on.length ? <Chips items={on.map((id) => ({ id, title: byId.get(id)?.name ?? "Student" }))} onRemove={(id) => setOn((l) => l.filter((x) => x !== id))} testID="picked" /> : null}
          {w && !rows.length ? <Empty title={`Nobody is called ${q.trim()}`} pose={null} button="Show all" onPress={() => setQ("")} /> : null}
        </View>
      )}
    </Load>
  );
  return (
    <Screen
      title={on.length ? `${count(on.length, "student")} picked` : "Pick the students"}
      back={onBack ? undefined : "/admin/messages"}
      onRefresh={a.refetch}
      dock={
        <Button icon="check" off={!on.length ? "Tick somebody first" : false} onPress={() => onDone(on)} testID="people-done">
          {on.length ? `Message ${count(on.length, "student")}` : "Message"}
        </Button>
      }
      testID="message-people"
      list={
        <Rows
          data={a.data ? rows : []}
          keyOf={(p) => p.id}
          head={top}
          gap={6}
          row={(p) => <Tick on={on.includes(p.id)} title={p.name} sub={[p.batch, p.roll].filter(Boolean).join(", ")} lead={<Avatar name={p.name} size={36} />} onPress={() => flip(p)} testID={`pick-${p.id}`} />}
        />
      }
    />
  );
}
