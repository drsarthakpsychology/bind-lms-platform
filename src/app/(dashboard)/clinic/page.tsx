import type { Metadata } from "next";
import { CalendarDays, CalendarX2, ClipboardCheck, FileUp, ScanLine, Stethoscope } from "lucide-react";

import { PageFrame, Row, RowList } from "@/components/ds";
import { blocksOn } from "@/lib/ui/v2-server";
import { TodayBlock } from "@/components/clinic/sessions";
import { dayShort, leaves } from "@/components/clinic/format";
import type { ClinicTodayRoundFields } from "@/lib/app-api/contract";
import type { ClinicToday } from "@/lib/clinic/types";
import { offerScan } from "@/lib/clinic/scannable";
import { PrefPopup } from "@/components/clinic/pref-popup";
import { loadToday } from "../_clinic/bridge";
import { ClinicNotReady } from "../_clinic/not-ready";
import { loadClinicTiles } from "../_clinic/tiles-data";
import { ClinicView } from "./clinic-view";

export const metadata: Metadata = { title: "Clinic" };
export const dynamic = "force-dynamic";

/** The student's clinic: today (sessions, OPD day, the admin's note), then the clinic screens. Notices link here. */
export default async function ClinicPage({ searchParams }: { searchParams: Promise<{ day?: string }> }) {
  if (await blocksOn()) {
    const { day } = await searchParams;
    return <ClinicBlocks day={day && /^\d{4}-\d{2}-\d{2}$/.test(day) ? day : undefined} />;
  }
  const res = await loadToday();
  const t: (ClinicToday & ClinicTodayRoundFields) | null = res.ok ? res.data : null;
  // Hidden only when today is known to be OPD only.
  const scan = offerScan(t);
  const next = t?.nextOpd ? `Next: ${dayShort(t.nextOpd.date)}` : undefined;
  return (
    <PageFrame title="Clinic">
      {t ? <TodayBlock today={t} /> : <ClinicNotReady error={res.ok ? "" : res.error} />}
      {t && !t.sessions.length && !t.note && !t.opd && !t.logsDue && !t.prefDue && !t.nextOpd ? <p className="type-small text-muted-foreground">Nothing on today.</p> : null}
      <RowList>
        {scan ? <Row href="/attendance/scan" icon={<ScanLine />} title="Scan attendance" /> : null}
        <Row href="/schedule" icon={<CalendarDays />} title="Schedule"/>
        <Row href="/leave" icon={<CalendarX2 />} title="Leave" meta={t?.leavesLeft !== null && t?.leavesLeft !== undefined ? `${leaves(t.leavesLeft)} left` : undefined} />
        <Row href="/opd" icon={<Stethoscope />} title="My OPD" meta={next} />
        <Row href="/opd?view=papers" icon={<FileUp />} title="My cases" meta={t?.logsDue ? `${t.logsDue} ${t.logsDue === 1 ? "day" : "days"} to send` : undefined} />
        <Row href="/attendance" icon={<ClipboardCheck />} title="My attendance" />
      </RowList>
    </PageFrame>
  );
}

/** Clinic, Blocks: my next two dates, my month, then one tile for each thing to do. */
async function ClinicBlocks({ day }: { day?: string }) {
  const { clinic: c, today, days, opdDays, round, error } = await loadClinicTiles(new Date().getTime(), { twoWeeks: true });
  return (
    <>
      <PrefPopup data={round} />
      <ClinicView clinic={c} today={today} days={days} opdDays={opdDays} day={day} error={error} />
    </>
  );
}
