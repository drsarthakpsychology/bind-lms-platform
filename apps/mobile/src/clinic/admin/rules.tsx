import { useQueryClient } from "@tanstack/react-query";
import * as React from "react";
import { View } from "react-native";

import { ApiFailure, messageOf } from "@/api/errors";
import { useRefreshAdmin } from "@/admin/api";
import { DateField } from "@/admin/date-field";
import { Notice } from "@/admin/kit";
import { guarded, useAdminRole } from "@/admin/role";
import { EmptyState, Group, Panel, Screen } from "@/admin/ui";
import { Button, Row, SwitchRow, T, toast } from "@/ds";
import { haptic } from "@/lib/haptics";
import { space } from "@/theme";
import { dateLabel, istInstant, istParts, timeLabel } from "../logic";
import { RULE_NUMBERS, rulesChange, rulesDraft, startDates, startLabel, startRulesBody, START_KEYS, WEEKDAY_NAMES, type Board, type RuleNumber, type RulesDraft } from "../plan";
import { boardCalls, useBoard } from "../plan-api";
import { BOARD_OFF } from "./board";
import { TimeField } from "./session-day";
import { ClinicLoaded, ClinicSectionsSkeleton, LineRow, Pills, Stepper } from "./kit";
import { OpdListGroup } from "./opd-prefs";
import { Planner } from "./planner";

/**
 * The planner's rules of one cohort, as on the website's board settings: when
 * it plans by itself, the limits that keep days steady, case papers, and the
 * OPD start date for each internship length. Saving sends only what changed
 * and offers Undo. A View Admin sees the values only. Automatic planning
 * (Off, Show me first, On) is last, and asks before it is turned on.
 */

const DAYS = WEEKDAY_NAMES.map((d, i) => ({ id: String(i), name: d.slice(0, 3) }));
export const READ_ONLY = "You can see these rules. Only the Super Admin can change them.";

function useSave() {
  const qc = useQueryClient();
  const { role } = useAdminRole();
  const [busy, setBusy] = React.useState<string | null>(null);
  const run = async <R,>(tag: string, call: () => Promise<R>, onFail?: (e: unknown) => boolean): Promise<R | null> =>
    (await guarded(role, "clinic", async () => {
      setBusy(tag);
      try {
        const r = await call();
        haptic.success();
        return r;
      } catch (e) {
        haptic.warn();
        if (!onFail?.(e)) toast.show(messageOf(e));
        return null;
      } finally {
        setBusy(null);
        void qc.invalidateQueries({ queryKey: ["admin"] });
      }
    })) ?? null;
  return { busy, run };
}

function NumberLine({ k, value, canAct, onChange }: { k: RuleNumber; value: number; canAct: boolean; onChange: (n: number) => void }) {
  const n = RULE_NUMBERS.find((x) => x.key === k)!;
  if (!canAct) return <Row title={n.label} meta={n.hint} trailing={String(value)} testID={`rules-${k}`} />;
  return (
    <LineRow label={n.label} meta={n.hint}>
      <Stepper value={value} onChange={onChange} min={n.min} max={n.max} step={n.step} label={n.label} testID={`rules-${k}`} small />
    </LineRow>
  );
}

function RulesForm({ b, canAct }: { b: Board; canAct: boolean }) {
  const was = React.useMemo(() => rulesDraft(b.rules), [b.rules]);
  const [d, setD] = React.useState<RulesDraft>(was);
  const [timeOpen, setTimeOpen] = React.useState(false);
  const [error, setError] = React.useState<string | null>(null);
  const { busy, run } = useSave();
  const set = (p: Partial<RulesDraft>) => setD((x) => ({ ...x, ...p }));
  const change = rulesChange(was, d, b.cohortId);
  const save = async () => {
    if (!change) return;
    if ("error" in change) {
      haptic.warn();
      return setError(change.error);
    }
    setError(null);
    const r = await run("rules", () => boardCalls.saveRules(change.body));
    if (!r) return;
    toast.show("Saved. The planner uses them from its next run.", { action: { label: "Undo", onPress: () => void run("rules", () => boardCalls.saveRules(change.undo)).then((x) => x && toast.show("Undone. The rules are as they were.")) } });
  };
  const nums = (g: "steady" | "papers") => RULE_NUMBERS.filter((n) => n.group === g).map((n) => <NumberLine key={n.key} k={n.key} value={d[n.key]} canAct={canAct} onChange={(v) => set({ [n.key]: v } as Partial<RulesDraft>)} />);
  return (
    <>
      <Group title="When it plans by itself" testID="rules-weekly">
        <Panel style={{ gap: space[3] }}>
          {canAct ? (
            <>
              <Pills label="Every week on" options={DAYS} value={String(d.weeklyRunDay)} onChange={(v) => set({ weeklyRunDay: Number(v) })} testID="rules-day" />
              <TimeField label="At (India time)" value={d.weeklyRunTime} onChange={(v) => set({ weeklyRunTime: v })} open={timeOpen} onOpen={setTimeOpen} testID="rules-time" />
            </>
          ) : (
            <Row title="Every week on" trailing={`${WEEKDAY_NAMES[d.weeklyRunDay]}, ${timeLabel(d.weeklyRunTime)}`} testID="rules-day" />
          )}
          <SwitchRow title="Fill gaps between weekly plans" meta="When a student finishes or misses a visit, plan again soon." value={d.autoTopUps} onChange={(v) => set({ autoTopUps: v })} disabled={!canAct} testID="rules-topups" />
        </Panel>
      </Group>
      <Group title="Keep days steady" testID="rules-steady">
        <Panel style={{ gap: space[2] }}>
          {nums("steady")}
          <SwitchRow title="High priority may take a seat given to someone else" meta="Never in the held days, and only if the other student can still finish in time." value={d.bump === "high_only"} onChange={(v) => set({ bump: v ? "high_only" : "off" })} disabled={!canAct} testID="rules-bump" />
        </Panel>
      </Group>
      <Group title="Case PDFs" testID="rules-papers">
        <Panel style={{ gap: space[2] }}>
          {nums("papers")}
          <SwitchRow title="Also ask for the MMCQ paper" meta="The case paper is always asked for." value={d.docKinds.includes("mmcq")} onChange={(v) => set({ docKinds: v ? ["case", "mmcq"] : ["case"] })} disabled={!canAct} testID="rules-mmcq" />
        </Panel>
      </Group>
      {error ? (
        <T v="small" tone="danger" accessibilityRole="alert" testID="rules-error">
          {error}
        </T>
      ) : null}
      {canAct && change ? <Button label="Save rules" busy={busy === "rules"} onPress={() => void save()} testID="rules-save" /> : null}
    </>
  );
}

function StartRules({ b, canAct }: { b: Board; canAct: boolean }) {
  const was = React.useMemo(() => startDates(b.rules), [b.rules]);
  const [dates, setDates] = React.useState(was);
  const [gone, setGone] = React.useState(false);
  const { busy, run } = useSave();
  if (gone) return null;
  const changed = START_KEYS.some((k) => dates[k] !== was[k]);
  // An older server without start dates: the section goes away instead of an error.
  const older = (e: unknown) => {
    if (e instanceof ApiFailure && (e.code === "not_found" || e.status === 404)) {
      setGone(true);
      return true;
    }
    return false;
  };
  const save = async () => {
    const r = await run("start", () => boardCalls.saveStartRules(startRulesBody(b.cohortId, dates)), older);
    if (!r) return;
    toast.show("Start dates saved.", { action: { label: "Undo", onPress: () => void run("start", () => boardCalls.saveStartRules(startRulesBody(b.cohortId, was)), older).then((x) => x && toast.show("Undone. The start dates are as they were.")) } });
  };
  return (
    <Group title="When OPD starts" testID="rules-start">
      <Panel style={{ gap: space[3] }}>
        <T v="small" tone="muted">
          {"No OPD day before the start date for the internship length. Empty: the cohort's OPD start date. A date set on one student wins."}
        </T>
        {START_KEYS.map((k) =>
          canAct ? (
            <DateField key={k} label={startLabel(k)} value={dates[k]} onChange={(v) => setDates((x) => ({ ...x, [k]: v }))} optional="The cohort's OPD start date" testID={`rules-start-${k}`} />
          ) : (
            <Row key={k} title={startLabel(k)} trailing={was[k] ? dateLabel(was[k]) : "Cohort start"} testID={`rules-start-${k}`} />
          ),
        )}
        {canAct && changed ? (
          <View style={{ alignItems: "flex-start" }}>
            <Button small full={false} kind="quiet" label="Save start dates" busy={busy === "start"} onPress={() => void save()} testID="rules-start-save" />
          </View>
        ) : null}
      </Panel>
    </Group>
  );
}

/** "Students can change choices until" (owner, 20 Dec 2026; with a time, 21 Dec 2026): after it students see their choices read only. */
function ChoicesLock({ b, canAct }: { b: Board; canAct: boolean }) {
  // The saved moment: the exact time when the server has one, else the end of the saved day (the older rule).
  const savedAt = b.rules.choicesLockAt ? Date.parse(b.rules.choicesLockAt) : b.rules.choicesLockOn ? istInstant(b.rules.choicesLockOn, "23:59") : NaN;
  const was = Number.isNaN(savedAt) ? null : istParts(savedAt);
  const [date, setDate] = React.useState(was?.date ?? "");
  const [time, setTime] = React.useState(was?.time ?? "23:59");
  const [timeOpen, setTimeOpen] = React.useState(false);
  const [now] = React.useState(() => Date.now());
  const { busy, run } = useSave();
  if (!("choicesLockOn" in b.rules)) return null;
  const picked = date ? istInstant(date, time) : NaN;
  const changed = !was || date !== was.date || time !== was.time;
  // Still ahead (the server says the same): a moment already past would lock everyone out at once.
  const early = Boolean(changed && !Number.isNaN(picked) && picked <= now);
  const lineOf = (p: { date: string; time: string }) => `Students can change until ${dateLabel(p.date)}, ${timeLabel(p.time)}.`;
  const save = async (v: number | null) => {
    const r = await run("lock", () => boardCalls.saveRules({ cohortId: b.cohortId, choicesLockAt: v === null ? null : new Date(v).toISOString() }));
    if (r) toast.show(v === null ? "Saved. Students can change any time." : `Saved. ${lineOf(istParts(v))}`);
  };
  return (
    <Group title="Students can change choices until" testID="rules-lock">
      <Panel style={{ gap: space[3] }}>
        <T v="small" tone="muted">
          {"After this time students see their choices but cannot change them. You still can."}
        </T>
        {canAct ? (
          <>
            {was ? (
              <T v="bodyStrong" testID="rules-lock-line">
                {lineOf(was)}
              </T>
            ) : null}
            <DateField label="Last day" value={date} onChange={setDate} optional="No last day" min={istParts(now).date} error={early ? "Pick a date and time that is still ahead. Students need time to fill the form." : null} testID="rules-lock-date" />
            {date ? <TimeField label="Time (India time)" value={time} onChange={setTime} open={timeOpen} onOpen={setTimeOpen} testID="rules-lock-time" /> : null}
            {changed && !early && (date || was) ? (
              <View style={{ alignItems: "flex-start" }}>
                <Button small full={false} kind="quiet" label="Save last day" busy={busy === "lock"} onPress={() => void save(date ? picked : null)} testID="rules-lock-save" />
              </View>
            ) : null}
          </>
        ) : (
          <Row title="Last day" trailing={was ? `${dateLabel(was.date)}, ${timeLabel(was.time)}` : "None"} testID="rules-lock-view" />
        )}
      </Panel>
    </Group>
  );
}

function RulesBody({ b }: { b: Board }) {
  const { canWrite: superAdmin } = useAdminRole();
  const canAct = superAdmin && b.canWrite && !b.readOnly;
  return (
    <View style={{ gap: space[5] }}>
      {canAct ? null : <Notice testID="rules-readonly">{b.readOnly ? "This batch has ended, so it is view only. Reopen the batch to change anything." : READ_ONLY}</Notice>}
      <RulesForm key={JSON.stringify(rulesDraft(b.rules))} b={b} canAct={canAct} />
      <StartRules key={JSON.stringify(b.rules.startRules)} b={b} canAct={canAct} />
      <ChoicesLock key={`${b.rules.choicesLockOn ?? "none"}|${b.rules.choicesLockAt ?? ""}`} b={b} canAct={canAct} />
      {canAct ? <OpdListGroup b={b} /> : null}
      <Planner b={b} canAct={canAct} />
    </View>
  );
}

/** Step 1 of OPD: the list, the dates, the numbers and, last, automatic planning. */
export function AdminOpdRulesScreen() {
  const q = useBoard();
  const { refresh, refreshing } = useRefreshAdmin();
  return (
    <Screen testID="admin-opd-rules" title="OPD list and dates" onRefresh={refresh} refreshing={refreshing}>
      <ClinicLoaded admin q={q} what="the OPD list and dates" skeleton={<ClinicSectionsSkeleton sections={3} rows={3} button />}>
        {(d) => (d.ready ? <RulesBody b={d} /> : <EmptyState title={BOARD_OFF.title} body={BOARD_OFF.body} testID="rules-off" />)}
      </ClinicLoaded>
    </Screen>
  );
}

