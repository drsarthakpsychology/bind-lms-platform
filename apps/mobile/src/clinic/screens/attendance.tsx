import * as React from "react";
import { View } from "react-native";

import { go } from "@/api/prefetch";
import { BackBar, OwnHeader, Label, QuietEmpty, Skeleton, Screen, Stone, T, useBigText } from "@/ds";
import { ProgressRing, RollingNumber } from "@/motion";
import { AreaProvider, space, useTheme } from "@/theme";
import { useMyAttendance } from "../api";
import { ClinicLoaded } from "../loaded";
import type { MyAttendance } from "../contract";
import { clockOf, dateLabel, hoursLine, inIndia, rangeLabel, relDay, stateWord, todayIST } from "../logic";
import { Line, StatePill, StoneList } from "../ui";

/** The session's own hours, then when the student came in and left. India's clock, labelled on a phone abroad. */
function timesOf(r: MyAttendance["rows"][number], range: string, inAt: string, outAt: string): string {
  const text = `${r.start && r.end ? `${range}${rangeLabel(r.start, r.end)}` : ""}${r.inAt ? `${inAt}${clockOf(r.inAt)}` : ""}${r.outAt ? `${outAt}${clockOf(r.outAt)}` : ""}`;
  return text ? inIndia(text) : "";
}

/** One count in its own small stone: the number rolls in, the word under it. */
function Count({ value, label, testID, big }: { value: number; label: string; testID?: string; /** Large text: two a row. */ big?: boolean }) {
  return (
    <Stone pad={space[3]} style={big ? { flexBasis: "45%", flexGrow: 1 } : { flex: 1 }} testID={testID}>
      <View accessible accessibilityLabel={`${label}: ${value}`}>
        <RollingNumber v="h2" value={value} />
        <T v="caption" tone="muted" numberOfLines={1} maxFontSizeMultiplier={1.3}>
          {label}
        </T>
      </View>
    </Stone>
  );
}

function AttendanceSkeleton() {
  return (
    <View style={{ gap: space[4] }}>
      <Skeleton h={128} r={26} />
      <View style={{ flexDirection: "row", gap: space[3] }}>
        {[0, 1, 2, 3].map((i) => (
          <Skeleton key={i} h={68} r={26} style={{ flex: 1 }} />
        ))}
      </View>
      <Skeleton h={220} r={26} />
    </View>
  );
}

function Body({ d }: { d: MyAttendance }) {
  const c = useTheme();
  const today = todayIST();
  const big = useBigText();
  const pct = d.pct ?? 0;
  return (
    <View style={{ gap: space[5] }}>
      <Stone pad={space[5]}>
        {/* Large text: the ring sits over the words, so they keep the stone's width. */}
        <View style={{ flexDirection: big ? "column" : "row", alignItems: big ? "flex-start" : "center", gap: space[5] }}>
          <ProgressRing pct={pct} size={104} stroke={9} color={c.dark ? c.lime : c.brand} track={c.dark ? c.fieldTint : c.hairline} label={d.pct === null ? "No sessions yet" : `${d.pct} percent present`}>
            <RollingNumber v="h2" value={pct} suffix="%" testID="att-pct" />
          </ProgressRing>
          <View style={big ? { alignSelf: "stretch", gap: space[1] } : { flex: 1, minWidth: 0, gap: space[1] }}>
            <T v="h3">{d.pct === null ? "No sessions yet" : "Present"}</T>
            <T v="small" tone="muted" num>
              {d.pct === null ? "Your percent starts with your first session." : `Came to ${d.came} of ${d.counted} sessions that count.`}
            </T>
            <T v="caption" tone="muted">
              Approved leave is left out. Leaving early with approval never lowers it.
            </T>
            {d.minutes ? (
              <T v="small" tone="muted" num>
                {hoursLine(d.minutes)} in all
              </T>
            ) : null}
          </View>
        </View>
      </Stone>
      <View style={{ flexDirection: "row", flexWrap: big ? "wrap" : "nowrap", gap: space[2] }}>
        <Count big={big} value={d.present} label="Present" />
        <Count big={big} value={d.late} label="Late" />
        <Count big={big} value={d.onLeave} label="On leave" testID="att-leave" />
        <Count big={big} value={d.missed} label="Absent" testID="att-absent" />
      </View>
      {d.leftEarly ? (
        <T v="small" tone="muted" style={{ paddingHorizontal: space[1] }} num testID="att-left-early">
          {d.leftEarly === 1 ? "1 session left early with approval. It counts as present." : `${d.leftEarly} sessions left early with approval. They count as present.`}
        </T>
      ) : null}
      {d.online ? (
        <T v="small" tone="muted" style={{ paddingHorizontal: space[1] }} num testID="att-online">
          {d.online === 1 ? "1 session present online. It counts as present." : `${d.online} sessions present online. They count as present.`}
        </T>
      ) : null}
      {d.noOut ? (
        <T v="small" style={{ color: c.warnFg, paddingHorizontal: space[1] }} num>
          {d.noOut === 1 ? "1 session has no scan out. Remember to mark OUT when you leave." : `${d.noOut} sessions have no scan out. Remember to mark OUT when you leave.`}
        </T>
      ) : null}
      <View style={{ gap: space[2] }}>
        <Label>Sessions</Label>
        {d.rows.length ? (
          <StoneList>
            {d.rows.map((r) => (
              <Line key={r.sessionId} testID={`att-${r.sessionId}`} label={`${r.title}, ${r.date === today ? "today" : dateLabel(r.date)}${timesOf(r, ", ", ", in ", ", out ")}, ${stateWord(r.state, r.late, r)}`}>
                <View style={{ flex: 1, minWidth: 0 }}>
                  <T v="bodyStrong">{r.title}</T>
                  <T v="small" tone="muted" num>
                    {r.date === today ? `${relDay(r.date, today)}, ${dateLabel(r.date)}` : dateLabel(r.date)}
                    {timesOf(r, ", ", " · In ", " · Out ")}
                    {r.missedOpd ? " · Missed OPD day, counted as a leave" : ""}
                  </T>
                  {big ? (
                    <View style={{ alignSelf: "flex-start", marginTop: space[1] }}>
                      <StatePill s={r.state} late={r.late} o={r} testID={`att-${r.sessionId}-state`} />
                    </View>
                  ) : null}
                </View>
                {big ? null : <StatePill s={r.state} late={r.late} o={r} testID={`att-${r.sessionId}-state`} />}
              </Line>
            ))}
          </StoneList>
        ) : (
          <QuietEmpty sketch="calendar" title="Nothing yet" body="Your sessions show here after the first one." action={{ label: "See the week", onPress: () => go("/clinic/schedule") }} />
        )}
      </View>
    </View>
  );
}

/** My attendance: the percent drawn in a ring, the counts, and every session so far with in and out times. */
export function AttendanceScreen() {
  const q = useMyAttendance();
  const lead = q.data ? (q.data.pct === null ? "No sessions yet" : `${q.data.came} came, ${q.data.onLeave} on leave, ${q.data.missed} absent`) : undefined;
  return (
    <AreaProvider area="home">
      <OwnHeader />
      <Screen area="home" safeTop top={<BackBar home="/home" />} title="My attendance" lead={lead} testID="clinic-attendance" onRefresh={() => void q.refetch()} refreshing={q.isRefetching}>
        <ClinicLoaded q={q} what="your attendance" skeleton={<AttendanceSkeleton />}>
          {(d) => <Body d={d} />}
        </ClinicLoaded>
      </Screen>
    </AreaProvider>
  );
}
