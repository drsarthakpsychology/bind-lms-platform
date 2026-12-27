import * as React from "react";
import { View } from "react-native";

import { useAdminRole } from "@/admin/role";
import type { AdminCall, CallSetup } from "@/api/contract";
import { messageOf } from "@/api/errors";
import { queryClient } from "@/api/queries";
import { callCalls, callKeys, useAdminCalls } from "@/calls/api";
import { dateOf, timeOf as callTime } from "@/calls/words";
import { saveReplyHours, useReplyHours } from "@/next/api/settings";
import { BlueCard, Beside, Button, Calendar, Card, Confirm, Empty, Group, Load, Notice, Panel, Press, Quiet, Row, say, Screen, Stack, T, TimeField, Toggle, addDays, changed, dayWords, todayIn, useLook } from "@/next/kit";
import { flip, useFlips } from "./flip";
import { dayName, daysLine, hoursLine, ORDER, spanFault, spansOf, spanWords, type Span } from "./hours-words";
import { NeedsNet } from "./parts";

/** My hours: when students can call him, his days off, and the line they read after writing. */
export function Hours() {
  const q = useAdminCalls();
  const { canWrite } = useAdminRole();
  return (
    <Load q={q} what="your hours" skeleton={<Screen title="My hours" back="/admin/more"><T tone="soft">Loading your hours.</T></Screen>}>
      {(d) =>
        d.ready ? (
          <Page key={JSON.stringify(d.setup.hours)} setup={d.setup} booked={d.upcoming} write={canWrite && d.canWrite} again={q.refetch} />
        ) : (
          <Screen title="My hours" back="/admin/more">
            <Empty title="Calls are not switched on yet" pose="rest">
              Storage and keys says what is missing.
            </Empty>
          </Screen>
        )
      }
    </Load>
  );
}

const EARLY = [0, 1, 3, 6, 12, 24];
const AHEAD = [7, 14, 30];
const LONG = [10, 15, 20, 30];
const earlyWords = (h: number) => (h === 0 ? "Until the last minute" : h === 1 ? "1 hour before" : `${h} hours before`);

function Page({ setup, booked, write, again }: { setup: CallSetup; booked: AdminCall[]; write: boolean; again: () => unknown }) {
  const over = useFlips<boolean>();
  const [draft, setDraft] = React.useState(setup);
  const [edit, setEdit] = React.useState<{ at: number | null; span: Span } | null>(null);
  const [cal, setCal] = React.useState(false);
  const [more, setMore] = React.useState<"minutes" | "noticeHours" | "daysAhead" | null>(null);
  const [clash, setClash] = React.useState<{ day: string; calls: AdminCall[] } | null>(null);
  const [fault, setFault] = React.useState<string | null>(null);
  const paused = over("calls-paused", setup.paused);
  const spans = spansOf(draft.hours);
  const today = todayIn();
  const offs = draft.daysOff.filter((d) => d >= today).sort();
  const dirty = JSON.stringify({ ...draft, paused: 0 }) !== JSON.stringify({ ...setup, paused: 0 });

  const setSpans = (list: Span[]) => setDraft({ ...draft, hours: list.flatMap((s) => s.days.map((weekday) => ({ weekday, start: s.start, end: s.end }))) });
  const save = async () => {
    setFault(null);
    try {
      await callCalls.save({ ...draft, paused });
      queryClient.setQueryData(callKeys.admin, (x: { setup: CallSetup } | undefined) => (x ? { ...x, setup: { ...draft, paused } } : x));
      changed("settings.change");
      changed("call.done");
      return true;
    } catch (e) {
      setFault(messageOf(e));
      return false;
    }
  };
  const pause = () =>
    flip({
      key: "calls-paused",
      from: paused,
      to: !paused,
      word: paused ? "Students can book again" : "No new calls",
      note: paused ? undefined : booked.length ? "Booked calls stay" : undefined,
      changes: "call.done",
      // Sent ten seconds later: with the hours as they are then, or it would put back what he changed meanwhile.
      run: () => callCalls.save({ ...(queryClient.getQueryData<{ setup: CallSetup }>(callKeys.admin)?.setup ?? setup), paused: !paused }),
      keep: () => queryClient.setQueryData(callKeys.admin, (x: { setup: CallSetup } | undefined) => (x ? { ...x, setup: { ...x.setup, paused: !paused } } : x)),
    });
  const dayOff = (days: string[]) => {
    const added = days.filter((d) => !draft.daysOff.includes(d));
    setDraft({ ...draft, daysOff: [...new Set([...draft.daysOff.filter((d) => d < today), ...days])].sort() });
    for (const day of added) {
      const calls = booked.filter((c) => c.status === "booked" && dateOf(c.startsAt) === day);
      if (calls.length) {
        setCal(false);
        setClash({ day, calls });
      }
    }
  };
  return (
    <Screen
      title={hoursLine({ ...draft, paused })}
      back="/admin/more"
      testID="page-hours"
      onRefresh={dirty ? undefined : again}
      dock={
        write && dirty ? (
          <Button onPress={save} needsNet done="Saved" testID="hours-save">
            Save
          </Button>
        ) : undefined
      }
    >
      <NeedsNet />
      {fault ? <Notice tone="problem">{fault}</Notice> : null}
      <Row icon="pause" title="Take no new calls" sub={booked.length ? `${booked.length === 1 ? "1 booked call stays" : `${booked.length} booked calls stay`}` : "Until you switch it off"} end={<Toggle on={paused} off={!write} onChange={pause} label="Take no new calls" testID="hours-pause" />} />

      <Group title="Every week">
        {spans.length ? (
          <Card pad={false} gap={0}>
            {spans.map((s, i) => (
              <Row key={`${s.start}-${s.end}`} flat icon="phone" title={spanWords(s.start, s.end)} sub={daysLine(s.days)} onPress={write ? () => setEdit({ at: i, span: s }) : undefined} testID={`span-${i}`} />
            ))}
          </Card>
        ) : (
          <Empty title="No times yet" pose="rest" button={write ? "Add a time" : undefined} onPress={() => setEdit({ at: null, span: { start: "", end: "", days: [1, 2, 3, 4, 5] } })}>
            Students cannot book a call.
          </Empty>
        )}
        {spans.length && write ? (
          <Quiet icon="plus" onPress={() => setEdit({ at: null, span: { start: "", end: "", days: [] } })} testID="span-add">
            Add a time
          </Quiet>
        ) : null}
      </Group>

      <Group title="Days off">
        {offs.length ? (
          <Card pad={false} gap={0}>
            {offs.slice(0, 6).map((d) => (
              <Row key={d} flat icon="calendar" title={dayWords(d)} sub={`Students read: back on ${dayWords(backOn(d, draft)).split(" ")[0]}`} onPress={write ? () => setCal(true) : undefined} />
            ))}
          </Card>
        ) : (
          <T tone="soft">None. On a day off nobody can book, and students read when you are back.</T>
        )}
        {write ? (
          <Quiet icon="calendar" onPress={() => setCal(true)} testID="days-off">
            {offs.length ? "Change days off" : "Take a day off"}
          </Quiet>
        ) : null}
      </Group>

      <Reply write={write} />

      <Group title="Booking a call">
        <Card pad={false} gap={0}>
          <Row flat icon="clock" title="One call takes" sub={`${draft.minutes} minutes`} onPress={write ? () => setMore("minutes") : undefined} />
          <Row flat icon="late" title="They can book until" sub={earlyWords(draft.noticeHours)} onPress={write ? () => setMore("noticeHours") : undefined} />
          <Row flat icon="calendar" title="They see" sub={`The next ${draft.daysAhead} days`} onPress={write ? () => setMore("daysAhead") : undefined} />
        </Card>
      </Group>

      {edit ? (
        <SpanPanel
          key={`${edit.at}`}
          start={edit.span}
          isNew={edit.at === null}
          minutes={draft.minutes}
          onClose={() => setEdit(null)}
          onSave={(s) => setSpans(edit.at === null ? [...spans, s] : spans.map((x, i) => (i === edit.at ? s : x)))}
          onRemove={() => setSpans(spans.filter((_, i) => i !== edit.at))}
        />
      ) : null}
      <Panel open={cal} onClose={() => setCal(false)} title="Days off" foot={<Button onPress={() => setCal(false)}>Done</Button>}>
        <T tone="soft">Tap every day you are away. Then press Save.</T>
        <Calendar many value={offs} from={today} to={addDays(today, 365)} onChange={(v) => dayOff(v as unknown as string[])} marks={Object.fromEntries(booked.filter((c) => c.status === "booked").map((c) => [dateOf(c.startsAt), { word: "call booked", full: true }]))} />
      </Panel>
      <Panel open={more !== null} onClose={() => setMore(null)} title={more === "minutes" ? "One call takes" : more === "noticeHours" ? "They can book until" : "How far ahead"}>
        {(more === "minutes" ? LONG : more === "noticeHours" ? EARLY : AHEAD).map((n) => (
          <Row
            key={n}
            picked={more !== null && draft[more] === n}
            title={more === "minutes" ? `${n} minutes` : more === "noticeHours" ? earlyWords(n) : `${n} days`}
            onPress={() => {
              if (more) setDraft({ ...draft, [more]: n });
              setMore(null);
            }}
          />
        ))}
      </Panel>
      <Confirm
        open={!!clash}
        onClose={() => setClash(null)}
        title={clash ? (clash.calls.length === 1 ? `${firstName(clash.calls[0]!)} has a call that day` : `${clash.calls.length} calls that day`) : ""}
        yes={clash && clash.calls.length > 1 ? "Cancel these calls" : "Cancel the call"}
        no="Keep it"
        tone="problem"
        onYes={async () => {
          try {
            for (const c of clash?.calls ?? []) await callCalls.decide({ id: c.id, action: "cancel", text: "I am away that day. Please book another time." });
            changed("call.done");
            say("Cancelled. They are told why.");
            return true;
          } catch (e) {
            say(messageOf(e));
            return false;
          }
        }}
      >
        {clash ? `${dayWords(clash.day)} at ${clash.calls.map((c) => callTime(c.startsAt)).join(" and ")}. It stays booked unless you cancel it.` : ""}
      </Confirm>
    </Screen>
  );
}
const firstName = (c: AdminCall) => (c.name ?? "Someone").split(" ")[0]!;
/** The first day after a day off on which he works (or simply the next one). */
function backOn(d: string, s: CallSetup): string {
  const works = new Set(s.hours.map((h) => h.weekday));
  for (let i = 1; i < 60; i++) {
    const next = addDays(d, i);
    const wd = new Date(`${next}T00:00:00Z`).getUTCDay();
    if (!s.daysOff.includes(next) && (!works.size || works.has(wd))) return next;
  }
  return addDays(d, 1);
}

/** Seven days to press, Monday first. */
function DayPicker({ on, onChange }: { on: number[]; onChange: (d: number[]) => void }) {
  const l = useLook();
  const four = l.fit !== "wide";
  const cell = (d: number) => {
    const is = on.includes(d);
    return (
      <Press key={d} onPress={() => onChange(is ? on.filter((x) => x !== d) : [...on, d])} label={dayName(d)} role="checkbox" state={{ checked: is }} testID={`weekday-${d}`} style={{ flexGrow: 1, flexBasis: four ? "22%" : 0, minWidth: 0, minHeight: 52, borderRadius: 8, alignItems: "center", justifyContent: "center", backgroundColor: is ? l.c.blue : l.c.rest }}>
        <T v="bold" style={{ color: is ? "#ffffff" : l.c.ink, fontSize: Math.min(20, l.rem) }}>
          {dayName(d, true)}
        </T>
      </Press>
    );
  };
  return <View style={{ flexDirection: "row", flexWrap: four ? "wrap" : "nowrap", gap: 5 }}>{ORDER.map(cell)}</View>;
}

function SpanPanel({ start, isNew, minutes, onClose, onSave, onRemove }: { start: Span; isNew: boolean; minutes: number; onClose: () => void; onSave: (s: Span) => void; onRemove: () => void }) {
  const [open, setOpen] = React.useState(true);
  const [days, setDays] = React.useState(start.days);
  const [from, setFrom] = React.useState<string | null>(start.start || null);
  const [to, setTo] = React.useState<string | null>(start.end || null);
  const [fault, setFault] = React.useState<string | null>(null);
  const close = () => {
    setOpen(false);
    setTimeout(onClose, 260);
  };
  const keep = () => {
    const f = spanFault({ start: from, end: to, days }, minutes);
    setFault(f);
    if (f) return;
    onSave({ start: from!, end: to!, days });
    close();
  };
  return (
    <Panel
      open={open}
      onClose={close}
      title={isNew ? "Add a time" : "Change this time"}
      foot={
        <Button onPress={keep} testID="span-keep">
          {isNew ? "Add it" : "Change it"}
        </Button>
      }
    >
      <Stack gap={16}>
        <DayPicker on={days} onChange={setDays} />
        <Beside min={8}>
          <TimeField label="From" value={from} onChange={setFrom} testID="span-from" />
          <TimeField label="To" value={to} onChange={setTo} testID="span-to" />
        </Beside>
        {fault ? <Notice tone="problem">{fault}</Notice> : null}
        {isNew ? null : (
          <Quiet
            icon="trash"
            tone="problem"
            onPress={() => {
              onRemove();
              close();
            }}
          >
            Remove this time
          </Quiet>
        )}
      </Stack>
    </Panel>
  );
}

/** The one line students read after they wrote to him. */
function Reply({ write }: { write: boolean }) {
  const q = useReplyHours();
  const [open, setOpen] = React.useState(false);
  const [from, setFrom] = React.useState<string | null>(null);
  const [to, setTo] = React.useState<string | null>(null);
  const [fault, setFault] = React.useState<string | null>(null);
  const h = q.data;
  if (!h) return null;
  const short = (t: string) => {
    const [a = 0, b = 0] = t.split(":").map(Number);
    return `${a % 12 || 12}${b ? `:${String(b).padStart(2, "0")}` : ""}`;
  };
  const line = `Sent. Kavya replies between ${short(from ?? h.from)} and ${short(to ?? h.to)}, sometimes later.`;
  return (
    <Group title="When a student writes to you">
      <Card onPress={write ? () => setOpen(true) : undefined} label={`They read: ${line} Change it`} testID="reply-hours">
        <T v="small">They read</T>
        <T v="readItalic">{`Sent. Kavya replies between ${short(h.from)} and ${short(h.to)}, sometimes later.`}</T>
      </Card>
      <Panel
        open={open}
        onClose={() => setOpen(false)}
        title="When you reply"
        foot={
          <Button
            needsNet
            done="Saved"
            onPress={async () => {
              const a = from ?? h.from;
              const b = to ?? h.to;
              if (b <= a) {
                setFault("The end is before the start.");
                return false;
              }
              try {
                await saveReplyHours({ from: a, to: b });
                changed("settings.change");
                setFault(null);
                setTimeout(() => setOpen(false), 700);
                return true;
              } catch (e) {
                setFault(messageOf(e));
                return false;
              }
            }}
          >
            Save
          </Button>
        }
      >
        <Beside min={8}>
          <TimeField label="From" value={from ?? h.from} onChange={setFrom} />
          <TimeField label="To" value={to ?? h.to} onChange={setTo} />
        </Beside>
        <BlueCard lead={line} />
        <T tone="soft">On a day off they read when you are back.</T>
        {fault ? <Notice tone="problem">{fault}</Notice> : null}
      </Panel>
    </Group>
  );
}
