import * as React from "react";
import { View } from "react-native";

import { useAdminAction, useRefreshAdmin } from "@/admin/api";
import { Loaded, Quiet, SmallButton, Status } from "@/admin/kit";
import { openStudent } from "@/admin/nav";
import { useAdminRole } from "@/admin/role";
import { Group, LockLine, Panel, Screen } from "@/admin/ui";
import type * as W from "@/api/contract";
import { Button, Field, RowsSkeleton, Sheet, T, toast } from "@/ds";
import { DateQ, TimeQ } from "@/forms/kit";
import { openLink } from "@/lib/open";
import { Press } from "@/motion";
import { layout, space } from "@/theme";
import { callCalls, useAdminCalls } from "./api";
import { clockWords, dayWords, pastLine, TOPICS, WEEKDAYS, whenWords } from "./words";

/**
 * The admin's calls, as on the website: how the last ones went, what is
 * coming, the record with private notes, and when calls are taken.
 */
type Run = ReturnType<typeof useAdminAction>;
const WORD = { done: ["ok", "Done"], missed: ["warn", "Did not pick up"] } as const;

function TextSheet({ open, title, label, max, first, busy, save, onClose, onSave }: { open: boolean; title: string; label: string; max: number; first: string; busy: boolean; save: string; onClose: () => void; onSave: (t: string) => void }) {
  const [text, setText] = React.useState(first);
  return (
    <Sheet open={open} onClose={onClose} title={title} testID="call-sheet">
      <View style={{ gap: space[4] }}>
        <Field label={label} area value={text} onChangeText={setText} maxLength={max} testID="call-sheet-text" />
        <Button label={save} busy={busy} needsServer onPress={() => onSave(text.trim())} testID="call-sheet-save" />
      </View>
    </Sheet>
  );
}

function Call({ c, today, write, act }: { c: W.AdminCall; today: string; write: boolean; act: Run }) {
  const [sheet, setSheet] = React.useState<"note" | "cancel" | null>(null);
  const go = (b: Omit<W.CallDecideBody, "id">) => act.run("clinic", () => callCalls.decide({ id: c.id, ...b }), { done: (r) => r.message, tag: `${c.id}:${b.action}` });
  const busy = (a: string) => act.busy === `${c.id}:${a}`;
  const over = c.status === "over";
  const word = c.status === "done" || c.status === "missed" ? WORD[c.status] : null;
  return (
    <View style={{ gap: space[2], paddingVertical: space[3] }} testID={`call-${c.id}`}>
      <View style={{ flexDirection: "row", alignItems: "center", gap: space[3] }}>
        <Press accessibilityRole="button" accessibilityLabel={`Open ${c.name ?? "student"}`} onPress={() => openStudent(c.userId)} scale={0.98} style={{ flex: 1, minWidth: 0 }} innerStyle={{ minHeight: layout.target, justifyContent: "center" }}>
          <T v="bodyStrong" num>
            {whenWords(c.startsAt, today)}
          </T>
          <T v="small" tone="muted">
            {[c.name ?? "Student", c.roll].filter(Boolean).join(", ")}
          </T>
        </Press>
        {word ? <Status tone={word[0]}>{word[1]}</Status> : c.status === "cancelled" ? <Status tone="quiet">{c.cancelledBy === "student" ? "Student cancelled" : "You cancelled"}</Status> : null}
      </View>
      <T v="small">{`${TOPICS[c.topic]}. ${c.reason}`}</T>
      {c.status === "cancelled" && c.cancelReason ? (
        <T v="small" tone="muted">
          {pastLine(c)}
        </T>
      ) : null}
      {c.note ? (
        <T v="small" tone="muted" testID={`call-${c.id}-note-text`}>
          Your note: {c.note}
        </T>
      ) : null}
      <View style={{ flexDirection: "row", flexWrap: "wrap", gap: space[2] }}>
        {c.status === "booked" || over ? <SmallButton label={`Call ${c.phone}`} onPress={() => void openLink(`tel:${c.phone.replace(/[^+\d]/g, "")}`)} testID={`call-${c.id}-dial`} /> : null}
        {write && over ? <Button small full={false} kind="ink" label="Done" busy={busy("done")} disabled={!!act.busy} needsServer onPress={() => void go({ action: "done" })} testID={`call-${c.id}-done`} /> : null}
        {write && over ? <SmallButton label="Did not pick up" busy={busy("missed")} onPress={() => void go({ action: "missed" })} testID={`call-${c.id}-missed`} /> : null}
        {write && word ? <SmallButton label="Take back" busy={busy("undo")} onPress={() => void go({ action: "undo" })} testID={`call-${c.id}-undo`} /> : null}
        {write ? <SmallButton label={c.note ? "Change note" : "Add note"} onPress={() => setSheet("note")} testID={`call-${c.id}-note`} /> : null}
        {write && c.status === "booked" ? <SmallButton label="Cancel" onPress={() => setSheet("cancel")} testID={`call-${c.id}-cancel`} /> : null}
      </View>
      <TextSheet
        key={sheet ?? "none"}
        open={sheet !== null}
        title={sheet === "note" ? "Private note" : "Cancel this call"}
        label={sheet === "note" ? "Only admins see it" : "Why? The student sees this"}
        max={sheet === "note" ? 1000 : 300}
        first={sheet === "note" ? (c.note ?? "") : ""}
        busy={!!act.busy}
        save={sheet === "note" ? "Save note" : "Cancel the call"}
        onClose={() => setSheet(null)}
        onSave={(text) => {
          if (sheet === "cancel" && !text) return toast.show("Write the reason for the student.");
          void go({ action: sheet!, text }).then((r) => r && setSheet(null));
        }}
      />
    </View>
  );
}

const ORDER = [1, 2, 3, 4, 5, 6, 0];
const NOTICE = [0, 1, 3, 6, 12, 24];
function Pick<V extends number>({ label, values, value, name, onChange, testID }: { label: string; values: readonly V[]; value: V; name: (v: V) => string; onChange: (v: V) => void; testID: string }) {
  const all = values.includes(value) ? values : [...values, value].sort((a, b) => a - b);
  return (
    <View style={{ gap: space[2] }}>
      <T v="small">{label}</T>
      <View style={{ flexDirection: "row", flexWrap: "wrap", gap: space[2] }}>
        {all.map((v) => (
          <Button key={v} small full={false} kind={v === value ? "ink" : "quiet"} label={name(v)} onPress={() => onChange(v)} testID={`${testID}-${v}`} />
        ))}
      </View>
    </View>
  );
}

function Setup({ setup, today, act }: { setup: W.CallSetup; today: string; act: Run }) {
  const [s, setS] = React.useState(setup);
  const [days, setDays] = React.useState<number[]>([]);
  const [start, setStart] = React.useState("");
  const [end, setEnd] = React.useState("");
  const [off, setOff] = React.useState("");
  const [msg, setMsg] = React.useState<string | null>(null);
  const changed = JSON.stringify(s) !== JSON.stringify(setup);
  const hours = [...s.hours].sort((a, b) => ORDER.indexOf(a.weekday) - ORDER.indexOf(b.weekday) || a.start.localeCompare(b.start));
  const add = () => {
    if (!days.length) return setMsg("Pick at least one day.");
    if (!start || !end || end <= start) return setMsg("Write a start time and a later end time.");
    setMsg(null);
    setS({ ...s, hours: [...s.hours.filter((h) => !(days.includes(h.weekday) && h.start === start && h.end === end)), ...days.map((weekday) => ({ weekday, start, end }))] });
    setDays([]);
    setStart("");
    setEnd("");
  };
  return (
    <View style={{ gap: space[5] }} testID="call-setup">
      {hours.length ? (
        <Panel rows>
          {hours.map((h) => (
            <View key={`${h.weekday}-${h.start}-${h.end}`} style={{ flexDirection: "row", alignItems: "center", gap: space[3], paddingVertical: space[2] }}>
              <T num style={{ flex: 1, minWidth: 0 }}>{`${WEEKDAYS[h.weekday]}, ${clockWords(h.start)} to ${clockWords(h.end)}`}</T>
              <SmallButton label="Remove" onPress={() => setS({ ...s, hours: s.hours.filter((x) => x !== h) })} testID={`call-hours-${h.weekday}-${h.start}-remove`} />
            </View>
          ))}
        </Panel>
      ) : null}
      <View style={{ flexDirection: "row", flexWrap: "wrap", gap: space[2] }}>
        {ORDER.map((d) => (
          <Button key={d} small full={false} kind={days.includes(d) ? "ink" : "quiet"} label={WEEKDAYS[d]!.slice(0, 3)} onPress={() => setDays(days.includes(d) ? days.filter((x) => x !== d) : [...days, d])} testID={`call-weekday-${d}`} />
        ))}
      </View>
      <TimeQ label="From" value={start} onChange={setStart} testID="call-from" />
      <TimeQ label="To" value={end} onChange={setEnd} testID="call-to" />
      <Button kind="quiet" label="Add these hours" onPress={add} testID="call-add-hours" />
      <Pick label="One call is" values={[10, 15, 20, 30]} value={s.minutes} name={(m) => `${m} min`} onChange={(minutes) => setS({ ...s, minutes })} testID="call-minutes" />
      <Pick label="Book at least this early" values={NOTICE} value={s.noticeHours} name={(h) => (h === 0 ? "Any time" : h === 1 ? "1 hour" : `${h} hours`)} onChange={(noticeHours) => setS({ ...s, noticeHours })} testID="call-notice" />
      <Pick label="Up to how far ahead" values={[7, 14, 30]} value={s.daysAhead} name={(d) => `${d} days`} onChange={(daysAhead) => setS({ ...s, daysAhead })} testID="call-ahead" />
      <DateQ label="Days off" help="No calls can be booked on these days." value={off} min={today} onChange={setOff} testID="call-off" />
      {off ? <Button kind="quiet" label="Add this day off" onPress={() => { if (off >= today) setS({ ...s, daysOff: [...new Set([...s.daysOff, off])].sort() }); setOff(""); }} testID="call-off-add" /> : null}
      {s.daysOff.map((d) => (
        <SmallButton key={d} label={`${dayWords(d, today)}, remove`} onPress={() => setS({ ...s, daysOff: s.daysOff.filter((x) => x !== d) })} testID={`call-off-${d}`} />
      ))}
      <Pick label="New bookings" values={[0, 1]} value={s.paused ? 1 : 0} name={(v) => (v ? "Paused" : "Open")} onChange={(v) => setS({ ...s, paused: v === 1 })} testID="call-pause" />
      {msg ? (
        <T v="small" tone="alert" accessibilityRole="alert">
          {msg}
        </T>
      ) : null}
      <Button label="Save" disabled={!changed} busy={act.busy === "setup"} needsServer onPress={() => void act.run("clinic", () => callCalls.save(s), { done: (r) => r.message, tag: "setup" })} testID="call-setup-save" />
    </View>
  );
}

export function AdminCallsScreen() {
  const q = useAdminCalls();
  const { refresh, refreshing } = useRefreshAdmin();
  const { canWrite } = useAdminRole();
  const act = useAdminAction();
  const [open, setOpen] = React.useState<"past" | "setup" | null>(null);
  const [find, setFind] = React.useState("");
  return (
    <Screen testID="admin-calls" title="Calls" onRefresh={refresh} refreshing={refreshing}>
      <Loaded q={q} what="the calls" skeleton={<RowsSkeleton />}>
        {(d) => {
          if (!d.ready) return <Quiet>Not switched on yet.</Quiet>;
          const write = d.canWrite && canWrite;
          const row = (c: W.AdminCall) => <Call key={c.id} c={c} today={d.today} write={write} act={act} />;
          const w = find.trim().toLowerCase();
          const past = d.past.filter((c) => !w || (c.name ?? "").toLowerCase().includes(w) || (c.roll ?? "").toLowerCase().includes(w));
          const none = !d.setup.hours.length;
          const setup = write ? <Setup key={JSON.stringify(d.setup)} setup={d.setup} today={d.today} act={act} /> : null;
          return (
            <View style={{ gap: space[5] }}>
              {none && setup ? <Group title="Start here: when do you take calls?">{setup}</Group> : null}
              {d.toMark.length ? (
                <Group title="How did it go?" count={d.toMark.length} testID="calls-to-mark">
                  <Panel rows>{d.toMark.map(row)}</Panel>
                </Group>
              ) : null}
              <Group title="Coming up" count={d.upcoming.length || undefined} testID="calls-upcoming">
                {d.upcoming.length ? <Panel rows>{d.upcoming.map(row)}</Panel> : <Quiet>{d.setup.paused ? "No calls booked. New bookings are paused." : "No calls booked."}</Quiet>}
              </Group>
              {d.past.length ? <Button kind="text" label={open === "past" ? "Hide earlier calls" : `Earlier calls (${d.past.length})`} onPress={() => setOpen(open === "past" ? null : "past")} testID="calls-past" /> : null}
              {open === "past" ? (
                <View style={{ gap: space[3] }}>
                  <Field label="Find a student" value={find} onChangeText={setFind} testID="calls-find" />
                  {past.length ? <Panel rows>{past.map(row)}</Panel> : <Quiet>No call with that name.</Quiet>}
                </View>
              ) : null}
              {!none && setup ? <Button kind="text" label={open === "setup" ? "Hide your hours" : "When you take calls"} onPress={() => setOpen(open === "setup" ? null : "setup")} testID="calls-hours" /> : null}
              {!none && open === "setup" ? setup : null}
            </View>
          );
        }}
      </Loaded>
      {canWrite ? null : <LockLine />}
    </Screen>
  );
}
