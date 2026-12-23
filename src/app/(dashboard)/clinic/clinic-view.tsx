import { CalendarDays, ClipboardCheck, ScanLine, Stethoscope } from "lucide-react";

import { leaves } from "@/components/clinic/format";
import { OpdDayCard } from "@/components/clinic/opd-day-card";
import { TodayBlock } from "@/components/clinic/sessions";
import { TwoWeeks } from "@/components/clinic/two-weeks";
import { PageFrame, Tile, TileGrid } from "@/components/ds";
import { HubTileGrid } from "@/components/ds/hub";
import { CANT_COME_HREF, CLINIC_ROWS, MY_CASES_HREF } from "@/components/navigation/blocks-config";
import type { ClinicDay, ClinicToday, ClinicTodayRoundFields } from "@/lib/app-api/contract";
import { ClinicNotReady } from "../_clinic/not-ready";
import { DateTileBlock, type HomeBlocksProps } from "../dashboard/home-blocks";
import { toSendLine } from "../dashboard/today-tiles";

/** The Clinic page in Blocks, from plain props (page.tsx loads them). */
export function ClinicView({ clinic, today, days, error }: { clinic: HomeBlocksProps["clinic"]; today: (ClinicToday & ClinicTodayRoundFields) | null; days: ClinicDay[]; error: string | null }) {
  const c = clinic && clinic !== "failed" ? clinic : null;
  const day = c?.day ?? null;
  const both = !day && Boolean(c?.opd) && Boolean(c?.nextClass);
  const size = both ? 1 : 2;
  const scanNow = Boolean(c?.scan?.open);
  const live = today?.sessions.some((s) => s.status !== "cancelled" || s.required) ?? false;
  const meta: Record<string, string | undefined> = {
    [CANT_COME_HREF]: c && c.leavesLeft !== null ? `${leaves(c.leavesLeft)} left` : undefined,
    [MY_CASES_HREF]: c ? (toSendLine(c.logsDue, c.cases?.papers ?? 0) ?? (c.cases ? `${c.cases.big} done` : undefined)) : undefined,
    "/team": c?.team?.title,
  };
  return (
    <PageFrame title="Clinic" className="gap-8">
      {c ? (
        <>
          {c.note ? <p className="rounded-[var(--ds-radius)] bg-[var(--tile-wash)] px-4 py-3 type-small [overflow-wrap:anywhere]">{c.note}</p> : null}
          <div className="grid min-w-0 grid-cols-[minmax(0,1fr)] gap-8 lg:grid-cols-2 lg:gap-10">
          {day || c.opd || c.nextClass || scanNow || c.form ? (
            <TileGrid label="Next" className="lg:grid-cols-2!">
              {c.scan && scanNow ? <Tile tone="lime" size={2} art="scan" href="/attendance/scan" icon={<ScanLine />} label={c.scan.out ? "Scan out" : "Scan in"} title={c.scan.title} meta="Scan the code at the class" /> : null}
              {c.form ? <Tile tone={scanNow || day?.moment === "send" || day?.moment === "back" ? "wash" : "lime"} size={2} art="work" href="/opd?view=availability" icon={<ClipboardCheck />} label="My OPD answers" title={c.form.title} meta={c.form.meta} /> : null}
              {day ? <OpdDayCard d={day} href="/opd" /> : c.opd ? <DateTileBlock tone="blue" art="opd" href="/opd" icon={<Stethoscope />} label="Next OPD" size={size} t={c.opd} /> : null}
              {c.nextClass ? <DateTileBlock tone="wash" art="class" href="/schedule" icon={<CalendarDays />} label="Next class" size={size} t={{ kind: "day", ...c.nextClass, line: c.nextClass.title }} /> : null}
            </TileGrid>
          ) : null}
          {today ? <TwoWeeks days={days} today={today.date} /> : null}
          </div>
          {today && live ? <TodayBlock today={{ ...today, note: null, opd: null, nextOpd: null, prefDue: null, logsDue: 0 }} /> : null}
        </>
      ) : clinic === "failed" ? (
        <ClinicNotReady error={error ?? ""} />
      ) : (
        <p className="type-body text-muted-foreground">Nothing is planned for you yet. Your classes and OPD days show here.</p>
      )}
      <HubTileGrid rows={CLINIC_ROWS} label="Clinic pages" meta={meta} />
    </PageFrame>
  );
}
