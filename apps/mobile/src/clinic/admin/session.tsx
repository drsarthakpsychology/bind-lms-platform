import { useLocalSearchParams } from "expo-router";
import * as React from "react";
import { View } from "react-native";

import { useAdminAction, useRefreshAdmin } from "@/admin/api";
import { FilterChips, OptionRow, Quiet, SelectRow, SmallButton } from "@/admin/kit";
import { useAdminRole } from "@/admin/role";
import { Button, Field, screenList, Sheet, T } from "@/ds";
import { Screen, Locked, SlotRows, Tiles } from "@/admin/ui";
import { Press } from "@/motion";
import { layout, space, useTheme } from "@/theme";
import { BulkTimeSheet, clinicMoment, endCounts, EndSheet, OnTimeSheet, PickedBar, sessionPhase, ShareCsv, TrackingPanel, useOnce } from "./tracking";
import { adminClinicCalls, useSessionDetail } from "../api";
import { ClinicLoaded, ClinicSessionSkeleton } from "./kit";
import type { AdminSessionDetail, MarkState, RosterRow } from "../contract";
import { clockOf, dateLabel, KIND_NAME, sessionMeta, rangeLabel, sessionTitle, timeLabel } from "../logic";
import { RosterWord } from "../parts";
import { openCode } from "./today";

type Filter = "all" | "in" | "out" | "missing" | "late" | "leave";

export function filterRoster(rows: RosterRow[], f: Filter): RosterRow[] {
  if (f === "all") return rows;
  if (f === "late") return rows.filter((r) => r.late);
  if (f === "out") return rows.filter((r) => r.state === "out" || r.state === "no_out" || r.state === "left_early");
  return rows.filter((r) => r.state === f);
}

/** Mark someone by hand (phone dead, no camera), always with a note; a time and "count as on time" when wanted. */
function MarkSheet({ row, d, onClose }: { row: RosterRow | null; d: AdminSessionDetail; onClose: () => void }) {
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
    void once(async () => {
      if (!row) return;
      if (note.trim().length < 2) return setError("Write a short note, for example: phone dead.");
      const at = state !== "missing" && time.trim() ? clinicMoment(d.session.date, time) : null;
      if (state !== "missing" && time.trim() && !at) return setError("Write the time like 8:50 am or 08:50.");
      setError(null);
      const wantsOnTime = ready && state === "in" && onTime !== null;
      // A chosen time or "on time" goes through the marks-for-many door (one student); the rest as before.
      const call =
        at || wantsOnTime
          ? () => adminClinicCalls.bulk(sessionId, { userIds: [row.studentId], action: state === "missing" ? "clear" : state, note: note.trim(), ...(at ? { at } : {}), ...(wantsOnTime ? { onTime: !!onTime } : {}) }).then((x) => {
              if (!x.changed) throw new Error(state === "out" ? "Out must be after in." : "In must be before out.");
              return x.live;
            })
          : () => adminClinicCalls.mark(sessionId, row.studentId, state, note.trim());
      const r = await run("clinic", call, { done: `${row.name} marked` });
      if (r !== undefined) {
        setNote("");
        setTime("");
        setOnTime(null);
        onClose();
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
        {state !== "missing" ? <Field label="Time" hint="Leave empty for now" value={time} onChangeText={setTime} maxLength={8} placeholder="8:50 am" testID="mark-time" /> : null}
        {ready && state === "in" ? <OptionRow label="Count as on time" meta="Never late, whatever the time" on={onTimeNow} onPress={() => setOnTime(!onTimeNow)} testID="mark-ontime" /> : null}
        <Field label="Note" value={note} onChangeText={setNote} error={error} maxLength={140} placeholder="For example: phone dead" testID="mark-note" />
        <Button label="Save" busy={!!busy} onPress={save} testID="mark-save" />
      </View>
    </Sheet>
  );
}

/** "On time, set by Owner. In 8:41 am · Out 11:58 am": the real times always stay. */
export function rosterTimes(r: RosterRow): string {
  const times = [r.inAt ? `In ${clockOf(r.inAt)}${r.late && !r.onTime ? ", late" : ""}` : "", r.outAt ? `Out ${clockOf(r.outAt)}` : "", r.leaveAt ? `Leaving at ${timeLabel(r.leaveAt)}` : ""].filter(Boolean).join(" · ");
  return r.onTime ? `On time, set by ${r.onTimeBy ?? "admin"}.${times ? ` ${times}` : ""}` : times;
}

/** "Count as on time" on a Late row, "Undo" on one counted on time: one tap, the real check-in time is kept. */
function OnTimeButton({ r, sessionId }: { r: RosterRow; sessionId: string }) {
  const { run, busy } = useAdminAction();
  const once = useOnce();
  const undo = !!r.onTime;
  const press = () => void once(() => run("clinic", () => adminClinicCalls.bulk(sessionId, { userIds: [r.studentId], action: undo ? "late_rule" : "on_time" }), { done: undo ? `${r.name} is late again` : `${r.name} counted on time` }));
  return <SmallButton label={undo ? "Undo" : "Count as on time"} busy={!!busy} onPress={press} testID={`roster-${r.studentId}-${undo ? "undo" : "ontime"}`} />;
}

function RosterLine({ r, onPress, canWrite, picking, picked, onPick, onTimeFor }: { r: RosterRow; onPress: () => void; canWrite: boolean; picking?: boolean; picked?: boolean; onPick?: () => void; /** The session id when "Count as on time" can be used (Super Admin, after the database step). */ onTimeFor?: string | null }) {
  const c = useTheme();
  const times = rosterTimes(r);
  const body = (
    <View style={{ minHeight: layout.row, paddingVertical: space[2], flexDirection: "row", alignItems: "center", gap: space[3] }}>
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
        {onTimeFor && !picking && r.inAt && (r.onTime || r.late) ? (
          <View style={{ flexDirection: "row", marginTop: space[1] }}>
            <OnTimeButton r={r} sessionId={onTimeFor} />
          </View>
        ) : null}
      </View>
      <RosterWord s={r.state} />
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
          accessibilityLabel={`${r.name}. ${times || "No scan"}. Mark by hand`}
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

export function SessionBody({ d }: { d: AdminSessionDetail }) {
  const { canWrite } = useAdminRole();
  const [f, setF] = React.useState<Filter>("all");
  const [mark, setMark] = React.useState<RosterRow | null>(null);
  const [picking, setPicking] = React.useState(false);
  const [picked, setPicked] = React.useState<string[]>([]);
  const [timeFor, setTimeFor] = React.useState<"in" | "out" | null>(null);
  const [onTimeAll, setOnTimeAll] = React.useState(false);
  const [end, setEnd] = React.useState<"out" | "full" | null>(null);
  const s = d.session;
  const pick = (id: string) => setPicked((p) => (p.includes(id) ? p.filter((x) => x !== id) : [...p, id]));
  const rows = filterRoster(d.roster, f);
  const n = s.counts;
  // Under the roster, as before: how to mark, and the bar for the picked names.
  const below = (
    <>
      <Locked>
        <T v="small" tone="muted">
          {picking ? "Tap names to pick them, then choose what to do." : "Tap a name to mark it by hand."}
        </T>
      </Locked>
      {picking ? <PickedBar ids={picked} d={d} onClear={() => setPicked([])} onTime={setTimeFor} /> : null}
    </>
  );
  return (
    <View style={{ gap: space[5] }}>
      <View style={{ gap: space[1] }}>
        <T v="small" tone="muted">
          {KIND_NAME[s.kind]} · {dateLabel(s.date)}
        </T>
        <T tone="muted" num>
          {sessionMeta(s)}
        </T>
        {s.status === "cancelled" ? (
          <T tone="alert">Cancelled{s.note ? `: ${s.note}` : ""}</T>
        ) : null}
      </View>
      <TrackingPanel d={d} onCode={() => openCode(s.id)} />
      <Tiles
        per={2}
        items={[
          { value: n.in + n.out, label: `of ${n.expected} came`, onPress: () => setF("all"), testID: "tile-all" },
          { value: n.in, label: "in now", onPress: () => setF("in"), testID: "tile-in" },
          { value: n.missing, label: "not here", tone: "warn", onPress: () => setF("missing"), testID: "tile-missing" },
          { value: n.late, label: "late", tone: "warn", onPress: () => setF("late"), testID: "tile-late" },
        ]}
      />
      <FilterChips
        label="Show"
        value={f}
        onChange={setF}
        testID="roster-filter"
        options={[
          { id: "all", name: "Everyone", count: d.roster.length },
          { id: "in", name: "In", count: d.roster.filter((r) => r.state === "in").length },
          { id: "out", name: "Left", count: filterRoster(d.roster, "out").length },
          { id: "missing", name: "Not here", count: n.missing },
          { id: "late", name: "Late", count: n.late },
          { id: "leave", name: "On leave", count: n.leave },
        ]}
      />
      <View style={{ flexDirection: "row", flexWrap: "wrap", gap: space[2] }}>
        {canWrite && d.tracking?.ready && s.status !== "cancelled" ? <SmallButton label="Mark everyone on time" onPress={() => setOnTimeAll(true)} testID="session-ontime-all" /> : null}
        {canWrite ? (
          <SmallButton
            label={picking ? "Done picking" : "Pick students"}
            onPress={() => {
              setPicking(!picking);
              setPicked([]);
            }}
            testID="session-pick"
          />
        ) : null}
        {canWrite && s.status !== "cancelled" ? <SmallButton label={endCounts(d) ? `Check everyone out (${endCounts(d)!.out})` : "Check everyone out"} onPress={() => setEnd("out")} testID="session-checkout-all" /> : null}
        {canWrite && s.status !== "cancelled" && sessionPhase(d) !== "before" ? <SmallButton label="Give full attendance" onPress={() => setEnd("full")} testID="session-full" /> : null}
        <ShareCsv sessionId={s.id} />
      </View>
      {picking ? (
        <View style={{ flexDirection: "row", gap: space[2] }}>
          <SmallButton label="Pick everyone shown" onPress={() => setPicked(rows.map((r) => r.studentId))} testID="session-pick-all" />
        </View>
      ) : null}
      {/* The roster (a whole cohort, often 60 to 90) is drawn by the screen's virtual list, a window at a time, on the same card as before. */}
      <SlotRows
        list={
          rows.length
            ? screenList<RosterRow>({
                data: rows,
                keyOf: (r) => r.studentId,
                typeOf: () => (picking ? "pick" : "mark"),
                render: (r, i) => (
                  <RosterCard key={r.studentId} first={i === 0} last={i === rows.length - 1}>
                    <RosterLine r={r} canWrite={canWrite} onPress={() => setMark(r)} picking={picking} picked={picked.includes(r.studentId)} onPick={() => pick(r.studentId)} onTimeFor={canWrite && d.tracking?.ready && s.status !== "cancelled" ? s.id : null} />
                  </RosterCard>
                ),
                after: below,
              })
            : null
        }
      />
      {rows.length ? null : <Quiet>No one here.</Quiet>}
      {rows.length ? null : below}
      <MarkSheet row={mark} d={d} onClose={() => setMark(null)} />
      <BulkTimeSheet action={timeFor} ids={picked} d={d} onClose={() => setTimeFor(null)} onDone={() => setTimeFor(null)} />
      <OnTimeSheet open={onTimeAll} onClose={() => setOnTimeAll(false)} d={d} />
      <EndSheet kind={end} d={d} onClose={() => setEnd(null)} />
    </View>
  );
}

/** One session: Show code, the live list (in, left, not here, late), and marking by hand. */
export function AdminSessionScreen() {
  const { id = "" } = useLocalSearchParams<{ id: string }>();
  const q = useSessionDetail(String(id));
  const { refresh, refreshing } = useRefreshAdmin();
  return (
    <Screen listSlot title={q.data ? sessionTitle(q.data.session) : "Session"} lead={q.data ? rangeLabel(q.data.session.start, q.data.session.end) : undefined} testID="admin-session" onRefresh={refresh} refreshing={refreshing}>
      <ClinicLoaded admin q={q} what="this session" skeleton={<ClinicSessionSkeleton />}>
        {(d) => <SessionBody d={d} />}
      </ClinicLoaded>
    </Screen>
  );
}
