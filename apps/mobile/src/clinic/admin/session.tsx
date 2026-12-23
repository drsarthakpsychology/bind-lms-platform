import { useQuietFeel } from "@/lib/quiet";
import { useLocalSearchParams } from "expo-router";
import * as React from "react";
import { View } from "react-native";

import { useAdminAction, useRefreshAdmin } from "@/admin/api";
import type { FindChip } from "@/admin/find";
import { FinderLink, ListFinder, useListFind } from "@/admin/finder";
import { OptionRow, Quiet, SelectRow, SmallButton, Status } from "@/admin/kit";
import { useAdminRole } from "@/admin/role";
import { Button, Field, screenList, Sheet, T, toast } from "@/ds";
import { Footer, Pinned, Screen, SlotRows } from "@/admin/ui";
import { Press } from "@/motion";
import { layout, space, useTheme } from "@/theme";
import { BulkTimeSheet, clinicMoment, endCounts, EndSheet, OnTimeSheet, PickedBar, sessionPhase, ShareCsv, TrackingPanel, useOnce } from "./tracking";
import { adminClinicCalls, useSessionDetail } from "../api";
import { ClinicLoaded, ClinicSessionSkeleton } from "./kit";
import type { AdminSessionDetail, MarkState, RosterRow } from "../contract";
import { clockOf, dateLabel, isOpdKind, KIND_NAME, sessionMeta, rangeLabel, sessionTitle, timeLabel } from "../logic";
import { RosterWord } from "../parts";
import { OpdSessionBody } from "./opd-session";
import { openCode } from "./today";
import { PersonPhoto } from "@/person/photos";

type Filter = "all" | "in" | "out" | "missing" | "late" | "leave";

/** The rows one chip shows (the chips are ROSTER_CHIPS below). */
export function filterRoster(rows: RosterRow[], f: Filter): RosterRow[] {
  const test = ROSTER_CHIPS.find((c) => c.id === f)?.test;
  return test ? rows.filter(test) : rows;
}

/** Notes one tap away, for the usual reasons a student is marked by hand. Tap again to take it off. */
export const QUICK_NOTES = ["Phone dead", "No camera", "Scanned late"] as const;

/**
 * What to say after one mark by hand, and whether Undo may be offered. Undo
 * removes the mark again, so it is offered only when the SERVER says this
 * mark made the check-in or check-out: the list on the phone can be a few
 * seconds old, and a student who scanned in meanwhile keeps their own time.
 * `made` null: an older server that does not say, so nothing is claimed.
 */
export function markOutcome(name: string, state: MarkState, made: boolean | null, timeTyped: boolean, canUndoOut: boolean): { line: string; undo: boolean } {
  if (state === "missing") return { line: `Marks cleared for ${name}.`, undo: false };
  if (made === null) return { line: `${name} marked.`, undo: false };
  if (made) return { line: state === "in" ? `${name} checked in.` : `${name} checked out.`, undo: state === "in" || canUndoOut };
  if (timeTyped) return { line: `Time changed for ${name}.`, undo: false };
  return { line: state === "in" ? `${name} was already in. Their time is kept.` : `${name} was already checked out. Their time is kept.`, undo: false };
}

/** Mark someone by hand (phone dead, no camera). The note is optional, with the usual ones one tap away; a time and "count as on time" when wanted. */
function MarkSheet({ row, d, onClose, onSaved }: { row: RosterRow | null; d: AdminSessionDetail; onClose: () => void; /** After a save: what happened, for the toast and its Undo. */ onSaved: (x: { row: RosterRow; state: MarkState; made: boolean | null; timeTyped: boolean; note: string }) => void }) {
  const sessionId = d.session.id;
  const ready = !!d.tracking?.ready;
  const [state, setState] = React.useState<MarkState>("in");
  const [note, setNote] = React.useState("");
  const [time, setTime] = React.useState("");
  const [onTime, setOnTime] = React.useState<boolean | null>(null);
  const [error, setError] = React.useState<string | null>(null);
  const { run, busy } = useAdminAction();
  const once = useOnce();
  const save = () =>
    once(async () => {
      if (!row) return;
      const at = state !== "missing" && time.trim() ? clinicMoment(d.session.date, time) : null;
      if (state !== "missing" && time.trim() && !at) return setError("Write the time like 8:50 am or 08:50.");
      setError(null);
      const typed = note.trim();
      const wantsOnTime = ready && state === "in" && onTime !== null;
      // A chosen time or "on time" goes through the marks-for-many door (one student); the rest as before.
      const call =
        state !== "missing" && (at || wantsOnTime)
          ? () =>
              adminClinicCalls.bulk(sessionId, { userIds: [row.studentId], action: state, ...(typed ? { note: typed } : {}), ...(at ? { at } : {}), ...(wantsOnTime ? { onTime: !!onTime } : {}) }).then((x) => {
                // Nothing changed with a typed time: the time is out of order. With no time: a check-in was already there and is kept.
                if (!x.changed && at) throw new Error(state === "out" ? "Out must be after in." : "In must be before out.");
                return { made: x.made ? x.made.includes(row.studentId) : null };
              })
          : () => adminClinicCalls.mark(sessionId, row.studentId, state, typed || undefined).then((x) => ({ made: x.made }));
      // No `done` line here: the screen words the toast from what the server did (and may offer Undo).
      const r = await run("clinic", call);
      if (r !== undefined) {
        setNote("");
        setTime("");
        setOnTime(null);
        setState("in");
        onClose();
        onSaved({ row, state, made: r.made, timeTyped: !!at, note: typed });
      }
    });
  const onTimeNow = onTime ?? !!row?.onTime;
  return (
    <Sheet open={!!row} onClose={onClose} title={row ? `Mark ${row.name}` : ""} testID="mark-sheet">
      <View style={{ gap: space[4] }}>
        <View accessibilityRole="radiogroup">
          <OptionRow label="Present" meta="Checked in" on={state === "in"} onPress={() => setState("in")} testID="mark-in" />
          <OptionRow label="Left" meta="Checked out" on={state === "out"} onPress={() => setState("out")} testID="mark-out" />
          <OptionRow label="Not here" meta="Clears the scans" on={state === "missing"} onPress={() => setState("missing")} testID="mark-missing" />
        </View>
        {state !== "missing" ? <Field label="Time" hint="Leave empty for now. A time typed here replaces the one already there." value={time} onChangeText={setTime} error={error} maxLength={8} placeholder="8:50 am" testID="mark-time" /> : null}
        {ready && state === "in" ? <OptionRow label="Count as on time" meta="Never late, whatever the time" on={onTimeNow} onPress={() => setOnTime(!onTimeNow)} testID="mark-ontime" /> : null}
        {state !== "missing" ? (
          <View style={{ gap: space[2] }}>
            <Field label="Note (optional)" value={note} onChangeText={setNote} maxLength={140} placeholder="Why by hand" testID="mark-note" />
            <View accessibilityLabel="Quick notes" style={{ flexDirection: "row", flexWrap: "wrap", gap: space[2] }}>
              {QUICK_NOTES.map((n) => (
                <QuickNote key={n} label={n} on={note.trim() === n} onPress={() => setNote(note.trim() === n ? "" : n)} />
              ))}
            </View>
          </View>
        ) : null}
        <Button label="Save" busy={!!busy} onPress={save} testID="mark-save" />
      </View>
    </Sheet>
  );
}

/** One quick note: a pill that fills when it is the note. */
function QuickNote({ label, on, onPress }: { label: string; on: boolean; onPress: () => void }) {
  const c = useTheme();
  return (
    <Press testID={`mark-note-${label.toLowerCase().replace(/ /g, "-")}`} accessibilityRole="button" accessibilityState={{ selected: on }} accessibilityLabel={`Note: ${label}`} onPress={onPress} scale={0.95} style={{ minHeight: layout.target, justifyContent: "center" }} innerStyle={{ minHeight: 36, paddingHorizontal: space[3], justifyContent: "center", borderRadius: 10, borderWidth: 1.5, borderColor: on ? c.ink : c.cardLine, backgroundColor: on ? c.ink : "transparent" }}>
      <T v="small" style={{ color: on ? c.bg : c.ink }}>
        {label}
      </T>
    </Press>
  );
}

/** An online mark for a class not over yet: it counts once the class is over, unless the student scans in. */
export const ONLINE_HELD = "Online, counted after the class";

/** "On time, set by Owner. In 8:41 am · Out 11:58 am": the real times always stay. */
export function rosterTimes(r: RosterRow): string {
  const times = [r.inAt ? `In ${clockOf(r.inAt)}${r.late && !r.onTime ? ", late" : ""}` : "", r.outAt ? `Out ${clockOf(r.outAt)}` : "", r.leaveAt ? `Leaving at ${timeLabel(r.leaveAt)}` : ""].filter(Boolean).join(" · ");
  return r.onTime ? `On time, set by ${r.onTimeBy ?? "admin"}.${times ? ` ${times}` : ""}` : times;
}

/** Here and not yet marked for the whole class: "Mark present" can fill what is missing. Not before the class starts, not on leave. */
export const canPresent = (r: Pick<RosterRow, "inAt" | "outAt" | "state" | "leaveAt">, phase: "before" | "running" | "over"): boolean => phase !== "before" && r.state !== "leave" && (!r.inAt || !r.outAt);

/**
 * "Mark present", one tap: check-in and check-out get the session's times where they are missing
 * (a scanned time stays). Undo takes away only what this press added.
 */
function PresentButton({ r, sessionId }: { r: RosterRow; sessionId: string }) {
  const { run, busy } = useAdminAction();
  const once = useOnce();
  const undo = (made: boolean) => void run("clinic", () => adminClinicCalls.bulk(sessionId, { userIds: [r.studentId], action: made ? "clear" : "clear_out" }), { done: "Undone." });
  const press = () =>
    once(async () => {
      const x = await run("clinic", () => adminClinicCalls.bulk(sessionId, { userIds: [r.studentId], action: "present" }));
      if (x) toast.show(x.changed ? `${r.name} is present.` : `${r.name} was already present.`, x.changed ? { action: { label: "Undo", onPress: () => undo(!!x.made?.includes(r.studentId)) } } : undefined);
    });
  return <SmallButton label="Mark present" busy={!!busy} onPress={press} testID={`roster-${r.studentId}-present`} />;
}

/** "Count as on time" on a Late row, "Undo" on one counted on time: one tap, the real check-in time is kept. */
function OnTimeButton({ r, sessionId }: { r: RosterRow; sessionId: string }) {
  const { run, busy } = useAdminAction();
  const once = useOnce();
  const undo = !!r.onTime;
  const press = () => void once(() => run("clinic", () => adminClinicCalls.bulk(sessionId, { userIds: [r.studentId], action: undo ? "late_rule" : "on_time" }), { done: undo ? `${r.name} is late again` : `${r.name} counted on time` }));
  return <SmallButton label={undo ? "Undo" : "Count as on time"} busy={!!busy} onPress={press} testID={`roster-${r.studentId}-${undo ? "undo" : "ontime"}`} />;
}

function RosterLine({ r, onPress, canWrite, picking, picked, onPick, onTimeFor, presentFor }: { /** The session id when "Mark present" can be used for this row. */ presentFor?: string | null; r: RosterRow; onPress: () => void; canWrite: boolean; picking?: boolean; picked?: boolean; onPick?: () => void; /** The session id when "Count as on time" can be used (Super Admin, after the database step). */ onTimeFor?: string | null }) {
  const c = useTheme();
  const times = rosterTimes(r);
  const body = (
    <View style={{ minHeight: layout.row, paddingVertical: space[2], flexDirection: "row", alignItems: "center", gap: space[3] }}>
      <PersonPhoto id={r.studentId} name={r.name} size={40} />
      <View style={{ flex: 1, minWidth: 0 }}>
        <T v="bodyStrong">{r.name}</T>
        {times ? (
          <T v="small" tone="muted" num>
            {times}
          </T>
        ) : null}
        {r.manual && r.note ? (
          <T v="small" tone="muted">
            Marked by hand: {r.note}
          </T>
        ) : null}
        {r.onlineHeld && !r.online ? (
          <T v="small" tone="muted" testID={`roster-${r.studentId}-held`}>
            {ONLINE_HELD}
          </T>
        ) : null}
        {!picking && (presentFor || (onTimeFor && r.inAt && (r.onTime || r.late))) ? (
          <View style={{ flexDirection: "row", flexWrap: "wrap", gap: space[2], marginTop: space[1] }}>
            {presentFor ? <PresentButton r={r} sessionId={presentFor} /> : null}
            {onTimeFor && r.inAt && (r.onTime || r.late) ? <OnTimeButton r={r} sessionId={onTimeFor} /> : null}
          </View>
        ) : null}
      </View>
      {r.online ? (
        <Status tone="quiet" testID={`roster-${r.studentId}-online`}>
          Online
        </Status>
      ) : (
        <RosterWord s={r.state} />
      )}
    </View>
  );
  if (picking && canWrite && onPick) {
    return (
      <View style={{ borderTopWidth: 1, borderColor: c.hairline }}>
        <SelectRow on={!!picked} onToggle={onPick} label={`Pick ${r.name}`} testID={`roster-${r.studentId}`}>
          {body}
        </SelectRow>
      </View>
    );
  }
  return (
    <View style={{ borderTopWidth: 1, borderColor: c.hairline }}>
      {canWrite ? (
        <Press
          testID={`roster-${r.studentId}`}
          accessibilityRole="button"
          accessibilityLabel={`${r.name}. ${r.online ? "Online. " : r.onlineHeld ? `${ONLINE_HELD}. ` : ""}${times || "No scan"}. Mark by hand`}
          onPress={() => {
            onPress();
          }}
          scale={0.98}
          style={{ marginHorizontal: -space[2] }}
          innerStyle={{ paddingHorizontal: space[2], borderRadius: 8 }}
        >
          {body}
        </Press>
      ) : (
        <View testID={`roster-${r.studentId}`}>{body}</View>
      )}
    </View>
  );
}

/** One roster line on the card: the card's colour and side padding, its round corners and end padding on the first and last line. */
function RosterCard({ first, last, children }: { first: boolean; last: boolean; children: React.ReactNode }) {
  const c = useTheme();
  const r = layout.radius;
  return <View style={{ backgroundColor: c.card, paddingHorizontal: space[4], paddingTop: first ? space[4] : 0, paddingBottom: last ? space[4] : 0, borderTopLeftRadius: first ? r : 0, borderTopRightRadius: first ? r : 0, borderBottomLeftRadius: last ? r : 0, borderBottomRightRadius: last ? r : 0 }}>{children}</View>;
}

/** The state chips; their counts stand in for the old row of number tiles. */
export const ROSTER_CHIPS: FindChip<RosterRow>[] = [
  { id: "all", label: "Everyone" },
  { id: "in", label: "In", test: (r) => r.state === "in" && !r.online },
  { id: "out", label: "Left", test: (r) => (r.state === "out" || r.state === "no_out" || r.state === "left_early") && !r.online },
  { id: "missing", label: "Not here", test: (r) => r.state === "missing" && !r.onlineHeld },
  { id: "late", label: "Late", test: (r) => r.late },
  { id: "leave", label: "On leave", test: (r) => r.state === "leave" },
];
/** The same chips with Online (present online, or online counted after the class): shown only when the session has any, so no empty chip sits there. */
export const ROSTER_CHIPS_ONLINE: FindChip<RosterRow>[] = [...ROSTER_CHIPS.slice(0, 3), { id: "online", label: "Online", test: (r) => !!r.online || (!!r.onlineHeld && r.state === "missing") }, ...ROSTER_CHIPS.slice(3)];
const rosterPerson = (r: RosterRow) => ({ name: r.name, roll: r.roll });

export function SessionBody({ d }: { d: AdminSessionDetail }) {
  const { canWrite } = useAdminRole();
  const [mark, setMark] = React.useState<RosterRow | null>(null);
  const [picking, setPicking] = React.useState(false);
  const [picked, setPicked] = React.useState<string[]>([]);
  const [timeFor, setTimeFor] = React.useState<"in" | "out" | null>(null);
  const [onTimeAll, setOnTimeAll] = React.useState(false);
  const [end, setEnd] = React.useState<"out" | "full" | null>(null);
  const [more, setMore] = React.useState(false);
  const s = d.session;
  const ready = !!d.tracking?.ready;
  // The list is in name order (a row never jumps while it is read); who is in, late or missing is a chip.
  const chips = d.roster.some((r) => r.online || r.onlineHeld) ? ROSTER_CHIPS_ONLINE : ROSTER_CHIPS;
  const find = useListFind({ items: d.roster, person: rosterPerson, chips });
  const rows = find.rows;
  const typing = !!find.query.trim();
  const { run: runUndo } = useAdminAction();
  // Take back one mark this screen just made: a check-in is cleared; a check-out is removed and the note typed with it goes back to what it was.
  const undo = (row: RosterRow, state: "in" | "out", noteBack: string | undefined) =>
    void runUndo<unknown>("clinic", () => (state === "in" ? adminClinicCalls.mark(s.id, row.studentId, "missing") : adminClinicCalls.bulk(s.id, { userIds: [row.studentId], action: "clear_out", ...(noteBack !== undefined ? { note: noteBack } : {}) })), { done: "Undone." });
  const onSaved = (x: { row: RosterRow; state: MarkState; made: boolean | null; timeTyped: boolean; note: string }) => {
    // Removing a check-out by hand needs the newer attendance tools on the server.
    const o = markOutcome(x.row.name, x.state, x.made, x.timeTyped, ready);
    const st = x.state;
    toast.show(o.line, o.undo && st !== "missing" ? { action: { label: "Undo", onPress: () => undo(x.row, st, st === "out" && x.note ? (x.row.note ?? "") : undefined) } } : undefined);
    // Ready for the next student at the desk.
    if (typing) find.setQuery("");
  };
  const pick = (id: string) => setPicked((p) => (p.includes(id) ? p.filter((x) => x !== id) : [...p, id]));
  const stopPicking = () => {
    setPicking(false);
    setPicked([]);
  };
  // The keyboard's Search key with one student left: that is the one.
  const onSubmit = () => {
    if (!canWrite || rows.length !== 1) return;
    if (picking) pick(rows[0]!.studentId);
    else setMark(rows[0]!);
  };
  const n = s.counts;
  const live = s.status !== "cancelled";
  const ec = endCounts(d);
  const phase = sessionPhase(d);
  // The whole-session presses are used once a day: folded behind More, so the list starts sooner.
  const extras = canWrite && live ? (
    <>
      {ready ? <SmallButton label="Mark everyone on time" onPress={() => setOnTimeAll(true)} testID="session-ontime-all" /> : null}
      <SmallButton label={ec ? `Check everyone out (${ec.out})` : "Check everyone out"} onPress={() => setEnd("out")} testID="session-checkout-all" />
      {phase !== "before" ? <SmallButton label="Give full attendance" onPress={() => setEnd("full")} testID="session-full" /> : null}
    </>
  ) : null;
  return (
    <View style={{ gap: space[5] }}>
      <Pinned>
        <ListFinder
          find={find}
          chips={chips}
          placeholder="Find a student"
          label="Find a student by name or roll number"
          line={`${n.in + n.out} of ${n.expected} came`}
          onSubmit={onSubmit}
          right={picking && rows.length ? <FinderLink label={`Pick all ${rows.length}`} onPress={() => setPicked(rows.map((r) => r.studentId))} testID="session-pick-all" /> : null}
          testID="roster-find"
        />
      </Pinned>
      {/* Where the thumb is, and never under the last of 150 rows: what to do with the students picked. */}
      <Footer>
        {picking && canWrite ? (
          picked.length ? (
            <PickedBar ids={picked} d={d} onClear={() => setPicked([])} onTime={setTimeFor} />
          ) : (
            <View style={{ flexDirection: "row", alignItems: "center", justifyContent: "space-between", gap: space[3] }}>
              <T v="small" tone="muted" style={{ flex: 1 }}>
                Tap names to pick them.
              </T>
              <Button kind="text" label="Done" onPress={stopPicking} testID="session-pick-done" />
            </View>
          )
        ) : null}
      </Footer>
      {/* While a name is being typed the list comes straight under the finder: nothing between the box and the answer. */}
      {typing ? null : (
        <>
          <View style={{ gap: space[1] }}>
            <T v="small" tone="muted">
              {KIND_NAME[s.kind]} · {dateLabel(s.date)}
            </T>
            <T tone="muted" num>
              {sessionMeta(s)}
            </T>
            {s.status === "cancelled" ? <T tone="alert">Cancelled{s.note ? `: ${s.note}` : ""}</T> : null}
          </View>
          <TrackingPanel d={d} onCode={() => openCode(s.id)} />
          <View style={{ gap: space[2] }}>
            <View style={{ flexDirection: "row", flexWrap: "wrap", gap: space[2] }}>
              {canWrite ? <SmallButton label={picking ? "Done picking" : "Pick students"} onPress={() => (picking ? stopPicking() : setPicking(true))} testID="session-pick" /> : null}
              {extras ? <SmallButton label={more ? "Less" : "More"} onPress={() => setMore(!more)} testID="session-more" /> : <ShareCsv sessionId={s.id} />}
            </View>
            {extras && more ? (
              <View testID="session-more-list" style={{ flexDirection: "row", flexWrap: "wrap", gap: space[2] }}>
                {extras}
                <ShareCsv sessionId={s.id} />
              </View>
            ) : null}
          </View>
        </>
      )}
      {/* The roster (a whole cohort, often 60 to 150) is drawn by the screen's virtual list, a window at a time, on the same card as before. */}
      <SlotRows
        list={
          rows.length
            ? screenList<RosterRow>({
                data: rows,
                keyOf: (r) => r.studentId,
                typeOf: () => (picking ? "pick" : "mark"),
                render: (r, i) => (
                  <RosterCard key={r.studentId} first={i === 0} last={i === rows.length - 1}>
                    <RosterLine r={r} canWrite={canWrite} onPress={() => setMark(r)} picking={picking} picked={picked.includes(r.studentId)} onPick={() => pick(r.studentId)} onTimeFor={canWrite && ready && live ? s.id : null} presentFor={canWrite && live && canPresent(r, phase) ? s.id : null} />
                  </RosterCard>
                ),
              })
            : null
        }
      />
      {rows.length ? null : <Quiet>{typing ? "No student matches. Check the spelling, or try the roll number." : find.narrowed ? "No one here." : "No students in this session."}</Quiet>}
      <MarkSheet row={mark} d={d} onClose={() => setMark(null)} onSaved={onSaved} />
      <BulkTimeSheet action={timeFor} ids={picked} d={d} onClose={() => setTimeFor(null)} onDone={() => setTimeFor(null)} />
      <OnTimeSheet open={onTimeAll} onClose={() => setOnTimeAll(false)} d={d} />
      <EndSheet kind={end} d={d} onClose={() => setEnd(null)} />
    </View>
  );
}

/** One session: Show code, the live list (in, left, not here, late), and marking by hand. */
export function AdminSessionScreen() {
  useQuietFeel();
  const { id = "" } = useLocalSearchParams<{ id: string }>();
  const q = useSessionDetail(String(id));
  const { refresh, refreshing } = useRefreshAdmin();
  return (
    <Screen listSlot title={q.data ? sessionTitle(q.data.session) : "Session"} lead={q.data ? rangeLabel(q.data.session.start, q.data.session.end) : undefined} testID="admin-session" onRefresh={refresh} refreshing={refreshing}>
      <ClinicLoaded admin q={q} what="this session" skeleton={<ClinicSessionSkeleton />}>
        {(d) => (isOpdKind(d.session.kind) ? <OpdSessionBody d={d} /> : <SessionBody d={d} />)}
      </ClinicLoaded>
    </Screen>
  );
}
