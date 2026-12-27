import * as React from "react";
import { View } from "react-native";

import type * as S from "../api/students";
import { patchOne, patchStudents, studentsApi, useAccess, useCanWrite, useSections, useStudentList } from "../api/students";
import { Badge, Button, Chips, Confirm, Empty, Group, later, Load, Notice, open, Panel, Quiet, Row, Screen, Search, Segmented, T, Toggle } from "../kit";
import { firstOf, many } from "./logic";
import { act, LookOnly, Some, useParam } from "./parts";

/** S7. Open or close parts of VIBHA, for one or for many. */
export default function AccessPage() {
  const ids = (useParam("who") ?? "").split(",").filter(Boolean);
  const batch = useParam("batch");
  const list = useStudentList();
  const people = (list.data?.students ?? []).filter((s) => (batch ? s.batches.some((b) => b.id === batch) && s.state !== "ended" : ids.includes(s.id)));
  if (!batch && ids.length === 1) return <One id={ids[0]!} name={people[0]?.name ?? "This student"} />;
  if (!list.data)
    return (
      <Screen title="What they can open" back="/admin/students">
        <Load q={list} what="the students">
          {() => null}
        </Load>
      </Screen>
    );
  return <Many people={people} />;
}
const WAYS = ["Full", "Lectures only"];

function One({ id, name }: { id: string; name: string }) {
  const q = useAccess(id);
  const may = useCanWrite();
  const [find, setFind] = React.useState<string | null>(null);
  const first = firstOf(name);
  const d = q.data;
  const closed = d?.sections.filter((s) => !s.open || s.closedForAll).length ?? 0;
  const save = (word: string, next: (a: S.Access) => S.Access, run: () => Promise<unknown>, undo: () => Promise<unknown>) => {
    let back = () => {};
    later({ word, show: () => (back = patchOne<S.Access>({ access: id }, next)), back: () => back(), run, undo, changes: "student.access" });
  };
  const scope = (to: "full" | "lectures") => d && to !== d.scope && save(to === "full" ? "Full course" : "Lectures only", (a) => ({ ...a, scope: to, sections: a.sections.map((s) => ({ ...s, open: to === "full" })) }), () => studentsApi.setAccess([id], { scope: to }), () => studentsApi.setAccess([id], { scope: d.scope, sections: Object.fromEntries(d.sections.map((s) => [s.key, s.open])) }));
  const part = (s: S.Section, on: boolean) => save(`${s.name}: ${on ? "open" : "closed"}`, (a) => ({ ...a, sections: a.sections.map((x) => (x.key === s.key ? { ...x, open: on } : x)) }), () => studentsApi.setAccess([id], { sections: { [s.key]: on } }), () => studentsApi.setAccess([id], { sections: { [s.key]: !on } }));
  const give = (l: { id: string; title: string; course: string }, on: boolean) =>
    save(`${l.title}: ${on ? "given" : "taken back"}`, (a) => (on ? { ...a, held: [{ ...l, open: true, given: true, from: [] }, ...a.held], others: a.others.filter((o) => o.id !== l.id) } : { ...a, held: a.held.flatMap((h) => (h.id !== l.id ? [h] : h.from.length ? [{ ...h, given: false }] : [])), others: a.others }), () => studentsApi.giveLecture(id, l.id, on), () => studentsApi.giveLecture(id, l.id, !on));
  const groups = [...new Set((d?.sections ?? []).map((s) => s.group))];
  const own = (d?.held ?? []).filter((h) => h.given);
  return (
    <>
      <Screen title={!d ? "What they can open" : d.scope === "lectures" ? `${first} has lectures only` : closed ? `${first} can open all but ${closed}` : `${first} can open everything`} back={`/admin/student/${id}`} onRefresh={q.refetch} testID="access">
        <LookOnly />
        <Load q={q} what="what they can open">
          {(a) => (
            <>
              <Segmented items={WAYS} on={a.scope === "full" ? 0 : 1} onChange={(i) => may && scope(i ? "lectures" : "full")} label="How much" testID="scope" />
              {a.scope === "lectures" ? (
                <Notice icon="lock">Lectures only. The other parts stay closed until you choose Full.</Notice>
              ) : (
                groups.map((g) => (
                  <Group key={g} title={g}>
                    {a.sections
                      .filter((s) => s.group === g)
                      .map((s) => (
                        <Row key={s.key} title={s.name} sub={s.closedForAll ? "Closed for everyone in Settings" : undefined} end={<Toggle on={s.open && !s.closedForAll} off={!may || s.closedForAll} onChange={(on) => part(s, on)} label={s.name} testID={`part-${s.key}`} />} />
                      ))}
                  </Group>
                ))
              )}
              <Group title={`Single lectures given to ${first}`}>
                {own.length ? (
                  own.map((h) => (
                    <Row key={h.id} icon="play" title={h.title} sub={h.from.length ? `Also open through ${h.from.join(" and ")}` : h.course} end={may ? <Quiet onPress={() => give(h, false)} label={`Take back ${h.title}`}>Take back</Quiet> : undefined} />
                  ))
                ) : (
                  <T tone="soft">None. The batch decides which lectures they see.</T>
                )}
                {may && a.others.length ? (
                  <Quiet icon="plus" onPress={() => setFind("")} testID="give-lecture">
                    Give a lecture
                  </Quiet>
                ) : null}
              </Group>
            </>
          )}
        </Load>
      </Screen>
      <Panel open={find !== null} onClose={() => setFind(null)} title="Which lecture?">
        <Search value={find ?? ""} onChange={setFind} hint="Name of the lecture" />
        <Some items={(d?.others ?? []).filter((o) => `${o.title} ${o.course}`.toLowerCase().includes((find ?? "").trim().toLowerCase()))} n={12} word={(n) => `Show all ${n}`}>
          {(o) => <Row key={o.id} icon="play" title={o.title} sub={o.course} onPress={() => (setFind(null), give(o, true))} />}
        </Some>
      </Panel>
    </>
  );
}

type Will = "keep" | "open" | "close";
const NEXT: Record<Will, Will> = { keep: "open", open: "close", close: "keep" };
const SAYS: Record<Will, string> = { keep: "Stays as it is", open: "Will open", close: "Will close" };
const join = (l: string[]) => (l.length > 1 ? `${l.slice(0, -1).join(", ")} and ${l[l.length - 1]}` : (l[0] ?? ""));

/** For many: every part starts at Keep as it is, and one sentence says what will happen. */
function Many({ people }: { people: S.Student[] }) {
  const q = useSections();
  const may = useCanWrite();
  const [who, setWho] = React.useState(() => people.map((p) => p.id));
  const [will, setWill] = React.useState<Record<string, Will>>({});
  const [scope, setScope] = React.useState<0 | 1 | 2>(0);
  const [sure, setSure] = React.useState(false);
  const chosen = people.filter((p) => who.includes(p.id));
  const parts = q.data ?? [];
  const of = (w: Will) => parts.filter((p) => will[p.key] === w).map((p) => p.name);
  const says = [scope === 1 ? "Gives the full course." : scope === 2 ? "Leaves lectures only." : "", of("open").length && scope !== 2 ? `Opens ${join(of("open"))}.` : "", of("close").length && scope !== 2 ? `Closes ${join(of("close"))}.` : ""].filter(Boolean);
  const sentence = says.length ? `${says.join(" ")} The rest stays.` : "Tap a part to open or close it. The rest stays.";
  const groups = [...new Set(parts.map((s) => s.group))];
  const run = async () => {
    const ids = chosen.map((c) => c.id);
    const back = scope ? patchStudents(ids, { lecturesOnly: scope === 2 }) : () => {};
    const ok = await act(() => studentsApi.setAccess(ids, { ...(scope ? { scope: scope === 1 ? "full" : "lectures" } : {}), ...(scope !== 2 ? { sections: Object.fromEntries(Object.entries(will).filter(([, w]) => w !== "keep").map(([k, w]) => [k, w === "open"])) } : {}) }), { done: `Changed for ${many(ids.length, "student")}`, changes: "student.access" });
    if (!ok) back();
    else setWill({});
    return ok;
  };
  if (!people.length)
    return (
      <Screen title="What they can open" back="/admin/students">
        <Empty title="Nobody is picked" button="Pick students" onPress={() => open("/admin/students")}>
          Pick the students first, then choose what they can open.
        </Empty>
      </Screen>
    );
  return (
    <>
      <Screen title={`Change it for ${many(chosen.length, "student")}`} back="/admin/students" dock={may ? <Button off={!says.length ? "Choose what changes" : !chosen.length ? "Pick a student" : false} onPress={() => setSure(true)} testID="access-many">{`Change for ${many(chosen.length, "student")}`}</Button> : undefined}>
        <LookOnly />
        <Chips items={chosen.map((p) => ({ id: p.id, title: p.name }))} onRemove={(id) => setWho((w) => w.filter((x) => x !== id))} />
        <Says words={sentence} />
        <Segmented items={["Keep", "Full", "Lectures"]} on={scope} onChange={(i) => setScope(i as 0 | 1 | 2)} label="How much" />
        {scope === 2 ? null : (
          <Load q={q} what="the parts">
            {() =>
              groups.map((g) => (
                <Group key={g} title={g}>
                  {parts
                    .filter((s) => s.group === g)
                    .map((s) => {
                      const w = will[s.key] ?? "keep";
                      return <Row key={s.key} title={s.name} sub={s.closedForAll ? "Closed for everyone in Settings" : undefined} end={s.closedForAll ? undefined : <Badge tone={w === "open" ? "good" : w === "close" ? "problem" : "plain"} icon={w === "keep" ? "minus" : undefined}>{SAYS[w]}</Badge>} onPress={s.closedForAll ? undefined : () => setWill((o) => ({ ...o, [s.key]: NEXT[w] }))} label={`${s.name}. ${SAYS[w]}. Press to change`} />;
                    })}
                </Group>
              ))
            }
          </Load>
        )}
      </Screen>
      <Confirm open={sure} onClose={() => setSure(false)} title={`For ${many(chosen.length, "student")}?`} yes="Change it" onYes={run}>
        {`${sentence} ${chosen.slice(0, 6).map((c) => c.name).join(", ")}${chosen.length > 6 ? ` and ${chosen.length - 6} more` : ""}.`}
      </Confirm>
    </>
  );
}
function Says({ words }: { words: string }) {
  return (
    <View accessibilityLiveRegion="polite">
      <T v="lead">{words}</T>
    </View>
  );
}
