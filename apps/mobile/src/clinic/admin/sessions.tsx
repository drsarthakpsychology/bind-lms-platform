import * as React from "react";
import { View } from "react-native";

import { useRefreshAdmin } from "@/admin/api";
import { DateField } from "@/admin/date-field";
import { Quiet, SearchBox, SmallButton } from "@/admin/kit";
import { useAdminRole } from "@/admin/role";
import { Panel, Screen } from "@/admin/ui";
import { Row, T, toast } from "@/ds";
import { space } from "@/theme";
import { cohortStore, useSessionList } from "../api";
import type { SessionKind } from "../contract";
import { addDays, dateLabel, KIND_NAME, rangeLabel, sessionTitle, todayIST } from "../logic";
import { RANGE_MAX_DAYS, rangeCsv, shareCsvFile } from "./csv-share";
import { ClinicListSkeleton, ClinicLoaded, Pills } from "./kit";
import { countsLine, openSession } from "./today";

const KINDS: SessionKind[] = ["class", "online_class", "early_class", "opd_morning", "opd_evening", "other"];

const daysApart = (from: string, to: string) => Math.round((Date.parse(`${to}T00:00:00Z`) - Date.parse(`${from}T00:00:00Z`)) / 86_400_000);

/** One spreadsheet of every session between the two dates (Super Admin). */
function RangeExport({ from, to }: { from: string; to: string }) {
  const [busy, setBusy] = React.useState(false);
  const going = React.useRef(false);
  if (daysApart(from, to) > RANGE_MAX_DAYS) {
    return (
      <T v="small" tone="muted" testID="sessions-export-long">
        To share every session as one file, pick six months or fewer.
      </T>
    );
  }
  const go = async () => {
    if (going.current) return;
    going.current = true;
    setBusy(true);
    try {
      const f = await rangeCsv(from, to);
      if (!f.sessions) toast.show("No sessions in these dates.");
      else await shareCsvFile(f);
    } catch {
      toast.show("Could not get the file. Try again.");
    } finally {
      going.current = false;
      setBusy(false);
    }
  };
  return <SmallButton label="Share every session in these dates" busy={busy} onPress={() => void go()} testID="sessions-export" />;
}

/**
 * Attendance by session: every session by the name the admin gave it, newest
 * first, between two dates (at first the last 30 days and the next 7). Find
 * one by name or kind, open it for the list, the marks and the CSV; the Super
 * Admin can share every session in the dates as one file.
 */
export function AdminSessionsScreen() {
  const today = todayIST();
  const [from, setFrom] = React.useState(() => addDays(today, -30));
  const [to, setTo] = React.useState(() => addDays(today, 7));
  const { canWrite } = useAdminRole();
  const [q, setQ] = React.useState("");
  const [kind, setKind] = React.useState<SessionKind | "all">("all");
  // The name is sent once typing stops for a moment, not on every letter.
  const [sent, setSent] = React.useState("");
  React.useEffect(() => {
    const t = setTimeout(() => setSent(q.trim()), 350);
    return () => clearTimeout(t);
  }, [q]);
  const list = useSessionList({ q: sent, kind: kind === "all" ? undefined : kind, from, to });
  const { refresh, refreshing } = useRefreshAdmin();
  cohortStore.use((s) => s.id);
  return (
    <Screen title="Attendance by session" testID="admin-sessions" onRefresh={refresh} refreshing={refreshing}>
      <View style={{ gap: space[4] }}>
        <SearchBox value={q} onChange={setQ} placeholder="Session name" label="Find a session by name" testID="sessions-search" />
        <View style={{ flexDirection: "row", gap: space[3] }}>
          <View style={{ flex: 1 }}>
            <DateField label="From" value={from} onChange={(v) => { setFrom(v); if (v > to) setTo(v); }} testID="sessions-from" />
          </View>
          <View style={{ flex: 1 }}>
            <DateField label="To" value={to} onChange={setTo} min={from} testID="sessions-to" />
          </View>
        </View>
        {canWrite ? <RangeExport from={from} to={to} /> : null}
        <Pills label="Kind" value={kind} onChange={setKind} options={[{ id: "all" as const, name: "All" }, ...KINDS.map((k) => ({ id: k, name: KIND_NAME[k] }))]} testID="sessions-kind" />
        <ClinicLoaded admin q={list} what="the sessions" skeleton={<ClinicListSkeleton rows={6} />}>
          {(d) =>
            d.sessions.length ? (
              <Panel rows>
                {d.sessions.map((s) => (
                  <Row key={s.id} title={sessionTitle(s)} meta={`${dateLabel(s.date)} · ${rangeLabel(s.start, s.end)}`} trailing={s.status === "cancelled" ? "Cancelled" : countsLine(s)} onPress={() => openSession(s.id)} testID={`sessions-${s.id}`} />
                ))}
              </Panel>
            ) : (
              <Quiet>No sessions match.</Quiet>
            )
          }
        </ClinicLoaded>
      </View>
    </Screen>
  );
}
