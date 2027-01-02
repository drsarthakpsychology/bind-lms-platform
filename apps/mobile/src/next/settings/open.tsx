import * as React from "react";

import type { Switch, SwitchGroup } from "@/admin/live";
import { useAdminRole } from "@/admin/role";
import type { AdminLabMarks, AppSwitches } from "@/api/contract";
import { queryClient } from "@/api/queries";
import { Card, Group, Load, Panel, Quiet, Row, Screen, T, Toggle, open } from "@/next/kit";
import { labKey, rulesKey, setLabMark, setNewRule, setPart, useLabMarks, useNewRules, useParts } from "@/next/api/settings";
import { flip, useFlips } from "./flip";
import { NeedsNet } from "./parts";

/** What students can open. What is off stands on top, because that is what he forgets. */
export function OpenParts() {
  const q = useParts();
  const over = useFlips<boolean>();
  const { canWrite } = useAdminRole();
  const [lab, setLab] = React.useState(false);
  const all = (q.data ?? []).flatMap((g) => g.items);
  const isOn = (i: Switch) => over(`part-${i.key}`, i.state === "unlocked");
  const off = all.filter((i) => !isOn(i));
  const news = !q.data ? undefined : off.length ? `${all.length - off.length} parts on, ${off.length} off` : "Everything is open";

  const press = (i: Switch) => {
    const on = isOn(i);
    flip({
      key: `part-${i.key}`,
      from: on,
      to: !on,
      word: `${i.name} is ${on ? "off" : "on"}`,
      note: on ? "Students keep their progress" : undefined,
      ask: on ? { title: `Turn ${i.name} off for students?`, body: "They do not see it any more. What they did is kept.", yes: "Turn it off" } : undefined,
      run: () => setPart(i.key, !on, on ? "unlocked" : i.state === "unlocked" ? "off" : i.state),
      keep: () => queryClient.setQueriesData<SwitchGroup[]>({ queryKey: ["admin", "switches"] }, (gs) => gs?.map((g) => ({ ...g, items: g.items.map((x) => (x.key === i.key ? { ...x, state: on ? ("off" as const) : ("unlocked" as const) } : x)) }))),
    });
  };
  const line = (i: Switch) => (
    <Row
      key={i.key}
      flat
      title={i.name}
      sub={i.about || undefined}
      onPress={i.key === "lab" ? () => setLab(true) : undefined}
      end={<Toggle on={isOn(i)} off={!canWrite} onChange={() => press(i)} label={i.name} testID={`part-${i.key}`} />}
    />
  );
  return (
    <Screen title="What students can open" under={news} back="/admin/more" testID="page-open" onRefresh={q.refetch}>
      <NeedsNet />
      <Load q={q} what="the parts" n={6}>
        {(groups) => (
          <>
            {off.length ? (
              <Group title="Students do not see these">
                <Card pad={false} gap={0} testID="parts-off">
                  {off.map(line)}
                </Card>
              </Group>
            ) : null}
            {groups.map((g) => {
              const on = g.items.filter(isOn);
              return on.length ? (
                <Group key={g.title} title={g.title}>
                  <Card pad={false} gap={0}>
                    {on.map(line)}
                  </Card>
                </Group>
              ) : null;
            })}
          </>
        )}
      </Load>
      <NewRules canWrite={canWrite} />
      <T tone="soft">A change reaches every phone within a minute. For one student or one batch, open them in Students.</T>
      <Quiet icon="people" onPress={() => open("/admin/access")}>
        For some students only
      </Quiet>
      <LabPanel open={lab} onClose={() => setLab(false)} canWrite={canWrite} />
    </Screen>
  );
}

const RULE_ABOUT: Record<string, string> = {
  session_notices: "When you press Start, everybody of that session gets a notice",
  attendance_sessions_only: "OPD days no longer count into the attendance number",
  points_v2: "The leaderboard counts with the new points",
};
/** Rules that start off. Hidden when this server does not have them. */
function NewRules({ canWrite }: { canWrite: boolean }) {
  const q = useNewRules();
  const over = useFlips<boolean>();
  const list = q.data?.switches ?? [];
  if (!list.length) return null;
  const press = (x: AppSwitches["switches"][number], now: boolean) =>
    flip({
      key: `rule-${x.key}`,
      from: now,
      to: !now,
      word: `${x.name}: ${now ? "off" : "on"}`,
      run: () => setNewRule(x.key, !now),
      keep: () => queryClient.setQueryData<AppSwitches>(rulesKey, (d) => (d ? { ...d, switches: d.switches.map((y) => (y.key === x.key ? { ...y, on: !now } : y)) } : d)),
    });
  return (
    <Group title="New rules">
      <Card pad={false} gap={0} testID="new-rules">
        {list.map((x) => {
          const now = over(`rule-${x.key}`, x.on);
          return <Row key={x.key} flat title={x.name} sub={x.ready ? RULE_ABOUT[x.key] : "Waits for its database step"} end={<Toggle on={now} off={!canWrite || (!x.ready && !now)} onChange={() => press(x, now)} label={x.name} testID={`rule-${x.key}`} />} />;
        })}
      </Card>
    </Group>
  );
}

type Item = AdminLabMarks["items"][number];
/** Each experiment: do students see it, and has he checked it. */
function LabPanel({ open: on, onClose, canWrite }: { open: boolean; onClose: () => void; canWrite: boolean }) {
  const q = useLabMarks(on);
  const over = useFlips<boolean>();
  const keep = (id: string, b: Partial<Item>) => queryClient.setQueryData<AdminLabMarks>(labKey, (d) => (d ? { ...d, items: d.items.map((x) => (x.id === id ? { ...x, ...b } : x)) } : d));
  const show = (x: Item) => {
    const hidden = over(`lab-hidden-${x.id}`, x.hidden);
    flip({ key: `lab-hidden-${x.id}`, from: hidden, to: !hidden, word: `${x.title} ${hidden ? "shows again" : "is hidden"}`, note: hidden ? undefined : "What students did is kept", run: () => setLabMark(x.id, { hidden: !hidden }), keep: () => keep(x.id, { hidden: !hidden }) });
  };
  const check = (x: Item) => {
    const checked = over(`lab-checked-${x.id}`, x.checked);
    flip({ key: `lab-checked-${x.id}`, from: checked, to: !checked, word: checked ? "Not checked any more" : "Checked", note: x.title, run: () => setLabMark(x.id, { checked: !checked }), keep: () => keep(x.id, { checked: !checked }) });
  };
  return (
    <Panel open={on} onClose={onClose} title="Psychology Lab">
      <T tone="soft">The switch shows an experiment to students. Checked is only your own note.</T>
      <Load q={q} what="the experiments" n={6} empty={<T>No experiments yet.</T>}>
        {(d) =>
          d.items.map((x) => {
            const checked = over(`lab-checked-${x.id}`, x.checked);
            return (
              <Row
                key={x.id}
                icon={checked ? "check" : "brain"}
                tone={checked ? "good" : undefined}
                title={x.title}
                sub={checked ? "Checked by you" : "Not checked yet. Press to mark it"}
                onPress={canWrite ? () => check(x) : undefined}
                end={<Toggle on={!over(`lab-hidden-${x.id}`, x.hidden)} off={!canWrite} onChange={() => show(x)} label={`Show ${x.title}`} testID={`lab-${x.id}`} />}
              />
            );
          })
        }
      </Load>
    </Panel>
  );
}
