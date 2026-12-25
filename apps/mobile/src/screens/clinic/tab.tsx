import { CalendarCheck } from "lucide-react-native";
import * as React from "react";

import { go } from "@/api/prefetch";
import { useMe } from "@/api/queries";
import { useMyAttendance } from "@/clinic/api";
import { OpdDayCard } from "@/clinic/opd-day-card";
import { Updated } from "@/clinic/updated";
import { Block, BlockGrid, QuietEmpty, Screen, Skeleton, SkeletonGroup } from "@/ds";
import { TabTop } from "@/nav/top";
import { TwoUp } from "@/screens/home/home";
import { CantCome, CasesTile, PrefTile, ScanTile, TeamTile } from "@/screens/home/tiles";
import { useClinicTiles } from "@/screens/home/use-clinic";
import { layout, space } from "@/theme";
import { MonthCard } from "./month";

/** My attendance, and what it has to be. */
function AttendanceTile() {
  const d = useMyAttendance().data;
  if (!d) return null;
  return <Block label="Attendance" icon={CalendarCheck} big={d.pct === null ? undefined : `${d.pct}%`} title={d.pct === null ? "Starts with your first class" : undefined} note={`${d.needed}% for your certificate`} grow={() => go("/clinic/attendance")} testID="clinic-attendance-tile" />;
}

/** The month, its day, then the tiles. */
export function ClinicSkeleton() {
  return (
    <SkeletonGroup gap={space[4]} testID="clinic-skeleton">
      <Skeleton h={370} r={layout.radiusLg} />
      <Skeleton h={68} r={layout.radiusLg} />
      <Skeleton h={68} r={layout.radiusLg} />
      <TwoUp h={124} />
    </SkeletonGroup>
  );
}

/**
 * Clinic, the tab: my whole month first (Today says only what is next), then
 * "I can't come", attendance, my cases and my team. Scan shows only while a
 * class is open. Everything here is kept on the phone and says when it was
 * last updated.
 */
export function ClinicTab() {
  const k = useClinicTiles();
  const ended = useMe().data?.batchEnded === true;
  const off = ended || k.none;
  return (
    <Screen tab area="home" top={<TabTop />} title="Clinic" testID="clinic-tab" gap={space[4]} onRefresh={k.refetch} refreshing={k.refreshing}>
      {k.loading ? (
        <ClinicSkeleton />
      ) : off ? (
        <>
          <QuietEmpty sketch="calendar" testID="clinic-none" title={ended ? "Your batch has ended" : "Nothing at the clinic yet"} body={ended ? "Your attendance stays here for you." : "Your classes and OPD days show here when the admin adds them."} />
          <BlockGrid>
            <AttendanceTile />
          </BlockGrid>
        </>
      ) : (
        <>
          <BlockGrid>
            <PrefTile due={k.day?.prefDue} />
            {k.scan ? <ScanTile s={k.scan} /> : null}
            {k.opdDay ? <OpdDayCard d={k.opdDay} href="/clinic/opd" /> : null}
          </BlockGrid>
          <MonthCard today={k.today} opd={k.opd} />
          <BlockGrid testID="clinic-tiles">
            <CantCome left={k.day?.leavesLeft} />
            <AttendanceTile />
            {k.doesOpd && k.opd ? <CasesTile opd={k.opd} /> : null}
            {k.team ? <TeamTile team={k.team} /> : null}
          </BlockGrid>
        </>
      )}
      <Updated at={k.updatedAt} />
    </Screen>
  );
}
