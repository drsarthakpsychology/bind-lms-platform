import * as Clipboard from "expo-clipboard";
import * as React from "react";

import { shareCsvFile } from "@/clinic/admin/csv-share";
import type { AdminSession } from "@/clinic/contract";
import { has, sessionCalls, useCalendarLink, useSessions, useSlots } from "@/next/api/teaching";
import { addDays, Badge, Button, Calendar, Confirm, DateField, Empty, Field, FilterButton, Load, open, Options, Panel, Quiet, Round, Row, Rows, say, Screen, Search, Showing, Skeleton, Stack, SwipeRow, T, Tabs, todayIn, type DayMark } from "@/next/kit";
import { cancelSession, putBackOn } from "./session-cancel";
import { attempt, quietly, useBatchTop, useMay } from "./shared";
import { CancelPanel } from "./session";
import { isOpdKind } from "@/clinic/logic";
import { cap, expected, inThisWeek, isOnline, placeWords, plural, spanWords, WHATS, whatOf, whenWords, type What } from "./words";

type Only = { what: What | null; online: boolean; cancelled: boolean };
const NONE: Only = { what: null, online: false, cancelled: false };
const PAST_STEP = 30;

/** An OPD day opens under OPD: who comes is changed there. */
const opdHref = (s: AdminSession) => `/admin/opd?date=${s.date}&half=${s.kind === "opd_evening" ? "evening" : "morning"}`;

/** T2. Every session and OPD day, past and coming, on one calendar. */
export function SessionsList() {
  const batch = useBatchTop();
  const { may, line } = useMay();
  const today = todayIn();
  const [tab, setTab] = React.useState("coming");
  const [back, setBack] = React.useState(PAST_STEP);
  const [cal, setCal] = React.useState(false);
  const [day, setDay] = React.useState<string | null>(null);
  const [only, setOnly] = React.useState<Only>(NONE);
  const [find, setFind] = React.useState("");
  const [panel, setPanel] = React.useState<null | "filter" | "more" | "one" | "cancel" | "stop" | "remove" | "link" | "note" | "file">(null);
  const [one, setOne] = React.useState<AdminSession | null>(null);
  /** The calendar reads the month it shows, however old. */
  const [month, setMonth] = React.useState(`${today.slice(0, 7)}-01`);
  const shown = useSessions(cal ? batch.id : null, month, addDays(month, 30), true);
  const known = !cal || (!!shown.data && !shown.isPlaceholderData);
  const coming = useSessions(batch.id, addDays(today, -6), addDays(today, 120), true);
  const past = useSessions(tab === "past" ? batch.id : null, addDays(today, -back), addDays(today, -1), true);
  const q = tab === "past" ? past : coming;
  const all = [...new Map([...(shown.data ?? []), ...(past.data ?? []), ...(coming.data ?? [])].map((s) => [s.id, s])).values()];
  const needle = find.trim().toLowerCase();
  const fits = (s: AdminSession) => (!only.what || (!isOpdKind(s.kind) && whatOf(s).what === only.what)) && (!only.online || isOnline(s)) && (!only.cancelled || s.status === "cancelled") && (!needle || s.title.toLowerCase().includes(needle));
  const list = (day ? all.filter((s) => s.date === day) : (q.data ?? []).filter((s) => (tab === "past" ? s.date < today && s.date >= addDays(today, -back) : s.date >= today))).filter(fits);
  const rows = tab === "past" && !day ? [...list].reverse() : list;
  const week = (coming.data ?? []).filter((s) => !isOpdKind(s.kind) && inThisWeek(s.date) && s.status !== "cancelled").length;
  const marks: Record<string, DayMark> = {};
  for (const s of all) if (s.status !== "cancelled" || !marks[s.date]) marks[s.date] = { word: s.status === "cancelled" ? "cancelled" : isOpdKind(s.kind) ? "OPD" : whatOf(s).what, full: s.status !== "cancelled", tone: s.status === "cancelled" ? "problem" : "word" };
  const on = Number(!!only.what) + Number(only.online) + Number(only.cancelled);
  const more = (s: AdminSession) => (setOne(s), setPanel("one"));

  return (
    <>
      <Screen
        {...batch.top}
        title="Sessions"
        under={!coming.data ? undefined : week ? `${plural(week, "session")} this week` : "No sessions this week"}
        back="/admin/teaching"
        testID="sessions"
        side={
          <>
            <Round icon="calendar" label={cal ? "Hide the calendar" : "Show the calendar"} dot={!!day} onPress={() => (setCal(!cal), setDay(null), setMonth(`${today.slice(0, 7)}-01`))} testID="sessions-calendar" />
            <Round icon="more" label="More" onPress={() => setPanel("more")} testID="sessions-more" />
          </>
        }
        onRefresh={() => Promise.all([coming.refetch(), tab === "past" ? past.refetch() : null, cal ? shown.refetch() : null])}
        dock={
          may ? (
            <Button icon="plus" onPress={() => open(`/admin/sessions/edit${day && day >= today ? `?day=${day}` : ""}`)} testID="add-session">
              Add a session
            </Button>
          ) : undefined
        }
        list={
          <Rows
            data={q.data || day ? rows : []}
            keyOf={(s) => s.id}
            group={day ? undefined : (s) => cap(whenWords(s.date))}
            head={
              <Stack gap={12}>
                {line}
                {cal ? <Calendar value={day} marks={marks} onMonth={(m) => (setMonth(m), setDay(null))} onChange={(d: string) => setDay(d === day ? null : d)} testID="sessions-month" /> : null}
                {cal && !shown.data ? <Load q={shown} skeleton="text" what="this month">{() => null}</Load> : null}
                {day ? (
                  <Showing onClear={() => setDay(null)}>{cap(whenWords(day))}</Showing>
                ) : (
                  <Tabs
                    items={[
                      { id: "coming", title: "Coming" },
                      { id: "past", title: "Earlier" },
                    ]}
                    on={tab}
                    onChange={setTab}
                    testID="sessions-tabs"
                  />
                )}
                {(q.data?.length ?? 0) > 6 || needle ? <Search value={find} onChange={setFind} hint="Name of a session" side={<FilterButton on={on} onPress={() => setPanel("filter")} />} /> : null}
                {on ? <Showing onClear={() => setOnly(NONE)}>{`Showing ${[only.what?.toLowerCase(), only.online ? "online" : "", only.cancelled ? "cancelled" : ""].filter(Boolean).join(", ")}`}</Showing> : null}
                {!q.data ? <Load q={q} skeleton={<Skeleton kind="rows" n={5} />} what="the sessions">{() => null}</Load> : null}
              </Stack>
            }
            empty={
              q.data ? (
                needle || on ? (
                  <T tone="soft">Nothing fits. Try another word or filter.</T>
                ) : day && !known ? (
                  <Skeleton kind="rows" n={2} />
                ) : day ? (
                  <Empty title="Nothing on this day" pose={null}>
                    {day >= today ? "You can add a session here." : undefined}
                  </Empty>
                ) : tab === "past" ? (
                  <Empty title="Nothing in these days">Sessions that are over stand here, with who came.</Empty>
                ) : (
                  <Empty title="No sessions planned">Add one, or make one repeat every week.</Empty>
                )
              ) : null
            }
            row={(s) => {
              const row = <SessionRow s={s} dots={may && !isOpdKind(s.kind)} />;
              return may && !isOpdKind(s.kind) ? (
                <SwipeRow more={{ run: () => more(s) }} testID={`row-${s.id}`}>
                  {row}
                </SwipeRow>
              ) : (
                row
              );
            }}
            onEnd={tab === "past" && back < 330 ? () => setBack(back + PAST_STEP) : undefined}
          />
        }
      />
      {batch.panel}
      <Panel open={panel === "filter"} onClose={() => setPanel(null)} title="Show only" foot={<Button onPress={() => setPanel(null)}>Show</Button>}>
        {WHATS.map((w) => (
          <Row key={w} title={w} picked={only.what === w} onPress={() => setOnly({ ...only, what: only.what === w ? null : w })} testID={`only-${w}`} />
        ))}
        <Row title="Online" picked={only.online} onPress={() => setOnly({ ...only, online: !only.online })} />
        <Row title="Cancelled" picked={only.cancelled} onPress={() => setOnly({ ...only, cancelled: !only.cancelled })} />
      </Panel>

      <Panel open={panel === "more"} onClose={() => setPanel(null)} title="Sessions">
        <Options
          items={[
            ...(may ? [{ icon: "video" as const, title: "Online for some", sub: "Count chosen students as there, for one or many days", onPress: () => (setPanel(null), open("/admin/sessions/online")) }] : []),
            ...(may ? [{ icon: "pen" as const, title: "A note for students today", sub: "They read it on Today", onPress: () => setPanel("note") }] : []),
            ...(has.calendar ? [{ icon: "calendar" as const, title: "Calendar link for students", sub: "Every change comes into their calendar by itself", onPress: () => setPanel("link") }] : []),
            { icon: "share" as const, title: "Share attendance", sub: "Every session between two days, as a file", onPress: () => setPanel("file") },
          ]}
        />
      </Panel>
      <LinkPanel cohort={batch.id} open={panel === "link"} onClose={() => setPanel(null)} />
      <NotePanel cohort={batch.id} open={panel === "note"} onClose={() => setPanel(null)} />
      <FilePanel cohort={batch.id} open={panel === "file"} onClose={() => setPanel(null)} />

      <Panel open={panel === "one" && !!one} onClose={() => setPanel(null)} title={one ? `${whatOf(one).what}, ${whenWords(one.date)}` : ""}>
        {one ? <OnePanel s={one} close={() => setPanel(null)} to={setPanel} /> : null}
      </Panel>
      <CancelPanel open={panel === "cancel"} onClose={() => setPanel(null)} n={one?.counts.expected ?? 0} onYes={async (note) => { const ok = await cancelSession(one!, note); if (ok) setPanel(null); return ok; }} />
      <StopPanel s={one} open={panel === "stop"} onClose={() => setPanel(null)} cohort={batch.id} />
      <Confirm open={panel === "remove"} onClose={() => setPanel(null)} title="Remove this session?" tone="problem" yes="Remove it" onYes={() => attempt(() => sessionCalls.removeSession(one!.id), "session.change", "Removed").then(() => setPanel(null))}>
        Nobody has a mark on it. It disappears from every calendar.
      </Confirm>
    </>
  );
}

function SessionRow({ s, dots }: { s: AdminSession; dots: boolean }) {
  const opd = isOpdKind(s.kind);
  const { what, topic } = opd ? { what: s.kind === "opd_evening" ? "OPD evening" : "OPD morning", topic: "" } : whatOf(s);
  const n = s.counts;
  const off = s.status === "cancelled";
  const today = todayIn();
  const over = s.date < today || s.tracking?.state === "ended";
  const live = s.date === today && (s.tracking?.state === "tracking" || s.tracking?.state === "stopped");
  const where = `${spanWords(s)}. ${placeWords(s)}`;
  return (
    <Row
      lead={undefined}
      icon={opd ? "clinic" : isOnline(s) ? "video" : what === "Role play" ? "game" : what === "Class" ? "book" : "people"}
      title={
        <T v="bold" style={[dots ? { paddingRight: 34 } : null, off ? { textDecorationLine: "line-through" } : null]}>
          {topic || what}
        </T>
      }
      sub={
        <T v="small" style={dots ? { paddingRight: 34 } : undefined}>
          {`${topic ? `${what}. ` : ""}${where}${s.slotId ? ". Every week" : ""}`}
        </T>
      }
      more={off ? <Badge tone="problem">Cancelled</Badge> : live ? <Badge tone="word" icon="clock">{`${n.in + n.out} of ${expected(s)} are in`}</Badge> : over ? <Badge tone="good">{`${n.in + n.out} of ${expected(s)} came`}</Badge> : s.status === "moved" ? <Badge tone="careful">Time changed</Badge> : undefined}
      label={`${topic || what}, ${where}${off ? ", cancelled" : ""}`}
      to={opd ? opdHref(s) : `/admin/session/${s.id}`}
      testID={`session-${s.id}`}
    />
  );
}

function OnePanel({ s, close, to }: { s: AdminSession; close: () => void; to: (p: "cancel" | "stop" | "remove") => void }) {
  const over = s.date < todayIn();
  return (
    <Options
      items={[
        ...(!over ? [{ icon: "pen" as const, title: "Change", sub: "Day, time, place, batches", onPress: () => (close(), open(`/admin/sessions/edit?id=${s.id}`)), testID: "one-change" }] : []),
        ...(!over && s.status !== "cancelled" ? [{ icon: "cross" as const, title: "Cancel", sub: "Students get a notice", onPress: () => to("cancel"), testID: "one-cancel" }] : []),
        ...(s.status === "cancelled" && !over ? [{ icon: "refresh" as const, title: "Put it back on", onPress: () => (close(), putBackOn(s)), testID: "one-back" }] : []),
        ...(s.slotId ? [{ icon: "calendar" as const, title: "Stop repeating", sub: "The past ones and every mark stay", onPress: () => to("stop"), testID: "one-stop" }] : []),
        ...(s.removable ? [{ icon: "trash" as const, title: "Remove", sub: "Added by mistake", tone: "problem" as const, onPress: () => to("remove"), testID: "one-remove" }] : []),
        { icon: "people" as const, title: over ? "Who came" : "Open", onPress: () => (close(), open(`/admin/session/${s.id}`)) },
      ]}
    />
  );
}

function StopPanel({ s, open: on, onClose, cohort }: { s: AdminSession | null; open: boolean; onClose: () => void; cohort: string | null }) {
  const slots = useSlots(on ? cohort : null);
  const [n, setN] = React.useState<{ id: string; removed: number; cancelled: number; kept: number } | null>(null);
  const id = s?.slotId ?? null;
  React.useEffect(() => {
    if (!on || !id) return;
    let live = true;
    void sessionCalls
      .stopRepeating(id, true)
      .then((r) => live && setN({ id, removed: r.removed, cancelled: r.cancelled, kept: r.kept }))
      .catch(() => undefined);
    return () => {
      live = false;
    };
  }, [on, id]);
  const slot = slots.data?.find((x) => x.id === id);
  const c = n?.id === id ? n : null;
  return (
    <Panel open={on} onClose={onClose} title="Stop repeating?" foot={<Button tone="problem" needsNet off={c ? false : "Counting"} onPress={() => attempt(() => sessionCalls.stopRepeating(id!, false), "session.change", "It does not repeat any more").then(onClose)} testID="stop-yes">Stop it</Button>}>
      <T>{`${s ? whatOf(s).topic || whatOf(s).what : ""}${slot ? `, ${spanWords(slot)}` : ""}.`}</T>
      <T>{c ? `${plural(c.removed, "coming session")} ${c.removed === 1 ? "goes" : "go"}.${c.cancelled ? ` ${plural(c.cancelled, "OPD day")} with students ${c.cancelled === 1 ? "is" : "are"} cancelled.` : ""}${c.kept ? ` ${plural(c.kept, "session")} with a mark or a leave stay.` : ""} Past ones and every mark stay.` : "One moment, counting the coming ones."}</T>
    </Panel>
  );
}

function LinkPanel({ cohort, open: on, onClose }: { cohort: string | null; open: boolean; onClose: () => void }) {
  const q = useCalendarLink(cohort, on);
  return (
    <Panel open={on} onClose={onClose} title="Calendar link">
      <T>Students add this link once. Every new, moved or cancelled session then comes into their calendar by itself. A phone looks every few hours, so a notice still goes out.</T>
      <Load q={q} skeleton="text" what="the link">
        {(url) => (
          <Stack>
            <T v="bold" selectable>
              {url}
            </T>
            <Button icon="copy" done="Copied" onPress={() => Clipboard.setStringAsync(url)}>
              Copy the link
            </Button>
            <Quiet icon="message" onPress={() => (onClose(), open(`/admin/message/new?batch=${cohort}&text=${encodeURIComponent(`Add our sessions to your calendar: ${url}`)}`))}>
              Send it to the batch
            </Quiet>
          </Stack>
        )}
      </Load>
    </Panel>
  );
}

function NotePanel({ cohort, open: on, onClose }: { cohort: string | null; open: boolean; onClose: () => void }) {
  const [note, setNote] = React.useState("");
  return (
    <Panel open={on} onClose={onClose} title="A note for today" foot={<Button icon="check" needsNet off={note.trim() ? false : "Write the note first"} onPress={() => attempt(() => sessionCalls.dayNote(cohort!, todayIn(), note.trim()), "session.change", "Students see it on Today").then(() => (setNote(""), onClose()))} testID="note-save">Show it</Button>}>
      <Field label="Students read this on Today" value={note} onChange={setNote} lines={3} max={200} hint="Bring your case sheets" testID="note-text" />
      <Quiet icon="trash" onPress={() => (quietly(() => sessionCalls.dayNote(cohort!, todayIn(), ""), "session.change", "No note today"), onClose())}>
        Take today’s note away
      </Quiet>
    </Panel>
  );
}

function FilePanel({ cohort, open: on, onClose }: { cohort: string | null; open: boolean; onClose: () => void }) {
  const today = todayIn();
  const [from, setFrom] = React.useState(addDays(today, -30));
  const [to, setTo] = React.useState(today);
  const wrong = to < from;
  return (
    <Panel
      open={on}
      onClose={onClose}
      title="Share attendance"
      foot={
        <Button
          icon="share"
          needsNet
          off={wrong ? "The last day is before the first" : false}
          onPress={() =>
            attempt(async () => shareCsvFile(await sessionCalls.csvRange(cohort!, from, to))).then((how) => {
              if (how === "text") say("Shared as words, this phone has no files");
              onClose();
            })
          }
        >
          Share the file
        </Button>
      }
    >
      <DateField label="From" value={from} onChange={setFrom} to={today} />
      <DateField label="Until" value={to} onChange={setTo} to={today} error={wrong ? "The last day is before the first." : null} />
    </Panel>
  );
}
