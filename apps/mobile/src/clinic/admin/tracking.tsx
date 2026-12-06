import { Play, QrCode, Share2, Square } from "lucide-react-native";
import * as React from "react";
import { Share, View } from "react-native";

import { useAdminAction } from "@/admin/api";
import { ActionBar, ConfirmSheet, OptionRow, SmallButton, Status } from "@/admin/kit";
import { useAdminRole } from "@/admin/role";
import { Panel } from "@/admin/ui";
import { Button, Field, Sheet, T, toast } from "@/ds";
import { space, useTheme } from "@/theme";
import { adminClinicCalls } from "../api";
import type { AdminSessionDetail, BulkAction, Tracking } from "../contract";
import { clockOf, parseClock } from "../logic";

/**
 * The admin's attendance controls on one session (the server's Start
 * tracking): Start, Stop check-in, Show code, Mark everyone on time, marks
 * for the students picked, and the CSV. Every button shows it is working at
 * once, and a second tap while it works does nothing.
 */

/** One press at a time, even two taps in the same frame. */
export function useOnce() {
  const lock = React.useRef(false);
  return React.useCallback(async <T,>(fn: () => Promise<T>): Promise<T | undefined> => {
    if (lock.current) return undefined;
    lock.current = true;
    try {
      return await fn();
    } finally {
      lock.current = false;
    }
  }, []);
}

/** "08:50" typed on a session's day, as an ISO moment in India time. */
export function clinicMoment(date: string, typed: string): string | null {
  const hm = parseClock(typed);
  return hm ? new Date(`${date}T${hm}:00+05:30`).toISOString() : null;
}

const TONE: Record<Tracking["state"], "ok" | "warn" | "info" | "quiet"> = { legacy: "quiet", not_started: "warn", tracking: "ok", stopped: "info", closed: "quiet", cancelled: "quiet" };

/** Start / Stop and Show code. Before the server's database step: only Show code, as before. */
export function TrackingPanel({ d, onCode }: { d: AdminSessionDetail; onCode: () => void }) {
  const c = useTheme();
  const { canWrite } = useAdminRole();
  const { run, busy } = useAdminAction();
  const once = useOnce();
  const t = d.tracking;
  const s = d.session;
  if (s.status === "cancelled") return null;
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
  const go = (action: "start" | "stop" | "resume", done: string) => void once(() => run("clinic", () => adminClinicCalls.track(s.id, action), { done, tag: action }));
  return (
    <Panel testID="tracking-panel" style={{ gap: space[3] }}>
      <Status tone={TONE[t.state]} strong testID="tracking-line">
        {t.line}
      </Status>
      {t.state === "not_started" ? (
        <T v="small" tone="muted">
          Students cannot scan until you press Start.
        </T>
      ) : null}
      {t.onTimeUntil && (t.state === "tracking" || t.state === "stopped") ? (
        <T v="small" tone="muted" num>
          On time until {clockOf(t.onTimeUntil)}
        </T>
      ) : null}
      {canWrite && t.canStart ? <Button label="Start tracking" icon={<Play size={20} color={c.onPrimary} />} busy={busy === "start"} disabled={!!busy} onPress={() => go("start", "Tracking started")} testID="tracking-start" /> : null}
      {d.open ? <Button kind={t.canStart ? "quiet" : "primary"} label="Show code" icon={<QrCode size={20} color={t.canStart ? c.ink : c.onPrimary} />} onPress={onCode} testID="session-code" /> : null}
      {canWrite && t.state === "tracking" ? <SmallButton label="Stop check-in" icon={<Square size={16} color={c.ink} />} busy={busy === "stop"} onPress={() => go("stop", "Check-in stopped")} testID="tracking-stop" /> : null}
      {canWrite && t.state === "stopped" ? <SmallButton label="Start check-in again" icon={<Play size={16} color={c.ink} />} busy={busy === "resume"} onPress={() => go("resume", "Check-in open again")} testID="tracking-resume" /> : null}
    </Panel>
  );
}

/** Mark everyone on time: who checked in, or everyone expected. */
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
    <Sheet open={open} onClose={onClose} title="Mark everyone on time" testID="ontime-sheet">
      <View style={{ gap: space[3] }}>
        <Button label={`Everyone who checked in (${came})`} busy={busy === "checked_in"} disabled={!!busy} onPress={() => go("checked_in")} testID="ontime-checked-in" />
        <Button kind="quiet" label={`Everyone expected (${d.session.counts.expected})`} busy={busy === "expected"} disabled={!!busy} onPress={() => go("expected")} testID="ontime-expected" />
        <T v="small" tone="muted">
          Everyone expected also gets checked in from the start. Your name and the time are saved. Undo with Use late rule or Clear.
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
  if (!ids.length) return null;
  const many = `${ids.length} ${ids.length === 1 ? "student" : "students"}`;
  return (
    <>
    <ConfirmSheet
      open={sureClear}
      onClose={() => setSureClear(false)}
      title={`Clear ${many}?`}
      body={`This removes the check-in and check-out of ${many}.`}
      confirm={`Clear ${many}`}
      danger
      busy={busy === "clear"}
      onConfirm={() => void go("clear").then(() => setSureClear(false))}
      testID="picked-clear-sheet"
    />
    <ActionBar count={ids.length} onClear={onClear} testID="picked-bar">
      <SmallButton label="Check in" onPress={() => onTime("in")} testID="picked-in" />
      <SmallButton label="Check out" onPress={() => onTime("out")} testID="picked-out" />
      {ready ? <SmallButton label="On time" busy={busy === "on_time"} onPress={() => void go("on_time")} testID="picked-ontime" /> : null}
      {ready ? <SmallButton label="Use late rule" busy={busy === "late_rule"} onPress={() => void go("late_rule")} testID="picked-late" /> : null}
      <SmallButton label="Clear" danger busy={busy === "clear"} onPress={() => setSureClear(true)} testID="picked-clear" />
    </ActionBar>
    </>
  );
}

const students = (n: number) => `${n} ${n === 1 ? "student" : "students"}`;

/** Who the end-of-session presses act on (the server decides; these are for the counts shown). */
export function endCounts(d: AdminSessionDetail) {
  const free = d.roster.filter((r) => r.state !== "leave" && !r.leaveAt);
  return { out: free.filter((r) => r.inAt && !r.outAt).length, came: free.filter((r) => r.inAt).length, all: free.length };
}

/** Check everyone out, or Give full attendance: asks first, naming how many students. */
export function EndSheet({ kind, d, onClose }: { kind: "out" | "full" | null; d: AdminSessionDetail; onClose: () => void }) {
  const [scope, setScope] = React.useState<"checked_in" | "expected">("checked_in");
  const [time, setTime] = React.useState("");
  const [error, setError] = React.useState<string | null>(null);
  const { run, busy } = useAdminAction();
  const once = useOnce();
  const n = endCounts(d);
  const count = kind === "out" ? n.out : scope === "checked_in" ? n.came : n.all;
  const line = (x: { changed: number; skipped: number; onTimeSaved: boolean }) => `Done for ${students(x.changed)}${x.skipped ? `, ${x.skipped} left as they were` : ""}${x.onTimeSaved ? "" : ". On time starts once the database update is run"}`;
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
    <Sheet open={!!kind} onClose={onClose} title={kind === "out" ? "Check everyone out" : "Give full attendance"} testID="end-sheet">
      <View style={{ gap: space[4] }}>
        {kind === "out" ? (
          <Field label="Check-out time" hint="Leave empty for the planned end (or now, if it is still on)" value={time} onChangeText={setTime} error={error} maxLength={8} placeholder="9:55 am" testID="end-time" />
        ) : (
          <View accessibilityRole="radiogroup">
            <OptionRow label={`Everyone who checked in (${n.came})`} on={scope === "checked_in"} onPress={() => setScope("checked_in")} testID="end-checked-in" />
            <OptionRow label={`Everyone expected (${n.all})`} meta="Also those who did not scan" on={scope === "expected"} onPress={() => setScope("expected")} testID="end-expected" />
          </View>
        )}
        <T v="small" tone="muted">
          {kind === "out" ? `${students(count)} get a check-out by hand.` : `${students(count)} get a check-in at the start and a check-out at the end where missing, counted on time. Students on leave are left as they are.`}
        </T>
        <Button label={kind === "out" ? `Check out ${students(count)}` : `Give full attendance to ${students(count)}`} busy={busy === "end"} disabled={!!busy || !count} onPress={save} testID="end-go" />
      </View>
    </Sheet>
  );
}

/** Share this session's list as a spreadsheet (CSV text). */
export function ShareCsv({ sessionId }: { sessionId: string }) {
  const c = useTheme();
  const [busy, setBusy] = React.useState(false);
  const once = useOnce();
  const go = () =>
    void once(async () => {
      setBusy(true);
      try {
        const f = await adminClinicCalls.csv(sessionId);
        await Share.share({ title: f.filename, message: f.csv }).catch(() => undefined);
      } catch {
        toast.show("Could not get the list. Try again.");
      } finally {
        setBusy(false);
      }
    });
  return <SmallButton label="Share CSV" icon={<Share2 size={16} color={c.ink} />} busy={busy} onPress={go} testID="session-csv" />;
}
