import { Play, QrCode, RotateCcw, Share2, Square, SquareCheck } from "lucide-react-native";
import * as React from "react";
import { View } from "react-native";

import { useAdminAction } from "@/admin/api";
import { todayIst } from "@/admin/format";
import { ActionBar, ConfirmSheet, OptionRow, SmallButton, Status } from "@/admin/kit";
import { useAdminRole } from "@/admin/role";
import { Panel } from "@/admin/ui";
import { Button, Field, Sheet, T, toast } from "@/ds";
import { space, useTheme } from "@/theme";
import { adminClinicCalls } from "../api";
import { shareCsvFile } from "./csv-share";
import type { AdminSessionDetail, BulkAction, Tracking } from "../contract";
import { clockOf, isOpdKind, parseClock } from "../logic";

/**
 * The admin's attendance controls on one session (the server's Start
 * tracking): Start, Stop check-in, Show code, Count everyone as on time, marks
 * for the students picked, and the CSV. Every button shows it is working at
 * once, and a second tap while it works does nothing.
 */

/** A gate that lets one call run at a time; a call while one runs does nothing. */
export function makeOnce() {
  let lock = false;
  return async <T,>(fn: () => Promise<T>): Promise<T | undefined> => {
    if (lock) return undefined;
    lock = true;
    try {
      return await fn();
    } finally {
      lock = false;
    }
  };
}

/** One press at a time, even two taps in the same frame. */
export function useOnce() {
  const [once] = React.useState(makeOnce);
  return once;
}

/** "08:50" typed on a session's day, as an ISO moment in India time. */
export function clinicMoment(date: string, typed: string): string | null {
  const hm = parseClock(typed);
  return hm ? new Date(`${date}T${hm}:00+05:30`).toISOString() : null;
}

const TONE: Record<Tracking["state"], "ok" | "warn" | "info" | "quiet"> = { legacy: "quiet", not_started: "warn", tracking: "ok", stopped: "info", ended: "quiet", closed: "quiet", cancelled: "quiet" };

/** The question End session asks first. */
export const END_ASK = "End this session? Everyone still signed in is signed out now and students can no longer scan.";

/** Start / Stop, End session / Reopen and Show code. Before the server's database step: only Show code, as before. */
export function TrackingPanel({ d, onCode }: { d: AdminSessionDetail; onCode: () => void }) {
  const c = useTheme();
  const { canWrite } = useAdminRole();
  const { run, busy } = useAdminAction();
  const once = useOnce();
  const [askEnd, setAskEnd] = React.useState(false);
  const t = d.tracking;
  const s = d.session;
  // OPD is marked by the admin: nothing to start, no code.
  if (s.status === "cancelled" || isOpdKind(s.kind)) return null;
  if (!t?.ready) {
    return (
      <View style={{ gap: space[3] }}>
        {!d.open ? (
          <T v="small" tone="muted" testID="session-closed">
            Scanning is open from 30 minutes before the start to an hour after the end.
          </T>
        ) : null}
        <Button label="Show code" icon={<QrCode size={20} color={c.onPrimary} />} onPress={onCode} testID="session-code" />
      </View>
    );
  }
  const coming = s.date > todayIst();
  const go = (action: "start" | "stop" | "resume" | "end" | "reopen", done: string) => void once(() => run("clinic", () => adminClinicCalls.track(s.id, action), { done, tag: action }));
  const end = () =>
    void once(async () => {
      // The sheet stays open on a failure, with the reason in the toast.
      const r = await run("clinic", () => adminClinicCalls.track(s.id, "end"), { done: (x) => (x.tracking?.state === "ended" ? `${x.tracking.line}. Everyone is signed out` : "Check-in stopped. Everyone is signed out"), tag: "end" });
      if (r) setAskEnd(false);
    });
  return (
    <Panel testID="tracking-panel" style={{ gap: space[3] }}>
      <Status tone={TONE[t.state]} strong testID="tracking-line">
        {t.line}
      </Status>
      {t.state === "not_started" ? (
        <T v="small" tone="muted">
          {coming ? "The QR opens on the day of the class. On that day press Start tracking here, then Show code." : "Students cannot scan until you press Start."}
        </T>
      ) : null}
      {t.onTimeUntil && (t.state === "tracking" || t.state === "stopped") ? (
        <T v="small" tone="muted" num>
          On time until {clockOf(t.onTimeUntil)}
        </T>
      ) : null}
      {canWrite && t.canStart ? <Button label="Start tracking" icon={<Play size={20} color={c.onPrimary} />} busy={busy === "start"} disabled={!!busy} onPress={() => go("start", "Tracking started")} testID="tracking-start" /> : null}
      {d.open && t.state !== "ended" ? <Button kind={t.canStart ? "quiet" : "primary"} label="Show code" icon={<QrCode size={20} color={t.canStart ? c.ink : c.onPrimary} />} onPress={onCode} testID="session-code" /> : null}
      {canWrite && t.state === "tracking" ? <SmallButton label="Stop check-in" icon={<Square size={16} color={c.ink} />} busy={busy === "stop"} onPress={() => go("stop", "Check-in stopped")} testID="tracking-stop" /> : null}
      {canWrite && t.state === "stopped" ? <SmallButton label="Start check-in again" icon={<Play size={16} color={c.ink} />} busy={busy === "resume"} onPress={() => go("resume", "Check-in open again")} testID="tracking-resume" /> : null}
      {t.state === "ended" ? (
        <T v="small" tone="muted">
          Students can no longer scan.{canWrite && t.canReopen ? " Reopen to take scans again today." : ""}
        </T>
      ) : null}
      {canWrite && t.canEnd ? <Button kind="quiet" label="End session" icon={<SquareCheck size={20} color={c.ink} />} disabled={!!busy} onPress={() => setAskEnd(true)} testID="tracking-end" /> : null}
      {canWrite && t.canReopen ? <SmallButton label="Reopen" icon={<RotateCcw size={16} color={c.ink} />} busy={busy === "reopen"} onPress={() => go("reopen", "Session open again")} testID="tracking-reopen" /> : null}
      <ConfirmSheet open={askEnd} onClose={() => setAskEnd(false)} title="End session" body={END_ASK} confirm="End session" busy={busy === "end"} onConfirm={end} testID="end-session-sheet" />
    </Panel>
  );
}

/** Count everyone as on time: who checked in, or everyone expected. */
export function OnTimeSheet({ open, onClose, d }: { open: boolean; onClose: () => void; d: AdminSessionDetail }) {
  const { run, busy } = useAdminAction();
  const once = useOnce();
  const came = d.roster.filter((r) => r.inAt).length;
  const go = (scope: "checked_in" | "expected") =>
    void once(async () => {
      const r = await run("clinic", () => adminClinicCalls.onTimeAll(d.session.id, scope), { done: (x) => (x.changed ? `${x.changed} marked on time` : "Everyone was already on time"), tag: scope });
      if (r) onClose();
    });
  return (
    <Sheet open={open} onClose={onClose} title="Count everyone as on time" testID="ontime-sheet">
      <View style={{ gap: space[3] }}>
        <Button label={`Everyone who checked in (${came})`} busy={busy === "checked_in"} disabled={!!busy} onPress={() => go("checked_in")} testID="ontime-checked-in" />
        <Button kind="quiet" label={`Everyone expected (${d.session.counts.expected})`} busy={busy === "expected"} disabled={!!busy} onPress={() => go("expected")} testID="ontime-expected" />
        <T v="small" tone="muted">
          Everyone expected also gets checked in from the start. Your name and the time are saved. To undo, pick the students and use the three dots.
        </T>
      </View>
    </Sheet>
  );
}

/** Check in or out for the students picked, at a time, counted on time or not. */
export function BulkTimeSheet({ action, ids, d, onClose, onDone }: { action: "in" | "out" | null; ids: string[]; d: AdminSessionDetail; onClose: () => void; onDone: () => void }) {
  const [time, setTime] = React.useState("");
  const [onTime, setOnTime] = React.useState(false);
  const [error, setError] = React.useState<string | null>(null);
  const { run, busy } = useAdminAction();
  const once = useOnce();
  const ready = !!d.tracking?.ready;
  const save = () =>
    void once(async () => {
      if (!action) return;
      const at = time.trim() ? clinicMoment(d.session.date, time) : null;
      if (time.trim() && !at) return setError("Write the time like 8:50 am or 08:50.");
      setError(null);
      const r = await run("clinic", () => adminClinicCalls.bulk(d.session.id, { userIds: ids, action, ...(at ? { at } : {}), ...(ready && action === "in" ? { onTime } : {}) }), { done: (x) => `Done for ${x.changed}${x.skipped ? `, ${x.skipped} left as they were` : ""}` });
      if (r) {
        setTime("");
        onDone();
      }
    });
  return (
    <Sheet open={!!action} onClose={onClose} title={action === "out" ? `Check out ${ids.length}` : `Check in ${ids.length}`} testID="bulk-sheet">
      <View style={{ gap: space[4] }}>
        <Field label="Time" hint="Leave empty for now" value={time} onChangeText={setTime} error={error} maxLength={8} placeholder="8:50 am" testID="bulk-time" />
        {ready && action === "in" ? <OptionRow label="Count as on time" meta="Never late, whatever the time" on={onTime} onPress={() => setOnTime(!onTime)} testID="bulk-ontime" /> : null}
        <Button label="Save" busy={!!busy} onPress={save} testID="bulk-save" />
      </View>
    </Sheet>
  );
}

/** The bar for the students picked. */
export function PickedBar({ ids, d, onClear, onTime }: { ids: string[]; d: AdminSessionDetail; onClear: () => void; onTime: (a: "in" | "out") => void }) {
  const { run, busy } = useAdminAction();
  const once = useOnce();
  const ready = !!d.tracking?.ready;
  const [sureClear, setSureClear] = React.useState(false);
  const go = (action: BulkAction) => once(() => run("clinic", () => adminClinicCalls.bulk(d.session.id, { userIds: ids, action }), { done: (x) => `Done for ${x.changed}${x.skipped ? `, ${x.skipped} left as they were` : ""}`, tag: action }));
  /** Check-in and check-out get the session's times where they are missing. Undo takes away only what this press added. */
  const present = () =>
    void once(async () => {
      const onlyOut = d.roster.filter((r) => ids.includes(r.studentId) && r.inAt && !r.outAt).map((r) => r.studentId);
      const x = await run("clinic", () => adminClinicCalls.bulk(d.session.id, { userIds: ids, action: "present" }), { tag: "present" });
      if (!x) return;
      const made = x.made ?? [];
      const undo = async () => {
        for (const [who, action] of [[made, "clear"], [onlyOut, "clear_out"]] as const) {
          if (who.length && (await run("clinic", () => adminClinicCalls.bulk(d.session.id, { userIds: [...who], action }))) === undefined) return;
        }
        toast.show("Undone.");
      };
      toast.show(`Marked present: ${x.changed}.${x.skipped ? ` ${x.skipped} already were.` : ""}`, x.changed ? { action: { label: "Undo", onPress: () => void undo() } } : undefined);
      onClear();
    });
  if (!ids.length) return null;
  const many = `${ids.length} ${ids.length === 1 ? "student" : "students"}`;
  return (
    <>
    <ConfirmSheet
      open={sureClear}
      onClose={() => setSureClear(false)}
      title={`Remove attendance of ${many}?`}
      body={`This removes the check-in and check-out of ${many}.`}
      confirm="Remove attendance"
      danger
      busy={busy === "clear"}
      onConfirm={() => void go("clear").then(() => setSureClear(false))}
      testID="picked-clear-sheet"
    />
    <ActionBar
      count={ids.length}
      onClear={onClear}
      testID="picked-bar"
      menu={[
        { label: "Check in at a time", onPress: () => onTime("in"), testID: "picked-in" },
        { label: "Check out at a time", onPress: () => onTime("out"), testID: "picked-out" },
        ready && { label: "Count as on time", meta: "Never late, whatever the time", onPress: () => go("on_time"), testID: "picked-ontime" },
        ready && { label: "Count late again", meta: "Late or not goes by their real time", onPress: () => go("late_rule"), testID: "picked-late" },
        { label: "Remove check-out", onPress: () => go("clear_out"), testID: "picked-clear-out" },
        { label: "Remove attendance", meta: "Takes away check-in and check-out", danger: true, onPress: () => setSureClear(true), testID: "picked-clear" },
      ]}
    >
      {sessionPhase(d) === "before" ? null : <Button small full={false} label="Mark present" busy={busy === "present"} disabled={!!busy} needsServer onPress={present} testID="picked-present" />}
    </ActionBar>
    </>
  );
}

const students = (n: number) => `${n} ${n === 1 ? "student" : "students"}`;

/** The server's counts for the end-of-session presses; null from an older server (then no number is shown). */
export function endCounts(d: AdminSessionDetail): { out: number; came: number; all: number } | null {
  return d.endCounts ? { out: d.endCounts.checkOut, came: d.endCounts.checkedIn, all: d.endCounts.expected } : null;
}

/** Where the session is now: not started, running, or over (India time). */
export function sessionPhase(d: Pick<AdminSessionDetail, "session">, now = Date.now()): "before" | "running" | "over" {
  const start = Date.parse(clinicMoment(d.session.date, d.session.start) ?? "");
  const end = Date.parse(clinicMoment(d.session.date, d.session.end) ?? "");
  return now < start ? "before" : now < end ? "running" : "over";
}

/** Check everyone out, or Mark everyone present: asks first, naming how many students. */
export function EndSheet({ kind, d, onClose }: { kind: "out" | "full" | null; d: AdminSessionDetail; onClose: () => void }) {
  const [scope, setScope] = React.useState<"checked_in" | "expected">("expected");
  const [time, setTime] = React.useState("");
  const [error, setError] = React.useState<string | null>(null);
  const { run, busy } = useAdminAction();
  const once = useOnce();
  const n = endCounts(d);
  const count = n ? (kind === "out" ? n.out : scope === "checked_in" ? n.came : n.all) : null;
  const running = sessionPhase(d) === "running";
  const who = count === null ? (kind === "out" ? "Everyone checked in" : scope === "checked_in" ? "Everyone who checked in" : "Everyone expected") : students(count);
  const line = (x: { changed: number; skipped: number; onTimeSaved: boolean; outLater: boolean }) =>
    `Done for ${students(x.changed)}${x.skipped ? `, ${x.skipped} left as they were` : ""}${x.outLater ? ". Check-outs are left for the end" : ""}${x.onTimeSaved ? "" : ". On time starts once the database update is run"}`;
  const save = () =>
    void once(async () => {
      if (!kind) return;
      const at = kind === "out" && time.trim() ? clinicMoment(d.session.date, time) : null;
      if (kind === "out" && time.trim() && !at) return setError("Write the time like 9:55 am or 09:55.");
      setError(null);
      const r = await run("clinic", () => (kind === "out" ? adminClinicCalls.checkOutAll(d.session.id, at ?? undefined) : adminClinicCalls.fullAttendance(d.session.id, scope)), { done: line, tag: "end" });
      if (r) {
        setTime("");
        onClose();
      }
    });
  return (
    <Sheet open={!!kind} onClose={onClose} title={kind === "out" ? "Check everyone out" : "Mark everyone present"} testID="end-sheet">
      <View style={{ gap: space[4] }}>
        {kind === "out" ? (
          <Field label="Check-out time" hint="Leave empty for the planned end (or now, if it is still on)" value={time} onChangeText={setTime} error={error} maxLength={8} placeholder="9:55 am" testID="end-time" />
        ) : (
          <View accessibilityRole="radiogroup">
            <OptionRow label={n ? `Everyone expected (${n.all})` : "Everyone expected"} meta="Also those who did not scan" on={scope === "expected"} onPress={() => setScope("expected")} testID="end-expected" />
            <OptionRow label={n ? `Only those who checked in (${n.came})` : "Only those who checked in"} on={scope === "checked_in"} onPress={() => setScope("checked_in")} testID="end-checked-in" />
          </View>
        )}
        <T v="small" tone="muted">
          {kind === "out"
            ? `${who} with no check-out get one by hand.`
            : running
              ? `${who} get a check-in at the start where missing, counted on time. Check-outs are left for the end of the session. Students on leave are left as they are.`
              : `${who} get a check-in at the start and a check-out at the end where missing, counted on time. Students on leave are left as they are.`}
        </T>
        <Button
          label={kind === "out" ? (count === null ? "Check everyone out" : `Check out ${students(count)}`) : count === null ? "Mark everyone present" : `Mark ${students(count)} present`}
          busy={busy === "end"}
          disabled={!!busy || count === 0}
          onPress={save}
          testID="end-go"
        />
      </View>
    </Sheet>
  );
}

/** Share this session's list as a spreadsheet: a real .csv file (the text where the phone cannot share files). */
export function useCsv(sessionId: string) {
  const [busy, setBusy] = React.useState(false);
  const once = useOnce();
  const go = () =>
    void once(async () => {
      setBusy(true);
      try {
        const f = await adminClinicCalls.csv(sessionId);
        await shareCsvFile(f);
      } catch {
        toast.show("Could not get the list. Try again.");
      } finally {
        setBusy(false);
      }
    });
  return { go, busy };
}

/** The same press as a button, for admins who can only look (nothing else to fold away). */
export function ShareCsv({ sessionId }: { sessionId: string }) {
  const c = useTheme();
  const { go, busy } = useCsv(sessionId);
  return <SmallButton label="Share the list" icon={<Share2 size={16} color={c.ink} />} busy={busy} onPress={go} testID="session-csv" />;
}
