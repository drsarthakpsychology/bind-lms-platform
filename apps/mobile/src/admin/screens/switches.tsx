import { useQueryClient } from "@tanstack/react-query";
import { FlaskConical, RotateCcw, UserRound } from "lucide-react-native";
import * as React from "react";
import { View } from "react-native";

import { messageOf } from "@/api/errors";
import { showNow } from "@/api/optimistic";
import { keys } from "@/api/queries";
import { Row, RowsSkeleton, T, Filters, filterGroup } from "@/ds";
import { toast } from "@/ds/toast";
import { haptic } from "@/lib/haptics";
import { space, useTheme } from "@/theme";
import { ConfirmSheet, Loaded } from "../kit";
import { liveCalls, useSwitches, type Switch, type SwitchGroup, type SwitchState } from "../live";
import { openAsTestStudent, setTestMode, testModeCalls, useTestMode } from "../test-mode";
import { ControlSwitch, Group, LockLine, Panel, Screen } from "../ui";
import { guarded, useAdminRole } from "../role";

/** On or Off is all there is. An older "live" (shown, but locked) counts as Off. */
export const isOn = (s: SwitchState): boolean => s === "unlocked";

/** The toast line after a change. Off says students keep their progress. */
export function switchDoneLine(name: string, on: boolean): string {
  return on ? `${name} is on for students.` : `${name} is off. Students no longer see it, and their progress is kept.`;
}

/**
 * What students can open: one On or Off switch per feature, grouped by kind.
 * A press saves at once, with Undo on the toast (the same as the website).
 * Off means students see no trace of it.
 */
export function SwitchesScreen() {
  const q = useSwitches();
  const qc = useQueryClient();
  const { role } = useAdminRole();
  const [show, setShow] = React.useState<"" | "on" | "off">("");
  const saving = React.useRef(new Set<string>());
  const all = (q.data ?? []).flatMap((g) => g.items);
  const n = all.filter((f) => isOn(f.state)).length;
  const save = async (f: Switch, state: SwitchState, undoing = false) => {
    // One change at a time for each switch: a quick second press waits for the first answer.
    if (saving.current.has(f.key)) return;
    await guarded(role, "switch", async () => {
      saving.current.add(f.key);
      const on = isOn(state);
      // The switch moves at once; it goes back, with the reason, if the server says no.
      const undo = showNow<SwitchGroup[]>(qc, keys.admin("switches"), (groups) => groups.map((g) => ({ ...g, items: g.items.map((x) => (x.key === f.key ? { ...x, state } : x)) })));
      try {
        await liveCalls.setSwitch(f.key, state);
        haptic.success();
        toast.show(undoing ? `Undone. ${switchDoneLine(f.name, on)}` : switchDoneLine(f.name, on), undoing ? undefined : { action: { label: "Undo", onPress: () => void save(f, f.state, true) } });
        void qc.invalidateQueries({ queryKey: ["admin"] });
      } catch (e) {
        undo();
        haptic.warn();
        toast.show(messageOf(e));
      } finally {
        saving.current.delete(f.key);
      }
    });
  };
  return (
    <Screen title="What students can open" lead={q.data ? `${n} on, ${all.length - n} off` : undefined} testID="admin-switches" onRefresh={() => void q.refetch()} refreshing={q.isRefetching}>
      <Loaded q={q} what="features" skeleton={<RowsSkeleton rows={6} />}>
        {(groups) => (
          <View style={{ gap: space[5] }}>
            <Filters testID="switches-filter" groups={[filterGroup({ label: "Show", value: show, onChange: setShow, testID: "switch-filter", options: [{ id: "", name: "All" }, { id: "on", name: "On", count: n }, { id: "off", name: "Off", count: all.length - n }] })]} />
            {groups.map((g) => {
              const items = g.items.filter((f) => !show || isOn(f.state) === (show === "on"));
              if (!items.length) return null;
              return (
                <Group key={g.title} title={g.title}>
                  <Panel rows>
                    {items.map((f) => (
                      <ControlSwitch key={f.key} testID={`feature-${f.key}`} title={f.name} meta={[f.about, f.state === "live" ? "Only admins see it now." : ""].filter(Boolean).join(" ") || undefined} value={isOn(f.state)} onChange={(v) => void save(f, v ? "unlocked" : "off")} />
                    ))}
                  </Panel>
                </Group>
              );
            })}
            <T v="caption" tone="muted" style={{ paddingHorizontal: space[1] }}>
              Off means students do not see it at all. Admins can always open everything.
            </T>
          </View>
        )}
      </Loaded>
    </Screen>
  );
}

/**
 * Test mode: the switch, what it does, the way into the student side as the
 * hidden test student, and the reset. While it is on, every admin screen
 * carries the test strip under its bar.
 */
export function TestModeScreen() {
  const c = useTheme();
  const on = useTestMode() === "admin";
  const { viewOnly } = useAdminRole();
  const [confirm, setConfirm] = React.useState(false);
  const reset = async () => {
    setConfirm(false);
    try {
      await testModeCalls.reset();
      haptic.success();
      toast.show("Test data reset");
    } catch (e) {
      toast.show(messageOf(e));
    }
  };
  return (
    <Screen title="Test mode" lead={on ? "On" : "Off"} testID="admin-test-mode">
      <Panel style={{ gap: space[3] }}>
        <View style={{ flexDirection: "row", gap: space[3], alignItems: "flex-start" }}>
          <View style={{ width: 40, height: 40, borderRadius: 20, backgroundColor: on ? c.warnBg : c.bg, alignItems: "center", justifyContent: "center" }}>
            <FlaskConical size={18} color={on ? c.warnFg : c.muted} />
          </View>
          <View style={{ flex: 1, gap: 2 }}>
            <T v="bodyStrong">{on ? "Test mode is on" : "Test mode is off"}</T>
            <T v="small" tone="muted">
              {on ? "Messages, marks and posts you make now go only to the hidden test student. Real students see nothing." : "Turn it on to try lessons, practice, the clinic and doubts as a hidden test student, without touching real students."}
            </T>
          </View>
        </View>
      </Panel>
      <Group title="Switch">
        <Panel>
          <ControlSwitch title="Test mode" meta="Use the student side as a hidden test student" value={on} onChange={(v) => void setTestMode(v)} testID="test-mode-switch" />
        </Panel>
      </Group>
      <Group title="While it is on">
        <Panel rows>
          <Row title="Open as test student" meta={on ? "The student tabs open. A bar leads back here." : "Turn test mode on first"} icon={<UserRound size={20} color={on ? c.ink : c.faint} />} onPress={on ? () => void openAsTestStudent() : undefined} testID="test-mode-open" />
          <Row title="Reset test data" meta={viewOnly ? undefined : "Wipe the test student's progress and test posts"} icon={<RotateCcw size={20} color={on && !viewOnly ? c.ink : c.faint} />} onPress={on && !viewOnly ? () => setConfirm(true) : undefined} below={viewOnly ? <LockLine /> : undefined} testID="test-mode-reset" />
        </Panel>
      </Group>
      <Group title="What stays safe">
        <Panel>
          <View style={{ gap: space[2] }}>
            {["Real students never get a test message, mark or post.", "The class boards and numbers leave the test student out.", "Turning it off takes you back to normal at once."].map((line) => (
              <T key={line} v="small" tone="muted">
                {line}
              </T>
            ))}
          </View>
        </Panel>
      </Group>
      <ConfirmSheet open={confirm} onClose={() => setConfirm(false)} title="Reset test data?" body="The test student starts again from nothing. Real students are not touched." confirm="Reset" danger onConfirm={() => void reset()} testID="confirm-test-reset" />
    </Screen>
  );
}
