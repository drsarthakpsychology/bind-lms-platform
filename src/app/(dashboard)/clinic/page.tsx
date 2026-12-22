import type { Metadata } from "next";
import { CalendarDays, CalendarX2, ClipboardCheck, ScanLine, Stethoscope } from "lucide-react";

import { PageFrame, Row, RowList } from "@/components/ds";
import { HUB_ICONS } from "@/components/ds/hub";
import { CLINIC_ROWS } from "@/components/navigation/blocks-config";
import { blocksOn } from "@/lib/ui/v2-server";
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
  const [res, blocks] = await Promise.all([loadToday(), blocksOn()]);
  const t: (ClinicToday & ClinicTodayRoundFields) | null = res.ok ? res.data : null;
  const scan = await canScanNow(t);
  const next = t?.nextOpd ? `Next: ${dayShort(t.nextOpd.date)}` : undefined;
  if (blocks) {
    const meta: Partial<Record<(typeof CLINIC_ROWS)[number]["key"], string | undefined>> = {
      cant: t?.leavesLeft !== null && t?.leavesLeft !== undefined ? `${leaves(t.leavesLeft)} left` : undefined,
      opd: t?.logsDue ? `${t.logsDue} case ${t.logsDue === 1 ? "count" : "counts"} due` : next,
    };
    return (
      <PageFrame title="Clinic">
        {t ? <TodayBlock today={t} /> : <ClinicNotReady error={res.ok ? "" : res.error} />}
        <RowList label="Clinic pages">
          {CLINIC_ROWS.map((r) => {
            const Icon = HUB_ICONS[r.icon] ?? CalendarDays;
            return <Row key={r.key} href={r.href} icon={<Icon />} title={r.label} meta={meta[r.key]} />;
          })}
        </RowList>
      </PageFrame>
    );
  }
  return (
    <PageFrame title="Clinic">
      {t ? <TodayBlock today={t} /> : <ClinicNotReady error={res.ok ? "" : res.error} />}
      {t && !t.sessions.length && !t.note && !t.opd && !t.logsDue && !t.prefDue && !t.nextOpd ? <p className="type-small text-muted-foreground">Nothing on today.</p> : null}
      <RowList>
        {scan ? <Row href="/attendance/scan" icon={<ScanLine />} title="Scan attendance" /> : null}
        <Row href="/schedule" icon={<CalendarDays />} title="Schedule"/>
        <Row href="/leave" icon={<CalendarX2 />} title="Leave" meta={t?.leavesLeft !== null && t?.leavesLeft !== undefined ? `${leaves(t.leavesLeft)} left` : undefined} />
        <Row href="/opd" icon={<Stethoscope />} title="OPD cases" meta={t?.logsDue ? `${t.logsDue} case ${t.logsDue === 1 ? "count" : "counts"} due` : next} />
        <Row href="/attendance" icon={<ClipboardCheck />} title="My attendance" />
      </RowList>
    </PageFrame>
  );
}
