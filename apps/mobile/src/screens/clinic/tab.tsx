import { CalendarCheck, CalendarOff } from "lucide-react-native";
import * as React from "react";
import { View } from "react-native";

import { go } from "@/api/prefetch";
import { useMe } from "@/api/queries";
import { useMyAttendance } from "@/clinic/api";
import { dateLabel } from "@/clinic/logic";
import { waitingCases } from "@/clinic/log-queue";
import { openLink } from "@/clinic/parts";
import { HeadLink } from "@/clinic/today";
import { SessionLine2, StoneList } from "@/clinic/ui";
import { Updated } from "@/clinic/updated";
import { Block, BlockGrid, Label, QuietEmpty, Screen, Stone, T } from "@/ds";
import { Enter } from "@/motion";
import { TabTop } from "@/nav/top";
import { HomeSkeleton } from "@/screens/home/home";
import { CasesTile, OpdTile, PrefTile, ScanTile, TeamTile, UpdatesSlot } from "@/screens/home/tiles";
import { useClinicTiles } from "@/screens/home/use-clinic";
import { space } from "@/theme";

/** The certificate rule (owner, 23 Dec 2026). */
export const NEEDED = 75;

/** My attendance, and what it has to be. */
function AttendanceTile() {
  const d = useMyAttendance().data;
  if (!d) return null;
  return <Block label="Attendance" icon={CalendarCheck} big={d.pct === null ? undefined : `${d.pct}%`} title={d.pct === null ? "Starts with your first class" : undefined} note={`${NEEDED}% for your certificate`} onPress={() => go("/clinic/attendance")} testID="clinic-attendance-tile" />;
}

/** Leave, on this tab by its number; it opens the same page as Today's "I can't come". */
function LeaveTile({ left }: { left: number | null | undefined }) {
  return <Block label="I can't come" icon={CalendarOff} big={typeof left === "number" ? String(left) : undefined} title={typeof left === "number" ? undefined : "Ask for leave"} note={typeof left === "number" ? (left === 1 ? "leave left" : "leaves left") : undefined} onPress={() => go("/clinic/leave")} testID="clinic-leave-tile" />;
}

/**
 * Clinic, the tab: my next OPD day, cases, attendance, leave and team as
 * tiles, then today's sessions with the whole week one tap away. Scan shows
 * only while a class is open. Everything here is kept on the phone and says
 * when it was last updated.
 */
export function ClinicTab() {
  const k = useClinicTiles();
  const ended = useMe().data?.batchEnded === true;
  const waiting = waitingCases.use((s) => s.length);
  const sessions = k.day?.sessions ?? [];
  return (
    <Screen tab area="home" top={<TabTop />} title="Clinic" lead={dateLabel(k.today, true)} testID="clinic-tab" gap={space[5]} onRefresh={k.refetch} refreshing={false}>
      {k.loading ? (
        <HomeSkeleton />
      ) : ended || k.none ? (
        <>
          <QuietEmpty sketch="calendar" testID="clinic-none" title={ended ? "Your batch has ended" : "Nothing at the clinic yet"} body={ended ? "Your attendance stays here for you." : "Your classes and OPD days show here when the admin adds them."} />
          <BlockGrid>
            <AttendanceTile />
          </BlockGrid>
        </>
      ) : (
        <>
          <BlockGrid testID="clinic-tiles">
            <PrefTile due={k.day?.prefDue} />
            {k.scan ? <ScanTile s={k.scan} /> : null}
            {k.doesOpd || k.nextOpd ? <OpdTile next={k.nextOpd} team={k.team?.name ?? null} today={k.today} /> : null}
            {k.doesOpd && k.opd ? <CasesTile opd={k.opd} waiting={waiting} /> : null}
            <AttendanceTile />
            <LeaveTile left={k.day?.leavesLeft} />
            {k.team ? <TeamTile team={k.team} /> : null}
            <UpdatesSlot note={k.day?.note} />
          </BlockGrid>
          <Enter i={5}>
            <View style={{ gap: space[1] }}>
              <Label action={<HeadLink label="Whole week" onPress={() => go("/clinic/schedule")} testID="clinic-week" />}>Today</Label>
              {sessions.length ? (
                <StoneList>
                  {sessions.map((s) => (
                    <SessionLine2 key={s.id} s={s} testID={`clinic-s-${s.id}`} onPress={s.link && s.status !== "cancelled" ? () => openLink(s.link!) : () => go("/clinic/schedule")} />
                  ))}
                </StoneList>
              ) : (
                <Stone>
                  <T v="small" tone="muted" testID="today-empty">
                    Nothing on your timetable today.
                  </T>
                </Stone>
              )}
            </View>
          </Enter>
        </>
      )}
      <Updated at={k.updatedAt} />
    </Screen>
  );
}
