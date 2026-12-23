import { ChevronRight, Play, QrCode } from "lucide-react-native";
import * as React from "react";
import { View } from "react-native";

import { useAdminAction } from "@/admin/api";
import { SmallButton } from "@/admin/kit";
import { useAdminRole } from "@/admin/role";
import { Group, Panel } from "@/admin/ui";
import { go } from "@/api/prefetch";
import { Button, Skeleton, SkeletonGroup, T, useBigText } from "@/ds";
import { Press, RollingNumber } from "@/motion";
import { fonts, layout, space, useTheme } from "@/theme";
import { adminClinicCalls, useAdminClinicToday } from "../api";
import type { AdminSession } from "../contract";
import { isOpdKind, minutesOf, rangeLabel, sessionTitle, timeLabel } from "../logic";
import { currentSession, openCode, openSession } from "./today";

/**
 * Today's sessions on admin Today: the one that matters now is a tile with its
 * count and its one action (Start tracking, Show code, or Mark who came); the
 * others are one line each and open their list. Everything else about a
 * session lives on Clinic.
 */
function NowTile({ s, now }: { s: AdminSession; /** It is running (else it is the next one). */ now: boolean }) {
  const c = useTheme();
  const { canWrite } = useAdminRole();
  const { run, busy } = useAdminAction();
  const opd = isOpdKind(s.kind);
  const n = s.counts;
  const ended = s.tracking?.state === "ended";
  const waits = !opd && !!s.tracking?.ready && s.tracking.state === "not_started";
  const extra = [n.late ? `${n.late} late` : "", n.leave ? `${n.leave} on leave` : ""].filter(Boolean).join(", ");
  const start = canWrite && waits && s.tracking?.canStart;
  const list = () => openSession(s.id);
  return (
    <View testID={`home-s-${s.id}-card`} style={{ borderRadius: layout.radiusLg, backgroundColor: c.card, padding: space[4], gap: space[4] }}>
      <View style={{ flexDirection: "row", justifyContent: "space-between", gap: space[3] }}>
        <T v="bodyStrong" style={{ fontFamily: fonts.bold }}>
          {ended ? "Ended" : now ? "On now" : "Next"}
        </T>
        <T v="small" num>
          {rangeLabel(s.start, s.end)}
        </T>
      </View>
      <View style={{ flexDirection: "row", alignItems: "flex-end", gap: space[3] }}>
        <View style={{ flex: 1, minWidth: 0, gap: 2 }}>
          <T v="h2">{sessionTitle(s)}</T>
          <T v="small" tone="muted">
            {s.place || (s.link ? "Online" : "No place yet")}
          </T>
        </View>
        {n.expected ? (
          <View accessible accessibilityLabel={`${n.in + n.out} of ${n.expected} came${extra ? `, ${extra}` : ""}`} style={{ alignItems: "flex-end" }}>
            <RollingNumber value={n.in + n.out} suffix={`/${n.expected}`} cap={1.2} style={{ fontFamily: fonts.big, fontSize: 36, lineHeight: 39, letterSpacing: -1.4, color: c.ink }} />
            <T v="small" tone="muted" num>
              {extra || "came"}
            </T>
          </View>
        ) : (
          <T v="small" tone="muted">
            Nobody listed
          </T>
        )}
      </View>
      <View style={{ flexDirection: "row", gap: space[2], alignItems: "center" }}>
        {opd || ended || (waits && !start) ? (
          <Button small full={false} kind={opd ? undefined : "quiet"} label={opd ? "Mark who came" : "Who is in"} onPress={list} testID={`home-s-${s.id}-list`} />
        ) : (
          <>
            <View style={{ flex: 1 }}>
              {start ? (
                <Button small label="Start tracking" icon={<Play size={18} color={c.onPrimary} />} busy={!!busy} onPress={() => run("clinic", () => adminClinicCalls.track(s.id, "start"), { done: "Tracking started" }).then(() => undefined)} testID={`home-s-${s.id}-start`} />
              ) : (
                <Button small label="Show code" icon={<QrCode size={18} color={c.onPrimary} />} onPress={() => openCode(s.id)} testID={`home-s-${s.id}-code`} />
              )}
            </View>
            <SmallButton label="Who is in" onPress={list} testID={`home-s-${s.id}-list`} />
          </>
        )}
      </View>
    </View>
  );
}

/** Another session of the day: when, what, where, how many came. */
function SessionLine({ s, over }: { s: AdminSession; over: boolean }) {
  const c = useTheme();
  const large = useBigText();
  const n = s.counts;
  const off = s.status === "cancelled";
  const came = n.expected && !off ? `${n.in + n.out}/${n.expected}` : "";
  return (
    <Press
      testID={`home-s-${s.id}-row`}
      accessibilityRole="button"
      accessibilityLabel={[sessionTitle(s), rangeLabel(s.start, s.end), s.place, off ? "Cancelled" : came ? `${n.in + n.out} of ${n.expected} came` : "Nobody listed"].filter(Boolean).join(". ")}
      onPress={() => openSession(s.id)}
      innerStyle={{ minHeight: layout.row + 8, flexDirection: "row", alignItems: "center", gap: space[2], paddingVertical: space[3] }}
    >
      <T v="bodyStrong" num tone={over || off ? "muted" : "ink"} style={large ? undefined : { width: 60 }}>
        {timeLabel(s.start)}
      </T>
      <View style={{ flex: 1, minWidth: 0 }}>
        <T v="bodyStrong" tone={off ? "muted" : "ink"} style={off ? { textDecorationLine: "line-through" } : undefined}>
          {sessionTitle(s)}
        </T>
        <T v="small" tone="muted" num>
          {off ? "Cancelled" : [`Until ${timeLabel(s.end)}`, came ? "" : "nobody listed"].filter(Boolean).join(", ")}
        </T>
      </View>
      {came ? (
        <T v="h3" num>
          {came}
        </T>
      ) : null}
      <ChevronRight size={18} color={c.muted} />
    </Press>
  );
}

const minuteNow = () => {
  const d = new Date(Date.now() + 5.5 * 3600_000);
  return d.getUTCHours() * 60 + d.getUTCMinutes();
};

export function TodaySessionsSkeleton() {
  return (
    <SkeletonGroup gap={space[2]} testID="today-sessions-skeleton">
      <Skeleton h={176} r={layout.radiusLg} />
      <Skeleton h={132} r={layout.radiusLg} />
    </SkeletonGroup>
  );
}

/** Admin Today's sessions. Quiet when the server has no schedule yet. */
export function AdminTodayBlock() {
  const q = useAdminClinicToday();
  const d = q.data;
  if (!d) return q.isPending && q.fetchStatus === "fetching" ? <TodaySessionsSkeleton /> : null;
  const minute = minuteNow();
  const cur = d.sessions.find((s) => s.id === currentSession(d.sessions, minute) && minutesOf(s.end) > minute);
  const rest = d.sessions.filter((s) => s !== cur);
  return (
    <Group title="Sessions today" count={d.sessions.length || undefined} action={{ label: "Clinic", onPress: () => go("/admin/clinic"), testID: "home-clinic" }}>
      {cur ? <NowTile s={cur} now={minutesOf(cur.start) <= minute} /> : null}
      {rest.length ? (
        <Panel rows>
          {rest.map((s) => (
            <SessionLine key={s.id} s={s} over={minutesOf(s.end) <= minute} />
          ))}
        </Panel>
      ) : cur ? null : (
        <Panel>
          <T v="small" tone="muted">
            No sessions today.
          </T>
        </Panel>
      )}
    </Group>
  );
}
