import type { Metadata } from "next";
import { CalendarDays, CalendarX2, ClipboardCheck, FileUp, ScanLine, Stethoscope } from "lucide-react";

import { PageFrame, Row, RowList } from "@/components/ds";
import { TodayBlock } from "@/components/clinic/sessions";
import { dayShort, leaves } from "@/components/clinic/format";
import type { ClinicTodayRoundFields } from "@/lib/app-api/contract";
import type { ClinicToday } from "@/lib/clinic/types";
import { anyScannable } from "@/lib/clinic/scannable";
import { loadToday } from "../_clinic/bridge";
import { ClinicNotReady } from "../_clinic/not-ready";

export const metadata: Metadata = { title: "Clinic" };
export const dynamic = "force-dynamic";

/** A class to scan today (OPD is marked by the admin, never scanned). When today did not load, Scan stays so a class is never blocked. */
async function canScanNow(t: ClinicToday | null): Promise<boolean> {
  return t ? anyScannable(t.sessions, Date.now()) : true;
}

/** The student's clinic: today (sessions, OPD day, the admin's note), then the clinic screens. Notices link here. */
export default async function ClinicPage() {
  const res = await loadToday();
  const t: (ClinicToday & ClinicTodayRoundFields) | null = res.ok ? res.data : null;
  const scan = await canScanNow(t);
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
