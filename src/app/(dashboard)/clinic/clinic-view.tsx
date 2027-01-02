import { CalendarDays, ClipboardCheck, ScanLine, Stethoscope } from "lucide-react";

import { leaves } from "@/components/clinic/format";
import { OpdDayCard } from "@/components/clinic/opd-day-card";
import { MonthView, type MonthOpd } from "@/components/clinic/month-view";
import { PageFrame, Tile, TileGrid } from "@/components/ds";
import { HubTileGrid } from "@/components/ds/hub";
import { CANT_COME_HREF, CLINIC_ROWS, MY_CASES_HREF } from "@/components/navigation/blocks-config";
import type { ClinicDay, ClinicToday, ClinicTodayRoundFields } from "@/lib/app-api/contract";
import { cn } from "@/lib/utils";
import { loadMonth } from "../_clinic/bridge";
import { ClinicNotReady } from "../_clinic/not-ready";
import { DateTileBlock, type HomeBlocksProps } from "../dashboard/home-blocks";
import { toSendLine } from "../dashboard/today-tiles";

/** The Clinic page in Blocks, from plain props (page.tsx loads them). */
export function ClinicView({ clinic, today, days, error, opdDays = [], day: openDay }: { clinic: HomeBlocksProps["clinic"]; today: (ClinicToday & ClinicTodayRoundFields) | null; days: ClinicDay[]; error: string | null; opdDays?: MonthOpd[]; /** Open the calendar on this day. */ day?: string }) {
  const c = clinic && clinic !== "failed" ? clinic : null;
  const day = c?.day ?? null;
  const both = !day && Boolean(c?.opd) && Boolean(c?.nextClass);
  const size = both ? 1 : 2;
  const scanNow = Boolean(c?.scan?.open);
  const next = Boolean(day || c?.opd || c?.nextClass || scanNow || c?.form);
  const meta: Record<string, string | undefined> = {
    [CANT_COME_HREF]: c && c.leavesLeft !== null ? `${leaves(c.leavesLeft)} left` : undefined,
    [MY_CASES_HREF]: c ? (toSendLine(c.logsDue, c.cases?.papers ?? 0) ?? (c.cases ? `${c.cases.big} done` : undefined)) : undefined,
    "/team": c?.team?.title,
  };
  return (
    <PageFrame title="Clinic" width="hub" className="gap-8">
      {c ? (
        <>
          {c.note ? <p className="rounded-[var(--ds-radius)] bg-[var(--tile-wash)] px-4 py-3 type-small [overflow-wrap:anywhere]">{c.note}</p> : null}
          {/* A computer: the two dates with the pages under them, the calendar beside both. So nothing is stretched to the calendar's height. */}
          <div className="grid min-w-0 grid-cols-[minmax(0,1fr)] gap-8 lg:grid-cols-2 lg:grid-rows-[auto_1fr] lg:gap-x-10 lg:gap-y-3">
          {next ? (
            <TileGrid label="Next" className="lg:grid-cols-2!">
              {c.scan && scanNow ? <Tile tone="lime" size={2} art="scan" href="/attendance/scan" icon={<ScanLine />} label={c.scan.out ? "Scan out" : "Scan in"} title={c.scan.title} meta="Scan the code at the class" /> : null}
              {c.form ? <Tile tone={scanNow || day?.moment === "send" || day?.moment === "back" ? "wash" : "lime"} size={2} art="work" href="/opd?view=availability" icon={<ClipboardCheck />} label="My OPD answers" title={c.form.title} meta={c.form.meta} /> : null}
              {day ? <OpdDayCard d={day} href="/opd" /> : c.opd ? <DateTileBlock tone="blue" art="opd" href="/opd" icon={<Stethoscope />} label="Next OPD" size={size} t={c.opd} /> : null}
              {c.nextClass ? <DateTileBlock tone="wash" art="class" href={c.nextClass.href} icon={<CalendarDays />} label="Next class" size={size} t={{ kind: "day", ...c.nextClass, line: c.nextClass.title }} /> : null}
            </TileGrid>
          ) : null}
          {today ? <div className={cn("min-w-0 lg:row-start-1", next ? "lg:col-start-2 lg:row-span-2" : "lg:col-span-2")}><MonthView key={openDay} first={days} opd={opdDays} today={today.date} day={openDay} load={loadMonth} /></div> : null}
          <HubTileGrid rows={CLINIC_ROWS} label="Clinic pages" meta={meta} className={next && today ? "lg:col-start-1 lg:grid-cols-2!" : "lg:col-span-2"} />
          </div>
        </>
      ) : clinic === "failed" ? (
        <ClinicNotReady error={error ?? ""} />
      ) : (
        <p className="type-body text-muted-foreground">Nothing is planned for you yet. Your classes and OPD days show here.</p>
      )}
      {c ? null : <HubTileGrid rows={CLINIC_ROWS} label="Clinic pages" meta={meta} />}
    </PageFrame>
  );
}
