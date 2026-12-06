import * as React from "react";
import { View } from "react-native";

import { useRefreshAdmin } from "@/admin/api";
import { Quiet, SearchBox } from "@/admin/kit";
import { Panel, Screen } from "@/admin/ui";
import { Row, RowsSkeleton, T } from "@/ds";
import { space } from "@/theme";
import { cohortStore, useSessionList } from "../api";
import type { SessionKind } from "../contract";
import { dateLabel, KIND_NAME, rangeLabel, sessionTitle } from "../logic";
import { ClinicLoaded, Pills } from "./kit";
import { countsLine, openSession } from "./today";

const KINDS: SessionKind[] = ["class", "online_class", "early_class", "opd_morning", "opd_evening", "other"];

/**
 * Attendance by session: every session by the name the admin gave it, newest
 * first (the last 30 days and the next 7). Find one by name or kind, open it
 * for the list, the marks and the CSV.
 */
export function AdminSessionsScreen() {
  const [q, setQ] = React.useState("");
  const [kind, setKind] = React.useState<SessionKind | "all">("all");
  // The name is sent once typing stops for a moment, not on every letter.
  const [sent, setSent] = React.useState("");
  React.useEffect(() => {
    const t = setTimeout(() => setSent(q.trim()), 350);
    return () => clearTimeout(t);
  }, [q]);
  const list = useSessionList({ q: sent, kind: kind === "all" ? undefined : kind });
  const { refresh, refreshing } = useRefreshAdmin();
  cohortStore.use((s) => s.id);
  return (
    <Screen title="Attendance by session" testID="admin-sessions" onRefresh={refresh} refreshing={refreshing}>
      <View style={{ gap: space[4] }}>
        <SearchBox value={q} onChange={setQ} placeholder="Session name" label="Find a session by name" testID="sessions-search" />
        <Pills label="Kind" value={kind} onChange={setKind} options={[{ id: "all" as const, name: "All" }, ...KINDS.map((k) => ({ id: k, name: KIND_NAME[k] }))]} testID="sessions-kind" />
        <ClinicLoaded admin q={list} what="the sessions" skeleton={<RowsSkeleton rows={6} />}>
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
        <T v="caption" tone="muted">
          The last 30 days and the next 7.
        </T>
      </View>
    </Screen>
  );
}
