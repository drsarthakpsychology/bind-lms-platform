import { ChevronRight, ClipboardPen, FileText, Hospital, Megaphone, QrCode } from "lucide-react-native";
import * as React from "react";
import { View } from "react-native";

import { go } from "@/api/prefetch";
import { Button, IconDot, Label, Skeleton, SkeletonCard, SkeletonGroup, Stone, T } from "@/ds";
import { Enter, Press } from "@/motion";
import { space, useTheme } from "@/theme";
import { useClinicToday } from "./api";
import type { ClinicToday } from "./contract";
import { offerScan, opdLine, todayIST } from "./logic";
import { PLAN_WORDS } from "./plan";
import { openLink } from "./parts";
import { SessionLine2, StoneList } from "./ui";

/** A small text link in a group heading ("Week"), 44px tall. */
export function HeadLink({ label, onPress, testID }: { label: string; onPress: () => void; testID?: string }) {
  return (
    <Press
      testID={testID}
      accessibilityRole="link"
      accessibilityLabel={label}
      onPress={() => {
        onPress();
      }}
      hitSlop={6}
      scale={0.94}
      innerStyle={{ minHeight: 44, minWidth: 44, justifyContent: "center", alignItems: "flex-end" }}
    >
      <T v="small" tone="link">
        {label}
      </T>
    </Press>
  );
}

/**
 * Today's clinic day as the Today screen shows it, on the layer: my OPD day,
 * the admin's note, today's sessions in one stone (the start time leads),
 * case logs that are waiting, and a quiet way to the scanner. Every part
 * opens something. No companion here. Exported for tests and screenshots.
 */
export const TodayBlockView = React.memo(function TodayBlockView({ d }: { d: ClinicToday }) {
  const c = useTheme();
  // Hidden only when today is known to be OPD only: the admin marks OPD.
  const scannable = offerScan(d);
  const empty = !d.sessions.length && !d.opd;
  // Adaptive OPD: the next planned day (when it is not today, which the OPD stone above already shows) and papers to upload. One stone, only when there is something.
  const p = d.opdPlan;
  const planNext = p?.next && !(d.opd && p.next.date === d.date) ? PLAN_WORDS.next(p.next, d.date || todayIST()) : "";
  // OPD days to send have their own card below; here only what is on top of them (cases done offline).
  const more = Math.max(0, (p?.papersDue ?? 0) - (d.logsDue ?? 0));
  const planPapers = more ? `Case PDFs to send: ${more}` : "";
  const plan = !!(planNext || planPapers);
  return (
    <View style={{ gap: space[1] }}>
      <Label action={<HeadLink label="Week" onPress={() => go("/clinic/schedule")} testID="today-week" />}>Your day</Label>
      <View testID="clinic-today" style={{ gap: space[3] }}>
        {d.opd ? (
          <Stone testID="today-opd" onPress={() => go("/clinic/opd")} accessibilityLabel={`${opdLine(d.opd)}${d.opd.place ? `, ${d.opd.place}` : ""}. Opens My OPD`}>
            <View style={{ flexDirection: "row", gap: space[3], alignItems: "center" }}>
              <IconDot icon={Hospital} />
              <View style={{ flex: 1, minWidth: 0 }}>
                <T v="bodyStrong">{opdLine(d.opd)}</T>
                {d.opd.place ? (
                  <T v="small" tone="muted">
                    {d.opd.place}
                  </T>
                ) : null}
              </View>
              <ChevronRight size={18} color={c.muted} />
            </View>
          </Stone>
        ) : null}
        {plan ? (
          <Stone testID="today-opd-plan" onPress={() => go(planPapers && !planNext ? "/clinic/papers" : "/clinic/opd")} accessibilityLabel={[planNext, planPapers].filter(Boolean).join(". ")}>
            <View style={{ flexDirection: "row", gap: space[3], alignItems: "center" }}>
              <IconDot icon={planNext ? Hospital : FileText} />
              <View style={{ flex: 1, minWidth: 0 }}>
                <T v="bodyStrong">{planNext || planPapers}</T>
                {planNext && planPapers ? (
                  <T v="small" tone="muted">
                    {planPapers}
                  </T>
                ) : null}
              </View>
              <ChevronRight size={18} color={c.muted} />
            </View>
          </Stone>
        ) : null}
        {d.note ? (
          <View testID="today-note" style={{ flexDirection: "row", gap: space[3], alignItems: "flex-start", backgroundColor: c.card, borderRadius: 12, borderTopLeftRadius: 6, paddingVertical: space[3], paddingHorizontal: space[4] }}>
            <Megaphone size={18} color={c.muted} style={{ marginTop: 3 }} />
            <View style={{ flex: 1, minWidth: 0 }}>
              <T v="caption" tone="muted">
                From the admin
              </T>
              <T>{d.note}</T>
            </View>
          </View>
        ) : null}
        {d.sessions.length ? (
          <StoneList>
            {d.sessions.map((s) => (
              <SessionLine2 key={s.id} s={s} testID={`today-s-${s.id}`} onPress={s.link && s.status !== "cancelled" ? () => openLink(s.link!) : () => go("/clinic/schedule")} />
            ))}
          </StoneList>
        ) : empty ? (
          <Stone quiet onPress={() => go("/clinic/schedule")} accessibilityLabel="Nothing on your timetable today. Opens the week">
            <T v="small" tone="muted" testID="today-empty">
              Nothing on your timetable today.
            </T>
          </Stone>
        ) : null}
        {d.logsDue ? (
          <Stone testID="today-to-log" onPress={() => go("/clinic/papers")} style={{ borderRadius: 12 }} accessibilityLabel={d.logsDue === 1 ? "Send your cases for your last OPD day" : `Send your cases for ${d.logsDue} OPD days`}>
            <View style={{ flexDirection: "row", gap: space[3], alignItems: "center" }}>
              <View style={{ width: 36, height: 36, borderRadius: 18, backgroundColor: c.warnBg, alignItems: "center", justifyContent: "center" }}>
                <ClipboardPen size={18} color={c.warnFg} />
              </View>
              <T v="bodyStrong" style={{ flex: 1 }}>
                {d.logsDue === 1 ? "Send your cases for your last OPD day" : `Send your cases for ${d.logsDue} OPD days`}
              </T>
              <ChevronRight size={18} color={c.muted} />
            </View>
          </Stone>
        ) : null}
        {scannable ? <Button kind="quiet" label="Scan attendance" icon={<QrCode size={20} color={c.ink} />} onPress={() => go("/clinic/scan")} testID="today-scan" /> : null}
      </View>
    </View>
  );
});

/** "Your day" while it loads: the label line and one session stone. Shows nothing for the first 120ms. */
export function TodaySkeleton() {
  return (
    <SkeletonGroup gap={space[1]} label="Loading your day" testID="today-skeleton">
      <View style={{ minHeight: 20, justifyContent: "center", paddingHorizontal: space[1] }}>
        <Skeleton w="22%" h={12} />
      </View>
      <SkeletonCard h={64} />
    </SkeletonGroup>
  );
}

/**
 * Home's schedule block. Quiet when the server has no schedule yet (an
 * older server answers 404) or the call fails: Home never breaks for it.
 */
export function TodayBlock() {
  const q = useClinicToday();
  // First load with nothing saved, while it is really on the network: hold the block's place (label and one stone)
  // so Home does not jump when it lands. Offline ("paused") shows nothing rather than a skeleton that never ends.
  if (!q.data) return q.isPending && q.fetchStatus === "fetching" ? <TodaySkeleton /> : null;
  return (
    <Enter i={2}>
      <TodayBlockView d={q.data} />
    </Enter>
  );
}
